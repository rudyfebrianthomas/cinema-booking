# Framehouse

Framehouse is a cinema booking demo built with Expo and React Native for Android, iOS, and the web. The Movies page loads anime films from Jikan-Edge. Bookings use simulated Jakarta showtimes.

## Features

- **Home** features a film and links directly to booking or the full catalogue.
- **Movies** lets you browse released and upcoming anime films, search by title or genre, and load more results. If the catalogue is unavailable, the page offers a retry and shows matching local demo films.
- **Booking** lets you choose a date, cinema, and showtime, then tap available seats and see the running total in rupiah.
- **Confirmation** shows the selected seats and session details. Confirmed seats stay taken for that show until the app session restarts.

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

The Movies page uses the public [Jikan-Edge API](https://jikan.lucashdo.com/docs) and works without an API key. Jikan's maintainer [ended the original hosted service in October 2026](https://github.com/jikan-me/jikan-rest/issues/613). To connect your own Jikan instance, set `EXPO_PUBLIC_JIKAN_BASE_URL` in `.env.local` to the public base URL ending in `/v4`, then restart Expo.

| Source | What it provides | Access |
| --- | --- | --- |
| [Jikan-Edge](https://jikan.lucashdo.com/docs) | Anime films and posters from MyAnimeList for the Movies page | Public API |
| [TMDB](https://developer.themoviedb.org/docs/faq) | Movie metadata, posters, and [country-level release data](https://developer.themoviedb.org/docs/region-support) | Free for non-commercial use with attribution. Commercial projects require a license. |
| [MovieGlu](https://movieglu.com/contact-general/) | Cinema showtimes and links to the cinema’s booking site. Seat selection and payment happen with the cinema. | Sandbox and limited evaluation access. Confirm live Indonesian coverage before integrating. |
| [Cinema XXI and TIX ID](https://www.tix.id/faq/pemesanan/bagaimana-cara-memesan-tiket/) | Live seat selection and ticket sales in their own booking flow | Check with the cinema or ticketing provider about partner access for seat inventory and reservation. |

The demo simulates availability locally and collects no payment. A live booking flow needs a cinema partner for inventory and a server to hold and confirm each reservation.

## Project Structure

```text
cinema-booking/
├── assets/movies/          # Bundled demo artwork
├── src/
│   ├── app/                # Expo Router screens and layout
│   ├── components/         # Navigation, catalogue, and booking UI
│   ├── constants/theme.ts  # Colors and layout
│   ├── data/               # Fictional movies, cinemas, and seat layout
│   ├── hooks/              # Movie requests and in-memory demo reservations
│   └── lib/                # Jikan client, movie metadata, and showtimes
├── app.json                # Expo app configuration
└── package.json            # npm dependencies and scripts
```

## Artwork

The demo uses Unsplash photos for fictional films. [Dunes](https://unsplash.com/photos/43LJpU6ucIc), [night street](https://unsplash.com/photos/aPktZUlY128), [freediver](https://unsplash.com/photos/DbYga9Ot9sU), [cabin](https://unsplash.com/photos/nZn6i7qnH0w), [astronaut](https://unsplash.com/photos/kvHhSroTNPY), and [sunrise](https://unsplash.com/photos/jc-EBTi9sHU).

## License

The Expo starter template is distributed under the MIT license. See [LICENSE](LICENSE).
