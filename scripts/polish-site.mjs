import {communitySection} from './community-section.mjs';
// Presentation-only changes to generated pages. Approved page data stays in content/pages.json.
const galleryPhotos = [
  { file: 'gh-workspace', centre: 'delhi', title: 'Open workspace', alt: 'Open workspace at Livance Delhi centre' },
  { file: 'gh-reception', centre: 'delhi', title: 'Reception', alt: 'Reception at Livance Delhi centre' },
  { file: 'gh-lounge', centre: 'delhi', title: 'Lounge', alt: 'Lounge seating at Livance Delhi centre' },
  { file: 'gh-cabin', centre: 'delhi', title: 'Private cabin', alt: 'Private cabin at Livance Delhi centre' },
  { file: 'gh-huddle-room', centre: 'delhi', title: 'Huddle room', alt: 'Huddle room at Livance Delhi centre' },
  { file: 'gh-boardroom', centre: 'delhi', title: 'Boardroom', alt: 'Boardroom at Livance Delhi centre' },
  { file: 'gh-pantry', centre: 'delhi', title: 'Pantry', alt: 'Pantry at Livance Delhi centre' },
  { file: 'cc-open-desks', centre: 'gurgaon', title: 'Open desks', alt: 'Open desks at Livance Gurgaon centre' },
  { file: 'cc-cabin', centre: 'gurgaon', title: 'Private cabin', alt: 'Private cabin at Livance Gurgaon centre' },
  { file: 'cc-meeting-room-a', centre: 'gurgaon', title: 'Meeting room', alt: 'Meeting room at Livance Gurgaon centre' },
  { file: 'cc-meeting-room-b', centre: 'gurgaon', title: 'Meeting room by the windows', alt: 'Meeting room by the windows at Livance Gurgaon centre' },
];

function visibleGalleryPhotos(centre, preview, settings) {
  if (!preview && !settings.approvedPhotos) return [];
  return galleryPhotos.filter(photo => photo.centre === centre && (preview || settings.approvedPhotoFiles.includes(`${photo.file}.webp`)));
}

function galleryCard(photo) {
  return `<figure class="gallery-card"><img src="/site/${photo.file}.webp" alt="${photo.alt}" width="800" height="560" loading="lazy" decoding="async"><figcaption>${photo.title}</figcaption></figure>`;
}

function polishGallery(html, preview, settings) {
  return html.replace(/<section class="content-section [^"]*" data-section="(Delhi centre, near Ghitorni metro|Gurgaon centre, on NH-8)">[\s\S]*?<\/section>/g, section => {
    const centre = section.includes('data-section="Delhi') ? 'delhi' : 'gurgaon';
    const cards = visibleGalleryPhotos(centre, preview, settings);
    if (!cards.length) return section;
    section = section.replace(/<div class="photo-grid">[\s\S]*?<\/div>/, '').replace(/<p class="gallery-pending">[\s\S]*?<\/p>/, '');
    return section.replace('data-section=', `id="${centre}-centre" data-section=`).replace(/<\/div><\/div><\/section>$/, `<div class="gallery-grid">${cards.map(galleryCard).join('')}</div></div></div></section>`);
  });
}

function polishExplorePhotos(html, centre, preview, settings) {
  const cards = visibleGalleryPhotos(centre, preview, settings).slice(0, 3);
  if (!cards.length) return html;
  const city = centre === 'delhi' ? 'Delhi' : 'Gurgaon';
  const section = `<section id="explore-photos" class="content-section explore-photos" aria-labelledby="explore-photos-title"><div class="wrap"><div class="explore-photos-head"><div><p class="eyebrow">A CLOSER LOOK</p><h2 id="explore-photos-title">Explore more</h2><p>See inside our ${city} centre.</p></div><a class="btn btn-ghost" href="/gallery#${centre}-centre">See more photos <span aria-hidden="true">↗</span></a></div><div class="explore-gallery-grid">${cards.map(galleryCard).join('')}</div></div></section>`;
  return html.replace(/<section class="content-section"><div class="wrap"><h2>Explore more<\/h2>[\s\S]*?<\/div><\/section>/, section);
}

const bookingFinder = `<form class="booking-finder" data-booking-finder aria-label="Find a workspace" action="/book" method="get">
  <div class="booking-tabs" role="tablist" aria-label="Workspace type">
    <button type="button" role="tab" aria-selected="true" data-kind="meeting">Meeting room</button>
    <button type="button" role="tab" aria-selected="false" data-kind="day">Day pass</button>
    <button type="button" role="tab" aria-selected="false" data-kind="virtual">Virtual office</button>
    <button type="button" role="tab" aria-selected="false" data-kind="desk">Dedicated desk</button>
  </div>
  <div class="booking-fields">
    <label>Centre<select name="centre" required><option value="">Select a centre</option><option value="delhi">Delhi — Ghitorni</option><option value="gurgaon">Gurgaon — NH-8</option></select></label>
    <div class="booking-date"><label for="booking-date-input">Preferred date</label><input id="booking-date-input" type="date" name="date" required></div>
    <button class="btn btn-primary" type="submit">Request a meeting room</button>
  </div>
  <p class="booking-note" role="status" aria-live="polite"></p>
</form>`;

function polishCentres(section) {
  let index = 0;
  section = section.replace(/<p><strong>([^<]+)<\/strong>\s*([\s\S]*?)\s*Call\s*(<a\b[^>]*>[\s\S]*?<\/a>)\s*(<a class="link"[^>]*>[\s\S]*?<\/a>)<\/p>/g, (_, title, details, phone, link) => {
    const match = details.trim().match(/^([\d,]+ sq ft\.)\s*([\s\S]*)$/);
    if (!match) return _;
    index++;
    const city = title.split(',')[0];
    return `<article class="centre-card"><div class="centre-card-top"><span class="centre-index">0${index} / ${city}</span><span class="centre-size">${match[1]}</span></div><h3>${title}</h3><p class="centre-address">${match[2].trim()}</p><div class="centre-card-footer">${link}<span class="centre-phone">Call ${phone}</span></div></article>`;
  });
  section = section.replace(/<p>(Open Monday to Saturday:[\s\S]*?)\s*(<a class="link"[^>]*>See all locations<\/a>)<\/p>/, '<div class="centre-hours"><span>$1</span>$2</div>');
  return section;
}

function polishProcess(section) {
  let index = 0;
  section = section.replace(/<p><strong>(Virtual office|Workspace):<\/strong>\s*([\s\S]*?)<\/p>/g, (_, title, detail) => {
    index++;
    const sentence = detail.trim().replace(/^./, character => character.toUpperCase());
    return `<article class="process-card"><span class="process-index" aria-hidden="true">0${index}</span><h3>${title}</h3><p>${sentence}</p></article>`;
  });
  return section.replace(/<p>(Our team usually replies[\s\S]*?)<\/p>/, '<p class="process-note">$1</p>');
}

export function polishPage(html, page, preview = false, settings = {}) {
  html = html.replace('<script type="application/ld+json">', '<link rel="stylesheet" href="/site/select.css"><script type="application/ld+json">');
  html = html.replace('<div class="hdr-actions">', '<div class="hdr-actions"><a class="member-link" href="/user-login">Member login</a>');
  if (page.path === '/gallery') html = polishGallery(html, preview, settings);
  if (page.path === '/locations/nh-8' || page.path === '/locations/ghitorni') html = polishExplorePhotos(html, page.centre, preview, settings);
  if (page.path !== '/') {
    // A split editorial composition for pages without a published hero photo.
    html = html.replace(/(<section class="site-hero "><div class="wrap">[\s\S]*?<div class="copy">)(<p class="eyebrow">[\s\S]*?<\/p><h1[\s\S]*?<\/h1>)([\s\S]*?)(<\/div><\/div><\/div><\/section>)/, '$1<div class="larkwell-interior-title">$2</div><div class="larkwell-interior-description">$3</div>$4');
    return html.replace('</head>', '<link rel="stylesheet" href="/site/terravia-theme.css"></head>');
  }
  html = html.replace('</head>', '<link rel="stylesheet" href="/site/homepage.css"><link rel="stylesheet" href="/site/terravia-theme.css"></head>');
  // Optional photo cards use exactly the same approval controls as the gallery.
  const cardPhoto = (file, alt) => (preview || (settings.approvedPhotos && settings.approvedPhotoFiles.includes(file+'.webp'))) ? `<figure class="wc-card-photo"><img src="/site/${file}.webp" alt="${alt}" loading="lazy" decoding="async" width="800" height="560"></figure>` : '';
  // Scope the new layouts to sections below the hero. Keep approved text and links.
  html = html.replace(/<section class="content-section([\s\S]*?)<\/section>/g, section => {
    section = section.replace('class="content-section', 'class="home-section content-section');
    if (section.includes('data-section="Virtual office plans"')) {
      section = section.replace(/<li>([\s\S]*?)<\/li>/g, (_, body) => {
        const match = body.match(/^([\s\S]*?): (₹[\d,]+)([\s\S]*)$/);
        return match ? `<li><div class="plan-name">${match[1]}</div><div class="plan-price">${match[2]}</div><div class="plan-details">${match[3].replace(/^( per year(?: \+ 18% GST)?)[.,] /, '<span class="plan-period">$1</span>')}</div></li>` : `<li>${body}</li>`;
      });
    }
    if (section.includes('data-section="Workspace options"')) {
      let index = 0;
      section = section.replace(/<li>([\s\S]*?)<\/li>/g, (_, body) => {
        index++;
        const split = body.indexOf(':');
        const assets = [['gh-workspace','Open desks at Livance Delhi'],['gh-cabin','Private cabin at Livance Delhi'],['gh-boardroom','Meeting room at Livance Delhi'],['cc-open-desks','Open workspace at Livance Gurgaon']];
        return `<li>${cardPhoto(...assets[index-1])}<span class="workspace-index" aria-hidden="true">0${index}</span><div class="workspace-name">${body.slice(0, split)}</div><div class="workspace-description">${body.slice(split + 1).trim()}</div></li>`;
      });
    }
    if (section.includes('data-section="Our two centres"')) {
      section = polishCentres(section).replace('data-section="Our two centres"', 'id="centres" data-section="Our two centres"');
      let centre = 0;
      section = section.replace(/<article class="centre-card">/g, tag => tag+cardPhoto(...[['gh-reception','Reception at Livance Delhi'],['cc-open-desks','Open workspace at Livance Gurgaon']][centre++]));
    }
    if (section.includes('data-section="How it works"')) section = polishProcess(section).replace('data-section="How it works"', 'id="how-it-works" data-section="How it works"');
    if (section.includes('aria-labelledby="inline-enquiry-title"')) {
      section = section.replace('<div class="section-title"><h2 id="inline-enquiry-title">', '<div class="section-title"><p class="eyebrow">GET IN TOUCH</p><h2 id="inline-enquiry-title">');
    }
    return section;
  });

  // Reuse the generator's original heading and approved hero copy without rewriting either.
  const match = html.match(/<section class="site-hero[^"]*"><div class="wrap"><div class="hero-grid"><div class="copy">([\s\S]*?)<\/div>(?:<figure[\s\S]*?<\/figure>)?<\/div><\/div><\/section>/);
  if (!match) throw new Error('Homepage hero structure changed; update the visual transform');
  const eyebrow = match[1].match(/<p class="eyebrow">[\s\S]*?<\/p>/)?.[0] || '';
  const copy = match[1].replace(eyebrow, '');
  const heading = copy.match(/<h1[\s\S]*?<\/h1>/)?.[0] || '';
  const action = copy.match(/<p[^>]*>\s*<a class="btn btn-primary"[\s\S]*?<\/p>/)?.[0] || '';
  const description = copy.replace(heading, '').replace(action, '');
  // The reception is already approved for the public hero. Extra slides use the existing publication gate.
  const slides = [{file:'gh-reception',alt:'Reception at Livance Delhi centre'}, ...[
    {file:'gh-workspace',alt:'Open workspace at Livance Delhi centre'},
    {file:'gh-lounge',alt:'Lounge at Livance Delhi centre'}
  ].filter(photo => preview || (settings.approvedPhotos && settings.approvedPhotoFiles.includes(photo.file+'.webp')))];
  const photos = slides.map((photo,i)=>`<img class="terra-slide${i===0?' is-active':''}" src="/site/${photo.file}.webp" alt="${photo.alt}" width="960" height="539" ${i===0?'fetchpriority="high"':'loading="lazy" aria-hidden="true"'} decoding="async">`).join('');
  const controls = slides.length>1 ? `<div class="terra-slider-controls" aria-label="Workspace slideshow controls"><button type="button" data-terra-prev aria-label="Previous photo">←</button><span class="terra-slide-count" aria-live="polite">01 / 0${slides.length}</span><button type="button" data-terra-next aria-label="Next photo">→</button><button type="button" data-terra-pause aria-label="Pause slideshow" aria-pressed="false">Ⅱ</button></div>` : '';
  const hero = `<section class="home-hero"><div class="wrap"><div class="home-hero-media" data-terra-slider aria-label="Livance workspace photographs"><div class="terra-photo-stage">${photos}</div><div class="home-hero-copy"><div class="wc-hero-title wc-enter">${eyebrow}${heading}</div><div class="terra-intro-side wc-enter"><div class="larkwell-hero-description">${description}</div>${action}</div></div>${controls}</div>${bookingFinder}</div></section><section class="larkwell-stats" aria-label="Livance centres at a glance"><div class="wrap"><div><strong>2</strong><span>Centres in Delhi NCR</span></div><div><strong>${settings.centres.delhi.size}</strong><span>Delhi · Ghitorni</span></div><div><strong>${settings.centres.gurgaon.size}</strong><span>Gurgaon · NH-8</span></div><div><strong>Mon – Sat</strong><span>Centre opening days</span></div></div></section>`;
  return html.replace(match[0], hero).replace(/(<section class="home-section content-section[^"]*" id="how-it-works"[^>]*>)/, communitySection(preview,settings)+'$1');
}
