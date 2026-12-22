# Spendly

Spendly is a local-first personal finance app for tracking everyday income and expenses, understanding spending patterns, and managing category budgets without connecting a bank account.

**Live Demo:** [View Live App](https://spendly.ahmadireza-1791.workers.dev/)

## Screenshots

### Light Mode

| Overview                                            | Transactions                                                |
| --------------------------------------------------- | ----------------------------------------------------------- |
| ![Overview Light](./screenshots/overview-light.png) | ![Transactions Light](./screenshots/transactions-light.png) |

### Dark Mode

| Budgets                                         | Insights                                          |
| ----------------------------------------------- | ------------------------------------------------- |
| ![Budgets Dark](./screenshots/budgets-dark.png) | ![Insights Dark](./screenshots/insights-dark.png) |

## Features

- Record, edit, view, and delete income and expense transactions.
- Organize transactions with separate income and expense categories, including custom categories.
- Search transactions and filter by type, category, and date range.
- Set, edit, and remove monthly budgets for expense categories.
- View dashboard summaries, monthly income and expense trends, and category budget usage.
- Explore spending by category and month, and export report data as CSV.
- Choose USD or Toman and switch between light and dark themes.
- Keep data in browser storage and export or restore a validated JSON backup.
- Use the responsive interface on desktop, tablet, and mobile.

## Tech Stack

- [Next.js](https://nextjs.org/) 16 with the App Router
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/) 5
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Zustand](https://zustand.docs.pmnd.rs/) for client-side state and persistence
- [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) for form handling and validation
- [Motion](https://motion.dev/) for interface animations
- [Lucide](https://lucide.dev/) for icons

## Installation

### Requirements

- Node.js and npm

### Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/reza-ahmadi-git/spendly.git
   cd spendly
   ```

2. Install the locked dependencies:

   ```bash
   npm ci
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

No environment variables or backend service are required. Application data is stored in the browser; use the in-app backup feature to export a copy.

## Project Structure

```text
src/
├── app/                  # App Router routes, root layout, metadata, and global styles
├── features/
│   ├── budgets/           # Category budgets, budget calculations, and persistence
│   ├── dashboard/         # Dashboard summaries and monthly overview chart
│   ├── reports/          # Spending insights, charts, and CSV export
│   ├── settings/         # Preferences and JSON backup/restore
│   └── transactions/     # Transaction CRUD, categories, filters, and persistence
├── providers/            # Application data, theme, and Motion providers
├── shared/               # Shared UI, formatting, persistence, animation, and types
└── stores/               # Shared preferences and toast stores

next.config.ts            # Next.js configuration
eslint.config.mjs         # ESLint configuration
tsconfig.json             # TypeScript configuration and @/* path alias
package.json              # Dependencies and npm scripts
package-lock.json         # Locked npm dependency versions
```

## Scripts

| Command         | Description                                              |
| --------------- | -------------------------------------------------------- |
| `npm run dev`   | Start the Next.js development server.                    |
| `npm run build` | Create an optimized production build.                    |
| `npm run start` | Start the production server (run `npm run build` first). |
| `npm run lint`  | Run ESLint.                                              |

There is currently no automated test script configured in `package.json`.
