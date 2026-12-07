# TripWise AI – AI-Powered Smart Travel Planning and Budget Optimization System

TripWise AI is a full-stack, India-first smart travel planning web application built for the BCA Final Year Project (Department of BCA, SSIBM, Tumkur University). It brings together interactive OpenStreetMap routing, nearby tourist attractions, stays, restaurants, transport options, live weather, an editable budget comparison engine (Own Vehicle vs Public Transport), and a Gemini AI itinerary & chat assistant.

---

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, Tailwind CSS (Poppins & Inter fonts)
- **Maps:** Leaflet & OpenStreetMap
- **Backend:** Next.js API Routes (`/api/geocode`, `/api/route`, `/api/places`, `/api/stays`, `/api/food`, `/api/transport`, `/api/rentals`, `/api/weather`, `/api/wiki`, `/api/itinerary`, `/api/chat`)
- **Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore (`users/{userId}/trips/{tripId}`)
- **External Free APIs:** OpenRouteService, Geoapify Places API, Open-Meteo (no key needed), Wikipedia REST API, Google Gemini API
- **Hosting:** Vercel (Free Plan)

---

## Local Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your free API keys in `.env.local`:
   - `OPENROUTESERVICE_API_KEY` — Free at https://openrouteservice.org/dev/#/signup
   - `GEOAPIFY_API_KEY` — Free at https://www.geoapify.com/
   - `GEMINI_API_KEY` — Free at https://aistudio.google.com/apikey
   - `NEXT_PUBLIC_FIREBASE_*` — Free Spark Plan at https://console.firebase.google.com/

   > **Demo Mode:** Even if you leave API keys blank, TripWise AI works immediately in clearly labelled Demo Mode (with live Open-Meteo weather, live Wikipedia photos, real budget calculations, and curated Indian destination data).

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Production build check:**
   ```bash
   npm run build
   npm start
   ```

---

## Deploying to Vercel (Public HTTPS URL)

1. Push this project folder to a new **GitHub** repository.
2. Log in to [https://vercel.com](https://vercel.com) with your GitHub account.
3. Click **Add New → Project** and import your GitHub repository.
4. Under **Environment Variables**, add the keys from `.env.example`.
5. Click **Deploy**. Vercel will generate your public `https://tripwise-ai-....vercel.app` URL.
6. In **Firebase Console → Authentication → Settings → Authorized domains**, add your new `.vercel.app` domain so Google Sign-In works in production.
7. Deploy `firestore.rules` in **Firebase Console → Firestore Database → Rules** so each user can access only their own saved trips.
