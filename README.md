# I Have It

I Have It is a personal wardrobe decision app for the HackTheFashion Global '26 Styling & Wardrobe track. It helps a shopper preview a new garment on themselves, compare it with sample wardrobe pieces, build wearable outfit combinations, and estimate cost per wear before buying.

The app uses a responsive Next.js interface, a server-side Clothsy AI integration, an explicit upload and consent flow, a three-outfit planner, transparent decision logic, and optional preview ratings.

## Features

- Adult photo consent confirmation before every real try-on
- Image preview, replace, remove, drag-and-drop, and file validation
- Server-side Clothsy AI virtual try-on requests
- Demo mode when no valid API key is configured
- Honest loading, error, timeout, retry, and manual demo states
- Three editable outfit combinations
- Confirmable sample wardrobe ownership
- Buy / Wait / Skip-style decision summary
- Optional price and expected-wear cost-per-wear estimate
- Fit and color accuracy rating controls
- Accessible keyboard controls and responsive phone/desktop layouts
- Privacy copy clarifying that previews do not guarantee fit or accuracy

## Requirements

- Node.js 18 or newer
- npm
- A Clothsy AI API key for real try-on requests

No API key is needed to explore the app in demo mode.

## Install and run

Open PowerShell in the project:

```powershell
# From the I Have It repository root
cd frontend
npm install
npm install clothsy-ai
npm run dev
```

Then open:

```text
http://localhost:3000
```

To choose another port:

```powershell
npm run dev -- -p 3004
```

## Clothsy setup

Create a local environment file:

```powershell
Copy-Item .env.example .env.local
```

Open `.env.local` and set:

```text
CLOTHSY_API_KEY=clothsy_live_your_real_key
```

Keep the key in `.env.local`. Never put it in a React component, client JavaScript, a public URL, screenshots, or source control.

Next.js loads `.env.local` on the server and makes it available only to server code. The browser requests `/api/tryon`; it never receives the key.

Official Clothsy documentation:

- API introduction: https://clothsyai.fabricvton.com/docs/api/
- Sync endpoint: https://clothsyai.fabricvton.com/docs/api/endpoints/create-try-on-sync
- Errors and limits: https://clothsyai.fabricvton.com/docs/api/errors

The backend in `lib/clothsy.ts` uses the official `clothsy-ai` SDK and follows the current API contract:

1. Upload the person image as JPEG or PNG.
2. Upload the garment image as JPEG or PNG.
3. Start a synchronous try-on with an idempotency key.
4. Poll only if Clothsy returns a pending response.
5. Return the provider result URL and latency to the app.

Clothsy usage is 1 credit per completed try-on. Failed try-ons should be refunded according to Clothsy's documented behavior.

## Demo mode

Leave `CLOTHSY_API_KEY` empty or remove `.env.local` to run demo mode.

In demo mode:

- The app shows a clearly labeled full-body sample fashion photo.
- The selected garment appears as a separate reference card, not a simulated placement on the model.
- The full upload, outfit, wardrobe, decision, and rating interface remains usable.
- The app never presents demo output as a real Clothsy result.
- No live Clothsy credit is used.

If the key is invalid or the provider rejects a request, the app shows an error screen instead of silently entering demo mode. The user can retry or explicitly choose demo mode.

## Use the app

1. Open the home screen and select **Plan an outfit**.
2. Select **Use sample images** to load the included adult portrait and garment, or upload your own.
3. Confirm the consent checkbox if loading samples.
4. Optional: enter an item name, price, and expected wears.
5. Confirm that the people in the photos are adults and have consented.
6. Select **Create my try-on**.
7. Review the try-on and three outfit combinations.
8. Confirm which sample wardrobe pieces you own and mark looks wearable.
9. Open the decision summary.
10. Optional: enter fit and color ratings.

Try-ons are visual previews only. They do not establish garment fit, size, or accurate color.

## Cost-per-wear

The app calculates:

```text
cost per wear = price / expected wears
```

For example:

```text
$60 / 20 wears = $3.00 per wear
```

Price and expected wears are validated as positive values. Neither is invented or stored beyond the active browser session.

## Quality and budget controls

- The server enforces JPEG/PNG validation and a 4 MB limit per image.
- Cache keys are based on a hash of the two image buffers.
- Cache hits do not use another Clothsy credit.
- The team budget is limited to 100 try-on calls.
- The UI does not automatically retry provider failures in a loop.
- Provider retries are disabled in the app; use the manual retry button once after correcting the photos or network issue.
- Successful try-on latency is measured and returned to the browser.
- Provider failures surface a user-facing message and a manual retry path.

## Data and privacy

- Uploaded photos stay in browser memory for the active session.
- The app does not currently add photos to Supabase storage or persistent accounts.
- The API route sends only the required image data and try-on title to Clothsy.
- A real key must remain server-side.
- Use only photos of adults who have consented.
- Do not submit minors, nudity, or sensitive content.
- Remove object URLs when files are replaced or the component unmounts.

The Supabase migrations under `supabase/migrations/` describe the optional closet, cache, usage, ratings, and failure-log data model. Supabase credentials are not required for the current demo-first frontend.

## Production build

```powershell
npm run build
npm run start
```

The production server also runs at:

```text
http://localhost:3000
```

## Available scripts

```text
npm run dev    Start the Next.js development server
npm run build  Create a production build
npm run start  Run the production build
npm run lint   Run the configured Next.js lint task
```

## Project structure

```text
app/
  layout.tsx              # Metadata and global stylesheet
  page.tsx                # Welcome, upload, progress, result, and decision flow
  api/tryon/route.ts      # Server-only image validation and try-on route
  api/ratings/route.ts    # Try-on rating validation and server session log
  api/status/route.ts     # Reports whether Clothsy is configured without exposing the key

components/
  PrimaryButton.tsx       # Shared primary action
  UploadCard.tsx          # Image upload and consent
  TryOnProgress.tsx       # Loading and provider request state
  OutfitPlanner.tsx       # Wardrobe and three-outfit planner
  DecisionCard.tsx        # Verdict, cost-per-wear, and ratings

lib/
  clothsy.ts              # Clothsy API upload and try-on client
  outfits.ts              # Sample wardrobe and outfit templates
  calculations.ts         # Cost-per-wear and versatility helpers
  validation.ts           # Image validation rules

public/img/
  person.jpg              # Sample adult portrait
  person-full.jpg         # Full-body demo model
  garment.jpg             # Sample garment

styles/globals.css        # App visual identity and component styling
postcss.config.js         # Tailwind and Autoprefixer setup
tailwind.config.js        # Design tokens and Tailwind content paths
.env.example              # Server secret template
```

## Troubleshooting

### The app enters demo mode

Confirm that `.env.local` contains a real key:

```text
CLOTHSY_API_KEY=clothsy_live_your_real_key
```

Restart the Next.js server after changing environment variables.

### The provider reports an invalid key

Replace any placeholder or old key with the key generated from the Clothsy developer platform. Do not commit the real key.

### An image is rejected

Use JPEG or PNG, one clear adult person or one clear garment, and keep each file at or below 4 MB.

### Port 3000 is already in use

Run on another port:

```powershell
npm run dev -- -p 3004
```
