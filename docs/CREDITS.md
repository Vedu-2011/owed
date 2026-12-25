# Credits — Owed (BUILD 4 ALL)
The event asks us to credit every third-party library, tool, API, dataset and AI tool, and to say what I built myself.
Add a line here the same day something new is added. Lead owns this file; other lanes ask on BOARD.

## What I built myself
The idea, the matching rules, what to show and what to hold back, and the safety wording. The AI coding tools listed under
"AI tools" wrote the code, the pages and the tests from my plans.

## Libraries (from package.json, added Dec 5, 2026)
| Library | What it does in Owed | License |
|---|---|---|
| Next.js 16.5 | The website framework (pages, routing, building) | MIT |
| React 19.3 / React DOM | Draws the pages | MIT |
| Tailwind CSS 4.3 (+ @tailwindcss/turbopack) | Styling | MIT |
| shadcn/ui (shadcn CLI) | Starter UI setup and components | MIT |
| Base UI (@base-ui/react) | Accessible building blocks under shadcn/ui | MIT |
| class-variance-authority | Style variants for components | Apache-2.0 |
| cn | Merges Tailwind class names | MIT |
| lucide-react | Icons | ISC |
| tw-animate-css | Small CSS animations | MIT |
| Zod 4 | Checks every data file against the data contracts | MIT |
| TypeScript 5 | Types | Apache-2.0 |
| ESLint 10 + eslint-config-next | Finds code mistakes | MIT |
| Vitest 5 | Unit tests | MIT |
| Playwright (@playwright/test) | Browser tests and screenshots | Apache-2.0 |
| axe-core (@axe-core/playwright) | Accessibility checks | MPL-2.0 |
| Public Sans and Source Serif 4 fonts (Latin files in app/fonts) | The site's fonts | SIL OFL 1.1 |
| qrcode (+ @types/qrcode), added Dec 11, 2026 | Makes the QR code on the printable group notice | MIT |

## Services and tools
| Tool | Use |
|---|---|
| Vercel | Hosts the site |
| Upstash Redis (through Vercel Marketplace) | Stores "this is not us" reports and their daily limits (`app/api/not-us/route.ts`, `lib/notus/`) |
| GitHub | Code hosting (public repo) |
| create-next-app | Made the first app files |

## Data
- Sample data in `public-data/sample/` is made up (names in the style of docs/MATCHING-SPEC.md section 7). It is not real.
- Real data sources (State Controller unclaimed property file, IRS Exempt Organizations Business Master File) are listed
  in docs/SOURCES.md and get added here when the pipeline lanes start using them.

## AI tools
| Tool | Use |
|---|---|
| Claude Code (Anthropic, Claude Opus) | Wrote code from my plans (lead lane and others) |
| Codex (OpenAI) | Wrote code from my plans (engine and data lanes) |
| Claude (claude.ai) | Planning chat: picked and checked the idea, wrote the plans and prompts |

## License check of every dependency (gf7, Fri Dec 18, 2026)
Read from `package-lock.json` (697 packages, every platform's optional builds included; 564 installed on this Mac).
`tests/security/licenses.test.ts` now fails the build if a package has GPL, AGPL, SSPL, no license, or a copyleft
license outside the named packages below.

| License | Packages in the lockfile | Notes |
|---|---|---|
| MIT | 558 | |
| Apache-2.0 | 42 | |
| ISC | 31 | |
| BSD-2-Clause / BSD-3-Clause | 11 / 7 | |
| BlueOak-1.0.0 | 4 | graceful-fs, isexe, minimatch, @isaacs/nonrecursive-glob-match (permissive) |
| 0BSD, CC0-1.0, (MIT OR CC0-1.0) | 1 each | |
| MPL-2.0 | 26 | axe-core, @axe-core/playwright, lightningcss (+ its per-platform builds). Dev tools only; used unchanged; never shipped in the site's code. The test checks they stay dev-only. |
| LGPL-3.0-or-later (alone or with Apache-2.0 / MIT) | 14 | `@img/sharp-*`: the prebuilt libvips image library that Next.js's image tool loads. Used unchanged, as a separate library. |
| CC-BY-4.0 | 1 | caniuse-lite: browser support data by the Can I Use project (Alexis Deveria), used by the build tools. |
| GSAP Standard "no charge" license | 1 | gsap (GreenSock, now Webflow): the home page motion. Free for every site, commercial too: https://gsap.com/standard-license |
| MIT (LICENSE file only) | 1 | webgl-constants (via @react-three/drei → detect-gpu): its package.json has no license field; its LICENSE file is MIT. |

Home page motion and 3D (ui2 job 050, Dec 23, 2026): GSAP (ScrollTrigger, SplitText), Lenis (MIT, darkroom.engineering),
three.js (MIT), @react-three/fiber and @react-three/drei (MIT, Poimandres). Display font: IBM Plex Sans Condensed
(SIL Open Font License 1.1, IBM, Latin file in app/fonts with its license). The motion, scenes and 3D check on top of these were written for Owed with Claude Code.

No GPL, AGPL or unlicensed package. My own code: MIT (LICENSE). Owed's data: CC BY 4.0.
