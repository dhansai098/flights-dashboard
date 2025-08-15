# Flight Dashboard (Simple Full-Stack)

A simple web dashboard that shows a list of flights with **filtering** and **search**.  
Bonus: includes **login** and **signup** pages.

- Backend: **Node.js + Express + SQLite**
- Frontend: **Vanilla HTML + Tailwind (CDN)**, minimal JS
- Data is stored in SQLite and **served via REST APIs** to the frontend.

## Features
- Flights table columns: **Flight start time, total duration, pilot name, location**
- Server-side **search** (`search=`) and **filter by location** (`location=`)
- **Pagination** (`page`, `limit`)
- **Login/Signup** with JWT (stored in localStorage)

## Project Structure
```
flight-dashboard/
  public/
    index.html       # dashboard (requires login)
    login.html       # login page
    signup.html      # signup page
    app.js           # frontend logic
    auth.js          # auth helpers
  server.js          # Express app + REST APIs
  db.js              # SQLite connection + migrations
  schema.sql         # DB schema
  seed.js            # seeds pilots and flights
  package.json
  .env               # config (JWT secret, PORT)
```

## Run locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Seed the database** (creates pilots & sample flights)
   ```bash
   npm run seed
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. Open: **http://localhost:3000/public/login.html** (or just `http://localhost:3000` which redirects to `index.html` that will bounce to login if not authenticated).

> After signup or login, you’ll be redirected to the dashboard.

## REST Endpoints

- `POST /api/auth/signup { name, email, password }` → `{ user, token }`
- `POST /api/auth/login { email, password }` → `{ user, token }`
- `GET  /api/flights?search=&location=&page=1&limit=10` → `{ total, page, limit, data: [...] }`
- `GET  /api/locations` → `["Dubai", "London", ...]`
- `GET  /api/pilots` → `[{ id, name }, ...]`

## Notes
- The dashboard **uses REST APIs** to fetch data from SQLite. No mock arrays.
- JWT is generated but not enforced for the flights endpoint to keep the demo simple. The UI still requires login to access the dashboard.
- You can enforce auth on `/api/flights` by adding the `authRequired` middleware if desired.
