# Installing Quiz Photobooth as a Web App (PWA)

## Step 1 — Run the dev server
```bash
npm install
npm run dev
```
Vite will print something like:
```
  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.42:5173/   ← use this on other devices
```

## Step 2 — Install on your device

### Chrome / Edge (Windows, Mac, Linux, Android)
1. Open `http://localhost:5173` in Chrome
2. Look for the **install icon (⊕)** in the address bar → click it
3. Click **Install** in the popup
4. App appears in your Start Menu / Desktop / App Drawer

### Chrome on Android
1. Open the Network URL (e.g. `http://192.168.1.42:5173`) in Chrome
2. Tap the **three-dot menu → "Add to Home Screen"**
3. Tap **Install**

### iOS Safari
1. Open the URL in Safari
2. Tap the **Share button (□↑) → "Add to Home Screen"**
3. Tap **Add**

## Step 3 — Run as installed app (fullscreen, no browser UI)
Once installed, launch from your home screen / start menu.
The app runs fullscreen in portrait mode with no address bar.

---

## Production build (for hosting on a server)
```bash
npm run build        # outputs to dist/
npm run preview      # test the production build locally
```
Deploy the `dist/` folder to any static host:
- **Nginx / Apache** — copy dist/ to your web root
- **Vercel** — `vercel --prod`
- **Netlify** — drag & drop the dist/ folder

> ⚠️ Camera requires HTTPS in production (localhost is exempt).
> Use a service like Vercel/Netlify which provides HTTPS automatically.
