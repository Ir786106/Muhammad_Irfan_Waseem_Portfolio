import { createHash } from 'node:crypto';
import { profile } from './profile.mjs';
const { name: owner, shortName, role, summary, bio, experience, email, github, linkedin, resume } = profile;
import { base, origin } from './config.mjs';
const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
const chips = tags => `<ul class="chips">${tags.map(tag => `<li>${escape(tag)}</li>`).join('')}</ul>`;
const arrow = '<span aria-hidden="true">↗</span>';
const icon = (path) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const sun = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>');
const menu = icon('<path d="M4 7h16M4 12h16M4 17h16"/>');
const githubIcon = icon('<path d="M9 19c-4 1-4-2-6-2m12 4v-3a3 3 0 0 0-.8-2c2.7-.3 5.5-1.3 5.5-6A5 5 0 0 0 18.4 7a4.5 4.5 0 0 0-.1-3s-1-.3-3.3 1.3a12 12 0 0 0-6 0C6.7 3.7 5.7 4 5.7 4a4.5 4.5 0 0 0-.1 3A5 5 0 0 0 4.3 10c0 4.7 2.8 5.7 5.5 6A3 3 0 0 0 9 18v3"/>');
const social = `<a href="${github}" aria-label="GitHub">${githubIcon}</a><a href="${linkedin}" aria-label="LinkedIn"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="5" r="2"/><path d="M3 9h4v12H3zm7 0h4v2a4 4 0 0 1 7 3v7h-4v-6c0-2-3-2-3 0v6h-4z"/></svg></a>`;

const toolkit = [
  [
    "Mobile development",
    [
      "Flutter",
      "Dart",
      "Provider",
      "GetX"
    ],
    "mandi-pro-erp",
    "Mandi Pro ERP",
    "<rect x=\"7\" y=\"2\" width=\"10\" height=\"20\" rx=\"2\"/><path d=\"M11 18h2\"/>"
  ],
  [
    "Frontend development",
    [
      "React",
      "TypeScript",
      "JavaScript",
      "HTML",
      "CSS"
    ],
    "teamsync",
    "TeamSync",
    "<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18\"/>"
  ],
  [
    "Backend development",
    [
      "Node.js",
      "Express.js",
      "Firebase Authentication"
    ],
    "teamsync",
    "TeamSync",
    "<rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"1\"/><path d=\"M7 7h.01M7 17h.01\"/>"
  ],
  [
    "Desktop development",
    ["Java 21", "Swing", "FlatLaf", "JDBC", "MySQL"],
    "hotel-management-system",
    "Hotel Management System",
    "<rect x=\"3\" y=\"4\" width=\"18\" height=\"13\" rx=\"2\"/><path d=\"M8 21h8m-4-4v4\"/>"
  ],
  [
    "Databases and storage",
    [
      "Firestore",
      "MongoDB",
      "Mongoose",
      "Supabase"
    ],
    "millx-erp",
    "MillX ERP",
    "<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3\"/>"
  ],
  [
    "Engineering and security",
    [
      "Authorization",
      "API integration",
      "Testing"
    ],
    "food-fight",
    "Food Fight",
    "<path d=\"M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10z\"/><path d=\"m9 12 2 2 4-4\"/>"
  ]
];
const process = [
  [
    "Understand",
    "Identify who hands off a Food Fight order.",
    "<circle cx=\"11\" cy=\"11\" r=\"6\"/><path d=\"m16 16 5 5\"/>"
  ],
  [
    "Research",
    "Map paddy intake through delivery in MillX.",
    "<path d=\"M4 4h16v16H4zM8 8h8M8 12h8M8 16h4\"/>"
  ],
  [
    "Design",
    "Connect transactions and balances in Mandi Pro.",
    "<path d=\"m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5\"/>"
  ],
  [
    "Develop",
    "Model workspaces, projects and tasks in TeamSync.",
    "<path d=\"m8 6-6 6 6 6m8-12 6 6-6 6\"/>"
  ],
  [
    "Test",
    "Check checkout retries and cash settlement in Food Fight.",
    "<path d=\"m5 12 4 4L19 6\"/>"
  ],
  [
    "Improve",
    "Track offline operation as future scope in Mandi Pro.",
    "<path d=\"M20 11a8 8 0 1 0-2 6m2-6V5m0 6h-6\"/>"
  ]
];

const themeInit = "try{const theme=localStorage.getItem('portfolio-theme');if(theme==='light'||theme==='dark')document.documentElement.dataset.theme=theme}catch{}";
const themeHash = createHash('sha256').update(themeInit).digest('base64');

function layout({title, description, route = '', root = './', body, data, hasGallery = false, socialImage = { file: "social.jpg", width: 1200, height: 630, alt: "Muhammad Irfan Waseem against an illustrated landscape" }, missing = false}) {
  const canonical = origin + route;
  const pageTitle = title ? `${title} | ${owner}` : `${owner} | ${role}`;
  const current = route.startsWith('work/') ? ' aria-current="page"' : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-${themeHash}'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<meta name="description" content="${escape(description)}">
<meta name="author" content="${escape(owner)}">
<meta name="theme-color" content="#F3EFE5">
${missing ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canonical}">`}
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(pageTitle)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${origin}assets/${escape(socialImage.file)}">
<meta property="og:image:width" content="${socialImage.width}">
<meta property="og:image:height" content="${socialImage.height}">
<meta property="og:image:alt" content="${escape(socialImage.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escape(pageTitle)}">
<meta name="twitter:description" content="${escape(description)}">
<meta name="twitter:image" content="${origin}assets/${escape(socialImage.file)}">
<meta name="twitter:image:alt" content="${escape(socialImage.alt)}">
<link rel="icon" href="${root}assets/mark.svg" type="image/svg+xml">
<script>${themeInit}</script>
<link rel="stylesheet" href="${root}styles.css">
<link rel="stylesheet" href="${root}cinema.css">
<link rel="stylesheet" href="${root}world.css">
<script type="module" src="${root}site.mjs"></script>
${hasGallery ? `<script type="module" src="${root}gallery.mjs"></script>` : ''}
${route === '' && !missing ? `<script type="module" src="${root}motion.mjs"></script><script type="module" src="${root}legacy.mjs"></script>` : ''}
${data ? `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org',...data}).replaceAll('<','\\u003c')}</script>` : ''}
</head>
<body id="top"${route === '' && !missing ? ' class="home-page world-home"' : ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="header shell">
<a class="brand" href="${root}" aria-label="${owner}, home"><img src="${root}assets/mark.svg" width="36" height="36" alt=""> <span>${escape(shortName)}</span></a>
<nav id="navigation" aria-label="Main navigation">
<a data-section="top" href="${root}"${route === '' && !missing ? ' aria-current="page"' : ''}>Home</a>
<a data-section="work" href="${route === '' && !missing ? '#work' : root + 'work/'}"${current}>Work</a>
<a href="${root}profile/"${route === 'profile/' ? ' aria-current="page"' : ''}>Profile</a>
<a data-section="experience" href="${root}#experience">Experience</a>
<a href="${root}skills/"${route === 'skills/' ? ' aria-current="page"' : ''}>Skills</a>
<a href="${root}contact/"${route === 'contact/' ? ' aria-current="page"' : ''}>Contact</a>
</nav>
<div class="header-actions"><a class="resume-nav" href="${root}${resume}">Résumé ${arrow}</a>
<button class="icon-button" type="button" data-theme-toggle hidden aria-label="Dark theme" aria-pressed="false">${sun}</button>
<button class="icon-button menu-button" type="button" data-menu hidden aria-controls="navigation" aria-expanded="false" aria-label="Open navigation">${menu}</button></div>
</header>
<main id="main" tabindex="-1">${body}</main>
<footer class="shell footer"><a href="${root}" class="brand"><img src="${root}assets/mark.svg" width="32" height="32" alt=""> ${owner}</a><span class="footer-role">${escape(role)}</span><div class="footer-links"><a href="${root}work/">Work</a><a href="${root}profile/">Profile</a><a href="${root}skills/">Skills</a><a href="${root}contact/">Contact</a><a href="${root}${resume}">Résumé</a>${social}<a href="#top">Back to top ↑</a></div><small>© ${new Date().getUTCFullYear()} ${escape(shortName)}</small></footer>
</body>
</html>`;
}

const evidence = {
  'food-fight': { file: 'food-fight-cover.png', width: 960, height: 304, alt: 'Food Fight release artwork', caption: 'Official release artwork' }
};

function engineeringDiagram(proof) {
  return `<figure class="project-visual evidence-diagram"><figcaption><span>Source-based diagram</span><strong>${escape(proof.diagramTitle)}</strong></figcaption><ol>${proof.layers.map(([title, detail]) => `<li><strong>${escape(title)}</strong><span>${escape(detail)}</span></li>`).join('')}</ol></figure>`;
}

function releaseArtwork(root) {
  const image = evidence['food-fight'];
  return `<figure class="project-visual project-cover official"><img src="${root}assets/${image.file}" width="${image.width}" height="${image.height}" fetchpriority="high" alt="${image.alt}"><figcaption>${image.caption}</figcaption></figure>`;
}

function showcaseImage(image, root, { priority = false, card = false, fullWidth = false } = {}) {
  const source = root + 'assets/';
  const candidates = image.variants?.map(({ file, width }) => source + escape(file) + ' ' + width + 'w').join(', ');
  const fallback = image.variants?.find(item => item.width >= 960)?.file || image.file;
  const sizes = fullWidth ? '(max-width: 1200px) 92vw, 1130px' : card ? '(max-width: 820px) 92vw, 48vw' : '(max-width: 820px) 92vw, 1200px';
  return `<img src="${source}${escape(fallback)}"${candidates ? ` srcset="${candidates}" sizes="${sizes}"` : ''} width="${image.width}" height="${image.height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="${escape(card ? '' : image.alt)}">`;
}

function projectVisual(project, root, { linked = false, fullWidth = false } = {}) {
  const title = escape(project.title);
  const artwork = project.cover || project.showcase?.[0];
  const source = root + 'assets/' + escape(project.id) + '-editorial';
  const cover = artwork ? showcaseImage(artwork, root, { card: linked, fullWidth }) : `<img src="${source}.webp" srcset="${source}-480.webp 480w, ${source}.webp 960w" sizes="${fullWidth ? "(max-width: 1200px) 92vw, 1130px" : "(max-width: 820px) 92vw, 48vw"}" width="960" height="540" loading="lazy" alt="">`;
  return `<figure class="project-visual project-cover"${artwork ? ' data-showcase' : ''}>${linked ? `<a href="${root}work/${project.id}/" aria-label="Read the ${title} case study">${cover}</a>` : cover}<figcaption>${escape(artwork?.caption ?? 'Concept artwork')} · ${title}</figcaption></figure>`;
}

function captureDialog(id, images, root) {
  return `<dialog class="capture-viewer" aria-labelledby="${id}"><div class="capture-controls"><strong id="${id}" data-capture-title aria-live="polite"></strong><button type="button" data-capture-close autofocus>Close</button></div><img src="${root}assets/${escape(images[0].file)}" alt="" loading="lazy" decoding="async"><div class="capture-controls"${images.length < 2 ? ' hidden' : ''}><button type="button" data-capture-step="-1">Previous</button><button type="button" data-capture-step="1">Next</button></div></dialog>`;
}

function captureFigure(image, root, primary = false) {
  return `<figure class="${primary ? 'project-visual project-cover showcase-main' : 'evidence-art'}"><a href="${root}assets/${escape(image.file)}" aria-label="Enlarge ${escape(image.caption)}">${showcaseImage(image, root, { priority: primary })}</a><figcaption>${escape(image.caption)}</figcaption></figure>`;
}

function projectMedia(project, root) {
  if (!project.media?.length) return '';
  return `<div class="project-captures" data-captures><h3>Application screenshots</h3>${project.media.map(image => captureFigure(image, root)).join('')}${captureDialog('capture-title', project.media, root)}</div>`;
}

function projectShowcase(project, root) {
  const images = project.showcase || [];
  if (!images.length) return evidence[project.id] ? releaseArtwork(root) : projectVisual(project, root);
  return `<div class="project-showcase" data-captures>${captureFigure(images[0], root, true)}${images.length > 1 ? `<div class="showcase-alternates">${images.slice(1).map(image => captureFigure(image, root)).join('')}</div>` : ''}${captureDialog('showcase-title', images, root)}</div>`;
}

function cards(projects, root, heading = 'h3') {
  return `<div class="project-list">${projects.map((project, index) => `<article class="project-row"${project.tone ? ` data-tone="${escape(project.tone)}"` : ''} data-category="${escape(project.type)}">
<header class="project-title">${project.number ? `<span class="eyebrow">${escape(project.number)}</span>` : ''}<${heading}><a href="${root}work/${project.id}/">${escape(project.title)}</a></${heading}></header>
${projectVisual(project, root, { linked: true, fullWidth: index === 0 })}
<div class="project-info"><p class="eyebrow">${escape(project.type)} · ${escape(project.status)}</p>
<p class="project-description">${escape(project.description)}</p>${project.role ? `<p class="project-role">${escape(project.role)}</p>` : ''}${chips(project.tags.slice(0, 3))}
${project.proof ? `<p class="project-proof"><strong>${escape(project.proof.heading)}</strong><a href="${root}work/${project.id}/#engineering" aria-label="Engineering evidence for ${escape(project.title)}">Engineering evidence ${arrow}</a></p>` : ''}
<div class="project-actions"><a href="${root}work/${project.id}/">View case study ${arrow}</a><a href="${project.repo}">GitHub ${arrow}</a>${project.release ? `<a href="${project.release}">Release ${arrow}</a>` : ''}</div></div></article>`).join('')}</div>`;
}

export function home(projects) {
  return layout({description:'Mobile and full-stack developer building Flutter apps, ERP systems and business software. Explore Muhammad Irfan Waseem’s projects.',data:{'@graph':[{'@type':'ProfilePage','@id':origin+'#profile',url:origin,mainEntity:{'@id':origin+'#person'}},{'@type':'Person','@id':origin+'#person',name:owner,url:origin,jobTitle:role,sameAs:[github,linkedin]},{'@type':'WebSite',name:owner+' Portfolio',url:origin,publisher:{'@id':origin+'#person'}}]},body:`
<section class="hero" data-scene aria-labelledby="hero-title">
<div class="hero-world" aria-hidden="true">
  <picture class="hero-land"><source media="(max-width: 700px)" srcset="./assets/dawn-mobile.webp"><img src="./assets/dawn.webp" srcset="./assets/dawn-1280.webp 1280w, ./assets/dawn.webp 1536w" sizes="100vw" width="1536" height="1024" alt="" fetchpriority="high"></picture>
  <picture class="hero-land hero-near"><source media="(max-width: 700px)" srcset="./assets/dawn-mobile.webp"><img src="./assets/dawn.webp" srcset="./assets/dawn-1280.webp 1280w, ./assets/dawn.webp 1536w" sizes="100vw" width="1536" height="1024" alt=""></picture>
  <div class="hero-mist"></div><span class="ink-disc"></span><span class="ink-bough"></span><span class="opening-leaf"></span><div class="hero-ink" aria-hidden="true"></div>
    <div class="hero-vignette"></div>
</div>
<div class="hero-content shell"><div class="seated-scene" aria-hidden="true"><img class="scene-ledge" src="./assets/hero-ledge.webp" srcset="./assets/hero-ledge-480.webp 480w, ./assets/hero-ledge-640.webp 640w, ./assets/hero-ledge.webp 960w" sizes="(max-width: 580px) 92vw, (max-width: 820px) 544px, 39vw" width="960" height="640" alt=""><div class="scene-ground-shadow"></div><div class="figure-rig" data-character>
    <img class="figure-body" src="./assets/cinema-character.webp" alt="" width="560" height="700" fetchpriority="high">
    <img class="figure-breath" src="./assets/cinema-character.webp" alt="" width="560" height="700">
    <img class="figure-blink" src="./assets/cinema-blink.svg" alt="" width="560" height="700">
  </div></div>
<div class="hero-copy">
<p class="eyebrow ink-signature">The Art of Engineering</p>
<h1 id="hero-title">Building software that <em>solves real problems.</em></h1>
<div class="hero-credit"><span class="hero-name">${escape(owner)}</span><span>${escape(role)}</span></div><p class="hero-description">${escape(summary)}</p>
<div class="hero-actions"><a class="button primary" href="#work">Explore my work <span aria-hidden="true">↓</span></a><a class="button" href="./assets/resume.pdf">View résumé ${arrow}</a><a class="button" href="#contact">Contact me <span aria-hidden="true">↓</span></a></div>
<div class="socials">${social}<a href="mailto:${email}" aria-label="Email">${icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}</a></div></div></div>
<div class="hero-bottom shell"><button type="button" class="intro-skip" data-skip-intro hidden>Skip intro</button><button type="button" class="intro-skip motion-button" data-pause-motion hidden aria-pressed="false">Pause motion</button><a href="#work">Continue to selected work <span aria-hidden="true">↓</span></a></div>
</section>
<section class="craft-chapter" id="work" aria-labelledby="work-title">
<div class="chapter-opening ink-divider" data-chapter><img class="chapter-land" src="./assets/craft.webp" width="1536" height="512" loading="lazy" alt=""><div class="shell chapter-copy"><h2 id="work-title">Selected work.</h2><p>Engineering case studies across food ordering, hotel front-desk operations, grain management, and team collaboration.</p><a href="./work/" class="button">View all work</a></div></div>
<div class="shell craft-work editorial-work">${cards(projects.filter(project => !project.additional),'./')}</div></section>
${methodSection("./")}${skillsSection("./")}${profileSections("./")}<section class="section shell split more"><div><p class="eyebrow">More work</p><h2>Beyond the case studies.</h2></div><div class="additional-work">${archiveRows(projects.filter(project => project.additional),'./')}<a class="button" href="${github}?tab=repositories">All GitHub repositories ${arrow}</a></div></section>
${contactSection("./")}`});
}

function profileSections(root) {
  return `<section class="section about" id="about" aria-labelledby="about-title"><div class="shell about-layout"><figure class="about-portrait"><img src="${root}assets/about-portrait.webp" width="640" height="800" loading="lazy" alt="${escape(owner)} seated in a dark denim jacket"></figure><div class="about-copy"><p class="eyebrow">About</p><h2 id="about-title">The person behind the code.</h2><p class="lead">${escape(bio)}</p><p>I’m interested in the decisions behind an interface, from retry-safe checkout to coordinating inventory and account updates. I’m studying backend architecture and application security alongside my project work.</p><a class="button" href="${root}${resume}">View résumé ${arrow}</a> ${root === "./" ? `<a class="button" href="./profile/">Full profile ${arrow}</a>` : ""} <a class="button" href="${root}contact/">Contact me <span aria-hidden="true">↓</span></a></div></div></section>
<section class="section shell split" id="experience" aria-labelledby="experience-title">
<div><p class="eyebrow">Background</p><h2 id="experience-title">Experience &amp; education.</h2></div>
<ol class="experience-list">${experience.map(entry => `<li><div class="experience-date">${escape(entry.dates)}</div><div><p class="eyebrow">${escape(entry.kind)}</p><h3>${escape(entry.title)}</h3>${entry.organization ? `<p>${escape(entry.organization)}</p>` : ""}${entry.detail ? `<p>${escape(entry.detail)}</p>` : ""}</div></li>`).join("")}</ol></section>`;
}

function skillsSection(root) {
  return `<section class="section shell split craft-skills" id="skills" aria-labelledby="skills-title"><div><p class="eyebrow">Capabilities</p><h2 id="skills-title">My toolkit.</h2></div><dl class="toolkit">${toolkit.map(([title, tools, id, evidenceName, glyph]) => `<div><dt>${icon(glyph)} ${escape(title)}</dt><dd>${chips(tools)}<a href="${root}work/${id}/">${escape(evidenceName)} ${arrow}</a></dd></div>`).join("")}</dl></section>`;
}

function methodSection(root) {
  return `<section class="section shell" aria-labelledby="method-title"><p class="eyebrow">Approach</p><h2 id="method-title">Designing and building software.</h2><p class="lead">I start with the workflow people need to complete, then test whether the software supports it.</p><ol class="process">${process.map(([label, detail, glyph]) => `<li><strong>${icon(glyph)} ${escape(label)}</strong><span>${escape(detail)}</span></li>`).join("")}</ol></section>`;
}

function contactSection(root, heading = 'h2') {
  return `<section class="contact ink-divider" id="contact" aria-labelledby="contact-title" data-contact-scene>
<img class="contact-land" src="${root}assets/connection.webp" width="1536" height="512" loading="lazy" alt="">
<div class="shell contact-layout"><div class="contact-copy"><${heading} id="contact-title">Let’s build something meaningful.</${heading}>
<p>Have a project in mind, a development opportunity, or a question about my work? Tell me what you’re building.</p>
<div class="contact-address"><a href="mailto:${email}">${email}</a><button class="button" type="button" data-copy="${email}" hidden>Copy email</button></div>
<p class="copy-status" data-copy-status role="status"></p><div class="contact-links"><a href="${github}">GitHub ${arrow}</a><a href="${linkedin}">LinkedIn ${arrow}</a><a href="${root}${resume}">Résumé ${arrow}</a></div></div>
<form class="inquiry" data-inquiry data-email="${email}" hidden aria-describedby="inquiry-note">
<h3>Project inquiries</h3><p id="inquiry-note">This opens a draft in your email app. Send it there, or copy your inquiry into another email app.</p>
<div class="inquiry-fields"><label>Full name <input name="name" autocomplete="name" required maxlength="100"></label>
<label>Email address <input name="email" type="email" autocomplete="email" required maxlength="160"></label>
<label class="inquiry-wide">Inquiry type <select name="type" required><option value="">Choose an inquiry type</option><option>Flutter / Mobile App Development</option><option>Web Development</option><option>Full-Stack Development</option><option>Freelance Project</option><option>Internship or Job Opportunity</option><option>Collaboration</option><option>General Inquiry</option><option>Other</option></select></label>
<label class="inquiry-wide">Subject <input name="subject" required maxlength="120"></label>
<label class="inquiry-wide">Message <textarea name="message" rows="4" required minlength="10" maxlength="700"></textarea></label></div>
<button type="submit" class="button primary">Open email draft ${arrow}</button><button type="button" class="button" data-inquiry-copy>Copy inquiry</button><p data-inquiry-status role="status"></p><label data-inquiry-manual hidden>Copy your inquiry manually <textarea readonly rows="5"></textarea></label>
</form></div></section>`;
}

export function profilePage() {
  return layout({ title: 'Profile', description: 'Meet Muhammad Irfan Waseem and explore his development background, education and engineering interests.', route: 'profile/', root: '../', body: `<header class="shell editorial-intro"><p class="eyebrow">Profile</p><h1>${escape(owner)}</h1><p>${escape(role)}</p></header>${profileSections('../')}` });
}

export function skills() {
  return layout({ title: 'Skills', description: 'Explore the developer toolkit behind Muhammad Irfan Waseem’s mobile, web, desktop and business systems projects.', route: 'skills/', root: '../', body: `<header class="shell editorial-intro"><p class="eyebrow">Skills</p><h1>Professional capabilities.</h1><p>Engineering practices linked to the projects that use them.</p></header>${skillsSection('../')}${methodSection('../')}` });
}

export function contact() {
  return layout({ title: 'Contact', description: 'Contact Muhammad Irfan Waseem for development projects, collaborations and professional opportunities.', route: 'contact/', root: '../', body: contactSection('../', 'h1') });
}

function archiveRows(projects, root, { archive = false } = {}) {
  return `<div class="archive-list">${projects.map(project => `<article data-category="${escape(project.type)}" data-status-value="${escape(project.status)}" data-technologies="${escape(JSON.stringify(project.tags))}">
  ${projectVisual(project, root, { linked: true })}
  <${archive ? "h2" : "h3"}><a href="${root}work/${project.id}/">${escape(project.title)}</a></${archive ? "h2" : "h3"}>
  <p class="eyebrow">${archive && !project.additional ? "Featured · " : ""}${escape(project.type)} · ${escape(project.status)}</p>
  <p>${escape(project.description)}</p>${chips(project.tags)}
  <div class="project-actions"><a href="${root}work/${project.id}/">Read case study ${arrow}</a><a href="${escape(project.repo)}">Repository ${arrow}</a>${project.release ? `<a href="${escape(project.release)}">Release ${arrow}</a>` : ""}</div></article>`).join('')}</div>`;
}
export function redirect(target, route) {
  const destination = '../'.repeat(route.split('/').filter(Boolean).length) + target;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Project moved</title><link rel="canonical" href="${origin + target}"><meta http-equiv="refresh" content="0;url=${destination}"></head><body><main><h1>Project moved</h1><p><a href="${destination}">Continue to the project</a></p></main></body></html>`;
}

export function work(projects) {
  const categoryButtons = ['All', ...new Set(projects.map(project => project.type))];
  const technologies = [...new Set(projects.flatMap(project => project.tags))].sort((a, b) => a.localeCompare(b));
  const statuses = [...new Set(projects.map(project => project.status))];
  const options = values => values.map(value => `<option>${escape(value)}</option>`).join('');
  return layout({title:'All projects',description:'Case studies on Flutter, Firebase, grain-market software and multi-tenant web applications.',route:'work/',root:'../',body:`
<section class="section shell inside work-archive">
<h1>All projects.</h1><p class="lead">Mobile products, operational systems, and web software.</p>
<div class="archive-controls" data-project-controls hidden>
<label class="archive-search" data-project-search>Search projects <input type="search" placeholder="Title, technology, or status"></label>
<div class="archive-select"><label for="archive-technology">Technology</label><select id="archive-technology" data-technology><option value="">All technologies</option>${options(technologies)}</select></div>
<div class="archive-select"><label for="archive-status">Development status</label><select id="archive-status" data-status><option value="">All statuses</option>${options(statuses)}</select></div>
<button class="button" type="button" data-clear-filters>Clear filters</button>
<div class="filters" data-filters role="group" aria-label="Project categories">${categoryButtons.map((filter, index) => `<button type="button" class="button" data-filter="${escape(filter)}" aria-pressed="${index === 0}">${escape(filter)}</button>`).join('')}</div>
<p data-results role="status"></p><p data-empty-projects hidden>No projects match your search. Change a filter or clear all filters.</p>
</div>
${archiveRows(projects, '../', { archive: true })}
</section>`});
}

function releaseCenter(project) {
  const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(project.releaseDate));
  return `<section id="downloads"><div><h2>Downloads</h2></div><div>
    <p><strong>Stable v1.8.0</strong> · <time datetime="${escape(project.releaseDate)}">${date}</time></p>
    <ul class="release-assets">${project.downloads.map(({ label, format, bytes, sha256, href }) => `<li>
      <div><strong>${escape(label)}</strong><span>${escape(format)} · ${(bytes / 1e6).toFixed(1)} MB</span></div>
      <a href="${escape(href)}">Download for ${escape(label)} ${arrow}</a>
      <details><summary>Published SHA-256</summary><code>${escape(sha256)}</code></details>
    </li>`).join("")}</ul>
    <p><a href="${escape(project.release)}">Stable release notes and all files ${arrow}</a></p>
    <p><a href="${escape(project.previewRelease)}">Preview v1.8.2 Build 19 ${arrow}</a> · Prerelease</p>
  </div></section>`;
}

export function study(project, next, previous, projects = []) {
  const root = '../../';
  const route = 'work/' + project.id + '/';
  const title = escape(project.title);
  const related = projects.filter(candidate => candidate.id !== project.id
    && (candidate.type === project.type || candidate.tags.some(tag => project.tags.includes(tag)))).slice(0, 3);
  const previousLink = previous ? `<a class="next-project" href="../${previous.id}/"><span class="eyebrow">Previous case study</span><strong>${escape(previous.title)}</strong></a>` : '';
  return layout({
    title: project.title,
    description: project.description,
    route,
    hasGallery: Boolean(project.media?.length || project.showcase?.length),
    socialImage: project.cover || project.showcase?.[0] || evidence[project.id] || { file: project.id + "-editorial.webp", width: 960, height: 540, alt: project.title + " concept artwork" },
    root,
    data: { '@graph': [
      { '@type': 'SoftwareApplication', name: project.title, description: project.description, url: origin + route, sameAs: [project.repo] },
      { '@type': 'BreadcrumbList', itemListElement: [[owner, origin], ['Work', origin + 'work/'], [project.title, origin + route]].map(([name, item], index) =>
        ({ '@type': 'ListItem', position: index + 1, name, item })) }
    ] },
    body: `<article class="shell case-study editorial-study"${project.tone ? ` data-tone="${escape(project.tone)}"` : ''}>
<header class="case-header">
  <nav aria-label="Breadcrumb"><a class="back-link" href="../">← All projects</a></nav>
  <div class="study-heading">
    <div><p class="eyebrow">${escape(project.type)}</p><h1>${title}</h1></div>
    <div><p class="lead">${escape(project.description)}</p><div class="hero-actions">
      <a class="button primary" href="${escape(project.repo)}">Source repository ${arrow}</a>
      ${project.release ? `<a class="button" href="${escape(project.release)}">${escape(project.releaseLabel || 'Android & Windows release')} ${arrow}</a>` : ''}
    </div></div>
  </div>
  ${projectShowcase(project, root)}
  <dl class="study-facts"><div><dt>Project status</dt><dd>${escape(project.status)}</dd></div>
  ${project.role ? `<div><dt>My role</dt><dd>${escape(project.role)}</dd></div>` : ''}
  <div><dt>Technology</dt><dd>${chips(project.tags)}</dd></div></dl>
</header>
<nav class="case-jumps" aria-label="In this case study"><a href="#overview">Overview</a>${project.role ? '<a href="#contribution">Contribution</a>' : ''}${project.roles ? '<a href="#application-roles">Application roles</a>' : ''}<a href="#workflow">Workflow</a>${project.media?.length ? '<a href="#product-experience">Screenshots</a>' : ''}<a href="#engineering">Engineering</a>${project.security || project.tradeoffs ? '<a href="#decisions">Decisions</a>' : ''}${project.result || project.nextStep ? '<a href="#outcome">Outcome</a>' : ''}<a href="#verification">Verification</a>${project.downloads ? '<a href="#downloads">Downloads</a>' : ''}</nav>
<div class="case-body study-story">
  <section id="overview"><div><p class="eyebrow">Context</p><h2>The problem</h2></div><div><p class="lead">${escape(project.problem)}</p><p><strong>Who it serves</strong><br>${escape(project.users)}</p></div></section>
  ${project.role ? `<section id="contribution"><div><h2>My contribution</h2></div><div><p>${escape(project.role)}</p><p><a href="${escape(project.source || project.repo)}">Project source and documentation ${arrow}</a></p></div></section>` : ""}
  ${project.roles ? `<section id="application-roles"><div><h2>Application roles</h2></div><div><dl class="case-evidence">${project.roles.map(([label, description]) => `<dt>${escape(label)}</dt><dd>${escape(description)}</dd>`).join("")}</dl><p><a href="${escape(project.releaseSource)}">Role documentation ${arrow}</a></p></div></section>` : ''}
  <section id="workflow"><div><h2>Core workflow</h2></div><div><ol class="flow">${project.flow.map(step => `<li>${escape(step)}</li>`).join('')}</ol>${project.features ? `<ul>${project.features.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}</div></section>
  ${project.media?.length ? `<section id="product-experience"><div><h2>Product experience</h2></div>${projectMedia(project, root)}</section>` : ""}
  <section id="engineering"><div><h2>Engineering</h2></div><div><p>${escape(project.architecture)}</p>
    ${project.dataModel ? `<h3>Data model and integrations</h3><dl class="case-evidence"><dt>Records</dt><dd>${escape(project.dataModel)}</dd><dt>Interfaces</dt><dd>${escape(project.integration)}</dd></dl><p><a href="${escape(project.technicalSource || project.source)}">Read the technical source ${arrow}</a></p>` : ''}
    ${project.proof ? `<h3>${escape(project.proof.heading)}</h3><p>${escape(project.proof.summary)}</p>${engineeringDiagram(project.proof)}<ul class="evidence-sources">${project.proof.references.map(ref => `<li><a href="${escape(ref.href)}">${escape(ref.label)} ${arrow}</a></li>`).join('')}</ul>` : ''}
    ${project.id === 'food-fight' ? `${project.showcase?.length ? releaseArtwork(root) : ''}<figure class="evidence-art"><img src="${root}assets/food-fight-architecture.png" width="1120" height="764" loading="lazy" alt="Food Fight architecture from role selection to Firebase services and order processing"><figcaption>Official architecture illustration</figcaption></figure>` : ''}
  </div></section>
  ${project.security || project.tradeoffs ? `<section id="decisions"><div><h2>Decisions and limits</h2></div><div>${project.security ? `<p>${escape(project.security)}</p>` : ''}${project.tradeoffs ? `<p>${escape(project.tradeoffs)}</p>` : ''}</div></section>` : ''}
  ${project.result || project.nextStep ? `<section id="outcome"><div><h2>Outcome and next step</h2></div><div><p>${escape(project.result || '')}</p><p>${escape(project.nextStep || '')}</p></div></section>` : ''}
  <section id="verification"><div><h2>Verification</h2></div><div>${project.proof ? `<p>${escape(project.proof.verification)}</p>` : ''}<p>${escape(project.verification)}</p><p><a href="${escape(project.source || project.repo)}">Project documentation ${arrow}</a></p></div></section>
  ${project.downloads ? releaseCenter(project) : ''}
</div>
${related.length ? `<section class="case-related" aria-labelledby="related-title"><h2 id="related-title">Related projects</h2><ul>${related.map(item => `<li><a href="../${escape(item.id)}/">${escape(item.title)} ${arrow}</a></li>`).join("")}</ul></section>` : ""}
<nav class="case-pagination" aria-label="Case study navigation">${previousLink}<a class="next-project" href="../${next.id}/"><span class="eyebrow">Next case study</span><strong>${escape(next.title)} ${arrow}</strong></a></nav></article>`
  });
}

export function notFound() {
  return layout({title:'Page not found',description:'Return to the portfolio homepage or browse the project index.',missing:true,root:base,body:`<section class="section shell inside lost-trail"><p class="eyebrow">404</p><h1>Page not found.</h1><p>The page may have moved. You can return home or find a case study in the project index.</p><div class="hero-actions"><a class="button primary" href="${base}">Go home</a><a class="button" href="${base}work/">Browse projects</a></div></section>`});
}
