# v5.0.0 release candidate

## Source and cleanup

The candidate uses the local art-of-engineering source. The package script exports an allowlisted source archive and a separate static website archive. Both include only release inputs or built output as appropriate. Historical drafts, test captures, and sibling project copies stay outside the packages. Eight unused project-concept WebP files were removed after checking source and build references. The repository's existing MIT license is included. The npm package stays private.

## Checks

- 16 generated pages and 25 automated tests passed.
- Archive entries were opened and checked. Website entry points, .nojekyll, the Food Fight deep link and the public résumé are present.
- Common credential signatures did not match the candidate source, public files, scripts or workflow. This was a pattern scan.
- Both ZIP digests are in release/SHA256SUMS.txt.

## GitHub and deployment

The public repository uses main at ac066761de9c73247ca082dfc30e5cddaff454cd. v4.0.0 is the latest published tag. The candidate distribution changes the build and warrants a major version. No remote tag has been created.

The current workflow builds Astro and overlays the V4 static homepage. Production returns HTTP 200 for about, blog, contact, design, experience, privacy, resume, and projects. The static candidate preserves the projects aliases but does not yet carry all of the active V4 routes. A direct replacement would break those URLs. A release branch needs a reviewed compatibility migration before it can be deployed to main.

GitHub CLI reports an invalid saved token. The connector authenticated as the owner for repository inspection. This run made no remote commit, branch, release, asset upload, or deployment. The existing Pages homepage remains reachable. External package registry publication is not applicable.
