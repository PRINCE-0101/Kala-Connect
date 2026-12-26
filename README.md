# Kala Connect

Kala Connect is a handmade marketplace frontend concept with a Node.js API and a local SQLite database.

## Stack

- React and Vite for the responsive frontend
- Express for the REST API
- SQLite, accessed through better-sqlite3, for the project data

## Run locally

Install dependencies:

    npm install

Start the frontend and backend together:

    npm run dev

Open the Vite address shown in the terminal, usually http://localhost:5173. The Express API runs on port 3001, and Vite forwards /api requests to it.

The SQLite file is created automatically at server/data/kala-connect.sqlite the first time the API starts. Sample makers, products, and workshops are seeded into an empty database.

## API routes

- GET /api/health
- GET /api/products (optional category and search query parameters)
- GET /api/makers
- GET /api/workshops
- GET /api/cart?sessionId=...
- POST /api/cart/items
- DELETE /api/cart/items/:productId?sessionId=...
- GET /api/saved?sessionId=...
- PUT or DELETE /api/saved/:productId
- POST /api/workshop-interests
- POST /api/newsletter

## Prototype limits

The maker and product records are sample content. Cart items, saved items, and workshop interests are saved by a browser-generated session ID; there are no user accounts yet. Newsletter addresses are stored in the local database, but no emails are sent. Checkout and payment are not implemented.

The database path can be changed with the KALA_DB_PATH environment variable. The API port can be changed with PORT.

## Student Details

- **Name:** Prince Tripathi
- **Registration No.:** 26BCE2659
