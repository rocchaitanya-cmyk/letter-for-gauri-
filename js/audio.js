/* ==========================================================================
   AUDIO PLAYER MANAGER
   Controls "Apocalypse" by Cigarettes After Sex with scrub, volume & sync
   ========================================================================== */

class AudioManager {
  constructor() {
    this.audio = new Audio();
    this.audio.src = 'audio/apocalypse.mp3';
    this.audio.preload = 'auto';

    this.isPlaying = false;
    this.duration = 290.4; // Default fallback until metadata loads
    this.currentTime = 0;
    this.timeUpdateCallbacks = [];

    this.dom = {
      playPauseBtn: document.getElementById('btnPlayPause'),
      playIcon: document.getElementById('playIcon'),
      pauseIcon: document.getElementById('pauseIcon'),
      scrubBar: document.getElementById('scrubBar'),
      scrubProgress: document.getElementById('scrubProgress'),
      currentTimeDisplay: document.getElementById('currentTimeDisplay'),
      totalTimeDisplay: document.getElementById('totalTimeDisplay'),
      muteBtn: document.getElementById('muteBtn'),
      muteIcon: document.getElementById('muteIcon'),
      unmuteIcon: document.getElementById('unmuteIcon'),
      fileInput: document.getElementById('audioFileInput'),
      trackTitle: document.getElementById('trackTitle'),
      trackArtist: document.getElementById('trackArtist')
    };

    this.init();
  }

  init() {
    // Loaded metadata
    this.audio.addEventListener('loadedmetadata', () => {
      if (this.audio.duration && !isNaN(this.audio.duration)) {
        this.duration = this.audio.duration;
        this.updateTimeDisplay();
      }
    });

    // Time update listener
    this.audio.addEventListener('timeupdate', () => {
      this.currentTime = this.audio.currentTime;
      this.updateProgress();
      this.triggerCallbacks();
    });

    // Audio ended
    this.audio.addEventListener('ended', () => {
      this.isPlaying = false;
      this.updatePlayStateUI();
    });

    // Audio play & pause state events
    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.updatePlayStateUI();
    });

    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.updatePlayStateUI();
    });

    // UI Click Handlers
    if (this.dom.playPauseBtn) {
      this.dom.playPauseBtn.addEventListener('click', () => this.togglePlay());
    }

    // Scrub Bar click & drag
    if (this.dom.scrubBar) {
      let isScrubbing = false;

      const handleScrub = (e) => {
        const rect = this.dom.scrubBar.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const targetTime = percent * this.duration;
        this.seek(targetTime);
      };

      this.dom.scrubBar.addEventListener('mousedown', (e) => {
        isScrubbing = true;
        handleScrub(e);
      });

      window.addEventListener('mousemove', (e) => {
        if (isScrubbing) handleScrub(e);
      });

      window.addEventListener('mouseup', () => {
        isScrubbing = false;
      });

      // Mobile Touch Scrubbing
      this.dom.scrubBar.addEventListener('touchstart', (e) => {
        isScrubbing = true;
        handleScrub(e);
      }, { passive: true });

      window.addEventListener('touchmove', (e) => {
        if (isScrubbing) handleScrub(e);
      }, { passive: true });

      window.addEventListener('touchend', () => {
        isScrubbing = false;
      });
    }

    // Mute button
    if (this.dom.muteBtn) {
      this.dom.muteBtn.addEventListener('click', () => this.toggleMute());
    }

    // Custom song upload
    if (this.dom.fileInput) {
      this.dom.fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
          const fileUrl = URL.createObjectURL(file);
          this.loadCustomAudio(fileUrl, file.name.replace(/\.[^/.]+$/, ""));
        }
      });
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      this.play();
    }
  }

  play() {
    const playPromise = this.audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.updatePlayStateUI();
        })
        .catch((error) => {
          console.warn('Audio play restricted by browser policy:', error);
        });
    }
  }

  pause() {
    this.audio.pause();
    this.isPlaying = false;
    this.updatePlayStateUI();
  }

  seek(targetSeconds) {
    this.audio.currentTime = Math.max(0, Math.min(this.duration, targetSeconds));
    this.currentTime = this.audio.currentTime;
    this.updateProgress();
    this.triggerCallbacks();
  }

  toggleMute() {
    this.audio.muted = !this.audio.muted;
    if (this.dom.muteIcon && this.dom.unmuteIcon) {
      this.dom.muteIcon.style.display = this.audio.muted ? 'none' : 'block';
      this.dom.unmuteIcon.style.display = this.audio.muted ? 'block' : 'none';
    }
  }

  loadCustomAudio(url, title = 'Custom Melody') {
    const wasPlaying = this.isPlaying;
    this.audio.src = url;
    this.audio.load();
    if (this.dom.trackTitle) this.dom.trackTitle.textContent = title;
    if (this.dom.trackArtist) this.dom.trackArtist.textContent = 'Custom Audio';
    if (wasPlaying) {
      this.play();
    }
  }

  updatePlayStateUI() {
    if (this.dom.playIcon && this.dom.pauseIcon) {
      if (this.isPlaying) {
        this.dom.playIcon.style.display = 'none';
        this.dom.pauseIcon.style.display = 'block';
      } else {
        this.dom.playIcon.style.display = 'block';
        this.dom.pauseIcon.style.display = 'none';
      }
    }
  }

  updateProgress() {
    const percent = this.duration > 0 ? (this.currentTime / this.duration) * 100 : 0;
    if (this.dom.scrubProgress) {
      this.dom.scrubProgress.style.width = `${percent}%`;
    }
    this.updateTimeDisplay();
  }

  updateTimeDisplay() {
    if (this.dom.currentTimeDisplay) {
      this.dom.currentTimeDisplay.textContent = this.formatTime(this.currentTime);
    }
    if (this.dom.totalTimeDisplay) {
      this.dom.totalTimeDisplay.textContent = this.formatTime(this.duration);
    }
  }

  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  onTimeUpdate(callback) {
    this.timeUpdateCallbacks.push(callback);
  }

  triggerCallbacks() {
    for (const cb of this.timeUpdateCallbacks) {
      cb(this.currentTime, this.duration, this.isPlaying);
    }
  }
}

window.audioManager = new AudioManager();
