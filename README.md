# Bubu & Dudu: Our World Together

A real-time multiplayer couple's browser game built with **React, TypeScript, Tailwind CSS, HTML5 Canvas, WebRTC, and Supabase**.

## Features
- **Login & Cloud Progress**: Supabase Auth (Email/Password) + Postgres persistence for hearts, stars, coins, vehicle distances, and mission completions (plus Quick Guest mode).
- **Mode 1 — Free Roaming**: Explore 4 interconnected biomes: *Sakura Meadow*, *Sunset Coast*, *Emerald Lake*, and *Mountain Skyway*.
- **Mode 2 — Fun Co-op Missions**:
  - *Boba & Strawberry Picnic*
  - *Sunset Coastal Road Trip*
  - *Lantern Lake Boat Ride*
  - *Cloud-9 Plane Journey*
- **Shared Vehicles**: Ride side-by-side in the **Bubu Roadster (Car)**, **Swan Love Boat**, and **Sky Bear Plane**.
- **Real-Time Communication**: Live text chat with in-world speech bubbles, quick stickers, and peer-to-peer **WebRTC Voice Talk**.
- **PC & Mobile Ready**: Keyboard (`WASD` / `Arrows`, `E` Ride/Exit, `Space` Hug) and touch virtual joystick + action buttons.

## Local Development
```bash
npm install
npm run dev
```

## Deployment (Vercel / Netlify)
1. Push this repository to GitHub.
2. Import the repo into **Vercel** or **Netlify**.
3. Add environment variables in your hosting dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. In **Supabase Dashboard → Authentication → URL Configuration**, add your deployed site URL to **Site URL** and **Redirect URLs**.
