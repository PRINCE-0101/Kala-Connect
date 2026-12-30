import express from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { db } from './db.js'

const app = express()
const frontendDistPath = resolve(dirname(fileURLToPath(import.meta.url)), '../dist')
const uploadDirectory = resolve(process.env.KALA_UPLOAD_DIR || resolve(dirname(fileURLToPath(import.meta.url)), 'uploads'))
const port = Number(process.env.PORT || 3001)
const allowedCategories = new Set(['Pottery', 'Textiles', 'Art', 'Home'])
const sessionIdPattern = /^[a-zA-Z0-9_-]{8,100}$/
const uploadExtensions = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']])

mkdirSync(uploadDirectory, { recursive: true })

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
  const statement = db.prepare('SELECT p.id, p.maker_id AS makerId, p.name, p.category, p.place, p.price, p.badge, p.image, m.name AS maker FROM products p JOIN makers m ON m.id = p.maker_id' + whereClause + ' ORDER BY p.featured DESC, p.name')
  const items = Object.keys(bindings).length ? statement.all(bindings) : statement.all()
  response.json({ items })
})

app.get('/api/makers', (_request, response) => {
  const items = db.prepare('SELECT id, name, craft, place, story, image FROM makers ORDER BY name').all()
  response.json({ items })
})

function isAllowedImage(image) {
  return typeof image === 'string' && image.length <= 1000 && (/^https:\/\/\S+$/i.test(image) || /^\/uploads\/[0-9a-f-]+\.(?:jpg|png|webp)$/i.test(image))
}

app.post('/api/makers', (request, response) => {
  const name = typeof request.body?.name === 'string' ? request.body.name.trim() : ''
  const craft = typeof request.body?.craft === 'string' ? request.body.craft.trim() : ''
  const place = typeof request.body?.place === 'string' ? request.body.place.trim() : ''
  const story = typeof request.body?.story === 'string' ? request.body.story.trim() : ''
  const image = typeof request.body?.image === 'string' ? request.body.image.trim() : ''
  if (!name || name.length > 100) return response.status(400).json({ error: 'Maker name must be 1–100 characters.' })
  if (!craft || craft.length > 100) return response.status(400).json({ error: 'Craft must be 1–100 characters.' })
  if (!place || place.length > 100) return response.status(400).json({ error: 'Place must be 1–100 characters.' })
  if (!story || story.length > 500) return response.status(400).json({ error: 'Maker story must be 1–500 characters.' })
  if (!isAllowedImage(image)) return response.status(400).json({ error: 'Choose an uploaded image or add an HTTPS image URL.' })
  const id = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || randomUUID()
  if (db.prepare('SELECT id FROM makers WHERE id = ?').get(id)) return response.status(409).json({ error: 'A maker profile with this name already exists.' })
  db.prepare('INSERT INTO makers (id, name, craft, place, story, image) VALUES (?, ?, ?, ?, ?, ?)').run(id, name, craft, place, story, image)
  response.status(201).json({ maker: db.prepare('SELECT id, name, craft, place, story, image FROM makers WHERE id = ?').get(id) })
})

app.post('/api/maker/uploads', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '4mb' }), (request, response) => {
  const contentType = (request.get('content-type') || '').split(';')[0].toLowerCase()
  const extension = uploadExtensions.get(contentType)
  const image = request.body
  if (!extension || !Buffer.isBuffer(image) || !image.length) return response.status(415).json({ error: 'Upload a JPEG, PNG, or WebP image.' })
  const isJpeg = extension === 'jpg' && image.length >= 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff
  const isPng = extension === 'png' && image.length >= 8 && image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  const isWebp = extension === 'webp' && image.length >= 12 && image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP'
  if (!isJpeg && !isPng && !isWebp) return response.status(400).json({ error: 'The selected file does not match its image type.' })
  const filename = randomUUID() + '.' + extension
  writeFileSync(resolve(uploadDirectory, filename), image, { flag: 'wx' })
  response.status(201).json({ image: '/uploads/' + filename })
})

app.get('/api/workshops', (_request, response) => {
  const items = db.prepare('SELECT w.id, w.title, w.place, w.workshop_date AS date, w.price, w.image, w.description, m.name AS maker FROM workshops w JOIN makers m ON m.id = w.maker_id ORDER BY w.workshop_date').all()
  response.json({ items })
})

function validateMakerProduct(body) {
  const makerId = typeof body?.makerId === 'string' ? body.makerId : ''
  const maker = db.prepare('SELECT id FROM makers WHERE id = ?').get(makerId)
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const category = typeof body?.category === 'string' ? body.category : ''
  const place = typeof body?.place === 'string' ? body.place.trim() : ''
  const price = Number(body?.price)
  const badge = typeof body?.badge === 'string' ? body.badge.trim() : ''
  const image = typeof body?.image === 'string' ? body.image.trim() : ''
  if (!maker) return { error: 'Choose a valid maker profile.' }
  if (!name || name.length > 100) return { error: 'Product name must be 1–100 characters.' }
  if (!allowedCategories.has(category)) return { error: 'Choose a valid product category.' }
  if (!place || place.length > 100) return { error: 'Place must be 1–100 characters.' }
  if (!Number.isSafeInteger(price) || price < 0 || price > 10000000) return { error: 'Enter a whole-number price in rupees.' }
  if (badge.length > 80) return { error: 'Badge must be 80 characters or less.' }
  if (!isAllowedImage(image)) return { error: 'Choose an uploaded image or add an HTTPS image URL.' }
  return { product: { makerId, name, category, place, price, badge, image } }
}

function getProduct(productId) {
  return db.prepare('SELECT p.id, p.maker_id AS makerId, p.name, p.category, p.place, p.price, p.badge, p.image, m.name AS maker FROM products p JOIN makers m ON m.id = p.maker_id WHERE p.id = ?').get(productId)
}

// This maker selector is a prototype role switch, not account authentication.
app.post('/api/maker/products', (request, response) => {
  const result = validateMakerProduct(request.body)
  if (result.error) return response.status(400).json({ error: result.error })
  const product = result.product
  const id = product.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || randomUUID()
  if (db.prepare('SELECT id FROM products WHERE id = ?').get(id)) return response.status(409).json({ error: 'A product with this name already exists. Edit the existing listing or choose a different name.' })
  db.prepare('INSERT INTO products (id, maker_id, name, category, place, price, badge, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(id, product.makerId, product.name, product.category, product.place, product.price, product.badge, product.image)
  response.status(201).json({ product: getProduct(id) })
})

app.put('/api/maker/products/:productId', (request, response) => {
  const result = validateMakerProduct(request.body)
  if (result.error) return response.status(400).json({ error: result.error })
  const existing = db.prepare('SELECT id, maker_id AS makerId FROM products WHERE id = ?').get(request.params.productId)
  if (!existing) return response.status(404).json({ error: 'Product not found.' })
  if (existing.makerId !== result.product.makerId) return response.status(403).json({ error: 'This product belongs to a different maker profile.' })
  const product = result.product
  db.prepare('UPDATE products SET name = ?, category = ?, place = ?, price = ?, badge = ?, image = ? WHERE id = ?').run(product.name, product.category, product.place, product.price, product.badge, product.image, existing.id)
  response.json({ product: getProduct(existing.id) })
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

app.get('/api/orders', (request, response) => {
  const sessionId = getSessionId(request.query.sessionId, response)
  if (!sessionId) return
  const items = db.prepare("SELECT o.id, o.total, o.status, o.created_at AS createdAt, COUNT(oi.id) AS itemCount FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id WHERE o.session_id = ? GROUP BY o.id ORDER BY o.created_at DESC").all(sessionId)
  response.json({ items })
})

app.post('/api/orders', (request, response) => {
  const sessionId = getSessionId(request.body?.sessionId, response)
  if (!sessionId) return
  const items = db.prepare('SELECT p.id, p.name, m.name AS maker, p.price, c.quantity FROM cart_items c JOIN products p ON p.id = c.product_id JOIN makers m ON m.id = p.maker_id WHERE c.session_id = ? ORDER BY p.name').all(sessionId)
  if (!items.length) return response.status(400).json({ error: 'Your bag is empty.' })
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const orderId = randomUUID()
  const createOrder = db.transaction(() => {
    db.prepare('INSERT INTO orders (id, session_id, total) VALUES (?, ?, ?)').run(orderId, sessionId, total)
    const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, name, maker, price, quantity) VALUES (?, ?, ?, ?, ?, ?)')
    for (const item of items) insertItem.run(orderId, item.id, item.name, item.maker, item.price, item.quantity)
    db.prepare('DELETE FROM cart_items WHERE session_id = ?').run(sessionId)
  })
  createOrder()
  response.status(201).json({ order: { id: orderId, total, status: 'placed', itemCount: items.length } })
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

app.use('/uploads', express.static(uploadDirectory, { maxAge: '1d' }))

const frontendIndexPath = resolve(frontendDistPath, 'index.html')
if (existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath))
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path.startsWith('/api')) return next()
    response.sendFile(frontendIndexPath)
  })
}

app.use((error, _request, response, _next) => {
  console.error('Kala Connect API error:', error)
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500
  response.status(status).json({ error: status === 413 ? 'Images must be 4 MB or smaller.' : 'The server could not complete that request.' })
})

app.listen(port, process.env.HOST || '0.0.0.0', () => {
  console.log('Kala Connect server listening on port ' + port)
  console.log('SQLite database: ' + (process.env.KALA_DB_PATH || 'server/data/kala-connect.sqlite'))
})
