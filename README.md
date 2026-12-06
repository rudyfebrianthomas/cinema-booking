# Cinema Booking

Cinema Booking is an Expo and React Native starter for a cinema booking app. The project opens to a single TypeScript screen that you can preview on Android, iOS, or the web.

## Features

- A starter screen in `App.tsx` with an Expo-managed status bar.
- App icons and platform settings configured in `app.json`.

## Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| App framework | Expo SDK 58 | Development server, native modules, and app configuration |
| UI | React 19.3 and React Native 0.88 | Shared app components |
| Web | React Native Web | Runs the starter screen in a browser |
| Language | TypeScript 6 | Static type checking |
| Package manager | npm | Dependency installation and scripts |

## Getting Started

Use Node.js 24 LTS and npm.

```bash
npm ci
npm start
```

Scan the QR code with a compatible version of Expo Go on a phone connected to the same network. For iOS, scan it with the Camera app. On Android, use Expo Go's QR scanner.

## Scripts

```bash
npm start          # Start the Expo development server
npm run android    # Open the app on Android
npm run ios        # Open the iOS Simulator on macOS
npm run web        # Open the app in a browser
```

## Project Structure

```text
cinema-booking/
├── assets/        # App icons and splash artwork
├── App.tsx        # Starter screen
├── app.json       # Expo app configuration
├── index.ts       # App entry point
├── package.json  # Dependencies and npm scripts
└── tsconfig.json  # TypeScript settings
```

## License

The Expo starter template is distributed under the MIT license. See [LICENSE](LICENSE).
