# CivicResolve

Civic issue reporting and resolution for citizens, administrators and field workers.
London Metropolitan University final year project (CS6P05NT), Ronak Adhikari.

- `server/`: REST API (Node.js, Express, TypeScript, MongoDB with Mongoose)
- `mobile/`: the app (React Native, Expo Router, TypeScript)

## Run it for the first time

You need Node.js 22.13 or newer, a free MongoDB Atlas cluster, and the Expo Go app on an Android phone.

### 1. Database

In [MongoDB Atlas](https://www.mongodb.com/atlas), create a free cluster and a database user. Under
**Network Access**, add your current IP address. Then choose **Connect > Drivers** and copy the
connection string.

### 2. API (first terminal)

```
cd server
npm install
npm run setup
```

Open `server/.env` and set `MONGODB_URI` to your connection string. Put your database password in it, and
add `/civicresolve` before the `?`:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/civicresolve?retryWrites=true&w=majority
```

If the password contains symbols such as `@` or `#`, URL-encode them, or use only letters and numbers.

```
npm run seed
npm run dev
```

Open http://localhost:4000/api/health. It should show `{"ok":true}`.

### 3. App (second terminal)

```
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. The phone and computer must be on the same Wi-Fi. Press `w` to open the
app in a browser instead.

### 4. Demo accounts

`npm run seed` creates `citizen@example.com`, `admin@example.com` and `worker@example.com`.
Their password is `SEED_PASSWORD` in `server/.env`.

## If something goes wrong

| Problem | Try |
| --- | --- |
| `querySrv ECONNREFUSED` | Your network blocks DNS lookups. Try a phone hotspot |
| "Could not connect to MongoDB" | Check the password in `MONGODB_URI`, and Network Access in Atlas |
| "Cannot reach the server" on the phone | Same Wi-Fi? Allow Node.js through Windows Firewall, port 4000 |
| Works on `w` but not with `--tunnel` | Set `EXPO_PUBLIC_API_URL` in `mobile/.env` |
| Expo Go says the project is incompatible | Update Expo Go to the newest version |

## API so far

| Method | Path | Who | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | anyone | Is the API running? |
| GET | `/api/public/overview` | anyone | Counts and approximate locations for the home page |
| POST | `/api/auth/register` | anyone | Create a **citizen** account |
| POST | `/api/auth/login` | anyone | Sign in |
| GET | `/api/auth/me` | signed in | Current user |
| GET | `/api/users?role=worker` | admin | List users |
| POST | `/api/users` | admin | Create a user with any role |
| POST | `/api/issues` | citizen | Report an issue (form data, up to 3 photos of 8 MB) |
| GET | `/api/issues/mine` | citizen | The citizen's own reports |
| GET | `/api/issues/:id` | reporter, admin | One report |

The map page is at `/map/map.html` and locally stored photos are at `/uploads/`.

Errors always look like `{ "error": "message", "fields": { "email": "message" } }`.

## Design decisions

- **Only citizens can sign up.** An admin creates staff accounts, so nobody can make themselves an admin.
- **Roles are checked on the server.** The app hides screens, but `requireRole()` is the real protection.
- **The role is not stored in the token.** It is read from the database on each request, so deactivating
  someone works immediately.
- **Being offline does not sign you out.** Only a rejected token does. Field workers need this.

- **A report cannot be saved twice.** The phone gives each report an id (`clientId`). If the connection drops
  and the citizen presses Submit again, the server returns the first copy.
- **Photos are checked by content**, not by file name, and are stored outside the database.
- **The map is a Leaflet + OpenStreetMap page in a WebView.** It needs no API key and works in Expo Go.
- **Categories are fixed in the code** (`server/src/models/Issue.ts`, `mobile/src/lib/issues.ts`), so update the
  ER diagram, or move them to a collection if admins need to edit them.
- **All colours and fonts are in `mobile/src/lib/theme.ts`.**

## Photo storage

Without any setup, photos are saved in `server/uploads` on your computer. To use Cloudinary, put its
"API environment variable" in `server/.env` as `CLOUDINARY_URL=cloudinary://...` and restart the server.
Anyone who has a photo's full address can open it, so do not treat photos as private.

## Tests

```
cd server
npm test
npm run typecheck
```

The first test run downloads a temporary MongoDB, so it needs internet and takes a few minutes.
