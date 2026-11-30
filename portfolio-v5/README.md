# The Art of Engineering

Muhammad Irfan Waseem's cinematic developer portfolio with seven project case studies. The site uses static HTML, CSS and browser ES modules, built with Node.js 22. The build has no third-party npm dependencies.

## Local development

- Run `npm test` to build and validate the site.
- Run `npm run preview`, then open [the local portfolio](http://127.0.0.1:8179/Muhammad_Irfan_Waseem_Portfolio/).
- Run `pwsh -File scripts/package.ps1` after building to create separate website and source archives with SHA-256 values.

Content lives in `src/`. Site runtime files and public assets live in `public/`. Build and test scripts live in `scripts/`.

The contact form prepares an email draft and offers a copy action. See the [deployment guide](DEPLOYMENT_GUIDE.md) and [latest audit](docs/PORTFOLIO_LATEST_AUDIT.md).
