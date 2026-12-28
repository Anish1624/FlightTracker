# Flight Track India

A mobile-first flight status web app for Indian travellers, inspired by *Where Is My Train*. Check live flight status, delays in **IST**, terminal/gate info, and inbound aircraft status from home before heading to the airport....

---

## Folder Structure

```text
flight-track-india/
├── .gitignore
├── README.md
├── server/                 # Node.js + Express backend proxy (keeps your API key secret)
│   ├── .env.example
│   ├── .env
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── config/config.js
│       ├── routes/flightRoutes.js
│       ├── controllers/flightController.js
│       ├── services/flightService.js
│       ├── middleware/errorHandler.js
│       └── utils/
│           ├── cache.js
│           ├── airports.js
│           ├── demoData.js
│           └── formatFlight.js
└── client/                 # React + Vite + Tailwind CSS frontend
    ├── .env.example
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── data/airports.js
        ├── hooks/useFlights.js
        ├── services/api.js
        ├── utils/formatTime.js
        ├── components/
        │   ├── Navbar.jsx
        │   ├── SearchTabs.jsx
        │   ├── AirportAutocomplete.jsx
        │   ├── FlightList.jsx
        │   ├── FlightDetail.jsx
        │   └── MyFlights.jsx
        └── pages/
            ├── Home.jsx
            ├── FlightTracking.jsx
            └── MyFlightsPage.jsx
```

---

## How to Get Your Free AirLabs API Key

This app uses **AirLabs API v9** (1,000 free requests/month, no credit card required):

1. Go to [https://airlabs.co/](https://airlabs.co/) and create a free account.
2. Open your dashboard and copy your **API Key**.
3. Open `server/.env` (if you don't have one, copy `server/.env.example` to `server/.env`).
4. Paste your key and turn off demo mode:
   ```env
   AIRLABS_API_KEY=paste_your_real_key_here
   DEMO_MODE=false
   ```

> **Note on AirLabs Free-Tier Limits:**
> - **Live window:** AirLabs' `/schedules` endpoint shows today's live departures/arrivals (roughly up to 10 hours ahead, max 50 results per request). Searching past dates or far-future dates may return no results.
> - **Inbound aircraft check:** AirLabs' free tier can check whether a tail number (`reg_number`) is *currently airborne* on an incoming leg via `/flights?reg_number=...`, but does not include completed earlier flights from earlier in the day.
> - **Quota protection:** Our backend caches responses in memory for **90 seconds** (`CACHE_TTL_SECONDS=90`) so repeat checks don't burn through your monthly 1,000 requests.

---

## How to Run Locally (Beginner Terminal Guide)

You will open **two terminals** side by side — one for the backend (`server`) and one for the frontend (`client`).

### Terminal 1 — Start the Backend Server

1. Move into the `server` folder (`cd` = change directory):
   ```powershell
   cd server
   ```
2. Install dependencies (only needed the first time):
   ```powershell
   npm install
   ```
3. Start the server:
   ```powershell
   npm run dev
   ```
   You should see: `Flight Track India server listening on http://localhost:5000`.

### Terminal 2 — Start the Frontend App

1. Open a second terminal in the main project folder, then move into `client`:
   ```powershell
   cd client
   ```
2. Install dependencies (only needed the first time):
   ```powershell
   npm install
   ```
3. Start the React app:
   ```powershell
   npm run dev
   ```
4. Open the URL shown in the terminal (usually `http://localhost:5173`) in your browser!

> **Tip:** To stop either server at any time, click in its terminal and press `Ctrl + C`.

---

## Features Built

- **Search by Flight Number** (e.g. `6E 2045`, `AI 865`) or **By Route** (`DEL → BOM`) with Indian airport autocomplete (city, airport name, or IATA code).
- **Clear Status Colours:** Green for *On Time / Landed*, Orange for *Delayed* (with delay in minutes), Red for *Cancelled*, Blue for *Departed*.
- **IST Timestamps:** Scheduled vs. estimated/actual departure and arrival times formatted in Indian Standard Time.
- **Terminal, Gate & Baggage Belt** displayed when available, with safe fallbacks (`TBA`) when missing.
- **Inbound Aircraft Check:** Checks if the assigned aircraft is currently delayed on its incoming flight.
- **Auto-Refresh:** Automatically refreshes every 2 minutes while a flight page is open.
- **My Flights:** Bookmark flights in `localStorage` so they stay saved on your device.

---

## Next Steps (Future Roadmap)

- **Deployment:**
  - Deploy `/server` to **Render** as a Node Web Service (set `AIRLABS_API_KEY`, `DEMO_MODE=false`, and `CLIENT_ORIGIN=https://your-app.vercel.app`).
  - Deploy `/client` to **Vercel** (set Root Directory to `client` and `VITE_API_BASE_URL=https://your-server.onrender.com`).
- **Push Alerts / WhatsApp & SMS:** Background cron job checking saved flights and sending alerts via Web Push, Twilio (SMS), or WhatsApp Cloud API when a flight gets delayed or gate changes.
- **"Leave for the Airport Now" Suggestions:** Combine live flight status with Google Maps / MapmyIndia road traffic from the traveller's home to the terminal plus DigiYatra/security buffer time.
- **Delay Prediction:** Track historical route + weather + inbound rotation patterns to estimate delay risk hours before the airline updates the board.
- **User Accounts:** Optional login (e.g. phone OTP or Google) to sync *My Flights* across devices.
