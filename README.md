# Framehouse

Framehouse is a cinema booking demo built with Expo and React Native for Android, iOS, and the web. Film listings, titles, and posters come from Jikan-Edge. Bookings use simulated Jakarta showtimes.

## Features

- **Home** highlights recent anime releases with a manually controlled poster carousel and links to booking or the full catalogue.
- **Movies** lets you browse released and upcoming anime films, search by title or genre, and load more results. The page offers a retry when the catalogue is unavailable.
- **Booking** lets you change the date, cinema, and showtime, then pick seats in the full map or in a larger row-by-row view on phones. The running total appears in rupiah.
- **Confirmation** shows the selected seats and session details. Confirmed seats stay taken for that show until the app session restarts.
- **Phone layout** provides bottom navigation, larger tap targets, and press and transition feedback that respects the system’s reduced-motion setting.

## Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| App framework | Expo SDK 58 | Development and platform tooling |
| UI | React 19 and React Native 0.88 | Shared app components |
| Routing | Expo Router | Home, movies, and film-specific booking routes |
| Web | React Native Web | Browser preview |
| Language | TypeScript 6 | Static type checking |

## Getting Started

Use Node.js 24 LTS and npm.

```bash
npm ci
npm start
```

Scan the QR code from a phone on the same network using a compatible version of Expo Go. For browser preview, use `npm run web`.

## Scripts

```bash
npm start          # Start the Expo development server
npm run android    # Open the app on Android
npm run ios        # Open the iOS Simulator on macOS
npm run web        # Open the app in a browser
```

## Cinema Data and Booking APIs

Home, Movies, and booking details use the public [Jikan-Edge API](https://jikan.lucashdo.com/docs) without an API key. Jikan's maintainer [ended the original hosted service in October 2026](https://github.com/jikan-me/jikan-rest/issues/613). To connect your own Jikan instance, set `EXPO_PUBLIC_JIKAN_BASE_URL` in `.env.local` to the public base URL ending in `/v4`, then restart Expo.

| Source | What it provides | Access |
| --- | --- | --- |
| [Jikan-Edge](https://jikan.lucashdo.com/docs) | Anime films and posters from MyAnimeList | Public API |
| [TMDB](https://developer.themoviedb.org/docs/faq) | Movie metadata, posters, and [country-level release data](https://developer.themoviedb.org/docs/region-support) | Free for non-commercial use with attribution. Commercial projects require a license. |
| [MovieGlu](https://movieglu.com/contact-general/) | Cinema showtimes and links to the cinema’s booking site. Seat selection and payment happen with the cinema. | Sandbox and limited evaluation access. Confirm live Indonesian coverage before integrating. |
| [Cinema XXI and TIX ID](https://www.tix.id/faq/pemesanan/bagaimana-cara-memesan-tiket/) | Live seat selection and ticket sales in their own booking flow | Check with the cinema or ticketing provider about partner access for seat inventory and reservation. |

The demo simulates availability locally and collects no payment. A live booking flow needs a cinema partner for inventory and a server to hold and confirm each reservation.

## Project Structure

```text
cinema-booking/
├── assets/                 # App icons and splash artwork
├── src/
│   ├── app/                # Expo Router screens and layout
│   ├── components/         # Navigation, catalogue, and booking UI
│   ├── constants/theme.ts  # Colors and layout
│   ├── data/               # Movie types and simulated cinemas and seats
│   ├── hooks/              # Movie requests and in-memory demo reservations
│   └── lib/                # Jikan client, movie metadata, and showtimes
├── app.json                # Expo app configuration
└── package.json            # npm dependencies and scripts
```

## License

The Expo starter template is distributed under the MIT license. See [LICENSE](LICENSE).
