# Ink and paper redesign review

## Baseline

The prior portfolio used a static Node build with browser ES modules. It already had seven case-study routes, project filters, a gallery, theme selection and a motion pause control. Visual inspection at 390, 768 and 1440 px found a monochrome landscape with a legible hero and seated character. The main styling gap was a distinct ink-wash identity across the hero and chapter boundaries. The enhanced mobile menu also left the page scrollable and the content behind it available to keyboard focus.

The [D.A.D. reference](https://d-a-d.gr/en/) informed the use of landscape framing and transitions into project stories. The branch drawing is original to this portfolio. Existing approved character and landscape images were reused.

## Implementation

- Centralized rice paper, charcoal, sage and vermilion in the existing semantic CSS variables.
- Added a decorative original branch framing the hero and chapter entries, with a restrained vermilion sun. The character and boulder retain their shared layout.
- Made the branch motion conditional on fine pointer, desktop width, active motion and the operating system's motion preference.
- Made page content inert and locked document scroll while the mobile menu is open. Esc closes the menu and restores focus. The JavaScript-free navigation remains available.
- Retained the project data and existing case-study paths, adapting their surfaces, borders and editorial accents to the updated palette.

## Screenshots

| Width | Before | After |
| --- | --- | --- |
| 390 px | [Baseline](before-390.webp) | [Redesign](after-390.webp) |
| 768 px | [Baseline](before-768.webp) | [Redesign](after-768.webp) |
| 1440 px | [Baseline](before-1440.webp) | [Redesign](after-1440.webp) |

## Verification

- Node 22 static build and 25 automated tests passed.
- Microsoft Edge passed 280 route, viewport, and color-scheme combinations across 10 routes and 14 widths. The suite also exercised mobile menu, theme, archive filtering, motion pause, no-JavaScript mode and missing decorative imagery.
- [Editable Figma foundations](https://www.figma.com/design/jI3BcmeUHRcHYwxfWeyrmZ) contain eight color variables and both visual palettes. The current Figma plan allowed a single variable mode. The moonlit palette is represented by editable swatches.

## Performance sample

Five local Edge lab runs per device profile used the portfolio's network and CPU throttling harness. Medians are reported here.

| Profile | LCP | CLS | Approximate blocking time |
| --- | --- | --- | --- |
| Mobile | 2.36 s | 0.000 | 18 ms |
| Desktop | 0.66 s | 0.001 | 0 ms |

These local timings are not Lighthouse scores or field data. Each sample finished without horizontal overflow or a captured browser error.

## Open items

Project metadata rules and emulator tests are documented in the [CMS foundations](../../cms/README.md). The role-protected project dashboard runs on local emulators. An opt-in GitHub RAW artwork manifest is available for the portfolio repository. Hosted Firebase configuration remains outstanding. The current V5 repository has no Firebase configuration. Confirm the target project, administrator UID and approved image repository before connecting the public portfolio to hosted content. The static portfolio remains the source of project data.

Full Figma desktop, tablet, and mobile layouts, browser coverage beyond Edge, and a current Lighthouse report remain outstanding. Keep the redesign on its review branch until the required review. If approved later, revert the merge and redeploy the prior revision to roll back.
