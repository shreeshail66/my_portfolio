# Shreeshail S Sangolge — 3D Developer Portfolio

Interactive 3D developer portfolio built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Three.js**, **GSAP**, and **Express**.

## Features

- Interactive 3D human character with a glossy royal-purple no-logo cap, spring physics, and smooth cursor tracking.
- Kinetic marquee preloader and masked top-down scroll-triggered headings.
- Sparking scroll-progress timeline for education and milestones.
- Interactive 3D mechanical skill keyboard (`keycaps.glb`) with your 16 resume skills, real SVG logos, drag-to-tilt camera, and keyboard click MP3 sound effect.
- Direct downloadable PDF resume modal and updated GitHub & LeetCode links.
- Validated Express backend route (`POST /api/contact`) forwarding contact messages to Gmail via Web3Forms.

## Prerequisites

- **Node.js** `22.x` or newer (with `npm`)

## Installation & Local Setup

1. **Extract the ZIP file** and open a terminal inside the project folder.
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and add your Web3Forms key so the contact form delivers messages to your Gmail:
   ```env
   WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## Production Build & Run

```bash
npm run build
NODE_ENV=production npm start
```

The production server serves the built frontend from `dist/` and handles `POST /api/contact` on port `3000` (or the `PORT` environment variable).

## Scripts

- `npm run dev` — Starts the Express + Vite development server on port `3000`
- `npm run build` — Builds the frontend bundle to `dist/`
- `npm run start` — Runs the production Express server (`node server.ts`)
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`)
