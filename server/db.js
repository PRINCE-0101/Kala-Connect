import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const defaultDatabasePath = fileURLToPath(new URL('./data/kala-connect.sqlite', import.meta.url))
const databasePath = process.env.KALA_DB_PATH ? resolve(process.env.KALA_DB_PATH) : defaultDatabasePath

mkdirSync(dirname(databasePath), { recursive: true })

export const db = new Database(databasePath)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec([
  "CREATE TABLE IF NOT EXISTS makers (id TEXT PRIMARY KEY, name TEXT NOT NULL, craft TEXT NOT NULL, place TEXT NOT NULL, story TEXT NOT NULL, image TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, maker_id TEXT NOT NULL REFERENCES makers(id), name TEXT NOT NULL, category TEXT NOT NULL CHECK (category IN ('Pottery', 'Textiles', 'Art', 'Home')), place TEXT NOT NULL, price INTEGER NOT NULL CHECK (price >= 0), badge TEXT NOT NULL DEFAULT '', image TEXT NOT NULL, featured INTEGER NOT NULL DEFAULT 0);",
  "CREATE TABLE IF NOT EXISTS workshops (id TEXT PRIMARY KEY, maker_id TEXT NOT NULL REFERENCES makers(id), title TEXT NOT NULL, place TEXT NOT NULL, workshop_date TEXT NOT NULL, price INTEGER NOT NULL CHECK (price >= 0), image TEXT NOT NULL, description TEXT NOT NULL);",
  "CREATE TABLE IF NOT EXISTS cart_items (session_id TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE, quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (session_id, product_id));",
  "CREATE TABLE IF NOT EXISTS saved_items (session_id TEXT NOT NULL, product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (session_id, product_id));",
  "CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, session_id TEXT NOT NULL, total INTEGER NOT NULL CHECK (total >= 0), status TEXT NOT NULL DEFAULT 'placed', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);",
  "CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id TEXT NOT NULL, name TEXT NOT NULL, maker TEXT NOT NULL, price INTEGER NOT NULL CHECK (price >= 0), quantity INTEGER NOT NULL CHECK (quantity > 0));",
  "CREATE TABLE IF NOT EXISTS newsletter_subscribers (email TEXT PRIMARY KEY COLLATE NOCASE, subscribed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);",
  "CREATE TABLE IF NOT EXISTS workshop_interests (session_id TEXT NOT NULL, workshop_id TEXT NOT NULL REFERENCES workshops(id) ON DELETE CASCADE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (session_id, workshop_id));",
].join('\n'))

const photo = (id, width = 900) =>
  'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + width + '&q=85'

const seedMakers = [
  { id: 'nisha-verma', name: 'Nisha Verma', craft: 'Blue pottery', place: 'Jaipur, Rajasthan', story: 'Colour, clay and the old lanes of Jaipur.', image: photo('photo-1534528741775-53994a69daeb', 420) },
  { id: 'suman-tanti', name: 'Suman Tanti', craft: 'Tussar weaving', place: 'Bhagalpur, Bihar', story: 'Keeping a river-town weaving tradition moving.', image: photo('photo-1500648767791-00dcc994a43e', 420) },
  { id: 'kavita-jha', name: 'Kavita Jha', craft: 'Madhubani painting', place: 'Madhubani, Bihar', story: 'Folklore and everyday life, painted by hand.', image: photo('photo-1524504388940-b1c1722653e1', 420) },
  { id: 'safa-metalworks', name: 'Safa Metalworks', craft: 'Brass craft', place: 'Moradabad, Uttar Pradesh', story: 'Small-batch brass objects finished by hand.', image: photo('photo-1534528741775-53994a69daeb', 420) },
  { id: 'neeraj-patel', name: 'Neeraj Patel', craft: 'Studio pottery', place: 'Khurja, Uttar Pradesh', story: 'Everyday ceramics shaped and glazed in small runs.', image: photo('photo-1500648767791-00dcc994a43e', 420) },
  { id: 'ira-weaves', name: 'Ira Weaves', craft: 'Hand weaving', place: 'Jaipur, Rajasthan', story: 'Colourful woven pieces made for everyday rooms.', image: photo('photo-1524504388940-b1c1722653e1', 420) },
  { id: 'aarya-studio', name: 'Aarya Studio', craft: 'Printmaking', place: 'Pune, Maharashtra', story: 'Botanical studies drawn and printed in small editions.', image: photo('photo-1534528741775-53994a69daeb', 420) },
  { id: 'rafiq-carving', name: 'Rafiq Carving Co.', craft: 'Wood carving', place: 'Saharanpur, Uttar Pradesh', story: 'Wood objects with patient, detailed carving.', image: photo('photo-1500648767791-00dcc994a43e', 420) },
]

const seedProducts = [
  { id: 'blue-hour-vase', maker: 'nisha-verma', name: 'Blue Hour Vase', category: 'Pottery', place: 'Jaipur, Rajasthan', price: 2400, badge: 'Bestseller', image: photo('photo-1578749556568-bc2c40e68b61') },
  { id: 'tussar-stole', maker: 'suman-tanti', name: 'Tussar Silk Stole', category: 'Textiles', place: 'Bhagalpur, Bihar', price: 3200, badge: 'Made to order', image: photo('photo-1600166898405-da9535204843') },
  { id: 'monsoon-courtyard', maker: 'kavita-jha', name: 'Monsoon Courtyard', category: 'Art', place: 'Madhubani, Bihar', price: 4600, badge: 'One of a kind', image: photo('photo-1579783902614-a3fb3927b6a5') },
  { id: 'moonlit-diya', maker: 'safa-metalworks', name: 'Moonlit Brass Diya', category: 'Home', place: 'Moradabad, Uttar Pradesh', price: 1150, badge: '', image: photo('photo-1577083552431-6e5fd01aa342') },
  { id: 'clay-and-quiet-cup', maker: 'neeraj-patel', name: 'Clay & Quiet Cup', category: 'Pottery', place: 'Khurja, Uttar Pradesh', price: 950, badge: 'Small batch', image: photo('photo-1490312278390-ab64016e0aa9') },
  { id: 'indigo-runner', maker: 'ira-weaves', name: 'Indigo Table Runner', category: 'Textiles', place: 'Jaipur, Rajasthan', price: 1850, badge: '', image: photo('photo-1528459801416-a9e53bbf4e17') },
  { id: 'wildflower-print', maker: 'aarya-studio', name: 'Wildflower Study No. 2', category: 'Art', place: 'Pune, Maharashtra', price: 1400, badge: '', image: photo('photo-1513519245088-0e12902e5a38') },
  { id: 'lotuswood-tray', maker: 'rafiq-carving', name: 'Lotuswood Serving Tray', category: 'Home', place: 'Saharanpur, Uttar Pradesh', price: 2750, badge: 'Hand carved', image: photo('photo-1616486338812-3dadae4b4ace') },
]

const seedWorkshops = [
  { id: 'madhubani-story', maker: 'kavita-jha', title: 'Paint a story in Madhubani', place: 'Live online · 2 hours', date: '2027-01-18', price: 499, image: photo('photo-1579783902614-a3fb3927b6a5', 800), description: 'Learn the lines, symbols and colour rhythms behind Madhubani painting. Kavita will guide you through a small artwork you can finish during the session.' },
  { id: 'slow-morning-clay', maker: 'nisha-verma', title: 'A slow morning with clay', place: 'Jaipur studio · 3 hours', date: '2027-01-26', price: 899, image: photo('photo-1565193566173-7a0ee3dbe261', 800), description: 'Try hand-building a small cup with Nisha. The class covers basic clay shaping, texture and finishing, with tea and materials included.' },
]

function seedDatabase() {
  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count
  if (productCount > 0) return

  const insertMaker = db.prepare('INSERT INTO makers (id, name, craft, place, story, image) VALUES (@id, @name, @craft, @place, @story, @image)')
  const insertProduct = db.prepare('INSERT INTO products (id, maker_id, name, category, place, price, badge, image) VALUES (@id, @maker, @name, @category, @place, @price, @badge, @image)')
  const insertWorkshop = db.prepare('INSERT INTO workshops (id, maker_id, title, place, workshop_date, price, image, description) VALUES (@id, @maker, @title, @place, @date, @price, @image, @description)')

  db.transaction(() => {
    for (const maker of seedMakers) insertMaker.run(maker)
    for (const product of seedProducts) insertProduct.run(product)
    for (const workshop of seedWorkshops) insertWorkshop.run(workshop)
  })()
}

seedDatabase()
