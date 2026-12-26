import express from 'express'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { db } from './db.js'

const app = express()
const frontendDistPath = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const port = Number(process.env.PORT || 3001)
const allowedCategories = new Set(['Pottery', 'Textiles', 'Art', 'Home'])
const sessionIdPattern = /^[a-zA-Z0-9_-]{8,100}$/

app.disable('x-powered-by')
app.use(express.json({ limit: '20kb' }))

function getSessionId(value, response) {
  if (typeof value !== 'string' || !sessionIdPattern.test(value)) {
    response.status(400).json({ error: 'A valid sessionId is required.' })
    return null
  }
  return value
}

function getCart(sessionId) {
  const items = db.prepare('SELECT p.id, p.name, p.category, p.place, p.price, p.image, m.name AS maker, c.quantity FROM cart_items c JOIN products p ON p.id = c.product_id JOIN makers m ON m.id = p.maker_id WHERE c.session_id = @sessionId ORDER BY c.created_at, p.name').all({ sessionId })
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return { items, count, total }
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, database: 'connected' })
})

app.get('/api/products', (request, response) => {
  const category = typeof request.query.category === 'string' ? request.query.category.trim() : ''
  const search = typeof request.query.search === 'string' ? request.query.search.trim() : ''
  if (category && category !== 'All' && !allowedCategories.has(category)) {
    return response.status(400).json({ error: 'Unknown product category.' })
  }
  if (search.length > 100) {
    return response.status(400).json({ error: 'Search text must be 100 characters or less.' })
  }

  const conditions = []
  const bindings = {}
  if (category && category !== 'All') {
    conditions.push('p.category = @category')
    bindings.category = category
  }
  if (search) {
    conditions.push('(lower(p.name) LIKE @search OR lower(m.name) LIKE @search OR lower(p.category) LIKE @search OR lower(p.place) LIKE @search)')
    bindings.search = '%' + search.toLowerCase() + '%'
  }

  const whereClause = conditions.length ? ' WHERE ' + conditions.join(' AND ') : ''
  const statement = db.prepare('SELECT p.id, p.name, p.category, p.place, p.price, p.badge, p.image, m.name AS maker FROM products p JOIN makers m ON m.id = p.maker_id' + whereClause + ' ORDER BY p.featured DESC, p.name')
  const items = Object.keys(bindings).length ? statement.all(bindings) : statement.all()
  response.json({ items })
})

app.get('/api/makers', (_request, response) => {
  const items = db.prepare('SELECT id, name, craft, place, story, image FROM makers ORDER BY name').all()
  response.json({ items })
})

app.get('/api/workshops', (_request, response) => {
  const items = db.prepare('SELECT w.id, w.title, w.place, w.workshop_date AS date, w.price, w.image, w.description, m.name AS maker FROM workshops w JOIN makers m ON m.id = w.maker_id ORDER BY w.workshop_date').all()
  response.json({ items })
})

app.get('/api/cart', (request, response) => {
  const sessionId = getSessionId(request.query.sessionId, response)
  if (!sessionId) return
  response.json(getCart(sessionId))
})

app.post('/api/cart/items', (request, response) => {
  const sessionId = getSessionId(request.body?.sessionId, response)
  if (!sessionId) return
  const productId = request.body?.productId
  if (typeof productId !== 'string' || productId.length > 100) {
    return response.status(400).json({ error: 'A valid productId is required.' })
  }
  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId)
  if (!product) return response.status(404).json({ error: 'Product not found.' })

  db.prepare('INSERT INTO cart_items (session_id, product_id, quantity) VALUES (?, ?, 1) ON CONFLICT(session_id, product_id) DO UPDATE SET quantity = quantity + 1').run(sessionId, productId)
  response.status(201).json(getCart(sessionId))
})

app.delete('/api/cart/items/:productId', (request, response) => {
  const sessionId = getSessionId(request.query.sessionId, response)
  if (!sessionId) return
  db.prepare('DELETE FROM cart_items WHERE session_id = ? AND product_id = ?').run(sessionId, request.params.productId)
  response.json(getCart(sessionId))
})

app.get('/api/saved', (request, response) => {
  const sessionId = getSessionId(request.query.sessionId, response)
  if (!sessionId) return
  const rows = db.prepare('SELECT product_id AS productId FROM saved_items WHERE session_id = ? ORDER BY created_at DESC').all(sessionId)
  response.json({ productIds: rows.map((row) => row.productId) })
})

app.put('/api/saved/:productId', (request, response) => {
  const sessionId = getSessionId(request.body?.sessionId, response)
  if (!sessionId) return
  const productId = request.params.productId
  if (!db.prepare('SELECT id FROM products WHERE id = ?').get(productId)) {
    return response.status(404).json({ error: 'Product not found.' })
  }
  db.prepare('INSERT OR IGNORE INTO saved_items (session_id, product_id) VALUES (?, ?)').run(sessionId, productId)
  const rows = db.prepare('SELECT product_id AS productId FROM saved_items WHERE session_id = ? ORDER BY created_at DESC').all(sessionId)
  response.json({ productIds: rows.map((row) => row.productId) })
})

app.delete('/api/saved/:productId', (request, response) => {
  const sessionId = getSessionId(request.query.sessionId, response)
  if (!sessionId) return
  db.prepare('DELETE FROM saved_items WHERE session_id = ? AND product_id = ?').run(sessionId, request.params.productId)
  const rows = db.prepare('SELECT product_id AS productId FROM saved_items WHERE session_id = ? ORDER BY created_at DESC').all(sessionId)
  response.json({ productIds: rows.map((row) => row.productId) })
})

app.post('/api/workshop-interests', (request, response) => {
  const sessionId = getSessionId(request.body?.sessionId, response)
  if (!sessionId) return
  const workshopId = request.body?.workshopId
  if (typeof workshopId !== 'string' || !db.prepare('SELECT id FROM workshops WHERE id = ?').get(workshopId)) {
    return response.status(404).json({ error: 'Workshop not found.' })
  }
  const result = db.prepare('INSERT OR IGNORE INTO workshop_interests (session_id, workshop_id) VALUES (?, ?)').run(sessionId, workshopId)
  response.status(201).json({ saved: true, alreadySaved: result.changes === 0 })
})

app.post('/api/newsletter', (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254
  if (!validEmail) return response.status(400).json({ error: 'Enter a valid email address.' })

  const result = db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email)
  response.status(result.changes ? 201 : 200).json({ subscribed: true, alreadySubscribed: result.changes === 0 })
})

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found.' })
})

const frontendIndexPath = resolve(frontendDistPath, 'index.html')
if (existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath))
}

app.use((error, _request, response, _next) => {
  console.error('Kala Connect API error:', error)
  response.status(500).json({ error: 'The server could not complete that request.' })
})

app.listen(port, process.env.HOST || '0.0.0.0', () => {
  console.log('Kala Connect server listening on port ' + port)
  console.log('SQLite database: ' + (process.env.KALA_DB_PATH || 'server/data/kala-connect.sqlite'))
})
