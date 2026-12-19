# Walid Charoune | Developer portfolio

[Visiter le site en français](https://walidcharoune.pages.dev/fr) · [View in English](https://walidcharoune.pages.dev/en)

I’m Walid, a developer based in Casablanca. My portfolio features a Flutter wedding planner, an academic assistant and a React storefront. The opening scene uses Three.js to draw the Sahara in real time. Scroll through the dunes or select the sun to see the sand form my initials.

[![Walid Charoune’s portfolio with a striped sun over the dunes](client/public/images/social.webp)](https://walidcharoune.pages.dev/)

[Desktop](screenshots/desktop.png) · [Mobile](screenshots/mobile.png) · [Projects](screenshots/projects.png) · [Particle monogram](screenshots/monogram.png)

## Run locally

Use Node.js 22.13 or newer on a supported LTS line. Docker and CI use Node 24. From the workspace root run

```sh
npm install
npm run dev
```

Open [French](http://localhost:5173/fr) or [English](http://localhost:5173/en). The root uses French on first visit and remembers a language selection. Vite proxies API requests to Express on port 5050.

No credentials are needed to browse the site, download the CVs, use email links or fetch public GitHub data. For form delivery copy `.env.example` to `.env` at the repository root, configure MongoDB and SMTP, then restart. Never commit a local environment file.

## Code map

| Location | Contents |
| --- | --- |
| `client/src/App.jsx`, `main.jsx` | React, React Router, i18next, motion preferences and navigation |
| `client/src/components`, `sections` | Shared controls, home sections, galleries, project pages and form |
| `client/src/config`, `locales` | Editable data and French and English dictionaries |
| `client/src/three` | React Three Fiber, Drei, GLSL, dune geometry, particle target, night sky and skills orbit |
| `client/src/style.css`, `content.css` | CSS variables, responsive layout and Tailwind utilities |
| `client/public` | Original CVs, WC mark, icons, screenshots and WebP fallback |
| `client/scripts/seo.mjs` | Build-time route HTML with localized metadata, sitemap and crawler rules |
| `server/app.js`, `server/server.js` | Express, Helmet, CORS, rate limits, database connection and lifecycle |
| `server/models`, `server/services` | Mongoose, Zod validation, Nodemailer, GitHub client and cache |
| `server/tests`, `scripts/browser.mjs` | Node tests, Supertest, Playwright and axe-core |
| `compose*.yaml`, `.github/workflows/ci.yml` | Local containers and CI checks |

## Environment

| Variable | Set it to |
| --- | --- |
| `MONGODB_URI` | Database URI including database name. For a running local server use `mongodb://127.0.0.1:27017/walid_portfolio`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Mail provider credentials. Port 465 uses implicit TLS. The default 587 requires STARTTLS. |
| `SMTP_FROM`, `CONTACT_TO` | Verified sender address and recipient. Defaults are the SMTP username and walid.charoune@gmail.com respectively. |
| `CLIENT_ORIGIN` | Comma-separated frontend origins with protocol and optional port, without trailing slashes. |
| `PORT`, `API_PROXY` | API port, default 5050, and optional process-level Vite proxy target. Update both for a nonstandard local port. |
| `TRUST_PROXY` | Express proxy hop count, default zero. Set only for the actual trusted proxy path. Compose uses one nginx hop. |
| `GITHUB_REPOS` | Comma-separated repository names. Defaults to the three portfolio projects. |
| `GITHUB_TOKEN` | Optional server-only token to raise the GitHub quota. Basic public access works anonymously. |
| `VITE_API_URL` | Public backend origin without `/api`. Leave empty when using the local or Docker proxy. |
| `VITE_CONTACT_MODE` | The Pages build selects `formsubmit`. Use `mailto` for drafts or leave empty for the Express API. |
| `VITE_SITE_URL` | Final site origin without path. Set before building for canonical links, absolute Open Graph images, hreflang and sitemap locations. |
| `COMPOSE_MONGODB_URI` | Optional database override for Compose. By default it uses the private MongoDB service. |

The client embeds `VITE_*` values at build time. Only put public values there. Without a domain the sitemap uses relative paths for review. Rebuild with a real origin before submitting it to search engines.

## API behavior

- `GET /api/health` reports liveness and whether the database connection and SMTP settings are present. It does not send a test email.
- `GET /api/github` reads the profile and the 100 most recently pushed owner repositories. Only nonempty, public, unarchived allowlisted repositories are shown. Team forks are eligible. Concurrent calls share a refresh. The cache lasts 15 minutes per process. On a timeout or rate limit the API serves previous data or a local snapshot. The UI uses localized summaries for curated repositories. Change the GitHub profile photo on GitHub or override the live and snapshot avatar in `server/services/github.js`.
- `POST /api/contact` takes JSON with `name`, `email`, `subject`, `message` and an empty optional `website` honeypot. The API uses `Accept-Language`, limits request bodies to 16 KiB and accepts five attempts per IP per 15 minutes. It rejects unexpected fields and header injection, then stores plain text.
- Missing configuration returns 503 before any write. When configured, MongoDB receives the message first. A 201 requires acceptance by SMTP. A 502 with code `stored` means the message was recorded but notification failed. Check unnotified records before resending. The site always provides a direct email link.
- Use a private authenticated database, TLS, encryption at rest, least-privilege permissions and an appropriate retention schedule. The rate-limit store and GitHub cache are per-process. Use shared storage or gateway limits for several replicas.

## Testing and production build

```sh
npm run lint
npm test
npm run build
```

The database integration test uses a disposable loopback-only MongoDB instance and mocks email delivery. It skips when `MONGOMS_SYSTEM_BINARY` is unset. To enable it, set this environment variable to the absolute path to your installed MongoDB server executable before running the tests.

With the dev servers running, use `npm run test:browser`. The browser script expects Chrome, checks the seven specified viewport widths, downloads and compares the PDFs, visits all project routes, exercises the form with delivery intercepted, and tests motion preferences, WebGL fallback, mobile controls and accessibility. It updates `screenshots/`. To use Playwright Chromium, install it with `npx playwright install chromium` and set `BROWSER_CHANNEL=chromium`.

For a production preview run `npm start` for Express and `npm run preview -w client` in a second terminal. Set `BROWSER_URL` to the local preview origin to run the same checks there. The production files are in `client/dist`.

## Containers

```sh
docker compose up --build
```

Open [the containerized site](http://localhost:8080/fr). nginx serves the build and proxies API requests. Only the web port is published. The `messages` volume persists when you run `docker compose down`. Use the internal MongoDB service for local testing. Use an authenticated, backed-up database for production.

For live editing with Compose 2.24.4 or newer use `docker compose -f compose.yaml -f compose.dev.yaml up --build`. The override mounts sources and exposes Vite on 5173. Stop the regular development processes first. The Verify portfolio workflow installs locked dependencies, runs lint and tests, builds the frontend, probes Express, validates Compose and builds and smoke-tests the containers.

## Customization

1. Change identity, timezone, social links and CV paths in `client/src/config/profile.js`. Replace both PDFs under `client/public/cv` using the existing names. The active language determines the default download. The header dropdown offers both versions.
2. Edit `experience.js` and both dictionaries under `client/src/locales` for education and internships. Only add verified dates or duties.
3. Add a slug, repository name, tags, image names and verified links in `projects.js`. Insert the corresponding story at the same index of each dictionary's `work` array. Save WebP images under `client/public/images` and add one caption for each. Update `GITHUB_REPOS`, the offline snapshot and the related-project mapping in `skills.js`. Rebuild to generate both project pages.
4. Keep skill groups and their translated descriptions in matching order. Icons are local SVGs from [Simple Icons](https://simpleicons.org/) with a custom code symbol for concepts. Follow the respective brand usage guidelines.
5. Adjust lighting and the solar disc in `Sky.jsx`, dune formulas in `terrain.js`, and camera motion, WC form and particle counts in `Desert.jsx`. GSAP ScrollTrigger drives the scroll transition. Motion controls component reveals. Lenis handles desktop scrolling. Keep the reduced-motion option and pause control. Re-capture the scene for `dunes.webp` after visual changes.

## Project evidence and images

- [Monasebty](https://github.com/walid-xr/Monasebty/tree/3994a8a) is team work derived from an earlier shared project. The phone uses the [Arabic menu image](https://github.com/walid-xr/Monasebty/blob/3994a8a/docs/wedding-menu.jpg). APK and bilingual video links point to [release v1.2.1](https://github.com/walid-xr/Monasebty/releases/tag/v1.2.1).
- [Smart Academic Assistant](https://github.com/walid-xr/smart-academic-assistant-pfe/tree/25c5194) was built in a pair. The dashboard, editor and sign-in captures show the original frontend running locally. The authenticated screens used demo API responses, labeled in both languages.
- [SaharaStore](https://github.com/walid-xr/SaharaStore-TP/tree/611c4c8) is a CI/CD exercise. Its preview comes from that source. The [published demo](https://walid-xr.github.io/SaharaStore-TP/) was checked during development.
- The dune fallback and social card are renders from this application. The globe uses a simplified coastline and [Casablanca coordinates](https://www.geonames.org/2553604/casablanca.html). The downloaded CVs show Casablanca as the current location. Monasebty and the ONEE internship retain their original locations.

## Deployment

### Live site on Cloudflare Pages

Every push to `main`, including edits on GitHub and merged pull requests, triggers [Publish portfolio](https://github.com/walid-xr/myPortfolio/actions/workflows/pages.yml). GitHub Actions runs lint, tests and `npm run build:pages`, then deploys `client/dist` to the existing Cloudflare Pages project with Wrangler. The final step checks that [the live revision](https://walidcharoune.pages.dev/revision.txt) matches the commit. Other branches and pull requests run checks only.

The deployment step reads `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` from GitHub Actions repository secrets. The token needs Cloudflare Pages Edit permission on the hosting account. Keep both values out of the repository and client environment. See [Cloudflare’s CI guide](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/) for setup.

The Pages build generates localized HTML, canonical links and a sitemap for [walidcharoune.pages.dev](https://walidcharoune.pages.dev/). A Pages Worker serves the selected public repositories at [the GitHub endpoint](https://walidcharoune.pages.dev/api/github). When the Worker returns a saved snapshot, the browser checks the public GitHub API for updated statistics.

### Contact on the live site

The [contact form](https://walidcharoune.pages.dev/en#contact) sends JSON to the Pages Worker at `/api/contact`. The Worker checks the origin, limits request bodies to 16 KiB, validates the fields with the shared Zod schema and allows five attempts per IP per 15 minutes per Worker instance. It forwards the visitor's name, email, subject and message through [FormSubmit](https://formsubmit.co/documentation) with the visitor's email as the reply address. The Worker does not log message bodies or save them to MongoDB.

The destination and tap-to-call number come from `client/src/config/profile.js`. After a destination or domain change, activate the form using the confirmation email and test delivery. The form only clears when the provider confirms acceptance. Otherwise the visitor can retry or use the email link.

### Optional full-stack deployment

1. In [MongoDB Atlas](https://www.mongodb.com/docs/atlas/connect-to-cluster/) create a cluster and an application user limited to the portfolio database. Allow the backend's outbound addresses in Network Access. Put the driver URI with the database name into the server's `MONGODB_URI`. URL-encode special characters in credentials.
2. On [Render](https://render.com/docs/deploy-node-express-app) create a Node web service using the repository root for npm workspaces. Use Node 24, build command `npm ci --omit=dev -w server`, start command `npm start` and health path `/api/health`. Let Render assign the port. Configure the other server variables and verify that the selected plan permits outbound SMTP. Check proxy topology before setting `TRUST_PROXY`.
3. In [Vercel](https://vercel.com/docs/monorepos) import the repository with `client` as project root and access to the parent workspace. Use the Vite preset, workspace lockfile, `npm run build` and output directory `dist`. Set `VITE_API_URL` to the Render origin and `VITE_SITE_URL` to the confirmed production origin. Update `CLIENT_ORIGIN` on Render accordingly.
4. Check both languages, deep links, PDF downloads, GitHub, canonical URLs, preview images and sitemap. Verify the provider with an authorized test message before sharing the site.
