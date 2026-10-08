# A Letter For Gauri • An Eternal Love & Treasure Hunt

An intimate, minimalist digital love letter and 4-day keepsake treasure hunt created for Gauri.

---

## ✨ Features

1. **Ethereal Vellum Letter (`/index.html`)**
   - Pure, tactile minimalist white vellum paper aesthetic with realistic paper grain.
   - Graphite cursive handwriting that types out word-by-word in perfect sync with *"Apocalypse"* by Cigarettes After Sex.
   - Synchronized to conclude exactly as the last musical notes fade.
   - Frosted-glass floating audio controller with custom scrub bar, volume/mute, and instant replay.
   - Options drawer featuring reading styles, script font choices, and "Show Entire Letter" mode.

2. **The 4-Day Keepsake Quest (`/hunt` or `/hunt.html`)**
   - Spans October 9th through October 12th, 2026.
   - **Phase 1: Locked (Before Unlock Date)**:
     - Real-time countdown ticking down to midnight of each day.
   - **Phase 2: 24-Hour Gift Finding (Starts at Midnight)**:
     - Custom poetic riddle reveals the essence of each gift.
     - Live 24-hour countdown timer ("Time Left to Search Gift").
     - Interactive guess box with instant feedback.
     - **Strict Privacy**: Product images remain strictly concealed during this search window so the surprise is never spoiled.
   - **Phase 3: Keepsake Revealed (After 24-Hour Search Ends)**:
     - The riddle and guess box are automatically replaced by the real product photograph.
     - Accompanied by a personalized love note explaining the emotional significance of the gift.

3. **Curated Keepsakes**:
   - **Day 01 (Oct 9)**: *Cadbury Bournville Assorted Collection Dark Chocolate* (`images/day1_bournville.jpg`)
   - **Day 02 (Oct 10)**: *Panda Night Decorative Lamp with Gesture Control* (`images/day2_panda.jpg`)
   - **Day 03 (Oct 11)**: *Gift Aura Daisy Blossom Crochet Bouquet* (`images/day3_crochet.jpg`)
   - **Day 04 (Oct 12)**: *Ferrero Rocher Moments Gift Pack* (`images/day4_ferrero.jpg`)

---

## 🔒 Testing / Preview Mode

In live production, preview controls are hidden so Gauri experiences the authentic countdowns and surprises.

To preview or test all phases at any time:
- Append `?preview=true` to any URL:
  - `https://your-domain.vercel.app/?preview=true`
  - `https://your-domain.vercel.app/hunt.html?preview=true`
- This activates the floating **Testing Mode** pill bar:
  - **Live Dates**: Authentic timeline locked to the calendar.
  - **24h Gift Search**: Simulates active riddles, hints, and guess boxes.
  - **Pictures Revealed**: Immediately displays all 4 gift photographs and love notes.

---

## 🚀 How to Deploy to Vercel (Ready in 2 Minutes)

### Option A: Via GitHub (Recommended)
1. Initialize git and push this folder to your GitHub:
   ```bash
   git init
   git add .
   git commit -m "Love letter and keepsake treasure hunt for Gauri"
   git branch -M main
   git remote add origin https://github.com/rocchaitanya-cmyk/letter-for-gauri.git
   git push -u origin main
   ```
2. Go to [Vercel Dashboard](https://vercel.com/new).
3. Click **Import** next to your `letter-for-gauri` repository.
4. Leave all build settings at their defaults (Framework Preset: **Other**).
5. Click **Deploy**. Vercel will deploy it in seconds with a free HTTPS custom domain (e.g., `letter-for-gauri.vercel.app`).

### Option B: Via Vercel CLI
1. Open PowerShell or Terminal in this folder:
   ```bash
   cd "C:\Users\partho p chowdhury\.gemini\antigravity\scratch\letter-for-gauri"
   ```
2. Install Vercel CLI (if not already installed):
   ```bash
   npm i -g vercel
   ```
3. Run:
   ```bash
   vercel --prod
   ```
4. Follow the brief terminal prompts (select default settings). Your live URL will be printed immediately!
