# Google Search Console setup and technical SEO audit

## Verified baseline

On 1 December 2026, the publicly accessible portfolio sitemap returned HTTP 200 with `application/xml`, nine absolute URLs and no redirects. A request with a Googlebot user-agent string also returned HTTP 200. This comparison does not establish reachability from Google's crawler infrastructure. The hostname-root sitemap returned HTTP 404. The hostname-root robots file returned HTTP 404. The portfolio subdirectory robots file returned HTTP 200 with `text/plain` and referred to the correct sitemap. Google reads crawl rules from the hostname-root robots file and treats an ordinary robots 404 as no robots restrictions.

The reported Search Console fetch failure could not be reproduced on the public URL. A submission pointing at the hostname-root sitemap would fail, but the submitted URL and Google's detailed report were not independently inspected. A cached or transient fetch failure, a property mismatch, or Google-side processing remain possible. None is a confirmed root cause.

## Repository changes

| Area | Before | After |
| --- | --- | --- |
| Sitemap | Derived from generated routes using a legacy-path exclusion | Explicit indexable page registry, with escaped absolute URLs |
| Canonicals | Public HTTPS settings supplied by convention | HTTPS origin validated at build time |
| Metadata | Existing titles, descriptions, canonical URLs and social cards | Added author and Twitter image alternative descriptions |
| Structured data | Existing Person, WebSite and SoftwareApplication | Added ProfilePage and case-study BreadcrumbList, with an accessible route back to the archive |
| Ownership | Existing Google HTML verification | Verification file retained byte for byte and protected by a fixed SHA-256 regression test |
| QA | Existing route, asset and sitemap checks | Added uniqueness, canonical and metadata consistency checks |

The generated sitemap remains at `dist/sitemap.xml`. Its nine entries are the homepage, work archive and seven case studies. Legacy redirects, local CMS tools, verification HTML and the 404 page stay outside the sitemap. Add new reviewed projects through `src/projects.json`. Existing CMS snapshots can update approved metadata without creating new routes or adding drafts to the sitemap.

## Search Console steps

1. In [Google Search Console](https://search.google.com/search-console/), select the URL-prefix property `https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/`. The original verification HTML remains valid at the portfolio root.
2. Open **Sitemaps**, click the failed entry and compare the complete address with the [production sitemap](https://ir786106.github.io/Muhammad_Irfan_Waseem_Portfolio/sitemap.xml). Record the exact error and last read date. The hostname-root `/sitemap.xml` currently returns 404.
3. Use **URL Inspection → Test Live URL** on the full sitemap address. Check **Page fetch**. If the live fetch fails, record the exact Google error. If Google fetches it and the existing submission already points at the correct file, monitor its status. If the recorded address is wrong, submit the correct path once. With the correct property prefix prefilled, enter `sitemap.xml`.
4. Inspect the homepage, then the priority case-study URLs. Use **Request indexing** where appropriate. Monitor the Pages report for Google-selected canonicals and crawl status. Submission and indexing requests cannot guarantee inclusion or timing.

The root robots file belongs at `https://ir786106.github.io/robots.txt`. Publishing a file under the project path cannot change hostname-wide rules. Direct Search Console submission works for the verified URL-prefix property. No unrelated GitHub repository was changed.

See [Google's Sitemaps report documentation](https://support.google.com/webmasters/answer/7451001) and [Google's robots.txt specification](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec).

## Deployment checks

Run `npm test` and inspect the generated sitemap, robots file and verification file. The Pages workflow uses Node.js 22, tests the build before uploading `dist/`, and deploys only from main. After deployment, check the direct sitemap response and parse it as XML, compare all page canonicals with the listed URLs and confirm the verification response matches the tracked file. Review Search Console separately.

## Post-deployment record

The [Pages run for commit 4243302](https://github.com/Ir786106/Muhammad_Irfan_Waseem_Portfolio/actions/runs/46716260925) completed successfully. The verification requests below used the public HTTPS hostname.

| Endpoint | Direct HTTP status | Observed result |
| --- | --- | --- |
| Portfolio sitemap, browser and Googlebot user-agent strings | 200, 200 | application/xml, identical XML bodies, nine unique URLs, no redirects |
| Homepage, archive and all seven case studies | 200 each | text/html, unique title, one exact self-canonical and no noindex |
| Google ownership HTML | 200 | SHA-256 matched the original source file |
| Portfolio robots.txt | 200 | text/plain and correct sitemap reference |
| Hostname robots.txt | 404 | No published hostname-root rules observed |

`npm test` passed all 32 checks. Edge passed 280 checks across routes, widths and color schemes. The local mobile Lighthouse navigation audit reported SEO 100, accessibility 100 and best practices 100. This Lighthouse tool did not collect a performance score. A separate unthrottled local cold-load trace measured LCP at 1.375 seconds and CLS at 0.00. The trace did not measure INP and CrUX field data was unavailable. JSON-LD graph structure and page consistency were tested in the automated suite. External rich-result eligibility and actual Google indexing remain unverified.

**Status:** Repository safeguards implemented and tested. Production responses verified. The authenticated Search Console report remains unavailable in this session and actual sitemap processing requires Google-side verification.
