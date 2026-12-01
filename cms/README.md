# Firebase CMS foundations

The current site still builds from src/projects.json. This first CMS slice defines a project metadata collection and access policy that can be tested with the Firebase Local Emulator Suite.

## Run checks

Install the Firebase CLI and a Java runtime supported by its Firestore emulator. From the repository root, run:

```powershell
npm test
firebase emulators:exec --only auth,firestore --project demo-portfolio-cms "node cms/emulator-check.mjs"
```

The rule test uses synthetic accounts and a demo project ID. The two emulators listen on loopback only. The test uses the emulator's owner identity to provision an administrator record before checking regular client permissions.

## Access and publishing

- An administrator is a Firebase Auth user with a document at administrators/{uid}. Provision it through trusted tooling. Revoke access by removing that document.
- Project document IDs are immutable slugs. Client hard deletion is denied.
- New records start in draft. Public reads are restricted to published records. Public collection queries must filter for published status.
- Every edit increments the revision and writes a server timestamp. Call nextRevision inside a transaction after loading the current record to identify stale edits. Archived records must return to draft before being published again.
- The collection contains public-facing metadata. Private contact messages and account data must stay outside it.

## Local project dashboard

In a first terminal, start the emulators:

```powershell
firebase emulators:start --only auth,firestore --project demo-portfolio-cms
```

In a second terminal, create a synthetic administrator and build the optional dashboard:

```powershell
node cms/demo-account.mjs --create-admin
$env:PORTFOLIO_LOCAL_CMS = '1'
npm run build
$env:PORTFOLIO_PREVIEW_PORT = '8187'
npm run preview
```

Open [the local admin dashboard](http://127.0.0.1:8187/Muhammad_Irfan_Waseem_Portfolio/admin/) and sign in with the generated emulator credentials. The dashboard loads the pinned modular Firebase SDK, keeps the Auth session in memory, and uses transactions for revision-checked saves. It includes search, status filtering, publish, archive and restore.

With the dashboard preview running and Playwright available, run `node cms/admin-browser-check.mjs` while the emulators are running.

## Export published edits and build

Publish an edit for an existing project slug in the dashboard, then run:

```powershell
$snapshot = Join-Path ([IO.Path]::GetTempPath()) ("portfolio-" + [guid]::NewGuid() + ".json")
node cms/export-published.mjs --emulator --out $snapshot
$env:PORTFOLIO_CMS_SNAPSHOT = $snapshot
npm run build
Remove-Item Env:PORTFOLIO_CMS_SNAPSHOT
```

The export queries only public published documents and requires a new output path. For an approved hosted Firebase project, replace `--emulator` with `--project PROJECT_ID`. The build accepts edits to title, summary, sorting and featured placement. Source evidence, repository URLs, canonical URLs, and case study content still come from Git. Create and review new routes in source before publishing their metadata. Archiving withdraws the CMS edit from a subsequent export, so a rebuild restores the committed case study metadata for that slug.

## GitHub artwork

Add approved still WebP files to `public/assets/` in this same portfolio repository. Review the artwork and its provenance before publishing the commit. Record the full commit SHA, file name, SHA-256 digest, alternative text, and caption category in a version 1 manifest. Use [the example](artwork.example.json) as a template.

```powershell
$env:PORTFOLIO_GITHUB_ARTWORK = 'cms/artwork.example.json'
npm run build
Remove-Item Env:PORTFOLIO_GITHUB_ARTWORK
```

The example uses an authentic EduQuest screenshot pinned to a public commit. The build checks the image format, dimensions, size and hash, then serves the verified bytes from the portfolio's own assets directory. An artwork manifest can be used with a published content snapshot in the same build. Builds without a manifest retain the repository's editorial covers. Food Fight's official release artwork remains the primary case-study image even when a selected-work cover override is supplied.

## Hosting status

The dashboard is an opt-in local build. The snapshot path is opt-in and the default build uses the committed project data. Hosted Firebase connection and the full case-study schema remain pending. Confirm the intended Firebase project, administrator UID and approved GitHub image repository before hosting. The preview and production builds use the existing static content.
