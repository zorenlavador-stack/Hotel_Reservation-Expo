# Grand Stay — Hotel Reservation Mobile App

A React Native (Expo) app for browsing hotel rooms, reserving stays and managing bookings. It gets its data from a Laravel REST API.

## Features

- Register, log in and log out
- Home screen with a featured room and shortcuts
- Room search and filtering (Standard, Deluxe, Luxury)
- Room details
- Reservation with a date picker, optional services and a review step
- Booking list and booking details
- Payment by Cash, Card or GCash (demo only, no real money is charged)
- Reservation cancellation, when the API allows it
- Profile screen

## Tech stack

| Part | Technology |
|---|---|
| App | React Native, Expo, TypeScript, Expo Router |
| API | Laravel REST API (`/api/v1`) |
| Database | MySQL |

## Requirements

- Node.js (LTS) and npm
- PHP, Composer and MySQL
- The Laravel backend project

## Setup

### 1. Start the API

In the Laravel project folder, with the database set in `.env`:

```bash
composer install
php artisan migrate
php artisan serve
```

The API runs at `http://127.0.0.1:8000`.

### 2. Start the app

In the app folder:

```bash
npm install
npx expo start
```

Press `w` to open the app in a web browser.

### 3. API address

The address is set in `lib/config.ts`:

```ts
export const API_URL = 'http://127.0.0.1:8000/api/v1';
```

`127.0.0.1` only works on the computer running Laravel. To test on a phone:

1. Connect the phone and computer to the same Wi-Fi.
2. Replace `127.0.0.1` with the computer's IP address, for example `http://192.168.1.5:8000/api/v1`.
3. Start Laravel with `php artisan serve --host=0.0.0.0`.

## Project structure

```text
app/
  _layout.tsx           Root layout and login guard
  login.tsx
  register.tsx
  (tabs)/
    _layout.tsx         Bottom tab bar
    index.tsx           Home
    rooms.tsx           Room list
    reservations.tsx    My Bookings
    profile.tsx
  rooms/[id].tsx        Room details
  reserve/[id].tsx      Reservation and review
  booking/[id].tsx      Booking details and cancellation
  payment/[id].tsx      Payment
components/             Shared UI (buttons, inputs, cards, date picker)
context/                Authentication
lib/                    API client, theme, types and helpers
```

## API endpoints used

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/rooms` | List and search rooms |
| GET | `/rooms/{room}` | Room details |
| GET | `/services` | Optional hotel services |
| GET | `/reservations` | The user's reservations |
| POST | `/reservations` | Create a reservation |
| POST | `/reservations/{id}/cancel` | Cancel a reservation |
| POST | `/reservations/{id}/payments` | Record a payment |

Creating a reservation and paying send an `Idempotency-Key` header to prevent duplicate submissions.

## Design

- Primary navy `#14213d` and gold `#d4a017`
- Playfair Display headings
- Colors, spacing and text styles are in `lib/theme.ts`
- The design guide is `designhotel.md`

## Troubleshooting

| Problem | What to do |
|---|---|
| Blank page or old code showing | Run `npx expo start -c` |
| `Unable to resolve "..."` | Install the package with `npx expo install <package>` |
| "Unmatched Route" | Check that file and folder names under `app/` match the structure above |
| "Cannot reach the server" | Make sure Laravel is running and `API_URL` is correct |
