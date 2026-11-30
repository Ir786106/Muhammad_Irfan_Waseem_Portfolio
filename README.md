<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/hero-banner.webp">
  <img src="docs/readme/hero-banner.gif" width="1200" height="400" alt="The Art of Engineering. Muhammad Irfan Waseem, Mobile and Full-Stack Developer, sitting on a boulder with a laptop.">
</picture>

# The Art of Engineering

**Muhammad Irfan Waseem · Mobile & Full-Stack Developer**

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/typing-headline.webp">
  <img src="docs/readme/typing-headline.gif" width="720" height="64" alt="Building software that solves real problems">
</picture>

[![Release v5.0.0](docs/readme/release.svg)](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/tag/v5.0.0)
[![GitHub Pages deployment workflow](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions/workflows/portfolio-pages.yml/badge.svg?branch=main)](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions/workflows/portfolio-pages.yml)
[![MIT license](docs/readme/license.svg)](LICENSE)

**[Live portfolio](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)** · **[Case studies](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/)** · **[Résumé](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/assets/resume.pdf)** · **[LinkedIn](https://www.linkedin.com/in/muhammad-irfan-waseem-48226b297/)**

I build Flutter applications and full-stack business systems for ordering, inventory, and team collaboration. This portfolio pairs a cinematic landscape with seven case studies that document workflows, architecture, and the evidence behind engineering decisions.

[Showcase](#showcase) · [Featured projects](#featured-projects) · [Architecture](#architecture) · [Quality checks](#quality-checks) · [Local development](#local-development) · [Releases and deployment](#releases-and-deployment)

## Showcase

[![Desktop homepage with the mountain scene and seated developer](docs/readme/desktop.webp)](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)

| Mobile homepage | Light theme |
| --- | --- |
| <img src="docs/readme/mobile.webp" width="240" alt="Mobile homepage with stacked headline and mountain scene"> | <img src="docs/readme/light.webp" width="640" alt="Desktop homepage with light theme selected"> |

<details>
<summary>Play the portfolio tour</summary>

![A short tour of the homepage, selected work, About, Experience, Skills and Contact](docs/readme/portfolio-tour.gif)

[Theme preview GIF](docs/readme/theme-preview.gif) · [Mobile walkthrough GIF](docs/readme/mobile-preview.gif)

[Static archive screenshot](docs/readme/work.webp) · [Static Food Fight screenshot](docs/readme/case.webp)

</details>

The site includes a theme switch, a motion pause control, and project navigation that works without JavaScript. The contact form prepares an email draft and offers a copy action.

## Featured projects

| Project | Status | Engineering focus |
| --- | --- | --- |
| [Food Fight](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/food-fight/) | Published v1.8.0 release | Flutter and Firebase ordering, server-validated checkout, dispatch and cash collection |
| [MillX ERP](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/millx-erp/) | Academic final-year project | Flutter and Firebase workflows for a rice-mill supply chain |
| [Mandi Pro ERP](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/mandi-pro-erp/) | Working source repository | Grain transactions, inventory, party balances, and ledgers |
| [TeamSync SaaS](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/teamsync/) | Working prototype | MERN and TypeScript workspaces with membership-based access |
| [Saqib Shop](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/saqib-shop/) | Working source repository | Flutter retail point of sale, ledgers, and PDF records |
| [EduQuest](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/eduquest/) | Browser demo | Guest quiz workflow and an accessible application screenshot gallery |
| [HireReady PK](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/work/hire-ready/) | In development | AI-assisted interview and aptitude practice in its first phase |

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

## Quality checks

The [latest documented audit](docs/PORTFOLIO_LATEST_AUDIT.md) records 25 automated tests and 280 Edge checks across 10 routes, 14 viewport widths from 320–2560 px, and both themes. It covers keyboard interaction, reduced motion, and case-study deep links. These browser checks are separate from performance scores. Current Lighthouse scores and real-user performance measurements are unverified for this README update.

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

- [v5.0.0 release](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/tag/v5.0.0) includes the [website ZIP](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v5.0.0/portfolio-v5.0.0-website.zip), [source ZIP](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v5.0.0/portfolio-v5.0.0-source.zip), and [SHA‑256 checksums](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/releases/download/v5.0.0/SHA256SUMS.txt).
- [GitHub Packages](https://github.com/users/Ir786106/packages?repo_name=Muhammad_Irfan_Waseem_Portfolio) hosts the self-hosting image at `ghcr.io/ir786106/muhammad_irfan_waseem_portfolio:5.0.0`. Registry access depends on package permissions.

## Author and license

Muhammad Irfan Waseem studies Computer Science at COMSATS University Islamabad, Sahiwal Campus. [GitHub](https://github.com/Ir786106) · [LinkedIn](https://www.linkedin.com/in/muhammad-irfan-waseem-48226b297/) · [Email](mailto:muhammadirfan.infosec@gmail.com)

Code is distributed under the [MIT License](LICENSE). See [asset provenance](ASSET_PROVENANCE.md) for the portfolio imagery.

[![The Art of Engineering · Explore the live portfolio](docs/readme/footer.svg)](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/)
