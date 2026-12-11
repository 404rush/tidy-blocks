# Tidy Blocks

A cheerful block puzzle that is secretly a social experiment on manipulative game design.
Built by Arush ﹏𓊝﹏

## How the experiment works

- **Coin flip.** On a player's first visit, they're randomly put in one of two groups and stay in it:
  - **tricks:** the full game with 31 dark patterns, all counted as they fire.
  - **clean:** the same puzzle, with every trick removed. No coins, no fake crowd, no timers, no pop-ups.
- **Same end point for everyone.** A session ends when the player leaves on their own or when 4 minutes are up, whichever comes first. This lets you compare the two groups fairly.
- **Two questions before the reveal.** "Did anything feel off?" and "How many tricks do you think it used?" Asking before the reveal captures what people noticed on their own.
- **Reveal and debrief.** Tricks players see a timeline of everything done to them. Clean players learn they got the honest version.
- **Consent after the debrief.** Data is saved only if the player taps "Yes, include me". Nothing personal is stored: no name, no account, no IP address.
- **Real crowd.** Once 10 people have shared results, the reveal shows live numbers from real players, including how the two groups compare.
- **Return visits.** If a player who said yes comes back on a later day, that's counted once.

## Setup on Vercel (about 10 minutes)

1. Put this folder in a GitHub repo, or run `vercel deploy` from inside it.
2. In your Vercel project, open **Storage** (Marketplace), add **Upstash Redis** on the free plan, and connect it to this project. This adds the database environment variables for you.
3. In **Settings → Environment Variables**, add `EXPORT_KEY` with a long random value. This protects your data download.
4. Redeploy so the new variables take effect.
5. Point your domain at the project.

## Getting your data

- Download every session as a spreadsheet: `https://YOUR-DOMAIN/api/export?key=YOUR_EXPORT_KEY&format=csv`
- Live totals (public, the same numbers the game shows): `https://YOUR-DOMAIN/api/stats`

Each row is one consenting player: group, play time, how the session ended, their two answers, how many tricks fired (and which), revives taken, whether they tapped Allow, paid spins, buy taps, fake close button taps, quit attempts they backed out of, and whether they left the "remind me" box ticked.

## Testing without polluting your data

- Add `#tricks` or `#clean` to the address to force a group. Sessions opened this way are still saved (with `forced = true` in the export) but are **left out of the public totals**. Filter them out of your analysis too.
- To play as a brand-new visitor again, use a private window or clear the site's storage.

## Things to know for a write-up

- Only people who consent are counted, so leavers who never return are missing from the data. Report this as a limitation.
- The 4-minute cap means play time is capped. Compare the share of people who **left before the cap** in each group, not just the average time.
- If you plan to publish the results, check with your university about ethics approval for a study that deceives participants and then debriefs them.

## Files

- `index.html`: the whole game
- `api/session.js`: saves a consenting player's session and updates totals
- `api/stats.js`: live totals for both groups
- `api/return.js`: counts return visits
- `api/export.js`: data download (needs `EXPORT_KEY`)
- `vercel.json`: lets `/reveal` and `/hunt-done` (used for page-view analytics) load the game
