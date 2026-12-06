# Muhammad Irfan Waseem | Developer Portfolio

**Mobile & Full-Stack Developer**

I build Flutter applications and full-stack systems for food delivery, inventory management, and team collaboration. **The Art of Engineering** documents eight projects, from published software to academic work and prototypes.

**[Live portfolio](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)** · **[Project case studies](#project-case-studies)** · **[Résumé](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/assets/resume.pdf)** · **[Local development](#local-development)**

[![Build and deploy](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions/workflows/portfolio-pages.yml/badge.svg?branch=main)](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions/workflows/portfolio-pages.yml) · [Release v6.0.0](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/tag/v6.0.0) · [MIT License](LICENSE)

[![Desktop preview of The Art of Engineering portfolio](docs/readme/desktop.webp)](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)

## Project case studies

Each case study explains the problem, core workflow, engineering decisions and verification. Project maturity is listed alongside each entry.

| Project | Status | Engineering focus |
| --- | --- | --- |
| [Food Fight](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/food-fight/) | Published v1.8.0 release | Flutter and Firebase ordering, server-validated checkout, dispatch and cash collection |
| [MillX ERP](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/millx-erp/) | Academic final-year project | Flutter and Firebase workflows for a rice-mill supply chain |
| [Mandi Pro ERP](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/mandi-pro-erp/) | Working source repository | Grain transactions, inventory, party balances, and ledgers |
| [TeamSync SaaS](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/teamsync/) | Working prototype | MERN and TypeScript workspaces with membership-based access |
| [Saqib Shop](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/saqib-shop/) | Working source repository | Flutter retail point of sale, ledgers, and PDF records |
| [EduQuest](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/eduquest/) | Browser demo | Guest quiz workflow and an accessible application screenshot gallery |
| [HireReady PK](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/hire-ready/) | In development | AI-assisted interview and aptitude practice in its first phase |
| [Hotel Management System](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/hotel-management-system/) | Public Java beta (JAR) | Java Swing front desk with reservations, guest stays and MySQL folios |

## Portfolio previews

[Mobile homepage](docs/readme/mobile.webp) · [Light theme](docs/readme/light.webp) · [Project archive](docs/readme/work.webp) · [Food Fight case study](docs/readme/case.webp)

<details>
<summary>Animated previews</summary>

- [Cinematic banner](docs/readme/hero-banner.gif) · [Static banner](docs/readme/hero-banner.webp)
- [Typing headline](docs/readme/typing-headline.gif) · [Static headline](docs/readme/typing-headline.webp)
- [Portfolio tour](docs/readme/portfolio-tour.gif) · [Theme switch](docs/readme/theme-preview.gif) · [Mobile walkthrough](docs/readme/mobile-preview.gif)

</details>

## Architecture

The portfolio uses semantic HTML, CSS and browser ES modules. Node.js 22 renders static pages from local templates and content data. Responsive WebP assets and native lazy loading support the visual experience.

```mermaid
flowchart LR
    Content["Profile and project data"] --> Build["Node.js build"]
    Templates["HTML templates and CSS"] --> Build
    Assets["Images and browser modules"] --> Build
    Build --> Static["Static dist/"]
    Static --> Pages["GitHub Pages"]
    Static --> Archive["Website ZIP"]
    Static --> Container["GHCR self-hosting image"]
```

| Path | Purpose |
| --- | --- |
| [src/](src/) | Profile and project content, templates, and site configuration |
| [public/](public/) | Styles, browser modules, images and résumé |
| [scripts/](scripts/) | Build, preview, automated checks and packaging |
| [docs/](docs/) | Audit evidence and README media |
| [.github/workflows/](.github/workflows/) | Build, Pages deployment and publication jobs |

## Testing and verification

The [portfolio upgrade report](docs/PORTFOLIO_UPGRADE_REPORT.md) records the V6 candidate changes, verification, and deployment and rollback steps.

The [latest documented audit](docs/PORTFOLIO_LATEST_AUDIT.md) records 25 automated tests and 280 Edge checks across 10 routes, 14 viewport widths from 320–2560 px, and both themes. It covers keyboard interaction, reduced motion, and case-study deep links. The audit also documents its testing limits.

## Local development

Prerequisite is Node.js 22. The build has no third-party npm dependencies.

```powershell
git clone https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio.git
cd Muhammad_Irfan_Waseem_Portfolio
npm test
npm run preview
```

Open the [local portfolio](http://127.0.0.1:8179/Muhammad_Irfan_Waseem_Portfolio/).

| Command | Purpose |
| --- | --- |
| `npm run build` | Generate the static site in `dist/` |
| `npm run check` | Validate the existing build |
| `npm test` | Build and run the automated checks |
| `npm run preview` | Serve the production build locally |
| `pwsh -File scripts/package.ps1` | Package source and website ZIPs with SHA-256 checksums after a build |

## Releases and deployment

GitHub Actions builds and checks the static site before deploying from `main` to the repository subpath on Pages. See the [Actions history](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions) and [deployments](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/deployments).

- [v6.0.0 release](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/tag/v6.0.0) includes the [website ZIP](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v6.0.0/portfolio-v6.0.0-website.zip), [source ZIP](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v6.0.0/portfolio-v6.0.0-source.zip), and [SHA‑256 checksums](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v6.0.0/SHA256SUMS.txt).
- [GitHub Packages](https://github.com/users/Ir786106/packages?repo_name=Muhammad_Irfan_Waseem_Portfolio) hosts the self-hosting image at `ghcr.io/ir786106/muhammad_irfan_waseem_portfolio:6.0.0`. Registry access depends on package permissions.

## Author and license

Muhammad Irfan Waseem studies Computer Science at COMSATS University Islamabad, Sahiwal Campus. [GitHub](https://github.com/Ir786106) · [LinkedIn](https://www.linkedin.com/in/muhammad-irfan-waseem-48226b297/) · [Email](mailto:muhammadirfan.infosec@gmail.com)

Code is distributed under the [MIT License](LICENSE). See [asset provenance](ASSET_PROVENANCE.md) for the portfolio imagery.

[![The Art of Engineering · Explore the live portfolio](docs/readme/footer.svg)](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)

## Ink and paper redesign

See the [design review, before/after screenshots and verification](docs/ink-review/README.md) for the proposed Japanese ink-wash direction.

## Search Console

See the [Google Search Console setup and technical SEO audit](docs/GOOGLE_SEARCH_CONSOLE_SETUP.md) for sitemap submission, verification, and troubleshooting.
