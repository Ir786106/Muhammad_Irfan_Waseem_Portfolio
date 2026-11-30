# Deployment guide

Run `npm test` and verify the homepage, archive, project deep links and error page in the local production preview. The static entry point is `dist/index.html`. Match the deployment origin and base path to the build configuration before publication. The repository includes a manually dispatched GitHub Pages workflow.

After authorized publication, verify the canonical and sitemap URLs, social image, résumé PDF and direct navigation. Keep the V3 packages as rollback artifacts. This delivery ran locally only.

When publication is approved, copy the project contents to the repository root on a dedicated branch and review the diff. Enable GitHub Actions as the Pages source in Settings → Pages. The workflow uses Node 22, the https://ir786106.github.io origin and the /Muhammad_Irfan_Waseem_Portfolio/ base path. After merging approved changes, manually run “Interactive portfolio” from the Actions tab. Confirm a successful github-pages deployment before checking the public site. To roll back, restore the last reviewed working revision and dispatch the workflow again.
