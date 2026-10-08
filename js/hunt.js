/* ==========================================================================
   TREASURE HUNT ENGINE - 3-PHASE TIMELINE WITH CUSTOM RIDDLES & PICTURE REVEAL
   Phases:
   1. Locked (Before Unlock Date) -> Countdown to day
   2. Gift Finding (24 Hours) -> Custom Riddle & Interactive Guessing + 24h countdown
   3. Revealed (After 24h countdown) -> Real Picture of Gift Replaces Riddle/Guess
   ========================================================================== */

const HUNT_DAYS = [
  {
    id: 'day-1',
    dayNumber: 'Day 01',
    dateTitle: 'October 9th',
    unlockDate: new Date('2026-10-09T00:00:00+05:30'),
    findingEndDate: new Date('2026-10-10T00:00:00+05:30'), // +24 hours
    title: 'The Bittersweet Prelude',
    riddle: `Born from roasted beans of gold,
A rich temptation, dark and bold.
Neither milky nor too sweet,
Fifty percent darkness makes me complete.
Melt me slowly, let the cocoa play—
What decadent treasure begins Day One today?`,
    hint: 'Think of rich, premium dark cocoa... not plain dairy milk, but something intense.',
    acceptedKeywords: ['dark chocolate', 'dark chocolates', 'bournville', 'chocolate', 'chocolates', 'cadbury', 'bournville dark chocolate'],
    image: 'images/day1_bournville.jpg',
    productName: 'Cadbury Bournville Assorted Collection Dark Chocolate Gift Pack (50% Dark, 228g)',
    loveNote: 'Because "love" was taught to me by you, and every sweet moment deserves an intense, rich celebration. Savor every bite, my love.'
  },
  {
    id: 'day-2',
    dayNumber: 'Day 02',
    dateTitle: 'October 10th',
    unlockDate: new Date('2026-10-10T00:00:00+05:30'),
    findingEndDate: new Date('2026-10-11T00:00:00+05:30'),
    title: 'The Midnight Keeper',
    riddle: `Black and white with a cozy red scarf,
I’ll chase away darkness and make you laugh.
Tap me gently and I’ll softly glow,
Watching over your sleep while cool breezes blow.
Cute as a bear, awake through the night—
Who is your cuddly keeper of light?`,
    hint: 'It wears a cozy scarf, is USB rechargeable with gesture control, and glows beside your bed.',
    acceptedKeywords: ['night lamo', 'night lamp', 'night light', 'lamp', 'lamps', 'panda lamp', 'panda night lamp', 'panda', 'light', 'teddy'],
    image: 'images/day2_panda.jpg',
    productName: 'Panda Night Decorative Lamp (USB Rechargeable with Gesture Control)',
    loveNote: 'I know the distance creates darkness and doubts sometimes... but whenever you look at this little glowing panda at night, remember that my love is right beside you, watching over you always.'
  },
  {
    id: 'day-3',
    dayNumber: 'Day 03',
    dateTitle: 'October 11th',
    unlockDate: new Date('2026-10-11T00:00:00+05:30'),
    findingEndDate: new Date('2026-10-12T00:00:00+05:30'),
    title: 'The Everlasting Bloom',
    riddle: `Real petals wither and drift to the ground,
Yet in our garden, forever is found.
Spun out of wool and hand-knit with grace,
Pastel daisy blossoms brighten your space.
Through sunny days and stormy weather—
What eternal bouquet keeps our memories together?`,
    hint: 'Real flowers fade in a week, but these flowers are hand-knit with wool and will never wilt.',
    acceptedKeywords: ['crotchet flowers', 'crotchet flower', 'crotchet', 'crochet flowers', 'crochet flower', 'crochet', 'flower bouquet', 'daisy', 'daisies', 'flowers', 'flower', 'bouquet', 'knitted flowers'],
    image: 'images/day3_crochet.jpg',
    productName: 'Gift Aura Daisy Blossom Crochet Flower Bouquet (Handmade Wool)',
    loveNote: 'Real flowers wither in a few days, but my promises to cherish and love you are eternal. These daisies will never fade, just like us.'
  },
  {
    id: 'day-4',
    dayNumber: 'Day 04',
    dateTitle: 'October 12th',
    unlockDate: new Date('2026-10-12T00:00:00+05:30'),
    findingEndDate: new Date('2026-10-13T00:00:00+05:30'),
    title: 'The Golden Symphony',
    riddle: `Dressed in a box of shimmering gold,
A crunchy hazelnut secret to hold.
Velvety cream and chocolate delight,
To celebrate every moment, shining and bright.
In chasing the big things, don't miss the small—
What golden treasure concludes it all?`,
    hint: 'A golden box with 16 crispy hazelnut praline bites... perfect for celebrating "Moments".',
    acceptedKeywords: ['ferrero rocher', 'ferrero', 'rocher', 'moments', 'ferrero moments', 'hazelnut', 'hazelnuts', 'chocolate'],
    image: 'images/day4_ferrero.jpg',
    productName: 'Ferrero Rocher Moments Chocolate Gift Pack (16 Pieces, 89.6g)',
    loveNote: 'You taught me that in chasing the big moments, we must never miss the small ones. Here is to every sweet, crunchy, beautiful moment we have shared and the countless ones ahead. I love you, Gauri.'
  }
];

class TreasureHuntManager {
  constructor() {
    this.days = HUNT_DAYS;
    this.previewMode = 'normal'; // 'normal' | 'search' | 'revealed'
    this.gridContainer = document.getElementById('timelineGrid');
    this.modal = document.getElementById('giftModal');
    this.modalClose = document.getElementById('modalClose');

    this.init();
  }

  init() {
    this.renderCards();
    this.startCountdownLoop();

    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => this.closeModal());
    }

    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.closeModal();
      });
    }

    this.setupPreviewBar();
  }

  setupPreviewBar() {
    const previewContainer = document.querySelector('.preview-toggle-bar');
    if (!previewContainer) return;

    // Check if secret preview or testing query parameter is present: ?preview=true or ?test=1
    const urlParams = new URLSearchParams(window.location.search);
    const hasPreviewParam = urlParams.has('preview') || urlParams.has('test') || urlParams.has('debug');

    if (!hasPreviewParam) {
      previewContainer.style.display = 'none';
      return;
    }

    // Only render preview switcher when explicitly requested via URL parameter
    previewContainer.style.display = 'flex';
    previewContainer.innerHTML = `
      <span class="preview-label">Testing Mode:</span>
      <button class="preview-btn active" id="btnModeNormal" onclick="window.huntManager.setPreviewMode('normal')">Live Dates</button>
      <button class="preview-btn" id="btnModeSearch" onclick="window.huntManager.setPreviewMode('search')">24h Gift Search</button>
      <button class="preview-btn" id="btnModeRevealed" onclick="window.huntManager.setPreviewMode('revealed')">Pictures Revealed</button>
    `;
  }

  setPreviewMode(mode) {
    this.previewMode = mode;
    document.querySelectorAll('.preview-btn').forEach(btn => btn.classList.remove('active'));
    if (mode === 'normal') document.getElementById('btnModeNormal')?.classList.add('active');
    if (mode === 'search') document.getElementById('btnModeSearch')?.classList.add('active');
    if (mode === 'revealed') document.getElementById('btnModeRevealed')?.classList.add('active');
    this.renderCards();
  }

  getDayState(day) {
    if (this.previewMode === 'search') return 'searching';
    if (this.previewMode === 'revealed') return 'revealed';

    const now = new Date();
    if (now < day.unlockDate) return 'locked';
    if (now >= day.unlockDate && now < day.findingEndDate) return 'searching';
    return 'revealed';
  }

  renderCards() {
    if (!this.gridContainer) return;
    this.gridContainer.innerHTML = '';

    this.days.forEach((day) => {
      const state = this.getDayState(day);
      const card = document.createElement('article');
      card.className = `day-card state-${state}`;
      card.id = `card-${day.id}`;

      let badgeHTML = '';
      if (state === 'locked') {
        badgeHTML = '<span class="day-badge badge-locked">🔒 Locked</span>';
      } else if (state === 'searching') {
        badgeHTML = '<span class="day-badge badge-searching">🔍 24h Gift Search Active</span>';
      } else {
        badgeHTML = '<span class="day-badge badge-revealed">🎁 Gift Revealed</span>';
      }

      let bodyHTML = '';

      if (state === 'locked') {
        bodyHTML = `
          <h3 class="gift-title">${day.title}</h3>
          <p class="gift-preview" style="font-family: var(--font-letter); font-size: 20px; color: var(--ink-secondary);">
            A secret keepsake awaits... It will awaken on ${day.dateTitle}.
          </p>
          <div class="countdown-box" id="timer-${day.id}">
            <div>
              <span class="timer-label">Unlocks In:</span>
              <div class="timer-digits" id="digits-${day.id}">Calculating...</div>
            </div>
          </div>
        `;
      } else if (state === 'searching') {
        const savedGuess = localStorage.getItem(`guess_${day.id}`) || '';
        bodyHTML = `
          <h3 class="gift-title">${day.title}</h3>
          
          <div class="riddle-container">
            <span class="riddle-tag">✦ The Clue to Your Gift</span>
            <div class="riddle-lines">${day.riddle}</div>
          </div>

          <div class="countdown-box search-active" id="timer-${day.id}">
            <div>
              <span class="timer-label">⏳ Time Left to Search Gift:</span>
              <div class="timer-digits" id="digits-${day.id}">Calculating...</div>
            </div>
          </div>

          <div class="guess-box">
            <input type="text" class="guess-input" id="input-${day.id}" placeholder="Guess what it is..." value="${savedGuess}">
            <button class="btn-guess" onclick="window.huntManager.submitGuess('${day.id}')">Submit</button>
          </div>
          <div class="guess-feedback" id="feedback-${day.id}"></div>
        `;
      } else {
        // State 3: Revealed! Show Picture of the product
        bodyHTML = `
          <h3 class="gift-title">${day.title}</h3>
          <div class="revealed-image-card" onclick="window.huntManager.openGiftModal('${day.id}')" style="cursor: pointer;">
            <img src="${day.image}" alt="${day.productName}" class="gift-thumbnail">
            <div class="revealed-caption">
              <div class="revealed-product-name">${day.productName}</div>
              <div class="revealed-love-note">"${day.loveNote}"</div>
            </div>
          </div>
        `;
      }

      let buttonHTML = '';
      if (state === 'locked') {
        buttonHTML = `<button class="card-action-btn btn-locked">⏳ Unlocks on ${day.dateTitle}</button>`;
      } else if (state === 'searching') {
        buttonHTML = `<button class="card-action-btn btn-active" onclick="window.huntManager.openRiddleModal('${day.id}')">🔍 Open Riddle & Search Details</button>`;
      } else {
        buttonHTML = `<button class="card-action-btn btn-active" onclick="window.huntManager.openGiftModal('${day.id}')">✨ View Gift & Love Note</button>`;
      }

      card.innerHTML = `
        <div class="card-top">
          <div class="day-meta">
            <span class="day-number">${day.dayNumber}</span>
            <h2 class="day-date">${day.dateTitle}</h2>
          </div>
          ${badgeHTML}
        </div>

        <div class="card-body">
          ${bodyHTML}
        </div>

        ${buttonHTML}
      `;

      this.gridContainer.appendChild(card);
    });

    this.updateAllTimers();
  }

  startCountdownLoop() {
    setInterval(() => {
      this.updateAllTimers();
    }, 1000);
  }

  updateAllTimers() {
    const now = new Date();

    this.days.forEach((day) => {
      const state = this.getDayState(day);
      const timerDigits = document.getElementById(`digits-${day.id}`);

      if (!timerDigits) return;

      let targetDate = null;
      if (state === 'locked') targetDate = day.unlockDate;
      if (state === 'searching') targetDate = day.findingEndDate;

      if (!targetDate) return;

      const diffMs = targetDate - now;

      if (diffMs <= 0 && this.previewMode === 'normal') {
        this.renderCards();
        return;
      }

      const totalSecs = Math.max(0, Math.floor(diffMs / 1000));
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      if (days > 0) {
        timerDigits.textContent = `${days}d ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
      } else {
        timerDigits.textContent = `${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
      }
    });
  }

  submitGuess(dayId) {
    const day = this.days.find(d => d.id === dayId);
    const inputEl = document.getElementById(`input-${dayId}`);
    const feedbackEl = document.getElementById(`feedback-${dayId}`);

    if (!day || !inputEl || !feedbackEl) return;

    const val = inputEl.value.trim().toLowerCase();
    if (!val) return;

    localStorage.setItem(`guess_${dayId}`, inputEl.value.trim());

    const isMatch = day.acceptedKeywords.some(kw => val.includes(kw));

    if (isMatch) {
      feedbackEl.style.color = '#3b7a57';
      feedbackEl.textContent = '🎉 Spot on, my clever love! You found it! Picture reveals when the countdown finishes.';
    } else {
      feedbackEl.style.color = '#c29b62';
      feedbackEl.textContent = `Cute guess! Hint: ${day.hint}`;
    }
  }

  openRiddleModal(dayId) {
    const day = this.days.find(d => d.id === dayId);
    if (!day || !this.modal) return;

    document.getElementById('modalDateTag').textContent = `${day.dayNumber} • 24h Gift Search Active`;
    document.getElementById('modalTitle').textContent = day.title;

    const quoteContainer = document.getElementById('modalQuote');
    quoteContainer.innerHTML = `
      <div style="font-family: var(--font-letter); font-size: 24px; line-height: 1.6; white-space: pre-line; color: var(--ink-primary); margin-bottom: 12px;">
        ${day.riddle}
      </div>
      <p style="font-family: var(--font-sans); font-size: 13px; color: #c29b62; font-style: italic;">
        💡 Hint: ${day.hint}
      </p>
    `;

    document.getElementById('modalDetails').innerHTML = `
      <p style="font-size: 13px; color: var(--ink-secondary);">
        You have 24 hours to find this treasure! Once the countdown ends, the photograph of your gift will be revealed here.
      </p>
    `;

    this.modal.classList.add('active');
  }

  openGiftModal(dayId) {
    const day = this.days.find(d => d.id === dayId);
    if (!day || !this.modal) return;

    // Strict guard: pictures can only be viewed after the 24-hour gift search ends
    const state = this.getDayState(day);
    if (state !== 'revealed') {
      this.openRiddleModal(dayId);
      return;
    }

    document.getElementById('modalDateTag').textContent = `${day.dayNumber} • Secret Revealed`;
    document.getElementById('modalTitle').textContent = day.productName;

    const quoteContainer = document.getElementById('modalQuote');
    quoteContainer.innerHTML = `
      <img src="${day.image}" alt="${day.productName}" class="modal-full-img">
      <div class="modal-love-note">"${day.loveNote}"</div>
    `;

    document.getElementById('modalDetails').innerHTML = `
      <div style="text-align: left; background: rgba(0,0,0,0.02); padding: 12px; border-radius: 10px; font-size: 12px; color: var(--ink-secondary);">
        <strong>Riddle Solved:</strong><br>
        <em style="white-space: pre-line;">${day.riddle}</em>
      </div>
    `;

    this.modal.classList.add('active');
  }

  closeModal() {
    if (this.modal) {
      this.modal.classList.remove('active');
    }
  }
}

function initHunt() {
  if (!window.huntManager) {
    window.huntManager = new TreasureHuntManager();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHunt);
} else {
  initHunt();
}
