# MyFitLifeHub — refreshed localhost interface

This bundle is a local development copy of MyFitLifeHub. It keeps the existing
Next.js planner, exercise library, progress logs, and browser-local IndexedDB
data. The sage-and-cream palette now has a clearer dashboard, navigation, plan
setup, and training layout. The original FitLifeHub logo appears in the sidebar
and the dashboard.

## Run on your computer

1. Install Node.js 24.22.1 or a compatible Node.js 24 release.
2. Extract the ZIP and open a terminal in the folder containing `package.json`.
3. Run `npm ci` and then `npm run dev`.
4. Open **http://localhost:3000**.

If an older design appears, stop the previous development server and start
this newly extracted copy from its own folder. The earlier ZIP and your live
website are separate copies.

## Explore the interface

- **Today:** one clear next-session action, actual saved progress, a seven-day
  schedule, and quick links to learn, track, and improve. Before you make a
  plan, it shows a simple three-step starting path.
- **Plan:** five short stages with a step guide. Revisiting the form loads your
  saved choices.
- **Train:** the current exercise and actions take priority, with the movement
  illustration alongside. Tutorials, previous weights, rest timer, exercise
  replacement, and the full weekly board remain available.
- **Track:** workouts, body weight, exercise loads, personal records, and
  progress photos use your saved records.
- **Improve:** plan-aware guidance prompts and chat.

The included `.env.local` points site URLs to localhost and contains no
credentials. The AI coach provides built-in guidance without a provider key.
To test live coaching, add your own `OPENROUTER_API_KEY` and a random
`AI_RATE_LIMIT_SALT` to `.env.local`; do not commit that file.

Your records belong to the exact browser origin. To bring live-site records
into localhost, download a backup from **My data** on the live site and restore
it here. Changing the localhost port creates a separate browser data store.
