# Product

AMS & SON Billing. A phone-first billing app for a wholesale vegetable merchant
that replaces a carbon-copy paper slip book and delivers the finished bill to the
customer over WhatsApp.

## Platform

web

## Stack

- Frontend: Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4. Deployed to Vercel.
- Backend: Express 4 + Mongoose 8 + Zod, ESM, deployed as a Vercel serverless function.
- Database: MongoDB Atlas (`ams_billing`), eu-region free tier.
- Bill rendering: `@napi-rs/canvas` draws a PNG server-side with bundled Noto Sans.
- Delivery: Meta WhatsApp Cloud API. The PNG is uploaded to `/media` and sent by `media_id`, so no public URL is needed.

## Users

One user: the shop owner, who also staffs the counter. Middle-aged, Tamil first
language, reads English numerals and short English labels fluently. Works one-handed
on a phone while weighing produce and talking to the customer. Not a software user
by habit; the paper book is the thing being replaced, so the app has to be at least
as fast as writing a line by hand.

## Product Purpose

Record a sale and get it to the customer before they leave the counter. Everything
else (history, re-sending, search) exists to answer "what did I charge them last time".

## Positioning

Not a general accounting package and not a GST/invoicing suite. It is one shop's
slip book, continued on a phone. No multi-user, no inventory, no payments.

## Operating Context

- Used standing at K-1, T.K. Market, Coimbatore, under market roofing and in daylight; the screen is often in bright ambient light.
- One hand on the phone, often wet or dusty. Interruptions are constant.
- Network is mobile data and sometimes poor; a send can fail for reasons outside the app.
- Peak use is a burst of bills in the early-morning trading hours, not steady all-day use.

## Capabilities and Constraints

- Bill numbers continue the paper book: the last printed slip was No. 3454, so the first app bill is 3455. Numbers come from an atomic MongoDB counter and must never collide or repeat.
- Money is never trusted from the client. The server recomputes every row as rate x kg and sums the total.
- Amounts display with Indian digit grouping (lakh/crore): 537906 reads as 5,37,906.
- WhatsApp free-form image messages only reach a customer inside the 24-hour window that opens when they message the shop. Business-initiated bills need an approved media template.
- Meta access tokens from the API Setup page expire after 24 hours; the shop currently re-deploys daily rather than using a permanent System User token, and has accepted that trade-off.
- Deployment is two separate Vercel projects on different origins, so the API is cross-origin from the browser.

## Brand Commitments

- The shop's own name block, as printed on the slip: AMS & SON / VEGETABLE MERCHANT / K-1, T.K.Market, Coimbatore -1. / phones 98430 81895 and 99438 50350.
- The rendered bill image is the customer-facing artifact and already mirrors the paper slip's four columns: Rate, Particulars, K.g, Amount. The screen must agree with it, not diverge from it.

## Evidence on Hand

- A photograph of the real paper bill (slip No. 3454, dated 21-11-26), which is the source for the column order, the wording, and the shop's name block.
- A working server-side renderer whose output has been visually checked against that photograph.
- Four real bills already stored in Atlas from the owner's own use.

## Product Principles

- Entry speed beats everything. A row should cost no more keystrokes than the paper line it replaces.
- Never lose a bill because a send failed. Save and number first, deliver second, and show the delivery truth afterwards.
- Say what actually went wrong. Meta and Mongo failures get named in the shop's language, not as a generic error.
- Figures are the content. Nothing in the interface should compete with them for attention.

## Accessibility & Inclusion

- Daylight readability is the governing constraint: high contrast, no low-contrast grey-on-white secondary text.
- Touch targets sized for a thumb in motion, minimum 44px on primary controls.
- Numeric fields raise a numeric keypad; the passcode entry needs no keyboard at all.
- Labels stay short and literal so they survive being read quickly in a second language.
