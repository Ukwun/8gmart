# 8G Mart Firebase setup

## Local setup

1. Create or select the Firebase development project.
2. Enable Email/Password authentication.
3. Create the Firestore database and Storage bucket.
4. Copy `.env.example` to `.env.local` and fill in the Firebase Web App values.
5. Put Firebase Admin credentials only in the server-only variables in `.env.local`.
6. Run the Firebase Emulator Suite when developing locally.

The app does not deploy functions, rules, indexes, or billing changes automatically.

## Emulator workflow

Install the Firebase CLI outside this application if it is not already installed, then run:

```bash
firebase emulators:start
```

For safe sample data:

```bash
FIREBASE_SEED_MODE=development FIREBASE_USE_EMULATORS=true npm run seed:dev
```

The seed script refuses production mode, refuses non-emulator mode, creates no supplier or sales records, and marks each record as a development sample.

## Rules and indexes

Review and deploy deliberately:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

This repository does not run that command automatically.

## Admin authorization

Admin writes require either the `admin: true` custom claim or an active `adminUsers/{uid}` document. Custom claims should be assigned only by a trusted Admin SDK process. The browser cannot grant itself an admin role.

## Secrets

Never commit `.env.local`, service-account JSON, private keys, Paystack secrets, supplier credentials, or Admin SDK credentials. `NEXT_PUBLIC_*` values are browser-visible Firebase Web App configuration only.
