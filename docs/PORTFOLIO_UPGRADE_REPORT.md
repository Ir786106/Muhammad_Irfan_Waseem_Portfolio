# Portfolio V6 upgrade report

## Build and production baseline

V6 branches from the deployed v5.2.0 commit e6e6d85. The baseline and candidate both passed 37 automated tests. The public generator uses the existing project registry to build 13 canonical URLs. The deployment layout, CMS snapshot model, résumé path, Google ownership file, and legacy aliases are covered by the existing regression suite. The live throttled Edge measurement stopped on an 18-second page-load timeout, so it yielded no comparable baseline metrics.

## Implemented changes

| Area | Upgrade |
| --- | --- |
| Selected Work | Food Fight leads the desktop grid. MillX ERP, Hotel Management System, TeamSync and Mandi Pro ERP follow in the requested order. Mobile uses one column. Existing artwork and captions carry through. |
| Work archive | Eight projects use a single responsive grid. Visitors can combine search, category, technology and development status. Clear filters restores the complete list and returns focus to search. The result count and empty state respond to selection. |
| Case studies | Source-backed contribution text is grouped under My contribution when available. Hotel and EduQuest have a separate Product experience section for their existing captures. Shared project categories and technologies provide related links where applicable. |
| Contact | Visitors can supply a subject. The email draft and clipboard output retain that subject and the inquiry category. Email fallback remains available. |

## Baseline evidence and files

Baseline and candidate screenshots are under the ignored test-results/v6 directory when captured successfully. The candidate checks use the static preview under the GitHub Pages subdirectory. Files changed include public/site.mjs, public/world.css, src/pages.mjs, src/projects.json, scripts/build.mjs, scripts/check-browser.cjs and scripts/redesign.test.mjs.

## Scope and remaining evidence

- Concept artwork remains labeled. Authentic replacements or walkthroughs for projects that lack them require working application sessions or approved captures. Additional contribution claims, adoption metrics and test coverage require source evidence.
- Hosted inquiry delivery needs an approved provider and endpoint. Configure the provider to accept the portfolio origin, validate the inquiry server-side, rate-limit submissions, and return a delivery result. Update the site's Content Security Policy for that specific origin and test delivery with synthetic data before enabling the submit path. The existing GitHub Pages path offers an email draft and clipboard recovery today.
- The production CMS and its authorization were outside this pass. Existing emulator checks and the [CMS guide](../cms/README.md) describe project metadata export and review. Production sync requires an approved hosted Firebase configuration.
- Lighthouse, real-user performance, complete screen-reader or WCAG verification, and full security certification remain unmeasured. GitHub Pages limits custom HTTP response headers.

## Deployment and rollback

Run npm test and the Playwright browser matrix under the project base path. The existing main workflow builds and deploys Pages after the browser jobs succeed. After authorized deployment, verify the homepage, project URLs, sitemap and Google verification file. To roll back an approved production deployment, revert the merge on main and let the same Pages workflow redeploy it. The existing v5.2.0 release and its container tag also remain available for rollback.

## Security review of the changed paths

Archive rendering escapes project values before writing HTML attributes and options. Client filtering reads those values and updates textContent, hidden state and focus. Contact uses native validity checks and encodes the subject and body before constructing an email draft. The public site's CSP still disallows form submissions. The tracked-file name scan found no environment files, private-key files or service-account JSON. The existing Firestore rules check an administrator allowlist for project writes and validate record fields and revisions. Deployed rules and live authorization were outside this check.

## Candidate browser and performance results

Chromium, Firefox and WebKit each passed 588 route, viewport and theme checks, for 1,764 checks total. The matrix includes all 18 requested widths, two supplemental landscape dimensions, and the retained 1836-pixel viewport. Browser checks also covered the archive filter combinations, clear-focus behavior, image decoding, case links, menu, theme, pause control, and JavaScript-disabled homepage. This was desktop browser emulation.

Five local throttled Chromium samples per profile produced a median homepage LCP of 2.47 seconds on mobile and 0.90 seconds on desktop. CLS was 0 and 0.0011 respectively. Mobile LCP ranged from 2.40 to 2.71 seconds. These are lab runs against the preview with no comparable baseline or Lighthouse score. Raw samples are in the ignored screenshots/performance-hardening/v6-candidate.json file.
