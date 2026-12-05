# Apartae

Apartae is a modern shortlet and accommodation marketplace being built for Lagos, Nigeria.

## Stack

- Next.js App Router
- JavaScript
- Tailwind CSS
- Firebase Authentication and Cloud Firestore
- Firebase Admin SDK
- ImageKit
- Lucide React
- Framer Motion
- Zustand
- Zod
- date-fns

## Install

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Project structure

- `src/app`: App Router pages, layouts, and thin API route handlers
- `src/components`: Reusable UI and feature components
- `src/lib/firebase`: Optional client and server Firebase initialization
- `src/lib/imagekit`: Optional ImageKit server and client configuration
- `src/lib/validations`: Zod schemas
- `src/lib/utils`: Shared utility functions
- `src/services`: Database and external-service operations
- `src/hooks`: Reusable React hooks
- `src/constants`: Shared application constants
- `src/config`: Environment and application configuration
- `src/styles`: Additional modular styles
- `public`: Static images, icons, and branding assets

## Firebase setup

1. Create a Firebase project.
2. Add a Web app and enable Authentication and Cloud Firestore.
3. Add the Web app values to `NEXT_PUBLIC_FIREBASE_*` variables.
4. Create a Firebase service account for server operations.
5. Add `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` to `.env.local`.

Use Firebase Admin only in server components, server actions, and API routes. Never expose Admin credentials through `NEXT_PUBLIC_*` variables.

## ImageKit setup

1. Create an ImageKit account and an image origin/media library.
2. Add the public key and URL endpoint to `NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY` and `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`.
3. Add the private key to `IMAGEKIT_PRIVATE_KEY`.

Private keys must remain server-only. The project deliberately starts without credentials and leaves integrations inactive until configured.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```
