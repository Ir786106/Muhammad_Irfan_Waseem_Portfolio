# Portfolio audit update

## Changes and evidence

| Finding | Update |
| --- | --- |
| The homepage résumé was available in navigation but missing from the hero. | Added a direct résumé action in the hero beside Work and Contact. |
| Food Fight opened with concept art. | The case-study hero now features official release artwork at its native aspect ratio. The archive retains the labeled concept cover. |
| Application responsibilities were spread across the project text. | Added four role descriptions with a source link to the README at tag v1.8.0. |
| Downloads had links but limited release context. | Added a direct section link, the stable release date, platform and installer formats, decimal file sizes, published SHA-256 values, release notes, and a separate prerelease link. The public GitHub API supplied the metadata and both direct installer URLs returned HTTP 200 after redirects. |
| EduQuest screenshots supported direct navigation only. | Added a native dialog with previous and next controls, arrow keys, touch swipe and Escape. Closing restores the triggering link. Direct image links remain available with JavaScript disabled. |
| Case-study social metadata reused the personal homepage card. | All seven project pages now reference their own existing artwork. |

## Evidence files

- Food Fight download layout at 390, 768 and 1440 px is in `screenshots/redesign/food-fight-downloads-*.png`.
- EduQuest modal at phone width is in `screenshots/redesign/eduquest-lightbox-mobile.png`.
- The responsive build remains under the existing GitHub Pages subdirectory. Existing routes, theme controls, motion controls, résumé and inquiry form are preserved.

## Source changes

- `src/pages.mjs`
- `src/projects.json`
- `public/world.css`
- `public/gallery.mjs`

## Limits

Release assets were checked by HTTP request headers and GitHub metadata. The installers were not executed and their byte digests were not independently recomputed. Food Fight's authentic screenshots still require a verified demo or app session with synthetic data. The current hero uses official release artwork with a visible caption. No deployment, field performance measurement, full accessibility certification or real-device testing was performed in this pass.

## Test results

- npm test built 16 pages and passed all 25 tests.
- Playwright on Edge passed 280 route, width, and theme checks across 10 routes, 14 widths from 320 to 2560 px and both color schemes. The suite reported zero failures.
- Focused tests at 320, 390, 768 and 1440 px checked the résumé response, Food Fight artwork ratio, Downloads deep link, keyboard expansion of SHA-256 details and horizontal overflow.
- The EduQuest lightbox passed Enter, arrow keys, Previous, synthetic touch swipe, Escape, focus restoration and direct image navigation with JavaScript disabled.

## Evidence and browser CI upgrade

The current portfolio has eight public project case studies. Hotel Management System includes repository-backed evidence and offline interface captures. Other case studies should retain their concept labels until equivalent authentic captures or recorded walkthroughs are available.

| Area | Previous behavior | Upgrade |
| --- | --- | --- |
| Browser verification | The Playwright script ran on demand with Chromium. | The Pages workflow runs Chromium, Firefox and WebKit before deployment and publishing. Failed runs retain logs and a screenshot when available. |
| Release archive | Source archives included the npm manifest. | Source archives also include the npm dependency lockfile. |
| Production endpoint checks | The Pages job finished when the deploy action returned. | The job now requests the homepage, work archive, Hotel case study, sitemap and Google verification URL after deployment. |
| Desktop development | Hotel technologies were listed in the case study. | The homepage toolkit also lists Java 21, Swing, FlatLaf, JDBC and MySQL, with a link to the project. |

### Production baseline

The current production homepage, work archive and all eight case studies returned HTTP 200 with no redirects. The verification HTML and project-level robots.txt returned HTTP 200. The sitemap returned HTTP 200 as XML and contained ten URLs with a Googlebot user-agent request. The hostname-level robots.txt returned HTTP 404. The user-agent request establishes what the host served to the request. Google Search Console and Google-selected canonicals require property access.

### Open items

Authentic product captures and demos, verified internship deliverables and individual contributions, and measured project outcomes require source evidence. A hosted contact submission still needs a configured delivery service. The existing HTTPS origin and base-path options support custom builds. Production custom-domain routing, analytics activation, and field performance were outside this verification.

## Editorial redesign

D.A.D. Home and Big Blue returned HTTP 200 in Edge. At 390 px, both used a 350 px heading measure with a 20 px gutter. The reference home hero measured about 31 px with a 1.0 line height. The Big Blue hero measured 34 px with a 51 px line height. Big Blue sequences a single project introduction, large visuals, short narrative sections, and a contact close. The portfolio uses its existing Georgia and system type stack with original artwork.

The homepage gives each featured project a wide image, followed by its role, status and case-study links. The development process follows Selected Work and precedes capabilities and profile. Profile, Skills and Contact have direct routes with unique metadata and sitemap entries. Existing homepage anchors remain available for old links. The Contact page uses the existing copy and email-draft flow.

Before screenshots of the reference home, Big Blue and live portfolio are in the ignored test-results/design-before folder. Some narrow captures timed out while loading. After screenshots of the local build are in test-results/design-after. The static suite covers routing, metadata, assets, old routes, and the Google verification file.
