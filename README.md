# Muhizi Designing & Construction — Website

Public site and admin panel for [Muhizi Designing & Construction](https://www.muhizidesigningconstruction.rw/), served by a small **Node.js (TypeScript)** app with **MongoDB**, **Cloudinary** (gallery uploads), and optional SMTP for contact notifications.

## Requirements

- Node.js 18+
- MongoDB (e.g. Atlas) — connection string required
- Cloudinary account — for admin gallery uploads

## Local run

1. From the repo root:

   ```bash
   npm install
   ```

2. Copy `server/.env.example` to `server/.env` and set at least `MONGODB_URI`, `SESSION_SECRET`, and Cloudinary variables. On first start, if no admin exists, the user from `ADMIN_USERNAME` / `ADMIN_PASSWORD` is created.

3. Development:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (or the port in `PORT`).

4. Production build:

   ```bash
   npm run build
   npm start
   ```

Static HTML/CSS/JS live at the repo root; the server serves them and exposes `/api/*` for the gallery, contact form, and admin auth.

## Admin

- Path: `/admin-panel/` (e.g. `http://localhost:3000/admin-panel/`)
- Change the default password after first login.

## License & credits

See [LICENSE](LICENSE) if present. Site developed by Telesphore Uwabera.
