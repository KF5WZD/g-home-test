# Gill Home Construction

Home selection planner: photo-style house and kitchen views that take on the finishes chosen, the full selection schedule, an order list, sign-off and printing. Runs in the browser and works offline after the first visit.

Live site, once GitHub Pages is on: https://kf5wzd.github.io/g-home/

## First upload
1. Open the `g-home` repository, choose **Add file > Upload files**, and drag in every file from this folder (the files, not the folder). Choose Commit changes.
2. Go to Settings > Pages. Under Branch choose `main` and `/ (root)`, then Save. The link works after a minute or two.

## Files
| File | What it is |
|---|---|
| `index.html` | The app. Changes with almost every release. |
| `schedule.js` | The list of areas and selection items. |
| `inside.js` | The questions on the Inside sheet: whole-building standards, room types and what each room needs. |
| `sample.js` | A made-up example job, added only on request. |
| `render.js`, `render-*` | The photo-style views, the kitchen layers and the example pictures. |
| `house360-*` | The house from 24 sides, plus a small set used while it turns. A 3D house file can also carry views from above. |
| `house360-b*` | What is behind the gutters, downspouts and patio screens, for when they are set to N/A. |
| `render-kitchen-*.bin` | The example kitchen without the items that can be set to N/A. |
| `plans.js`, `pdf-*.mjs`, `PDFJS-LICENSE.txt` | House plan uploads and the PDF reader. |
| `tour.js` | The walkthrough of the inside, for house files that include one. Small buildings color up to 6 parts; whole houses color up to 60, room by room. |
| `store.js` | Saves jobs in the browser. |
| `share.js` | Locks and sends what a customer link needs. |
| `sw.js` | Offline support. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Home screen install. |
| `barlow-*.woff2`, `FONT-LICENSE.txt` | Lettering and its license. |

## Where jobs are kept
In the browser on each person's device. Nothing is sent to GitHub. When a customer link is made, that job's 3D house and choices are locked and copied to the online storage connected under More. The key is only in the link. Plans, suppliers and notes are never sent. More > Save file makes a copy that More > Open file loads on another device. This repository is public, so never upload a saved job file to it.

## Updating
Upload the files the release lists, `index.html` last. People who have the app open see a banner and tap **Update now**.

The notice depends on two lines near the top of `index.html`: raise `APP_VERSION` and describe the change in `APP_NOTES` with every release, however small.

## Testing before a release
New versions go to a separate `g-home-test` repository first: https://kf5wzd.github.io/g-home-test/. It keeps its own jobs and shows a Test version tag. Once approved, upload the same files to `g-home`. Both repositories are public, so never upload a customer's plans, 3D house files (`.house`) or job files to either one.
