# E-shop

Full-stack e-commerce app.

| Folder      | Stack                                                       |
|-------------|-------------------------------------------------------------|
| `backend/`  | Node.js, Express 5, TypeScript, MongoDB (Mongoose), JWT     |
| `frontend/` | React 19, Vite, Tailwind CSS, React Query, React Hook Form  |

Features: user accounts with email OTP verification, Customer / Seller / Admin roles, products, categories, cart, orders, payments, and Swagger API docs.

## Prerequisites

- Node.js 20 or newer, with npm
- A MongoDB database (a local install or MongoDB Atlas)
- Optional, for sending emails: a Brevo API key and/or a Gmail app password

## 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/eshop
JWT_SECRET=change-me-to-a-long-random-string

# Email via Brevo
BREVO_API_KEY=your-brevo-api-key
BREVO_SENDER_EMAIL=no-reply@example.com
BREVO_SENDER_NAME=E-shop

# Email via Gmail (nodemailer)
EMAIL_USER=you@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
```

`.env` is gitignored. Never commit it.

Start the API:

```bash
npm run dev      # development, auto-reloads on changes
```

or build and run for production:

```bash
npm run build
npm start
```

The API runs at `http://localhost:4000`. On first start it adds a set of default product categories if the database has none.

### API overview

| Route               | Purpose                         |
|---------------------|---------------------------------|
| `/api/auth`         | Register, login, OTP            |
| `/api/products`     | Products                        |
| `/api/categories`   | Categories                      |
| `/api/customers`    | Customers                       |
| `/api/carts`        | Cart                            |
| `/api/orders`       | Orders                          |
| `/api/payments`     | Payments                        |
| `/api-docs`         | Swagger UI                      |

Swagger docs: http://localhost:4000/api-docs

## 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.

The frontend calls `http://localhost:4000/api` by default. To use another backend, create `frontend/.env`:

```env
VITE_API_URL=https://your-backend-host/api
```

Other scripts:

```bash
npm run build     # production build in frontend/dist
npm run preview   # serve that build locally
npm run lint      # run ESLint
```

## Running both together

1. Start MongoDB, or make sure your Atlas connection string is in `backend/.env`.
2. Terminal 1: `cd backend && npm run dev`
3. Terminal 2: `cd frontend && npm run dev`
4. Open http://localhost:5173

## Troubleshooting

- **`MongoDB connection failed`**: check `MONGO_URI` and that MongoDB is running. For Atlas, add your IP to the network access list.
- **Frontend shows network errors**: make sure the backend is running on the port that `VITE_API_URL` points to (default 4000).
- **OTP emails don't arrive**: check the Brevo or Gmail values in `backend/.env`. Gmail needs an app password, not your normal password.
