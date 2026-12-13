# GeoAssist

GeoAssist is a web app for clients to manage technical-intervention requests and for technicians to find and complete nearby work.

## Requirements

- Node.js and npm
- Docker Desktop (or a local MongoDB server)

## Local setup

1. Start the project's MongoDB service from the repository root:

   ```powershell
   docker compose -f backend/docker-compose.yml up -d
   ```

2. Create `backend/.env` from the example and set the values:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   Example local values:

   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27018/geoassist
   JWT_SECRET=replace-this-with-a-long-random-secret
   ```

3. Install dependencies and start the backend in one terminal:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

4. Install dependencies and start the frontend in another terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL shown in the terminal. The frontend currently sends API requests to `http://localhost:5000/api`.

## Local demo data

Run these commands from `backend` to load the Nador sectors and demo accounts:

```powershell
node src/seeds/seed-sectors.js
node src/seeds/seed.js
```

The demo-user seed deletes and recreates only `client1@test.com`, `client2@test.com`, `technicien1@test.com`, and `technicien2@test.com`. Run it only against a local/demo database. The seeded password is `12345678`.

Site coordinates are entered as longitude and latitude. Technician location sharing requires browser geolocation permission and a secure context (localhost is allowed).

## Checks

Run the backend tests:

```powershell
cd backend
npm test
```

Run frontend lint and production build:

```powershell
cd frontend
npm run lint
npm run build
```
