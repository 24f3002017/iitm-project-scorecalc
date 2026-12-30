# IITM BS Project Score Calculator

An independent, student-made web app for estimating IIT Madras BS project marks, grades, and passing requirements. It includes calculators for the **MLP (Machine Learning Practice) Project** and the **DL & GenAI (Deep Learning & Generative AI) Project**.

Calculations run on the device, and inputs are saved in browser local storage. The app has no account system or analytics integration. The Privacy Policy (`/privacy`) explains how local storage and hosting requests are handled; the Terms and Conditions (`/terms`) explain how to use the estimates.

> **Disclaimer:** This is not an official IIT Madras portal and is not affiliated with or endorsed by IIT Madras. All calculations and grade predictions are estimates for informational purposes only. Refer to the official project guidelines and published results for final evaluation.

## Calculators

| Route | Calculator | What it does |
| --- | --- | --- |
| `/` | Home | Lists the two real project calculators. |
| `/mlp` | MLP Project | Calculates leaderboard marks, submissions, milestones, notebook, Level-2 viva, bonus, and penalties. Includes passing checks and a viva target planner. |
| `/dl-genai` | DL & GenAI Project | Calculates leaderboard and project marks, applies the deployment bonus and final cap, and checks passing criteria and the Viva Policy separately. |
| `/privacy` | Privacy Policy | Explains browser storage, hosting requests, and analytics. |
| `/terms` | Terms and Conditions | Explains the scope of the unofficial calculator and its estimates. |

## Tech stack

- React 19 + TypeScript + Vite
- Astryx Design System (`@astryxdesign/core`, `@astryxdesign/theme-neutral`, StyleX) with custom blue and teal theme tokens and local Figtree fonts
- Lucide React icons
- Vitest for unit and regression tests
- Browser LocalStorage for saved inputs and theme preference
- Vercel / Netlify static deployment configurations with SPA fallback

## Local development

Use Node.js 22.12 or later (the repo includes `.nvmrc` with Node 22).

```sh
git clone https://github.com/24f3002017/iitm-project-scorecalc.git iitm-projects-calculator
cd iitm-projects-calculator
npm install
npm run dev
```

Open the URL printed by Vite, typically `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm test` | Runs the Vitest suite once and exits |
| `npm run typecheck` | Checks TypeScript |
| `npm run build` | Type-checks and builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally, typically on port 4173 |
| `npx astryx doctor --built dist` | Checks the Astryx setup and built styles |

## Calculation rules and sources

### Shared grade scale

Both calculators use the confirmed continuous thresholds:

| Grade | Minimum total |
| --- | --- |
| S | 90 |
| A | 80 |
| B | 70 |
| C | 60 |
| D | 50 |
| E | 40 |
| U (Fail) | Below 40 |

Grade boundaries are evaluated on the final estimated total. Passing requirements are tracked separately from the letter grade.

### Kaggle leaderboard (both calculators)

Enter your best Kaggle score, the official cutoff, and the top leaderboard score for your competition. The top must exceed the cutoff and your score cannot exceed the top. No term-specific scores are prefilled by default.

- Marks: `30 × (Best − Cutoff) ÷ (Top − Cutoff)`, bounded to 0–30. For example, a best score of 0.80, cutoff of 0.65, and top of 0.95 yield 15.00/30.
- Reverse target: `Cutoff + (Target marks ÷ 30) × (Top − Cutoff)`. A zero-mark target returns the cutoff.
- At or below the cutoff, both award zero marks. MLP requires strictly exceeding the cutoff; DL & GenAI requires reaching it with a trained model. The calculators still ask for confirmation of the applicable deadline/trained-model requirement.

### MLP Project

The existing scoring and eligibility rules are preserved. Historical deadlines and the specified batch and theory-term bonus rules refer to the September 2026 project guidelines. Select **Another term** to confirm whether the five-mark bonus applies under your own rules.

| Component | Rule used | Source |
| --- | --- | --- |
| Leaderboard | Use the shared formula above with your competition’s cutoff and top score. | Supplied MLP guidelines p. 4 and term clarification. |
| Submissions | Top 20% earns 5 marks. Otherwise fewer than 10 valid submissions earns 0; remaining cases use `S = 5 × (N − 10) / (Nmax − 10)`. | Guidelines pp. 4–5. |
| Milestones | One mark per completed milestone, up to 5; at least 2 are mandatory. | Guidelines pp. 4–7 and term clarification. |
| Notebook and viva | Notebook out of 10. Level-2 viva out of 50 with a mandatory minimum of 25. | Guidelines pp. 3–5 and 7–9. |
| Bonus | May or September 2026 theory students can earn up to 5 bonus marks in Batch 1 when confirmed eligible. Batch 2 and January 2026 or earlier earn zero. | Guidelines pp. 2–3 and term clarification. |
| Penalty | Subtract the entered registration penalty; the guideline specifies 1 mark per late week. | Guidelines p. 1. |
| Total | `Base = notebook + milestones + leaderboard + submissions + viva`. Estimated total is `Base + bonus − penalty`; maximum is 100 or 105 depending on the confirmed bonus. | Guidelines pp. 2–5. |
| Passing checklist | Registration, cutoff crossed by the term deadline, at least 2 milestones, Level-1 clearance, and Level-2 clearance with at least 25 actual marks. | Guidelines pp. 1–5 and 7–9. |
| Target planner | Required viva marks are the grade threshold minus all other fixed marks, floored at 25 and rounded upward to two decimals where needed. A target above 50 is unachievable. | Derived from the total formula and viva minimum. |
| Reverse leaderboard | Uses the same editable competition scores and the reverse formula above. | Rearranged from the leaderboard formula. |

The hypothetical example (Kaggle 0.710, cutoff 0.650, top 0.725, 80/150 submissions, 8 notebook marks, 4 milestones, 35 viva marks, 5 bonus marks, no penalty) produces 24.00 leaderboard marks, 2.50 submission marks, 73.50 base, and 78.50/105 (B). The minimum viva targets are 36.50 for A and 46.50 for S.

### DL & GenAI Project

| Component | Maximum | Notes |
| --- | --- | --- |
| Kaggle performance (`KP`) | 30 | Calculated from the three editable scores using the shared formula above. |
| Notebook and code quality (`C`) | 5 | — |
| Project report (`projectReportMarks`) | 10 | Individual input range **0–10**. |
| Report submission (`reportSubmitted`) | 5 | **Yes = 5**, **No = 0**, unanswered = pending. Combined with report evaluation, the maximum is 15. |
| Level-2 viva (`V`) | 40 | Standard viva minimum is 20/40. |
| Milestones (`M`) | 10 | At least 2 of 5 milestones are required for passing. |
| Base score | 100 | `baseScore = kaggleMarks + notebookMarks + projectReportMarks + reportSubmissionMarks + vivaMarks + milestoneMarks`. |
| Deployment bonus | +5 | Optional and user-confirmed. |
| Final score | 100 | `finalScore = min(100, baseScore + deploymentBonus)`. |

Examples covered by tests:

- Base 98 + deployment bonus 5 = **100**
- Base 100 + deployment bonus 5 = **100**
- Base 87 + bonus 5 = **92 (S)**
- The loaded example (Kaggle 0.92, cutoff 0.65, top 0.95, report submitted) earns 27.00/30 for Kaggle and **93.00/100 (S)** overall.
- Base 75 + bonus 5 = **80 (A)**
- 69.99 = **C**; 70 = **B**
- 39.99 = **U (Fail)**

Passing is evaluated independently of the grade:

- Standard passing requires a final score of at least **50/100** and a Level-2 viva of at least **20/40**, plus registration, the Kaggle cutoff, at least 2 of 5 milestones, and Level-1 viva clearance.
- Official project criteria also cover at least three model types (from-scratch, pretrained, and a model of your choice), W&B runs and comparisons, and a commit history spanning more than three weeks. These qualitative items are referenced in the UI and are not auto-scored.
- **DLGenAI Viva Policy (September 2026 onwards):** for an officially failed Level-2 viva, **below 15/40** means a **U grade** under the failed-viva policy, and **15 to below 20/40** may receive a **D or E at instructor discretion**. Scores from **20 to 40/40** meet the standard numerical viva requirement. If you report an official failure in that range, confirm the outcome with the course team. The projected grade continues to use the total score.
- Historical **T3 2026** deadlines: registration Form 1 due **October 20, 2026**; report and deployment Forms 2–3 due **November 30, 2026**; cutoff/viva dates **October 30 / November 15, 2026** for January 2026 or earlier, and **November 15 / November 30, 2026** for May or September 2026. Use your term’s official deadlines.

Sources used while implementing: the supplied official DL & GenAI guidelines PDF, the DL & GenAI Project Report Guidelines PDF, and the published DLGenAI Viva Policy effective September 2026 onwards. The source PDFs are excluded from Git via `.gitignore` and are not part of the deployed build.

## Assumptions and limitations

- Incomplete or invalid required inputs leave totals and grades incomplete. DL report evaluation accepts 0–10 and report submission needs an explicit Yes or No. Previously saved submission scores of 0 and 5 map to No and Yes respectively; intermediate values remain pending until you select an answer.
- Previously saved MLP scores are preserved, but a top score must be entered if there wasn’t a saved one. Previously entered DL Kaggle marks cannot be converted to competition scores; enter the three scores to continue.
- MLP submission marks can be determined without a leaderboard maximum when the top-20% or below-10 rule applies; supplied counts are still checked for validity.
- Score and grade calculations use unrounded marking components. Displayed marks normally use two decimals. The MLP planner rounds required viva marks upward while accounting for floating-point noise near boundaries.
- Eligibility checkboxes/selectors are self-reported for qualitative criteria. A current Kaggle score cannot prove when the cutoff was crossed, and expected MLP viva marks only support planning.
- Inputs and theme are saved per browser and origin. If local storage is blocked, the calculators still work for the session.
- Clipboard access depends on browser support; printing uses the browser print dialog.

## Deployment

### Vercel

The included [vercel.json](vercel.json) builds with `npm run build`, publishes `dist`, and rewrites all routes to `index.html` so direct navigation and refresh work on the calculator and legal pages, including deep links such as `/mlp#score-summary`.

Production uses the existing `mustafa-995c/mlp-scorecalc` Vercel project, linked to [`24f3002017/iitm-project-scorecalc`](https://github.com/24f3002017/iitm-project-scorecalc) with `main` as the production branch. The production address is [iitm-project-calculator.vercel.app](https://iitm-project-calculator.vercel.app).

Verify changes on a preview before publishing to production. Check `/`, `/mlp`, `/dl-genai`, `/privacy`, and `/terms` by direct navigation and refresh.

### Netlify

The included [netlify.toml](netlify.toml) builds with `npm run build`, publishes `dist`, and adds a `200` SPA fallback to `/index.html`. Import the repo in Netlify or upload `dist/` manually.

### Dependency security note

`@astryxdesign/cli` is a development-only tool. Its transitive `domutils` dependency is pinned through the `overrides` field in `package.json` to the patched `4.1.2` release so `npm audit` reports zero known vulnerabilities. After upgrading Astryx or other dependencies, re-run `npm audit`, `npm run build`, the test suite, and `npx astryx doctor --built dist` to confirm both security and CLI/Astryx behavior.

## Legacy URL and permanent redirect

The current production host is **`https://mlp-scorecalc.vercel.app`** and must continue to work permanently. The intended new host is **`https://iitm-project-calculator.vercel.app`**.

Do not enable the host redirect before the new alias is assigned and verified: sending the live legacy host to an unassigned hostname would break existing users.

### Migration runbook

1. Sign in to the Vercel project that serves `mlp-scorecalc.vercel.app`.
2. Add `iitm-project-calculator.vercel.app` as a production domain/alias on that project. Do not delete the old domain or old deployment history.
3. Deploy this build and verify on the new host:
   - `/` shows the project home page.
   - `/mlp` and `/dl-genai` load directly and survive a browser refresh.
   - MLP data migrated on the same origin still loads under `mlp-scorecalc-inputs-v1`. Local storage does not transfer between hostnames.
   - Query parameters and hash deep links such as `/mlp#score-summary` still resolve.
4. Only after verification, add a permanent host-scoped redirect in the project's `vercel.json` (or the Vercel dashboard) so every request to the legacy host goes to `/mlp` on the new host. Matching the exact legacy hostname prevents the new host from ever redirecting back to itself. Example configuration:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "redirects": [
    {
      "source": "/:path*",
      "has": [{ "type": "host", "value": "mlp-scorecalc\\.vercel\\.app" }],
      "destination": "https://iitm-project-calculator.vercel.app/mlp",
      "permanent": true
    }
  ],
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This is the Vercel-documented pattern for redirecting a production `vercel.app` hostname. It returns a server-side permanent redirect (`308`) rather than relying on a client-side redirect. Vercel preserves query strings unless the destination replaces them, and browsers carry the original fragment across a redirect whose `Location` has no fragment; all legacy paths resolve to the new `/mlp` route so existing hash links such as `#score-summary` and query parameters continue to work. Verify both with a real request after enabling:

```sh
curl -I 'https://mlp-scorecalc.vercel.app/?ref=legacy'
# Expect: HTTP 308 and Location: https://iitm-project-calculator.vercel.app/mlp?ref=legacy
```

> **Current repository status:** `vercel.json` contains only the SPA rewrite, not the host-scoped legacy redirect, because `iitm-project-calculator.vercel.app` has not been assigned yet and the live legacy URL must not be broken. Add the redirect block only after completing steps 1–3.

## Adding a future calculator

The app uses a small project registry and separate feature modules:

```text
src/
  projects/
    registry.ts            # project metadata, routes, storage keys
    mlp/                   # config, types, validation, inputs, calculations, format, tests
    dl-genai/              # config, types, validation, inputs, calculations, format, tests
  components/
    ui.tsx                 # shared Astryx-backed primitives
    mlp/MlpCards.tsx       # MLP calculator cards
    dl-genai/DlCards.tsx   # DL & GenAI calculator cards
  pages/                   # Home, MlpPage, DlPage, NotFoundPage
  lib/router.tsx           # lightweight client-side router + AppLink
  App.tsx                  # Astryx Theme, LayerProvider, RouterProvider, LinkProvider, routes
```

To add another project:

1. Create `src/projects/<id>/` with its own `config.ts`, `types.ts`, `validation.ts`, `inputs.ts`, `calculations.ts`, `format.ts`, and tests. Keep official maxima, deadlines, and rules in `config.ts`; do not hardcode unverified weights or thresholds.
2. Register the project in `src/projects/registry.ts` with its `id`, `path`, display metadata, and a unique storage key.
3. Build its Astryx cards in `src/components/<id>/` using the shared primitives in `src/components/ui.tsx`.
4. Create a page in `src/pages/` using `useLocalStorage` and `useDocumentTitle`, then add the route in `src/App.tsx`.
5. Add boundary, invalid-input, grading, passing, and persistence tests. Run `npm test`, `npm run build`, and `npx astryx doctor --built dist`.
6. Update this README with the project's official sources, formulas, maxima, passing rules, and grade treatment. Avoid adding fictional or placeholder project cards; the home page should list only real calculators.

## Student-made project

Developed by Mustafa Nadim (24F3002017), an IIT Madras BS student. Source is available on [GitHub](https://github.com/24f3002017/iitm-project-scorecalc).
