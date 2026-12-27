# The Golden Carnival Waffle Cafe
Static HTML, CSS, vanilla JavaScript and JSON. Serve this folder using any static file server; direct file:// opening may block JSON fetch. Deploy this folder to GitHub Pages, Netlify or Vercel.
- Customer menu: index.html
- Owner dashboard: admin.html, password 12345 (demo gate only, not secure authentication).
- Export configuration from Publish in admin, replace data/restaurant.json and redeploy to publish edits. LocalStorage stays on one browser; clear it to see newly deployed defaults. Uploaded images are stored as data URLs.
- Menu prices and items are illustrative. Confirm with the café before using; the admin can turn off the notice once verified.
- Source: Google Maps place ID ChIJmZp4fwDxXTkRxwZ0IVPGsIk, supplied map link verified by redirect. Business listing gave 4.5/55 reviews and noon–midnight; WorldCafeMap lists 4.6/50 and 11am–11:30pm, so confirm hours. No verified Instagram or customer quotes were supplied.
- Photography is illustrative, not actual café photographs.

## Motion and verification
- Scrolling uses the browser's native smooth scrolling, with a progress bar and a back-to-top button.
- Hero elements enter in sequence; menu cards and visit details reveal once as they enter the viewport. Hover effects are limited on touch devices, and reduced-motion preferences are respected.
- Item details lock background scrolling and restore the page position on close. Category filters preserve keyboard focus and their horizontal position.
- Run `npm ci`, `npm test` (16 DOM behavior checks), and `npm run check` (JavaScript syntax checks). Dependencies are needed only for testing; the deployed website remains static HTML/CSS/JavaScript.
- The DOM checks cover filtering, search, empty results, dialogs, gallery and sizes, invalid saved configuration, reduced motion, unavailable observer APIs, and failed menu requests. They do not replace visual checks on real devices.
