import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pages,renderPage} from '../scripts/build-site.mjs';
const home=pages.find(p=>p.path==='/');const live=renderPage(home),preview=renderPage(home,true);
assert.match(live,/id="india-community"/);assert.match(live,/data-preview="false" data-enabled="false"/);assert.doesNotMatch(live,/data-community-demo/);assert.match(preview,/data-community-demo/);assert.match(live,/2 CENTRES/);assert.match(live,/No individual identities or exact locations/);
assert.equal((live.match(/id="india-community"/g)||[]).length,1);
const sql=fs.readFileSync(new URL('../sql/007_community_activity.sql',import.meta.url),'utf8');assert.match(sql,/having count\(\*\)>=3/);assert.match(sql,/interval '5 minutes'/);assert.match(sql,/role='member'/);assert.match(sql,/revoke all on public.livance_community_config,public.livance_member_presence from public,anon,authenticated/);
console.log('Community map: independent section, no demo button in production, privacy thresholds and permission declarations verified');
