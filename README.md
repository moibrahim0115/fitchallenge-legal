# FitChallenge legal site (GitHub Pages)

Static pages for Google Play:

- Privacy: `privacy.html`
- Terms: `terms.html`

## Publish (about 5 minutes)

1. Open [https://github.com/new](https://github.com/new)
2. Repository name: `fitchallenge-legal`
3. Public
4. **Do not** add a README (folder already has files)
5. Create repository
6. On your PC, in PowerShell:

```powershell
cd "D:\web projects\FitChallenge claude\legal-site"
git init
git add .
git commit -m "Add FitChallenge privacy and terms pages"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fitchallenge-legal.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

7. On GitHub: **Settings → Pages**
8. Source: **Deploy from a branch**
9. Branch: **main** / folder: **/ (root)** → Save
10. Wait 1–2 minutes. Your links will be:

```
https://YOUR_USERNAME.github.io/fitchallenge-legal/privacy.html
https://YOUR_USERNAME.github.io/fitchallenge-legal/terms.html
```

Paste the privacy URL into Play Console → App content → Privacy policy.

Also put both URLs in the app `.env.local` later:

```
VITE_PRIVACY_URL=https://YOUR_USERNAME.github.io/fitchallenge-legal/privacy.html
VITE_TERMS_URL=https://YOUR_USERNAME.github.io/fitchallenge-legal/terms.html
```
