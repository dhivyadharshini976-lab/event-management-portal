# Eventify – Event Management & Registration Portal

HTML + CSS + vanilla JavaScript frontend, with **Google Sheets** as the database through a **Google Apps Script** web app.

```
event-management-portal/
├── index.html
├── css/style.css
├── js/script.js          <- paste your Web App URL here (step 7)
├── backend/Code.gs       <- paste into Apps Script (step 3)
├── assets/images/        <- optional local images
└── README.md
```

## Setup

### 1. Create the Google Sheet
Go to <https://sheets.google.com>, create a blank sheet and name it **Eventify Registrations**. Leave it empty. The script creates a `Registrations` tab and the column headers automatically.

### 2. Open Apps Script
In the sheet: **Extensions → Apps Script**. (It must be opened from the sheet, so the script is bound to it.)

### 3. Paste the backend
Delete the default code and paste the full contents of `backend/Code.gs`. Save.

### 4. Set your time zone
**Project Settings (gear icon) → Time zone** → pick yours (e.g. Asia/Kolkata). Registration dates and times use it.

### 5. Create the admin account
In `setupAdmin()` change the demo username and password if you like, then choose `setupAdmin` in the function dropdown and click **Run**. Approve the permission prompt (Advanced → Go to project). Afterwards, remove the password text from the file and save again.

Demo credentials if unchanged: `admin@eventify.demo` / `Demo@1234`.

### 6. Deploy as a Web App
1. **Deploy → New deployment → ⚙ → Web app**.
2. **Execute as:** Me.
3. **Who has access:** Anyone.
4. Click **Deploy**, authorize, and copy the **Web app URL** (ends with `/exec`).

> Every time you change `Code.gs`, use **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**. The URL stays the same.

### 7. Connect the frontend
Open `js/script.js` and replace this value at the top:

```js
APPS_SCRIPT_URL: 'PASTE_YOUR_WEB_APP_URL_HERE',
```

with your URL, e.g. `'https://script.google.com/macros/s/AKfy.../exec'`.

Until you do, the site shows a notice and refuses to submit. It never pretends to save data.

### 8. Run locally
Open `index.html` in a browser (or use VS Code Live Server). Register once and check that a row appears in the sheet.

## How admin security works

- The admin username and a **salted SHA-256 hash** of the password live in Apps Script's *Script Properties*, on Google's servers. The website's JavaScript contains no credentials.
- `login` checks credentials on the server and returns a random session token, valid 2 hours. The `list` action refuses to return participant data without a valid token.
- After 5 failed logins the login is locked for 15 minutes.
- Frontend checks alone are never secure, because anyone can read or change page JavaScript. Always validate on the server, as this project does.
- Limits for a college project: the page cannot hide that an admin area exists, and a single shared admin account is used. For production, add per-user accounts and HTTPS-only hosting (GitHub Pages already uses HTTPS).

## Images
Event photos load from Unsplash. If one fails, a built-in placeholder is shown. To use your own, put files in `assets/images/` and change the `image` paths in the `EVENTS` array in `js/script.js` (e.g. `'assets/images/hackathon.jpg'`).

## GitHub repository setup
```bash
cd event-management-portal
git init
git add .
git commit -m "Eventify: event management and registration portal"
git branch -M main
git remote add origin https://github.com/<your-username>/event-management-portal.git
git push -u origin main
```
Create the empty repository `event-management-portal` on GitHub first (no README).

## GitHub Pages deployment
1. Repository **Settings → Pages**.
2. **Source:** Deploy from a branch. **Branch:** `main`, folder `/ (root)`. Save.
3. After about a minute your site is at `https://<your-username>.github.io/event-management-portal/`.

The Apps Script URL in `script.js` is public by design. That is safe here because the script validates input, prevents duplicates and protects admin data with a token.

## Testing checklist
- [ ] Nav links scroll to Home, Explore Events, Register, About
- [ ] Hamburger menu opens and closes on mobile width (and on link tap / Escape)
- [ ] 6 event cards render; featured shows 3
- [ ] Clicking **Register** on a card selects that event in the form
- [ ] Empty submit shows inline errors; bad email and phone are rejected
- [ ] Valid submit shows spinner, then success card with ID, event, date and time
- [ ] **Copy ID** copies the ID
- [ ] New row appears in the sheet with all 11 columns; headers were auto-created
- [ ] Same email + same event again is rejected as a duplicate
- [ ] Two quick registrations from two tabs get different IDs
- [ ] Wrong admin password shows an error; correct one opens the dashboard
- [ ] Dashboard totals, recent list and table match the sheet
- [ ] Search, event filter, sort and Refresh work
- [ ] Export CSV downloads a file that opens in Excel/Sheets
- [ ] Logout returns to the login form; Refresh after logout does not show data
- [ ] Theme toggle switches light/dark and the choice survives a page reload
- [ ] No horizontal scrolling on phone widths; table becomes cards on small screens

## Troubleshooting
- **"Could not reach the server"**: the deployment must be *Execute as: Me* and *Access: Anyone*. Use the `/exec` URL, not `/dev`.
- **Code changes have no effect**: create a **New version** in Manage deployments.
- **"Admin account is not set up"**: run `setupAdmin()` once.
- **Locked out**: wait 15 minutes, or in Apps Script run `CacheService.getScriptCache().remove('login_fails')`.
