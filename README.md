# GaonLoop (frontend demo)

React + Vite + React Router. No backend: all data lives in `localStorage`.

## Run
```
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Demo accounts (Login page has click-to-fill buttons)
| Role | Email | Password | Can do |
|---|---|---|---|
| Admin | admin@gaonloop.in | admin123 | everything: master data CRUD, users and roles, reset demo |
| Moderator | mod@gaonloop.in | mod123 | add / edit / approve / reject (no delete, no user management) |
| Business | business@gaonloop.in | biz123 | post jobs, requests, listings (need approval) |
| Villager | villager@gaonloop.in | user123 | post requests, save, apply (needs approval) |

Sign up creates a Villager. Admin portal: `/admin`, `/admin/listings`, `/admin/users`.

## Images
Generated SVGs are in `public/images/`. Replace any file with a real photo using the same name
(change the extension handling in `components/common/SmartImg.jsx` if you use .jpg).

## Structure
`components/common` shared UI, `components/layout` header/footer/nav, `components/home` homepage sections,
`components/listings` cards and modals, `components/admin` admin shell, `pages/` route pages,
`data/seed.js` master data and accounts, `context/AppContext.jsx` state (theme, language, auth, CRUD), `i18n.js` translations.

Auth, payments, SMS and notifications are simulated only.
