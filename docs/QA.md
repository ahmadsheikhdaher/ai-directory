# Quality review

Reviewed on 2026-11-29. All source files remain local; no repository was created remotely and no deployment occurred.

## Content and provenance

- 76 unique accounts retained in PDF order, across the original six categories: **15 / 10 / 11 / 12 / 15 / 13**.
- Original handles, all 76 X profile URLs, category membership, and source page numbers checked against `docs/source-manifest.json` and the PDF link annotations.
- Arabic raster descriptions visually transcribed from PDF pages 3–14; every account has an English translation of its source description.
- The original PDF SHA-256 is checked by the automated data test.
- All 76 original X URLs were requested. 74 returned HTTP 200 after redirects; 2 returned HTTP 404 at the time of the audit.
- 73 original images verified by matching the account handle in X metadata and receiving an image response from the original X CDN.
- OpenAI, Elon Musk, and Sam Altman each passed account identity and original image checks.
- `@xai` redirects to `@SpaceXSI`; its returned identity differs from the source. Its image was not adopted. `@AIatBreakfast` and `@LangChainAI` returned 404. Source handles and URLs were preserved and these exceptions were recorded.

## Automated checks

| Check | Result |
| --- | --- |
| Data and search tests (`npm test`) | 6 passed |
| TypeScript and Vite production build | Passed |
| Full real Chrome browser suite | 18 passed |
| Targeted browser checks after final avatar loading refinement | 4 passed |
| Production build under `/ai-directory/` repository prefix | Passed |
| npm dependency audit during installation | 0 known vulnerabilities reported |

Browser tests covered all original follow URLs and safe new-tab behavior, instant bilingual search, intersecting filters, clear/reset, empty results, name sorting, language and direction switching, all 76 translated descriptions, persisted bookmarks, removal, deep links, share clipboard content, local fonts, source dialog and audit JSON, keyboard navigation, image failure behavior, and disabled local storage. No JavaScript page errors were observed in the tested flows.

## Responsive and visual review

Both Arabic and English were tested at widths **320, 390, 768, 1024, and 1440 pixels** in Chrome. No document-level horizontal overflow was found. These are simulated viewport tests, not physical-device certification or Safari/Firefox tests.

Screenshots were visually reviewed for desktop Arabic, desktop English, mobile Arabic, mobile English, and tablet Arabic. Text size was increased for comfortable reading; long handles can wrap; category filters scroll within their row; controls remain available on mobile. Body text uses 16 px. Avatar loading displays a neutral initial until the original image arrives; failed/unverified images retain a labeled initial.

Local screenshot files are generated in ignored `artifacts/` with `npm run capture:preview` while the development server runs. The mobile navigation, tablet side navigation, desktop discovery panel, dialog, black background, blue active states, and mirrored RTL/LTR layouts were reviewed.

## GitHub Pages readiness

- `dist/` builds successfully with relative asset paths.
- The production smoke test served that exact build under a repository subpath and verified JS, CSS, fonts, favicon, audit JSON, deep-link filtering, all 76 accounts, and language direction changes.
- `.github/workflows/deploy.yml` has `workflow_dispatch` only. A push cannot automatically publish the site.
- GitHub account permissions and a live Pages deployment remain untested because publication requires the owner's final approval.

## External limitations

X account identities, images, and availability can change. The audit describes a point-in-time result; a 404 alone is not treated as proof that an account never existed. The site references original remotely hosted images and does not assert a separate reuse license. A verified original image falls back safely if X later denies loading it. The local preview link is accessible on this computer; a public shareable link requires the approved deployment.
