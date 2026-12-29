# Foldline Paper Atlas

![Original virtual polygon reflection plate](site/art/cover.svg)

Independent fictional paper-inspired graphic portfolio and actual planar polygon reflection workbench. Four original artificial convex shapes are split by a virtual line and one selected half is reflected across that line. This is a symbolic two-dimensional graphics experiment, not physical folding, paper instructions, fabrication or construction guidance.

## Contents
- [Live site](https://brajesh31-dev.github.io/foldline-paper-atlas/)
- [Plate archive](site/work.html)
- [Reflection bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact geometry
The fabricated points lie in the square [0,10]². Three virtual lines are vertical x=5, horizontal y=5, diagonal x=y. The positive side is nonnegative x−5, y−5 or x−y respectively; negative reverses the sign. Each original polygon is clipped to both half-planes, retaining boundary points in both. Shared boundaries have zero area.

For a line a*x+b*y=c and point p=(x,y), the reflection is p−2d(a,b), where d=(a*x+b*y−c)/(a²+b²). This preserves distances and area. Vertices retain model order. Polygon area uses the shoelace formula and is rounded only for display. Original area equals stationary+selected area; reflected area equals selected area. The diagram shows distinct transparent color layers and does not compute their union.

The SVG maps each coordinate to30+34×value, with actual polygon points and virtual crease endpoints. Default Square/vertical/positive areas64/32/32/32, reflected vertices4. Square diagonal negative produces three reflected vertices and same half-area32. Bevel horizontal positive areas48.5/25.15/23.35/23.35. Archive Kite vertical positive total42, stationary22.380952..., reflected19.619047....

## Interaction
Choose plate, virtual line and half. Native selections alter draft only; Apply updates actual geometry and numeric receipts. Undo restores up to30 prior applied states; Reset restores Square vertical positive. Archive links carry one allowlisted plate identifier. No personal information or state persistence.

```mermaid
flowchart LR
 A[Draft plate line half] --> B[Apply and history]
 B --> C[Clip both half-planes]
 C --> D[Reflect selected vertices]
 C --> E[Stationary layer]
 D --> F[SVG overlay and exact receipts]
 E --> F
```

## Verification
Runtime uses native local HTML/CSS/ES modules/SVG only. Node24 tests all4 plates×3 lines×2 signs=24 complete states plus equality/empty/crease-edge cases. Independent oracle retains vertices by sign, calculates proper edge crossings using a distinct weighted expression, sorts around centroid, computes area via triangles and verifies endpoints. Reflection is independently checked against simple closed-form coordinate mappings and involution.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual browser fixture reads real SVG polygon points, independently measures shoelace area, checks native draft/apply/undo/reset, touch, archive preset, numeric receipts, original artwork, canonical routes, 404, no errors or overflow at four widths and both motion preferences. Pages verifies before deploy; CodeQL scans JavaScript and Actions. Actual hosted final results must be observed separately.

## Original work
Official Framer marketplace [OFFSET Editorial](https://www.framer.com/marketplace/templates/offset-editorial/) informed broad editorial portfolio hierarchy only. All original vector art, layout, text and source are independently authored. No Framer files, logos, copied assets or fonts. No actual paper products, real clients, materials, physical folding, fabrication, production instruction, audio, licensing grant, release or registry package.

## Observed publication evidence (2026-12-29 UTC)
Initial exact source commit `38e87ac039cbadc7a1e463cf64e686b35301b0cb` passed [Pages verification and deployment](https://github.com/brajesh31-dev/foldline-paper-atlas/actions/runs/52544478872) and [CodeQL](https://github.com/brajesh31-dev/foldline-paper-atlas/actions/runs/52544478858) for JavaScript/TypeScript and Actions; the logs confirmed all four JavaScript and both workflow files scanned. An independent second oracle evaluated all 24 states, 153,600 point-membership samples and 93 reflected vertices (461,127 comparisons). The deployed browser confirmed the default area receipt and virtual crease, draft isolation, diagonal-negative three-vertex reflection, Undo, bevel horizontal-positive 48.500 / 25.150 / 23.350 / 23.350, Reset, all four archive illustrations loaded, and Kite archive 42.000 / 22.381 / 19.619 / 19.619. No application console errors or horizontal overflow in this direct session. GitHub showed main only, zero open pull requests and issues, and zero open code-scanning, Dependabot, malware and secret-scanning alerts at inspection time. These are observed checkpoints, not a guarantee of future security.
