# Roami — Discover Berlin

A mobile-first discovery app for exploring Berlin's cafés, restaurants, bars, parks, and events — organized by neighborhood (Kiez) and filtered by vibe.

Built with **React Native + Expo**, written in **TypeScript**, styled with a custom theme system that supports dark and light mode.

![Roami screenshot](https://via.placeholder.com/1200x600/0C0C0C/C8F05A?text=Roami+%E2%80%94+Berlin+Discover)

## What it does

- **Browse by category** — Cafés ☕ · Restaurants 🍽️ · Bars 🍸 · Parks 🌳
- **Focus by Kiez** — Mitte · Kreuzberg · Neukölln · Prenzlauer Berg · Friedrichshain · Charlottenburg · Schöneberg · Wedding
- **Filter by vibe** — Late Night · Biergarten · Work Friendly · Live Music · Outdoor · Rooftop · Party Mode · Brunch Spot
- **See what's on tonight** — curated Berlin events (concerts, clubs, markets, sports, theater)
- **Save favorites** — build your personal Berlin list
- **Dark / light mode** — one-tap toggle

## Tech stack

- **React Native** with **Expo Router** (file-based routing)
- **TypeScript** end-to-end
- **Google Places API (New)** for real-time café/restaurant/bar/park data
- **expo-image** for performant, cached image loading
- **expo-location** for geolocation
- Clean file structure: `/lib` for data & types, `/hooks` for state, `/app` for screens, styles co-located per screen

## Architecture highlights

- **Theme system** built on React Context — a single `useAppTheme()` hook powers every colored surface in the app
- **Generated StyleSheets** — `makeStyles(colors)` pattern keeps styles typed and theme-reactive without runtime overhead
- **Pluggable data layer** — swap Google Places for any other geo API by implementing one function in `lib/cafes-api.ts`
- **Category + vibe + neighborhood filtering** — three orthogonal filter dimensions applied client-side over the same result set

## Run it locally

```bash
git clone https://github.com/nadaelhaddad23/berlin-discover.git
cd berlin-discover
npm install
cp .env.example .env    # fill in your Google Places API key
npx expo start
```

Scan the QR code with the **Expo Go** app on your phone (iOS App Store / Android Play Store).

## Roadmap

- [ ] Map view with pins per Kiez
- [ ] User-generated vibe tags (community curation)
- [ ] Trip planner — build a day of Berlin spots
- [ ] German + English UI toggle

## Credits

Place data by [Google Places API](https://developers.google.com/maps/documentation/places/web-service/overview). Event curation hand-picked from real Berlin venues. Fallback imagery from [Unsplash](https://unsplash.com).

---

Built by [Nada El Haddad](https://github.com/nadaelhaddad23).
