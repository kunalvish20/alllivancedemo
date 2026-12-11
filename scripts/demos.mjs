import {polishPage as workscape} from './demo-1-polish.mjs';
import {polishPage as arch} from './demo-2-polish.mjs';
import {polishPage as meridian} from './demo-3-polish.mjs';
import {polishPage as larkwell} from './demo-4-polish.mjs';
import {polishPage as kizuna} from './demo-5-polish.mjs';
import {polishPage as terravia} from './polish-site.mjs';
import {communitySection} from './community-section.mjs';
import fs from 'node:fs';
import path from 'node:path';
export const designs=[
 {id:1,name:'Workscape',desc:'Warm ivory · Lifestyle coworking',accent:'#a65d32',render:workscape},
 {id:2,name:'Arch Space',desc:'Fresh sage · Sculpted bento',accent:'#26724c',render:arch},
 {id:3,name:'Meridian',desc:'Bright white · Corporate editorial',accent:'#b84319',render:meridian},
 {id:4,name:'Larkwell',desc:'Soft peach · Curated workspace listings',accent:'#b8431f',render:larkwell},
 {id:5,name:'Kizuna',desc:'Sky blue · Animated CTA and clouds',accent:'#0074cf',render:kizuna},
 {id:6,name:'Terravia',desc:'Ivory and sage · Architectural carousel',accent:'#346448',render:terravia}
];
const config=JSON.parse(fs.readFileSync(new URL('../content/demo-settings.json',import.meta.url),'utf8'));
const demoName=(id,p='/')=>`demo-${id}${p==='/'?'':'--'+p.slice(1).replaceAll('/','--')}.html`;
export function demoLinks(active=0){return `<div class="demo-switcher"><p class="demo-switcher-title">Explore Livance design concepts</p><div class="demo-switcher-links">${designs.map(d=>`<a href="/demo-${d.id}" ${active===d.id?'aria-current="page"':''}><span>Demo ${d.id}</span><small>${d.name}</small><span aria-hidden="true">↗</span></a>`).join('')}</div><a class="demo-all-link" href="/demos">Compare all 6 designs ↗</a></div>`}
export function addDemoFooter(html,id=0){const smoothMotion=[2,3].includes(id)?'<link rel="stylesheet" href="/site/demo-smooth-motion.css"><script src="/site/demo-smooth-motion.js" defer></script>':'';return html.replace('<div class="fbase">',demoLinks(id)+'<div class="fbase">').replace('</head>',`<link rel="stylesheet" href="/site/demo-shared.css"><link rel="stylesheet" href="/site/final-polish.css">${smoothMotion}<script src="/site/community-map.js" defer></script><script src="/site/final-motion.js" defer></script></head>`)}
const photos=[['cc-open-desks','Open desks'],['gh-cabin','Private cabin'],['cc-meeting-room-a','Meeting room'],['gh-workspace','Coworking floor'],['gh-lounge','Lounge'],['gh-reception','Reception']];
export function workspaceGallery(show,settings){const available=photos.filter(([f])=>show||(settings.approvedPhotos&&settings.approvedPhotoFiles.includes(f+'.webp')));if(available.length<4)return '';const image=([f,a],cls='')=>`<img class="${cls}" src="/site/${f}.webp" alt="Livance ${a.toLowerCase()}" loading="lazy" decoding="async">`;return `<section class="demo-workspace-gallery" aria-label="Inside the workspace"><div class="wrap"><h2>Inside the Workspace</h2><div class="demo-gallery-grid"><div class="demo-gallery-tall">${image(available[0])}</div><div class="demo-gallery-stack">${image(available[1])}${image(available[2])}</div><div class="demo-gallery-feature" data-demo-gallery>${available.slice(3).map((p,i)=>image(p,i===0?'is-active':'')).join('')}${available.length>4?'<button type="button" data-demo-gallery-toggle aria-label="Pause workspace photo slideshow" aria-pressed="false">Ⅱ</button>':''}</div></div></div></section>`}
function editorialFooter(html,id,show,settings){
 if(![3,4].includes(id))return html;
 const photo=show||(settings.approvedPhotos&&settings.approvedPhotoFiles.includes('gh-lounge.webp'));
 const contact=`/demo-${id}/contact`;
 return html.replace(/(<footer class="site-footer"><div class="wrap">)([\s\S]*?)(<div class="fbase">)/,(_,start,grid,end)=>`${start}<div class="editorial-footer"><div class="editorial-footer-copy"><span class="eyebrow">LIVANCE / CONTACT</span><h2>Let’s keep in touch.</h2><p class="editorial-footer-lead">Workspace and virtual offices in Delhi and Gurgaon. Find your ideal space with Livance.</p>${grid}</div><div class="editorial-footer-visual${photo?'':' no-photo'}">${photo?'<img src="/site/gh-lounge.webp" alt="Livance Delhi coworking lounge" loading="lazy" decoding="async">':''}<div class="editorial-footer-seal" aria-hidden="true"><span>LIVANCE · WORKSPACE</span><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="32" cy="32" r="27"/><ellipse cx="32" cy="32" rx="13" ry="27" transform="rotate(38 32 32)"/><ellipse cx="32" cy="32" rx="13" ry="27" transform="rotate(-38 32 32)"/><path d="M6 32h52M32 5v54"/></svg><span>DELHI NCR · INDIA</span></div><div class="editorial-footer-cta"><h3>Stay in touch</h3><a href="${contact}"><span>Talk to our team</span><span aria-hidden="true">↗</span></a></div><div class="editorial-footer-brand">Livance<span>.</span></div></div></div>${end}`);
}
function cloudSection(id){return `<section class="kizuna-sky" aria-label="Explore Livance workspaces"><div class="kizuna-sky-clouds" aria-hidden="true"></div><div class="wrap"><div class="kizuna-sky-copy"><span class="eyebrow">LIVANCE / DELHI NCR</span><h2>Find your next workspace.</h2><p>Dedicated desks, private cabins, meeting rooms and virtual offices.</p><a class="btn btn-primary" href="/demo-${id}/workspaces">Explore workspaces</a></div></div></section>`;}
function useSharedHeroImage(html){
 let found=false;
 html=html.replace(/(<section class="home-hero">[\s\S]*?<img\b)([^>]*)(>)/,(_,before,attributes,after)=>{
  found=true;
  const image=attributes.replace(/\bsrc="[^"]*"/,'src="/site/image.png"').replace(/\balt="[^"]*"/,'alt="Blue coworking workspace with four desks"').replace(/\bwidth="[^"]*"/,'width="1920"').replace(/\bheight="[^"]*"/,'height="1203"');
  return before+image+after;
 });
 if(!found)throw new Error('Demo homepage hero image missing');
 return html;
}
export function renderDemo(raw,p,settings,id,preview=false,publicPaths=[]){const d=designs[id-1];if(!d)return null;const show=preview||config.showClientPreviewPhotos===true;let html=d.render(raw,p,show,settings);html=html.replace('<html lang="en"','<html lang="en" data-demo="'+id+'"').replace(/<meta name="robots" content="[^"]*">/,'<meta name="robots" content="noindex, nofollow">').replace(/<title>(.*?)<\/title>/s,`<title>Demo ${id} · $1</title>`).replace(/<link rel="canonical" href="[^"]*">/,'').replace(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${settings.domain}/demo-${id}${p.path==='/'?'':p.path}">`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'');
 // Keep navigation in the selected theme; operational portal and external links remain shared.
 html=html.replace(/href="(\/[^"#?]*)([^\"]*)"/g,(all,url,tail)=>publicPaths.includes(url)?`href="/demo-${id}${url==='/'?'':url}${tail}"`:all);
 if(id<6)html=html.replace('src="/site/site.js"','src="/site/demo-'+id+'.js"');
 // Preview only the visual photo slots. No new published business data or testimonials.
 if(p.path==='/'){html=useSharedHeroImage(html);const gallery=workspaceGallery(show,settings);if(!html.includes('id="india-community"'))html=html.replace('</main>',communitySection(true,settings).replace('href="/locations"',`href="/demo-${id}/locations"`)+'</main>');html=html.replace(/<section class="india-community"/,m=>gallery+m);}
 html=html.replace('</head>',`<link rel="stylesheet" href="/site/demo-community.css"><link rel="stylesheet" href="/site/demo-bright.css"><script src="/site/demo-gallery.js" defer></script></head>`);
 html=html.replace('</header>',`</header><aside class="demo-review-bar"><span>Livance · Design preview ${id} of 6</span><a href="/demos">All designs ↗</a></aside>`);
 if(id===5&&p.path==='/')html=html.replace(/(<section class="larkwell-stats"[\s\S]*?<\/section>)/,m=>m+cloudSection(id));
 html=editorialFooter(html,id,show,settings);
 return addDemoFooter(html,id);
}
export function renderDemoIndex(settings){return `<!doctype html><html lang="en" data-demo-index><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Livance | Six website design concepts</title><link rel="stylesheet" href="/site/demo-shared.css"></head><body class="demo-index-body"><main><header class="demo-index-head"><a href="/" class="demo-wordmark">Livance<span>.</span></a><span>DESIGN REVIEW / 06 CONCEPTS</span></header><div class="demo-index-intro"><p>THE NEXT CHAPTER OF LIVANCE</p><h1>One brand.<br>Six perspectives.</h1><p>Choose a homepage to explore the full coworking website in its own visual direction.</p></div><div class="demo-index-grid">${designs.map(d=>`<a class="demo-index-card" href="/demo-${d.id}" style="--card-accent:${d.accent}"><div class="demo-index-image"><img src="/site/${config.showClientPreviewPhotos?'demo-preview-'+d.id:'gh-reception'}.webp" alt="${config.showClientPreviewPhotos?'Livance design preview '+d.id:'Livance reception'}" loading="lazy"><span>0${d.id}</span></div><div class="demo-index-card-body"><div><small>DEMO ${d.id}</small><h2>${d.name}</h2><p>${d.desc}</p></div><span class="demo-index-arrow" aria-hidden="true">↗</span></div></a>`).join('')}</div><footer class="demo-index-footer"><p>Livance · Coworking and virtual offices · Delhi NCR</p>${demoLinks()}</footer></main></body></html>`}
export function buildDemos(out,render,settings,paths){const dir=path.join(out,'demo-pages');fs.mkdirSync(dir,{recursive:true});for(const d of designs)for(const p of paths){fs.writeFileSync(path.join(dir,demoName(d.id,p.path)),render(p,d.id));}fs.writeFileSync(path.join(dir,'index.html'),renderDemoIndex(settings));}
export function demoRewrites(pages){return [{source:'/demos',destination:'/demo-pages/index.html'},...designs.flatMap(d=>pages.map(p=>({source:`/demo-${d.id}${p.path==='/'?'':p.path}`,destination:'/demo-pages/'+demoName(d.id,p.path)})))];}
