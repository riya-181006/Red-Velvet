# Red Velvet

A private period and cycle tracker. No account, no server. Everything is saved in the browser on your own phone.

## Features

- Calendar logging: tap a day to select it, flip the Period day switch, or drag across days to mark a range
- Predictions: next period, estimated ovulation and fertile window, shown right on the calendar
- Daily log: flow, symptoms, mood and a note
- History: past cycles, averages and most logged symptoms
- Export and import backup as a JSON file
- Installable and works offline (PWA)
- Dark theme only (Plum velvet)

## Run locally

```
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Create a GitHub repo and push this folder to the `main` branch.
2. In the repo, go to Settings, then Pages, and set Source to GitHub Actions.
3. Push again (or run the workflow from the Actions tab). The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
4. Your link will be `https://<your-username>.github.io/<repo-name>/`. Share that link.

## Install on a phone

- Android Chrome: menu, then Install app (or Add to Home screen)
- iPhone Safari: Share, then Add to Home Screen

## How predictions work

- Cycle length is the average of your last 6 logged cycles. Until you have two logged periods, it uses the default from Settings (28 days).
- Next period is your last period start plus the cycle length.
- Ovulation is estimated 14 days before the next period.
- Fertile window runs from 5 days before ovulation to 1 day after.
- Period days that are close together (3 days apart or less) count as one period.

## Notes

- Each person's data lives on their own phone, so the same link works for everyone without sharing anything.
- Clearing browser data deletes the logs. Use Settings, then Export backup, once in a while.
- After you deploy an update, people may need to open the app twice to see the new version.
- Estimates only. This is not medical advice and it is not birth control.
