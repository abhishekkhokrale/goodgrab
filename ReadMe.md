The full project is scaffolded. Here's a complete summary:

Project Structure

goodgrab/
├── docker-compose.yml          ← PostgreSQL + pgAdmin
├── .env.example
├── backend/                    ← NestJS API
│   ├── src/
│   │   ├── main.ts             ← Bootstrap + Swagger
│   │   ├── app.module.ts
│   │   ├── auth/               ← JWT auth (register/login/profile)
│   │   ├── users/              ← User entity + profile management
│   │   ├── categories/         ← Category CRUD
│   │   ├── products/           ← Products with filters, pagination, nutritional info
│   │   ├── cart/               ← Cart (add/update/remove/clear)
│   │   ├── orders/             ← Order creation from cart + status tracking
│   │   ├── subscriptions/      ← Plans + user subscriptions
│   │   ├── payments/           ← Razorpay order + subscription payments + webhook
│   │   └── database/seed.ts    ← Seeds categories, products, plans, admin user
│   └── package.json
└── frontend/                   ← Next.js 14 (App Router)
    └── src/
        ├── app/
        │   ├── page.tsx        ← Home (hero, categories, featured)
        │   ├── products/       ← Listing + detail pages
        │   ├── cart/           ← Cart with live totals
        │   ├── checkout/       ← Delivery form + Razorpay popup
        │   ├── auth/           ← Login + Register
        │   ├── account/        ← Profile + Order history
        │   └── subscriptions/  ← Plans + Razorpay subscription payment
        ├── components/
        │   ├── layout/Navbar, Footer
        │   └── products/ProductCard
        ├── store/              ← Zustand (authStore, cartStore)
        ├── lib/                ← API client (axios), utils
        └── types/index.ts
To Get Started
1. Start PostgreSQL:


cp .env.example .env
docker-compose up -d
2. Setup Backend:


cd backend
cp .env.example .env   # fill in Razorpay keys
npm install
npm run seed           # seed DB with categories, products, plans
npm run start:dev      # runs on http://localhost:3001/api
# Swagger UI → http://localhost:3001/api/docs
3. Setup Frontend:


cd frontend
cp .env.local.example .env.local   # fill in RAZORPAY_KEY_ID
npm install
npm run dev           # runs on http://localhost:3000
4. Seed admin credentials: admin@goodgrab.co.in / Admin@123

