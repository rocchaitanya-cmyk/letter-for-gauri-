/* ==========================================================================
   LETTER ENGINE & SONG SYNCHRONIZATION
   Syncs word-by-word typing with "Apocalypse" by Cigarettes After Sex
   ========================================================================== */

const GAURI_LETTER_PARAGRAPHS = [
  "When im buried six feet under , and my soul gently rises towards the sky , the stars will look at it with jealousy because it will shine brighter than all of them , lit by the boundless love carried for you.",
  "And while im alive , I promise to cherish you forever , love you endlessly and be by your side forever. This isn’t a birthday wish . it’s a love letter for the love of my life . I really think in chasing the big moments , I miss out on the small ones . every adorable laugh , every small victory , every mini argument where I don’t reassure you , and every time we forget a little without forgiving .",
  "Our paths will be difficult , but as long as we walk together , every mountain will be scaled , every ocean crossed , and in the end after we reach our destination , the path we followed will be the testament of our love ,and our will.",
  "“love” is the most unique word in existence. Its meaning is different for everyone. For me , love was a fairy tale ending , limited to movies and serials . But you taught me , love is much more. To me , love is like a mirror . the feeling of showing you all of me , and seeing my flaws and virtues , and constantly changing and thriving for betterment .",
  "and thankyou for teaching me , about love , making every love song feel different . every moment feel incomplete in ur absence and in ur presence those moments turn divine.",
  "Thankyou for changing how I view the world , thankyou for teaching me about compassion , empathy , and passion .",
  "I know the distance creates soo many doubts , difficulties , complications , second thoughts but I want you to know that id cover any distance in any way possible if youd command me to , and id travel the entire earth to see just a fleeting glimpse of you.",
  "Im pretty sure magic doesn’t exist , but theres no other explanation for how you make me feel , like im completely at ur service , giving in to ur whims , taking care of you and its definitely magical how this feeling comes to me so naturally. And finally , thankyou for giving my meaningless soul a reason to be happy again .",
  "I love you Gauri ."
];

class LetterEngine {
  constructor(audioManager) {
    this.audioManager = audioManager;
    this.paragraphs = GAURI_LETTER_PARAGRAPHS;
    this.tokens = [];
    this.totalWeight = 0;
    this.startOffset = 3.2;   // Start typing ~3.2s into song as opening guitar notes drift in
    this.endOffset = 7.5;     // End letter ~7.5s before song finishes, leaving final declaration in lingering chords
    this.activeTokenIndex = -1;
    this.isAutoScrollEnabled = true;
    this.lastUserScrollTime = 0;
    this.isFullLetterRevealed = false;

    this.container = document.getElementById('letterBody');
    this.cursor = document.createElement('span');
    this.cursor.className = 'ink-cursor';

    this.initTokens();
    this.renderDOMStructure();
    this.setupListeners();
  }

  initTokens() {
    this.tokens = [];
    this.totalWeight = 0;

    let globalIndex = 0;
    this.paragraphs.forEach((para, pIdx) => {
      const words = para.trim().split(/\s+/);
      const isFinalPara = (pIdx === this.paragraphs.length - 1);

      words.forEach((word, wIdx) => {
        const isParaEnd = (wIdx === words.length - 1);
        
        // Calculate timing weights
        let weight = word.length + 3;
        if (/[,\;]/.test(word)) weight += 12; // Comma cadence
        if (/[\.\!\?]/.test(word)) weight += 24; // Sentence cadence
        if (isParaEnd) weight += 48; // Paragraph pause
        if (isFinalPara) weight += 35; // Reverent final words

        this.tokens.push({
          index: globalIndex++,
          word: word,
          paragraphIndex: pIdx,
          isParagraphEnd: isParaEnd,
          isFinal: isFinalPara,
          weight: weight,
          targetTime: 0,
          element: null
        });

        this.totalWeight += weight;
      });
    });

    this.recalculateTimestamps();
  }

  recalculateTimestamps() {
    const duration = this.audioManager.duration || 290.4;
    const windowStart = this.startOffset;
    const windowEnd = Math.max(windowStart + 10, duration - this.endOffset);
    const availableTime = windowEnd - windowStart;

    let accumulatedWeight = 0;
    for (let i = 0; i < this.tokens.length; i++) {
      accumulatedWeight += this.tokens[i].weight;
      this.tokens[i].targetTime = windowStart + (accumulatedWeight / this.totalWeight) * availableTime;
    }
  }

  renderDOMStructure() {
    this.container.innerHTML = '';
    let currentParaEl = null;
    let lastPIdx = -1;

    this.tokens.forEach((token) => {
      if (token.paragraphIndex !== lastPIdx) {
        currentParaEl = document.createElement('p');
        currentParaEl.className = 'letter-paragraph';
        if (token.isFinal) {
          currentParaEl.classList.add('final-declaration');
        }
        this.container.appendChild(currentParaEl);
        lastPIdx = token.paragraphIndex;
      }

      const wordSpan = document.createElement('span');
      wordSpan.className = 'typed-word';
      wordSpan.style.display = 'none';
      wordSpan.textContent = token.word + ' ';
      currentParaEl.appendChild(wordSpan);

      token.element = wordSpan;
    });

    // Append cursor at initial spot
    this.container.appendChild(this.cursor);
  }

  setupListeners() {
    // Sync with audio updates
    this.audioManager.onTimeUpdate((currentTime, duration) => {
      this.syncToTime(currentTime);
    });

    // When audio metadata loads, recalculate target times based on actual audio length
    this.audioManager.audio.addEventListener('loadedmetadata', () => {
      this.recalculateTimestamps();
      this.syncToTime(this.audioManager.currentTime);
    });

    // User manual scroll detection
    window.addEventListener('wheel', () => {
      this.lastUserScrollTime = Date.now();
    }, { passive: true });

    window.addEventListener('touchmove', () => {
      this.lastUserScrollTime = Date.now();
    }, { passive: true });
  }

  syncToTime(currentTime) {
    if (this.isFullLetterRevealed) {
      return; // Keep entire letter visible when user chose 'Show Entire Letter'
    }

    let lastVisibleIndex = -1;

    for (let i = 0; i < this.tokens.length; i++) {
      const token = this.tokens[i];
      if (token.targetTime <= currentTime) {
        if (token.element.style.display === 'none') {
          token.element.style.display = 'inline';
        }
        lastVisibleIndex = i;
      } else {
        if (token.element.style.display !== 'none') {
          token.element.style.display = 'none';
        }
      }
    }

    // Move blinking cursor to active word
    if (lastVisibleIndex >= 0) {
      const activeToken = this.tokens[lastVisibleIndex];
      if (activeToken && activeToken.element) {
        activeToken.element.after(this.cursor);
      }
    } else {
      // Put cursor at top if no words revealed yet
      const firstPara = this.container.querySelector('.letter-paragraph');
      if (firstPara) {
        firstPara.prepend(this.cursor);
      }
    }

    // Hide cursor when letter reaches complete end
    if (lastVisibleIndex === this.tokens.length - 1 && currentTime >= (this.audioManager.duration - 3)) {
      this.cursor.classList.add('hidden');
    } else {
      this.cursor.classList.remove('hidden');
    }

    // Smooth auto-scroll
    if (lastVisibleIndex !== this.activeTokenIndex) {
      this.activeTokenIndex = lastVisibleIndex;
      this.handleAutoScroll();
    }
  }

  handleAutoScroll() {
    // If user recently scrolled manually within last 4 seconds, don't interrupt their reading
    if (Date.now() - this.lastUserScrollTime < 4000) return;

    if (this.activeTokenIndex >= 0 && this.tokens[this.activeTokenIndex]) {
      const el = this.tokens[this.activeTokenIndex].element;
      if (el) {
        const rect = el.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        // Keep active line roughly in the center-third of the screen
        if (rect.bottom > viewportHeight * 0.72 || rect.top < viewportHeight * 0.2) {
          window.scrollTo({
            top: window.scrollY + rect.top - (viewportHeight * 0.45),
            behavior: 'smooth'
          });
        }
      }
    }
  }

  replay() {
    this.isFullLetterRevealed = false;
    this.updateModeButtonsUI(false);
    this.audioManager.seek(0);
    this.audioManager.play();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  revealAll() {
    this.isFullLetterRevealed = true;
    this.tokens.forEach(t => {
      if (t.element) t.element.style.display = 'inline';
    });
    this.cursor.classList.add('hidden');
    this.updateModeButtonsUI(true);

    const drawer = document.getElementById('settingsDrawer');
    if (drawer) drawer.classList.remove('open');
  }

  enableSyncMode() {
    this.isFullLetterRevealed = false;
    this.updateModeButtonsUI(false);
    this.syncToTime(this.audioManager.currentTime);

    const drawer = document.getElementById('settingsDrawer');
    if (drawer) drawer.classList.remove('open');
  }

  updateModeButtonsUI(isRevealed) {
    const btnReveal = document.getElementById('btnRevealAll');
    const btnSync = document.getElementById('btnSyncMode');
    const dockText = document.getElementById('dockRevealText');
    if (btnReveal && btnSync) {
      if (isRevealed) {
        btnReveal.classList.add('active');
        btnSync.classList.remove('active');
        if (dockText) dockText.textContent = 'Sync Words';
      } else {
        btnReveal.classList.remove('active');
        btnSync.classList.add('active');
        if (dockText) dockText.textContent = 'Show Letter';
      }
    }
  }
}

// --------------------------------------------------------------------------
// INITIALIZATION & AUTOPLAY LOGIC
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const audio = window.audioManager;
  const engine = new LetterEngine(audio);
  window.letterEngine = engine;

  const overlay = document.getElementById('openingOverlay');
  const startBtn = document.getElementById('btnStart');

  const startExperience = () => {
    overlay.classList.add('dismissed');
    audio.play();
  };

  // Attempt autoplay immediately
  const autoPlayPromise = audio.audio.play();
  if (autoPlayPromise !== undefined) {
    autoPlayPromise
      .then(() => {
        // Autoplay succeeded!
        overlay.classList.add('dismissed');
      })
      .catch(() => {
        // Autoplay blocked by browser policy: wait for user click/tap
        console.log('Autoplay deferred for user gesture.');
      });
  }

  if (overlay) {
    overlay.addEventListener('click', startExperience);
  }
  if (startBtn) {
    startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startExperience();
    });
  }

  // Quick Action Buttons
  const btnReplay = document.getElementById('btnReplay');
  if (btnReplay) {
    btnReplay.addEventListener('click', () => engine.replay());
  }

  const btnSettings = document.getElementById('btnSettings');
  const settingsDrawer = document.getElementById('settingsDrawer');
  const btnCloseDrawer = document.getElementById('btnCloseDrawer');

  if (btnSettings && settingsDrawer) {
    btnSettings.addEventListener('click', () => {
      settingsDrawer.classList.add('open');
    });
  }

  if (btnCloseDrawer && settingsDrawer) {
    btnCloseDrawer.addEventListener('click', () => {
      settingsDrawer.classList.remove('open');
    });
  }

  // Font switcher options
  const fontPills = document.querySelectorAll('.font-choice');
  fontPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      fontPills.forEach(p => p.classList.remove('active'));
      e.target.classList.add('active');
      const fontName = e.target.getAttribute('data-font');
      document.documentElement.style.setProperty('--font-letter', fontName);
    });
  });
});
