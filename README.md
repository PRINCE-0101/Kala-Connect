# Kala Connect

A responsive marketplace web app concept for handmade products, independent makers, and workshops.

## Short project description

Kala Connect is a responsive handmade marketplace web app for discovering products, makers, and workshops. Users can search and filter listings, save products, manage a session-based cart, and register interest in workshops. A React and Vite frontend connects to an Express API backed by SQLite.

## Features

- Choose a customer or maker role from the homepage; their pages are available at `/shop` and `/maker`.
- Create a maker profile and upload local JPEG, PNG, or WebP photos up to 4 MB for profiles and product listings.
- Browse sample handmade products, maker profiles, and workshops.
- Search products and filter listings by category.
- Add products to a session-based cart, save products for later, and place a demo order.
- Switch between the customer shop and a maker studio to add and edit product listings.
- Submit workshop interest and newsletter sign-up information.
- Store app data in a local SQLite database; the database and sample records are initialized automatically.

## Technical tools

- **Frontend:** React 19, JavaScript, CSS, Vite
- **Backend:** Node.js, Express 5
- **Database:** SQLite with better-sqlite3
- **Development tools:** npm, ESLint

## Run locally

**Prerequisite:** Node.js 22.13+ (22.x) or Node.js 24+; Node.js 24 LTS is recommended.

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173). The Express API runs on port 3001, and Vite forwards `/api` requests to it.

## Run with Docker

**Prerequisite:** Docker with the Compose plugin.

```bash
docker compose up --build
```

Open http://localhost:3000. Stop the app with `Ctrl+C`; run `docker compose down` to remove the container. The Compose setup keeps the SQLite file in a named local volume.

## Deploy to Render

The root `render.yaml` defines a single Docker web service that builds the frontend and serves it with the Express API from one public URL.

1. In the Render dashboard, choose **New → Blueprint**.
2. Connect the `PRINCE-0101/Kala-Connect` repository and deploy the Blueprint.

The service uses Render's `PORT` setting and checks `/api/health`. SQLite and uploaded images are stored under `/tmp`, which is ephemeral on Render; sample catalog data is seeded again when the app starts, while cart, saved-item, workshop-interest, newsletter, maker, product, and uploaded-image data may be cleared after a restart or redeploy.

## API overview

The Express API provides routes for product search and categories, maker profiles, image uploads, workshops, cart items, saved products, demo orders, maker product listings, workshop interests, newsletter sign-ups, and a health check. New maker profiles and listings are shared with everyone browsing the customer shop. Cart, saved-item, and demo-order routes use a browser-generated session ID. The maker studio uses demo profile switching; maker sign-in and server-enforced account permissions are not included.

## Current scope and limitations

This is a functional project prototype with sample maker, product, and workshop records. Demo orders are saved in SQLite and clear the cart, but there is no payment collection, shipping workflow, or real customer account. The maker studio can create profiles, upload photos, and manage listings, but its maker selector is not authentication; production use needs maker sign-in and server-side authorization. Newsletter sign-ups are stored in SQLite, but the app does not send emails. Cart contents, saved products, demo orders, and workshop interests are associated with a browser session rather than a registered account.

For local development, the SQLite file is created at `server/data/kala-connect.sqlite`. Set `KALA_DB_PATH` to use another database path, or `PORT` to change the API port.

## Student details

- **Name:** Prince Tripathi
- **Registration No.:** 26BCE2659
