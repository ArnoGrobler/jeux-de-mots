# Jeux de mots

Daily French word games for Arno and Ty: Le Mot, Liens, La Ruche, Le Mini, Le Midi and La Grande Grille, with puzzles from 15 December 2026 to 14 February 2027, four levels (A2 to B2), a two-player leaderboard and synced progress.

This folder is a static site. Nothing needs building.

## Files

- `index.html`, `app.js`: the app
- `data.json`: all 62 days of puzzles, clues and word lists
- `manifest.webmanifest`, `icons/` (app-180 for iOS, app-192 and app-512 for the manifest, favicon; RGBA PNGs: iOS ignored RGB ones): home-screen and browser icons
- `sw.js`: service worker, so iOS treats the site as a web app; always fetches fresh files first
- `ruche.png`: La Ruche game icon
- `appicon.png`: icon used only when the app runs inside the Claude desktop app
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## Set-up (for the Claude Code session)

### 1. Site repository (public)

1. Create a **public** repository named `jeux-de-mots` on Arno's GitHub account.
2. Put every file from this folder at the root of the repository, including `.nojekyll`, and push to `main`.
3. Turn on GitHub Pages from `main`, folder `/` (root):
   `gh api repos/OWNER/jeux-de-mots/pages -X POST -f "source[branch]=main" -f "source[path]=/"`
4. The site appears at `https://OWNER.github.io/jeux-de-mots/` within a minute or two.

Free GitHub Pages needs a public repository, so the puzzles and answers in `data.json` can be seen by anyone with the link. Progress and profile photos are not in this repository.

### 2. Data repository (private)

1. Create a **private** repository named `jeux-de-mots-data`, initialised with a README so it has a `main` branch.
2. Leave it empty otherwise. The app creates `prog-arno.json` and `prog-ty.json` on first sync.

### 3. Access token (Arno does this in the browser)

Claude Code cannot create this for you.

1. Go to github.com → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Resource owner: Arno's account. Expiration: up to one year.
3. Repository access: **Only select repositories** → `jeux-de-mots-data`.
4. Permissions → Repository permissions → **Contents: Read and write**. Leave everything else at No access.
5. Copy the token (it starts with `github_pat_`). It is shown only once.

The token never goes into the site repository. Each device stores it locally.

### 4. Each phone or computer

1. Open `https://OWNER.github.io/jeux-de-mots/`.
2. On iPhone: Share → **Add to Home Screen**, keep "Open as Web App" on, then open the app from the home screen. An iPhone keeps a home-screen app's storage separate from Safari, so do the next steps inside the installed app.
3. Choose your player (Arno or Ty).
4. Moi → **Synchronisation** → Configurer. Enter the repository as `OWNER/jeux-de-mots-data`, paste the token, then Enregistrer. The app checks that the token can write before saving.

Ty uses the same token and repository on his phone.

## How sync works

- Each player has one file in the data repository: `prog-arno.json`, `prog-ty.json`. A device only ever writes its own player's file, so the two players never overwrite each other.
- The app saves at most every 15 seconds while you play, straight away when you leave the app, and fetches every 45 seconds and whenever you come back to it.
- When the same player uses two devices, the newest version of each puzzle wins.
- Every save is a commit in the data repository. That is expected.

## Updating the site

Replace the changed files in `jeux-de-mots` and push to `main`. Progress lives in the data repository, so updates never touch it.

## If a device is lost

Revoke the token on GitHub (Settings → Developer settings → Fine-grained tokens), create a new one, and enter it again on the remaining devices.
