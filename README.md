# Salesuitone

Salesuitone is a buy-and-sell marketplace web app for businesses of all types, with a React frontend and an Express REST API.

**Live app:** https://salesuitone.onrender.com

## Features

- Browse and search business listings
- Filter listings by category and buy/sell type
- View listing details and create listings
- User authentication and profile management
- Admin review and approval of submitted listings
- Responsive web interface

Built with AI-assisted development

## Listings API

All endpoints are under `/api/listings`.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/` | Public | List approved listings. Supports `category`, `type` (`sell` or `buy`), and `search` query parameters. |
| GET | `/:id/` | Public | Get an approved listing by ID. |
| POST | `/create/` | Signed-in, KYC-verified users | Create a listing for admin review. Accepts JSON. |
| GET | `/admin/review/` | Admin | List pending listings. |
| PATCH | `/:id/status/` | Admin | Approve or reject a listing with `{ "status": "approved" }` or `{ "status": "rejected" }`. |

Create requests use JSON with `title`, `description`, `category`, `listing_type`, `price`, `address`, `city`, `state`, `pincode`, `furniture_included`, and `loan_eligible`. Listing submissions start with `pending` status and do not appear in public results until approved. Public responses omit the street address and pincode. The server creates the listings table during its existing Sequelize model sync.

## Connect Neon

1. In the Neon dashboard, open **Connect** and copy the pooled connection string. It should use the pooled `-pooler` hostname and `sslmode=require`.
2. Copy `.env.example` to `.env`, then set `DATABASE_URL` to that connection string and replace `JWT_SECRET` with a long random value. URL-encode any special characters in the database password.
3. Keep `.env` private; for deployment, add `DATABASE_URL` and `JWT_SECRET` as environment variables in the hosting provider instead of committing them.

The server connects with PostgreSQL over TLS and syncs Sequelize models before listening. The listings table is created automatically on startup. A successful `/api/health` response means the database connection and model sync have completed.

## Run locally

Install backend and frontend dependencies, configure Neon as above, then run `npm run dev` in the repository root and `npm run dev --prefix fe` for the frontend.
