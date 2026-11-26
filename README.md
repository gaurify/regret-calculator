# Regret Calculator

**Impulse Purchase & Decision Cooling Engine** — Pause before checkout by translating price tags into real life-hours worked, 10-year compound opportunity cost, and a 24-hour cool-down vault[cite: 28, 29, 37, 42].

---

## What This Project Is About

Modern shopping feeds, one-click checkouts, and late-night scrolling make spending effortless—often before you stop to weigh what an item really costs you[cite: 37, 42]. Traditional expense trackers only report what happened *after* your money is already gone.

**Regret Calculator** acts as a calm pause right before you buy or commit[cite: 37]. Instead of showing a price tag in isolation, it reframes decisions around:
- **Your time and effort:** Translates prices into working hours and workdays based on your income and weekly schedule[cite: 33, 37, 42].
- **Your emotional state:** Highlights whether a temptation is driven by a genuine need or an emotional trigger like *Late-night scroll*, *FOMO*, *Bored*, *Stressed*, or *Retail therapy*[cite: 37, 42].
- **Time to cool off:** Moves tempted items into a 24-hour cool-down vault with a receipt slip so you can revisit the decision once the initial rush fades[cite: 34, 36, 37].

---

## How It Works in Everyday Life

1. **Calibrate Your Life-Energy Rate:** Set your net monthly income or hourly rate along with your weekly working hours and preferred currency (`INR`, `USD`, `EUR`, or `GBP`)[cite: 29, 33, 42].
2. **Test a Temptation Before Buying:** Enter what you are thinking of buying, its price, its category (*Tech*, *Fashion*, *Food/Delivery*, *Subscriptions*, *Home*, or *Lifestyle*), and how you feel right now[cite: 37, 43].
3. **See the Real Cost & Trade-Offs:** View your life-hours cost, equivalent workdays, regret risk percentage, 10-year compound opportunity value (at 10% annual return), and everyday experience trade-offs[cite: 37, 42].
4. **Put It on 24h Ice:** Park the item in the 24-Hour Cool-Down Vault to generate a cooling receipt slip and countdown timer (including a *"Simulate 24h Passed"* option for quick testing)[cite: 29, 34, 36].
5. **Resolve & Track Your Clarity Dividend:** When ready, mark whether you **Walked Away** or **Bought It**, see how much money and life-hours you reclaimed, spot your top emotional triggers, and download a PNG summary card[cite: 29, 35, 36].

---

## Key Features

- **Life-Hours & Workday Translator:** Converts prices into working hours and 8-hour workdays using your effective hourly rate[cite: 33, 37, 42].
- **Psychological Regret Risk Meter:** Combines price-to-income ratio with emotional trigger weights and displays contextual advice[cite: 37, 42].
- **10-Year Compound Opportunity Cost:** Estimates what the item's price could grow into over 10 years at a 10% annual return[cite: 37, 42].
- **Tangible Trade-Off Comparisons:** Compares prices against relatable benchmarks (such as coffee & pastry stops, books, and weekend resets) in the active currency[cite: 37, 42].
- **24-Hour Cool-Down Vault & Slip Modal:** Tracks pending cooling items with live `HH:MM:SS` countdowns, receipt slips, item deletion, and decision history[cite: 29, 34, 36].
- **Clarity Dividend & PNG Card Export:** Summarizes money saved, life-hours reclaimed, and top emotional triggers, and exports a 1200×675 PNG summary image[cite: 35].
- **Local-First Privacy & JSON Backups:** Stores settings and receipts in browser `LocalStorage` with zero accounts or external backend, plus JSON export/import and a toggleable sample dataset[cite: 29, 38, 40, 41].

---

## Technical Architecture & Stack

- **Core Stack:** React 18, TypeScript, Vite (`vite.config.ts`, `tsconfig.json`)[cite: 25, 26, 27, 28].
- **Styling & Motion:** Tailwind CSS (`tailwind.config.js`, `postcss.config.js`, `src/index.css`), Framer Motion, Lucide Icons[cite: 23, 24, 27, 28, 30].
- **Unit Testing:** Vitest (`src/test/regret-calculations.test.ts`)[cite: 27, 32].
- **Data & Persistence:** Client-side browser `LocalStorage` (`src/hooks/use-local-storage-state.ts`) with JSON backup validation and download (`src/utils/backup.ts`)[cite: 38, 40].
- **Deployment Model:** Static single-page web application with no server runtime, environment variables, or external database required.

### Codebase Layout

```text
regret-calculator/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── components/
    │   ├── AnalyticsBento.tsx
    │   ├── CoolDownVault.tsx
    │   ├── KineticHero.tsx
    │   ├── ReceiptModal.tsx
    │   └── WageCalibrationModal.tsx
    ├── hooks/
    │   ├── use-countdown-timers.ts
    │   └── use-local-storage-state.ts
    ├── types/
    │   └── regret.ts
    ├── utils/
    │   ├── backup.ts
    │   ├── regret-calculations.ts
    │   └── sample-data.ts
    └── test/
        └── regret-calculations.test.ts
