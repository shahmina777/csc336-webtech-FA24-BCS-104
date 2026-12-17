# How to Run Assignment 4 Backend (`server/`)

Expected Database: **MongoDB** (`curology_shop` database with `products`, `users`, and `orders` collections). Default products auto-seed when empty.

1. Open terminal in `assignment-4/server`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` (local MongoDB or MongoDB Atlas URI) and `JWT_SECRET`.
3. Install packages: `npm install`
4. Start the server: `npm start` (listens on `http://localhost:5000`).
5. Open the frontend via Live Server and test register/login, cart, and checkout.