# Livance — six client review concepts

This is one deployable project, based on the latest Terravia + India Community edition. The existing 24 public routes, original content/settings, server, SQL and shared booking/payment/member/admin workflows are retained. Six design renderers reuse the same content and backend rather than creating six databases.

## Run a local preview (no dependencies or Supabase configuration)

Requires Node.js 20+ (Node.js 22 recommended). Open the extracted folder in VS Code and run:

```sh
npm run preview:site
```

Open http://localhost:4174/demos. This preview renders the marketing pages; the member portal and API require the full setup.

## Demo links

| Link | Concept |
|---|---|
| `/demos` | All six designs, with homepage thumbnails |
| `/demo-1` | Workscape: warm ivory, lifestyle layout |
| `/demo-2` | Arch Space: sage, sculpted bento layout |
| `/demo-3` | Meridian: bright corporate editorial |
| `/demo-4` | Larkwell: peach, workspace listings |
| `/demo-5` | Kizuna: blue CTAs, cloud animation |
| `/demo-6` | Terravia: architectural carousel, sage and ivory |

Each demo includes 24 themed public routes, including, for example, `/demo-2/workspaces`, `/demo-2/contact` and `/demo-2/locations/ghitorni`. All six are linked in the footer. The canonical website remains at `/`. Booking, checkout, login, admin and dashboard are shared operational routes. The demos are not six independent applications.

## Deploy and share

```sh
npm install
npm run dev
npm run build
```

For actual API/portal operations, configure the existing environment values using `.env.example` and the original setup guide. Use the included Vercel configuration (build command `npm run build`, output `dist`). Once deployed, send `https://YOUR-DEPLOYMENT/demos` or the individual demo paths to the client. These are route examples, not already-deployed links. Choose a deployment host other than the canonical production domain for review. The project has no authentication gate on public demo pages; use hosting-level access control if the review must be private.

## Photos and demo safety

`content/demo-settings.json` has `showClientPreviewPhotos: true` to display the project's bundled coworking photos and screenshot thumbnails on client review pages. Confirm rights/approval to share these images before deployment. Set it to `false` for a hosted demo without additional unapproved photos (local preview still renders them). This flag controls what is embedded in demo pages, not file-level access to assets in `client/public`; remove sensitive/unapproved assets from the deployment or restrict hosting if necessary. The existing canonical site's approval flags are unchanged. The workspace mosaic uses a rotating set of original photos, not a video, and includes a pause/play button and reduced-motion support.

Demo pages are `noindex, nofollow` and excluded from the main sitemap. This is an indexing instruction, not access control. Enquiry and booking actions are wired to the shared backend when configured; don't connect live production payment credentials to a client review deployment if you only want visual testing.

The map has a clearly labelled sample activity mode on demo homepages; actual counts are shown only after community setup and opt-in. See `COMMUNITY-MAP-SETUP.md` and `sql/007_community_activity.sql`. No individual names or exact locations are exposed.

## Verification

`npm run check` passes existing regression checks and the new demo checks, including all 144 themed routes, noindex, footer links, map, gallery, original pricing and asset existence. Six desktop (1440px) and six mobile (390px) homepages were browser-rendered using generated HTML with local assets embedded; no horizontal overflow or JS page errors were observed. Booking tab toggles, mobile navigation, and map sample activity were exercised. A dependency-free build of the static marketing routes was verified. The full Vite build, live Supabase operations, and live payments were not verified here. Earlier external template CSS was unavailable; designs are local recreations, not licensed pixel-perfect template imports.
