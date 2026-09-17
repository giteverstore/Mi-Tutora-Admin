# Mi Tutora Admin

Admin dashboard for the Mi Tutora platform — React 19 + Vite + MUI.

```bash
npm install
npm run dev
```

## Provision a Firebase admin

The dashboard authorizes Firebase Authentication users through the custom claim
`adminRole`. To grant full dashboard access, first copy the user's UID from
**Firebase Console > Authentication > Users**.

Download a service-account key from **Firebase Console > Project settings >
Service accounts > Generate new private key**, save it outside this repository,
and set Application Default Credentials in PowerShell:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\secure\service-account.json"
npm run set-admin-role -- --uid "FIREBASE_AUTH_UID"
```

The script also supports looking up the UID by email:

```powershell
npm run set-admin-role -- --email "admin@mitutora.in"
```

It preserves existing custom claims, adds `adminRole: "SUPER_ADMIN"`, and prints
the saved claims. Do not place the key in this repository. After provisioning,
sign out of the dashboard and sign back in so Firebase issues a fresh ID token.

See [ADMIN_PROJECT_SETUP.md](./ADMIN_PROJECT_SETUP.md) for project structure,
dependencies, and implementation phases, and [docs/SUMMARY.md](./docs/SUMMARY.md)
for what's been built so far.
