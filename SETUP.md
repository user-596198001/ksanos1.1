# KSAN: maintenance manual

Plain HTML, CSS and JavaScript. Works on GitHub Pages or any static host.

## Put it on GitHub Pages

1. **Create a repository.** On github.com: **+ → New repository**, name it
   (e.g. `ksan`), leave it **Public** (Pages on a private repo needs GitHub Pro),
   and don't add a README (this one is included).
2. **Upload the files.** Two ways:

   **GitHub Desktop (best).** It takes the whole site at once and can't drop a folder.
   Install it from desktop.github.com and sign in. **File → Clone repository**, pick the
   new repo. **Repository → Show in Explorer**, then copy everything from the unzipped
   `ksan-13-everything` folder into it. Back in GitHub Desktop type a short summary,
   **Commit to main**, then **Push origin**.

   **In the browser.** GitHub takes 100 files per upload, so use the four numbered zips.
   Unzip each one, choose **Add file → Upload files**, open the unzipped folder, press
   **Ctrl+A** and **drag everything in, folders included**. The "choose your files" button
   can't pick folders. Wait for the list to finish, then **Commit changes**. Repeat for 2, 3 and 4.

   `index.html` must end up at the top level of the repo, next to `style.css`.
3. **Turn on Pages.** **Settings → Pages → Build and deployment**:
   Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, **Save**.
4. **Wait 1–2 minutes**, refresh the Pages settings, and open the link it shows:
   `https://YOUR-USERNAME.github.io/ksan/`
5. **Check it.** Open `check.html` on your site. It asks for every file and names
   any that didn't arrive.

## Use your own domain (Namecheap)

Moving from an old repo? Remove the domain there first (**Settings → Pages →
Custom domain → Remove**). GitHub won't let two repos share one.

1. In the repo: **Settings → Pages → Custom domain**, enter `yourdomain.com`, **Save**.
2. In Namecheap: **Domain List → Manage → Advanced DNS**. Delete the default
   parking records, then add:

   | Type  | Host | Value                      |
   |-------|------|----------------------------|
   | A     | @    | 185.199.108.153            |
   | A     | @    | 185.199.109.153            |
   | A     | @    | 185.199.110.153            |
   | A     | @    | 185.199.111.153            |
   | CNAME | www  | YOUR-USERNAME.github.io.   |

3. When the DNS check passes (can take up to a day), tick **Enforce HTTPS**.

## Updating

Edit a file on github.com (pencil icon) or upload a replacement with the same
name. Pages republishes automatically within a minute or two.
See `HOW-TO-UPDATE.txt` for what each file does.

## Privacy note

A public repository means **every file is public**: anyone can read the
journal, notes and code here on GitHub, sign-in or not. The sign-in screen
runs in the browser: it hides the pages, it doesn't protect them. Keep anything private
off this repo.


## Third-party
Chess analysis uses Stockfish.js 18 (lite, single-threaded), licensed under the GNU GPL v3; the licence text is in `engine/Copying.txt` and the source is at https://github.com/nmrugg/stockfish.js. The Ubuntu font family is stored in `fonts/` under the Ubuntu Font Licence.
