# House Hunt (PWA)

Track, rate and compare houses. Works offline on your phone; syncs to your own Google Sheet.

## 1. Put it online (free, ~2 minutes)

Pick one:

- **Netlify Drop** – go to https://app.netlify.com/drop and drag this whole folder (the one containing `index.html`) onto the page. You get an https link immediately.
- **GitHub Pages** – create a repo, upload these files, then Settings → Pages → deploy from `main` / root.

(PWAs need https to install and work offline.)

## 2. Install on your phone

Open the link in Chrome (Android) or Safari (iPhone) → menu → **Add to Home screen**.

## 3. Connect Google Sheets (optional but recommended)

1. Create a new Google Sheet (name it anything).
2. **Extensions → Apps Script**, delete the sample code, paste everything from `apps-script/Code.gs`.
3. Change `SECRET` on the first lines to your own private word.
4. **Deploy → New deployment → ⚙ → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy and approve the permissions prompt (Advanced → Go to project).
5. Copy the **Web app URL**.
6. In the app: **Settings → Google Sheet** → paste the URL + your secret → **Save & sync now**.

A `Houses` tab is created automatically. Do the same on your laptop (same URL + secret) and both stay in sync.

Notes
- The app always works from its local copy; sync happens in the background and when you reopen it.
- Conflicts: the most recently edited version of a house wins.
- If you edit a row directly in the Sheet, also set its `updatedAt` cell to a larger number (e.g. today's timestamp in milliseconds) or the app's copy will win.
- Deleting a house marks it `deleted = TRUE` in the Sheet (so it can sync to your other device).
- The Web app URL + secret are the only protection, so keep them private.

## Files

| File | Purpose |
|---|---|
| `index.html`, `styles.css`, `app.js` | the app |
| `sw.js`, `manifest.webmanifest`, `icons/` | offline + installability |
| `apps-script/Code.gs` | Google Sheets backend |
