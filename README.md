# Anika Sharma — personal academic website

December 2026 refresh of the existing static website. Same cream, sage and lavender aesthetic; no framework, build step, tracking script or external font.

## Preview and publish

- Unzip the package, keeping `assets/` alongside `index.html`.
- Open `index.html` directly, or run `python3 -m http.server 8000` and visit `http://localhost:8000`.
- To update the existing GitHub Pages site, back up the current repository or commit your current version, then copy the contents of this folder into the existing site repository root. Do not put an extra `anika-website` folder inside the repository root. Commit and push the changed files. There is no new hosting configuration required.
- `.nojekyll` remains included. No git history or macOS metadata is in this delivery.

## Changed files

- `index.html`: research bio, NLP and HCI groups, concise project descriptions, status labels, topic tags, links, new between. entry, live reading card and TBR room. All existing project IDs retained for direct links.
- `styles.css`: compact cover, project headings, tags and accessible mobile navigation, responsive TBR embeds. Original palette and styles remain.
- `script.js`: group-aware filters, direct-link reveal and figure viewer. Core content remains accessible without JavaScript.
- `updates.html`: matching metadata and navigation; original milestone content retained.
- `assets/between.webp` and `assets/between.pdf`: interface figure 1 extracted from the supplied class report; the PNG-derived preview and one-page PDF show only the original figure, without added captions or headers.
- `assets/voyager.webp` and `assets/voyager.pdf`: interface figure 1 extracted from the supplied Voyager manuscript. Both the image and one-page PDF show only the original figure, without added captions, headings, or architecture diagram.

## Future edits

- EDNA: replace the `project-preview-placeholder` in research article `id="fairness-education"` with an image link similar to Voyager or between. when the screenshot is ready; add a recording/demo link only when available. Keep the existing ID for stable incoming links.
- To swap Voyager or between. figures, replace the two same-named assets. The WEBP is used as the clickable figure preview, consistent with the other research cards. The figure-only PDF is included as a spare export, but is not separately linked on the project card. Paper PDF links point to arXiv separately.
- The existing CV and previously supplied research images/papers are preserved unchanged.
- Publication statuses reflect Anika's supplied December 2026 updates, not independently verified decisions. Update the statuses when needed.
- TBR: the currently reading widget and full room are loaded from the supplied live URLs. The account's public room setting must remain enabled for visitors. Direct links remain available even if the embeds fail, without JavaScript from this portfolio.
- Update the separate `updates.html` timeline as needed; the latest items on the home page are independent HTML.

## Verification

Local HTML files, images, PDF page counts, anchor targets and JavaScript syntax were checked. Filter group visibility and direct-link reveal were tested with a mock DOM. The figures were rendered and visually inspected. A full browser preview was not possible because the local Chromium executable is missing; verify the screen layouts and live cross-origin TBR embeds in your browser before deploying.
