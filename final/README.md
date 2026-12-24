# Lab Final - Curology Clone with Express and MongoDB

**Name:** Shahmina Zia  
**Roll Number:** FA24-BCS-104  
**N = 4, P = 12, S = 4, L = 6**

## How to run

1. Make sure MongoDB is running.
2. Copy `.env.example` to `.env` and fill in the values:
   - `PORT` (optional, default 3000)
   - `MONGO_URI`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
3. `npm install`
4. `npm run seed`
5. `npm start`, then open http://localhost:3000

## Routes

| Route | What it does |
| --- | --- |
| GET `/` | Home page with search, filter, sort and pagination |
| GET `/products/:id` | Product page |
| GET `/admin/login` | Login form |
| POST `/admin/login` | Checks the password and logs in |
| POST `/admin/logout` | Destroys the session |
| GET `/admin/products` | Table of all products |
| GET `/admin/products/new` | Add product form |
| POST `/admin/products` | Creates a product |
| GET `/admin/products/:id/edit` | Edit product form |
| POST `/admin/products/:id` | Updates a product |
| POST `/admin/products/:id/delete` | Deletes a product |

## Files changed

Compared with the "final: baseline copy" commit:

- Moved: `style.css` to `public/style.css`
- Converted: `index.html` to `views/index.ejs`, `product.html` to `views/product.ejs`
- Removed: `assignment-2_ShahminaZia_fa24_bcs_104.pdf` (copy of the old PDF)
- Changed: `README.md`
- Added: `app.js`, `seed.js`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example`
- Added: `models/Product.js`
- Added: `middleware/requireAdmin.js`
- Added: `routes/shop.js`, `routes/admin.js`, `routes/notFound.js`
- Added: `views/error.ejs`, `views/partials/header.ejs`, `views/partials/footer.ejs`
- Added: `views/admin/login.ejs`, `views/admin/products.ejs`, `views/admin/form.ejs`
- Added: `FA24-BCS-104-final.pdf`

## AI tools used

Claude
