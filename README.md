# 3D Wetter

A 3D weather app for Germany. Pick a city or use your GPS position, and the app shows the
48-hour forecast of the German Weather Service (DWD) as a 3D scene: clouds, rain, snow, fog,
wind and daylight change as you move along a timeline.

The user interface is in German. Code, identifiers and comments are in English.

Portfolio exam project for the module "Web-Programmierung" (DHBW).

## Features

- **Landing page** that explains the app, with a list of all 52 cities and a
  "use my location" button
- **Weather view** with a full-screen 3D globe (CesiumJS), a panel with all values of the
  selected hour, and a 48-hour timeline with a temperature and precipitation chart
- **Playback**: the timeline can run like a film (1×, 2×, 4×); values are interpolated between
  the forecast hours, so the 3D weather changes gradually
- **Weather effects**: three cloud layers, rain and snow particles, fog, a darker sky under
  cloud and rain, lightning flashes in thunderstorms, a wind arrow, real day and night
- **Shareable URLs**: the location is stored in the URL (`/weather?city=mannheim`)
- Works on desktop and mobile, with loading and error states for every request

## Getting started

Requirements: [Node.js](https://nodejs.org/) 20.19 or newer (22.12 or newer is recommended).

```bash
git clone <repository-url>
cd 3DWeather
npm install
npm run dev
```

Then open the address that Vite prints (normally <http://localhost:5173>).

The app starts and works without any configuration. The weather data needs no API key.
