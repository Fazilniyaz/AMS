# AMS Billing - Frontend

Next.js app for entering a bill and sending it on WhatsApp. Talks to
[`AMSBillingBE`](../AMSBillingBE).

## Quick start

```bash
npm install
cp .env.local.example .env.local   # point at the backend
npm run dev                        # http://localhost:3000
```

The backend must be running too, or every screen shows "the billing server is
not reachable".

## Screens

| Route        | What it does                                                        |
| ------------ | ------------------------------------------------------------------- |
| `/`          | New bill: date, customer, rows of Rate / Particulars / Kg / Amount.  |
| `/bills`     | History with search by bill no, name, phone or item, and a status filter. |
| `/bills/:id` | The rendered bill, plus send or re-send with a correctable number.   |

Amount fills itself in as `Rate x Kg`; type over it when a row was priced some
other way. **Preview** renders the real image before a bill number is used up.
Enter on the last Amount field adds a row, so a whole bill can be keyed without
touching the mouse.

## Environment

| Variable                   | Meaning                                              |
| -------------------------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL. No trailing slash.                  |

It is read in the browser, so it is public by design - never put a secret in a
`NEXT_PUBLIC_*` variable.

## Deploying to Vercel

Import this folder as its own Vercel project with **Root Directory =
`AMSBillingFe`**. Set `NEXT_PUBLIC_API_BASE_URL` to the backend's deployed URL,
then add this app's URL to `CORS_ORIGINS` on the backend.

`NEXT_PUBLIC_*` values are baked in at build time, so after changing it you must
redeploy - restarting is not enough.
