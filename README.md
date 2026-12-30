# Ascend · JIPMAT 2027

A React + Vite study planner. Start with Profile to choose a display name and goal. Planner has 151 days beginning 1 January 2027. Click a task for a related exercise or use Syllabus for the exact topic. The timer is separate from the completion checkbox. Log real minutes to fill the goal ring. Review saved study sessions in Analytics.

## Local run
Use Node 24. Run `npm ci`, `npm test`, then `npm run dev`. For production run `npm run build` and `npm run preview`. The compiled production build caches the application shell after first load. Use HTTPS or localhost. Restart all open tabs after an update.

Without both environment variables the app runs in local mode. There is no login in local mode. Anyone using that browser profile can read the records. Export a JSON backup from Profile before clearing data or changing origins. Restore only your own backups. Keep backups outside the repository. For isolation use a dedicated origin. Project sites on the same GitHub Pages origin share browser storage.

## Publish from GitHub
1. Unzip the archive. Create an empty repository. Put package.json, src, public, .github and the other files at the repository root. Include hidden files. On macOS use Command + Shift + . to see them.
2. From the unzipped folder run the following, replacing ACCOUNT and REPO.
```sh
git init -b main
git add .
git status
git commit -m "Add Ascend study planner"
git remote add origin https://github.com/ACCOUNT/REPO.git
git push -u origin main
```
3. In repository Settings → Pages select GitHub Actions. Run Publish Ascend from Actions if the initial run needs a retry. The workflow tests the curriculum and deploys only dist. The build uses relative URLs for /REPO/.
4. Visit https://ACCOUNT.github.io/REPO/ and confirm the mode above the page title. Open Profile and personalise it there. Do not add personal documents, study backups or passwords to Git.

## Optional private accounts
Create a Supabase project and run setup.sql once in its SQL editor. Configure the Site URL and permitted redirects to the exact Pages address including the trailing slash. Enable email/password sign-in. For personal use, create your own verified user and disable public registration in the provider console.

In GitHub Settings → Secrets and variables → Actions → Variables add VITE_URL (project URL) and VITE_PUBLIC_KEY (publishable key). Rerun deployment. These values are bundled publicly. Never use service-role or secret keys. For local development copy .env.example to .env.local and fill in both values.

Register with an email and password. The username is a display name. Recover sends a reset email. Records are private per account through Postgres row-level security. The app saves one versioned JSON document per user. Open on one device at a time and reload on another to fetch changes. If a stale save is rejected, export your local backup before refreshing. There is no offline cloud queue or live merge. Local data is separate and can be transferred with Profile backup/restore. Before using real records verify with two test users that each sees only its own data, and test signing out, reset redirects and profile persistence. The included standalone HTML always uses local mode.
