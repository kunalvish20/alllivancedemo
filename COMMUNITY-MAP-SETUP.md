# Livance — Terravia Corporate & India Community Map

## Preview the website and India map

```bash
npm install
npm run dev
```

Or preview the public website without installing dependencies:

```bash
npm run preview:site
```

Open `http://localhost:4174`, then scroll to **The Livance Community / India**, after the centres section. Click **Preview sample activity** to see animated city dots. Sample data is explicitly marked DEMO, appears only in development preview, and is not real member activity. Production builds do not render the sample button. The two physical centre locations are always shown as one Delhi NCR marker.

## Enable real, privacy-preserving member activity

1. Finish the existing Supabase setup using `LIVANCE-V3-SETUP.md`, and configure `.env.local` / your deployment environment. Do not use a service-role key in the browser. Existing project configuration and publication gates are unchanged.
2. In Supabase SQL Editor, run `sql/007_community_activity.sql` after the existing migrations. It creates a separate disabled-by-default presence table and two restricted RPC functions; no existing booking or payment records are changed.
3. Review and approve your privacy notice, including the optional city sharing, five-minute public activity window, and retention. Update `content/legal/privacy-policy.html` with the approved policy and set `privacyApproved` to `true` in `content/settings.json` only after approval. This is the existing legal-publication gate, not something to bypass.
4. Set `"enabled": true` in `content/community-settings.json`. In Supabase SQL Editor run:
   ```sql
   update public.livance_community_config set enabled=true where id;
   ```
5. Restart the dev server or rebuild and deploy. Signed-in members can open **Community map** (bottom right of the member portal), select their city, and explicitly choose **Share my city**. They can stop sharing at any time. No GPS or IP-derived tracking is implemented.
6. For an end-to-end test, use at least three real test member accounts in the same city, each opted in on a separate browser profile, with the portal visible. On the homepage, the city marker and grouped count appear within 30 seconds after the third account shares. Test stop sharing and inactivity: entries fall out of the public result after five minutes without a heartbeat. No paying-customer or physical attendance claim is made; counts are opted-in signed-in member sessions with one row per user.

### Data, access, and retention
- The public endpoint `GET /api/v2/community/activity` returns only grouped city counts of at least three; the headline number sums displayed groups, not every member in the database.
- RLS and explicit grants deny ordinary direct reads/writes of presence records. The write RPC uses `auth.uid()` and checks the member role; public read RPC returns no user IDs, email addresses, names, or precise locations.
- Each account contributes at most one current record. Heartbeats refresh every minute while its opted-in portal tab is visible. On stop sharing, the member's row is deleted; on tab closure, it expires from the public result within five minutes. Sign-out attempts to withdraw the row.
- Rows older than one day are pruned on subsequent heartbeats. For guaranteed retention even if no member returns, schedule `delete from public.livance_member_presence where last_seen < now() - interval '1 day';` via your database's approved scheduled-job facility. The underlying map is schematic, based on Natural Earth low-resolution geographic data (public domain), not an official legal depiction of Indian boundaries.
- To disable: set the application flag false, update the database config to false, clear the presence table, and redeploy. See the end of the migration for the SQL.

## Verification and limitations

`npm run check` includes the original 24-route content, SEO, booking, gallery and publication tests plus the new community-map checks. Local browser previews were tested for responsive layout, hero slide navigation, booking tabs, and the demo map toggle. Real Supabase project credentials are not included, so the migration and authenticated live data flow have not been executed against a production database. The source archive excludes dependency folders and environment secrets. The Terravia design is a locally recreated interpretation of the supplied HTML; external Webflow CSS was unavailable.
