# MealBridge

MealBridge is a full-stack **MERN** food donation and redistribution platform that connects **food donors** (colleges, restaurants, and event organizers) with **NGOs** so usable surplus food reaches people who need it before it expires.

> **Food Safety Disclaimer:** MealBridge facilitates connections and pickup coordination between donors and NGOs. MealBridge does **not** inspect or certify food as safe for consumption. Donors and NGOs remain responsible for safe handling, temperature control, allergen verification, and visual inspection before distribution.

---

## Features

- **Separate Role-Based Authentication (Donor & NGO)**
  - JWT authentication with `bcryptjs` password hashing.
  - Email normalization, format checks, and password length validation on both registration and login.
  - Client-side token expiry verification, centralized Axios interceptors, automatic `401` handling, and working logout.
- **Donation Management & Ownership**
  - Donors create, browse, filter, and delete only their own donations.
  - Whole-number serving validation and local-timezone future expiry validation.
  - Legacy donations without a `donor` field are handled safely as read-only (`"Legacy Donor"` fallback).
- **NGO Food Request Workflow**
  - Dedicated `DonationRequest` Mongoose model with a partial unique index to prevent duplicate active requests.
  - NGOs browse active non-expired donations, submit requests with optional pickup time & notes, track statuses (`Pending`, `Accepted`, `Rejected`, `Completed`, `Cancelled`), and cancel pending requests.
  - Donors review incoming requests with NGO contact info, accept one claim (atomically closing competing pending requests), reject requests, and mark accepted donations as collected/completed.
  - Donor contact details are shared with an NGO only after its request is accepted.
- **Automatic Expiry Management**
  - Periodic 5-minute sweep + on-read checks automatically mark past-deadline `Available`/`Requested` listings as `Expired` and close attached pending requests.
  - Expired donations cannot be requested or reopened.
  - Dashboard alerts highlight donations expiring within the next **6 hours**.
- **Search, Filters, Sorting & Pagination**
  - Search by food name, filter by location/category/status, sort by nearest expiry / newest / highest quantity, and paginate results server-side.
- **Dashboards & Real Impact Analytics**
  - Separate live **Donor Dashboard** and **NGO Dashboard** powered by MongoDB queries.
  - **Impact Analytics** dashboard showing 6-month trends, food category distribution, and NGO participation breakdown using zero-dependency CSS/SVG charts.
  - Quantities are strictly reported in **servings** and **donation counts** (no fabricated weight/kg conversions).
- **Profile Management & Responsive UI**
  - Donors and NGOs can view and update their organization details and contact info.
  - Mobile-friendly slide-out sidebar drawer, loading skeletons, accessible focus states, inline feedback banners, and a custom 404 page.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router 7, Axios, Lucide React, Custom CSS |
| **Backend** | Node.js, Express 5 (CommonJS), Mongoose 9, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## Project Structure

```text
MealBridge/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/api.js       # Centralized Axios instance + auth interceptors
│   │   ├── components/      # Sidebar, Navbar, StatCard, ProtectedRoute,
│   │   │                    # FeedbackBanner, RequestModal, SearchFilterBar,
│   │   │                    # PaginationControls, AnalyticsCharts, LoadingSkeleton
│   │   ├── pages/           # Home, Dashboard, NGODashboard, Donations,
│   │   │                    # NGOAvailableDonations, AddDonation, DonationDetails,
│   │   │                    # DonorRequests, NGORequests, ImpactAnalytics,
│   │   │                    # Profile, DonorLogin, DonorRegister, NGOLogin,
│   │   │                    # NGORegister, NotFound
│   │   ├── utils/           # auth.js (JWT helpers), dateUtils.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── server/                  # Express + Mongoose backend
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Donor.js
│   │   ├── NGO.js
│   │   ├── Donation.js
│   │   └── DonationRequest.js
│   ├── routes/
│   │   ├── donorRoutes.js
│   │   ├── ngoRoutes.js
│   │   ├── donationRoutes.js
│   │   ├── requestRoutes.js
│   │   └── analyticsRoutes.js
│   ├── utils/
│   │   └── expiryHelper.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── render.yaml
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 20+ and npm
- MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the repository
```bash
git clone https://github.com/jaiswalranjana/MealBridge.git
cd MealBridge
```

### 2. Configure and run the backend
```bash
cd server
npm install
cp .env.example .env
```
Fill in `server/.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```
Start the backend:
```bash
npm run dev
```

### 3. Configure and run the frontend
Open a second terminal:
```bash
cd client
npm install
cp .env.example .env
```
Fill in `client/.env`:
```env
VITE_API_URL=http://localhost:5000
```
Start the Vite dev server:
```bash
npm run dev
```

Visit `http://localhost:5173`.

---

## API Endpoints

### Donors (`/api/donors`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register a donor organization |
| `POST` | `/login` | Public | Authenticate donor & return JWT |
| `GET` | `/me` | Donor | Fetch current donor profile |
| `PATCH` | `/me` | Donor | Update current donor profile |

### NGOs (`/api/ngos`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | Public | Register an NGO account |
| `POST` | `/login` | Public | Authenticate NGO & return JWT |
| `GET` | `/me` | NGO | Fetch current NGO profile |
| `PATCH` | `/me` | NGO | Update current NGO profile |

### Donations (`/api/donations`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/` | Donor | Create a new donation |
| `GET` | `/` | Public | General feed (non-sensitive donor info) |
| `GET` | `/mine` | Donor | Donor's own donations (supports search, filters, sort, pagination) |
| `GET` | `/available` | NGO | Non-expired open donations (supports search, filters, sort, pagination) |
| `GET` | `/:id` | Donor / NGO | Single donation details (role-scoped visibility) |
| `PATCH` | `/:id/complete` | Donor (owner) | Mark an `Accepted` donation & its request as `Completed` |
| `PATCH` | `/:id/status` | Donor (owner) | Update donation status (blocks reopening expired listings) |
| `DELETE` | `/:id` | Donor (owner) | Delete a donation owned by the caller |

### Donation Requests (`/api/requests`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/` | NGO | Create a pickup request for an open donation |
| `GET` | `/mine` | NGO | List requests submitted by the NGO |
| `PATCH` | `/:id/cancel` | NGO | Cancel own pending request |
| `GET` | `/received` | Donor | List incoming requests for the donor's donations |
| `PATCH` | `/:id/accept` | Donor | Atomically accept one request & close competing pending requests |
| `PATCH` | `/:id/reject` | Donor | Reject a pending request (restores donation to `Available` if none remain) |

### Analytics (`/api/analytics`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/donor-dashboard` | Donor | Donor KPIs, recent donations, and 6-hour expiry alerts |
| `GET` | `/ngo-dashboard` | NGO | NGO KPIs, recent requests, and urgent listings |
| `GET` | `/impact` | Donor / NGO | 6-month trends, food categories, and NGO participation |

---

## Deployment Guide

### Backend on Render
1. Push the repository to GitHub (confirm `.env` is **not** committed).
2. Create a new **Web Service** on Render (or use the included `render.yaml` blueprint).
3. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/`
4. Set environment variables in Render:
   - `MONGO_URI` — MongoDB Atlas URI
   - `JWT_SECRET` — strong random string
   - `CLIENT_URL` — your deployed Vercel URL (e.g. `https://mealbridge.vercel.app`)

### Frontend on Vercel
1. Import the GitHub repository into Vercel.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Set environment variable:
   - `VITE_API_URL` — your Render backend URL (no trailing slash)
4. `client/vercel.json` is already included to handle client-side SPA routing on refresh.

---

## Scripts

```bash
# Client
cd client && npm run dev     # Start dev server
cd client && npm run lint    # Run ESLint
cd client && npm run build   # Build production bundle

# Server
cd server && npm run dev     # Start backend with nodemon
cd server && npm start       # Start backend with Node
```

---

## Notes
- **No automated test suite** is included yet; all server modules are syntax-checked (`node --check`) and the frontend passes `npm run lint` and `npm run build`.
- **Legacy records:** If older MongoDB documents exist without a `donor` reference, they remain safely visible as `"Legacy Donor"` read-only entries and cannot be requested or modified until assigned.
