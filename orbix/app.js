/* ==========================================================================
   ORBIX Beta Portal — Interactive Logic
   ========================================================================== */

/**
 * APK indirme linkini buraya ekleyebilirsin (ör: GitHub Releases, Google Drive vb.)
 * Boş bırakılırsa kullanıcıya APK'nın yakında ekleneceği bilgisi gösterilir.
 */
const APK_DOWNLOAD_URL = '';

/**
 * Geri bildirimleri sunucuya göndermek istersen (ör: Formspree veya Discord Webhook)
 * endpoint URL'sini buraya ekleyebilirsin.
 */
const FEEDBACK_WEBHOOK_URL = '';

const GAME_URL = 'game/index.html';

/* ── 1. Real ORBIX World Data (synced with src/content/worlds.ts & saga.ts) ── */
const WORLDS_DATA = {
  meadow: {
    chapter: 'Dünya I',
    title: 'Zümrüt Çayır',
    guardian: 'Bekçi: Hopper',
    threat: 'Çayır Çekirdeği Sönüyor',
    desc: "Kaos Halkaları Zümrüt Çayır'ın çekirdeğine dolandı. Çayır bekçisi Hopper halkaların içinde mahsur kaldı.",
    goal: 'Halkaların boşluklarından geç, çekirdeğe ulaş ve onu yeniden ateşle.',
    unlock: 'Başlangıçta açık',
    speed: 'Hız: 1.0x',
    gradient: 'linear-gradient(150deg, #3BE888 0%, #1FB6C8 50%, #1976D2 100%)',
  },
  twilight: {
    chapter: 'Dünya II',
    title: 'Turkuaz Alacakaranlık',
    guardian: 'Bekçi: Volt',
    threat: 'Alacakaranlık Ters Dönüyor',
    desc: "İkiz Kaos Halkaları zıt yönlerde dönerek gelgit kulesini susturdu. Gözcü Volt'un sinyali kesildi.",
    goal: 'Ritmi yakala, zıt halkaları aş ve gelgit çekirdeğini onar.',
    unlock: "15 Skor, 15 Yörünge veya Zümrüt Çayır'ı kurtar",
    speed: 'Hız: 1.1x',
    gradient: 'linear-gradient(150deg, #00B4D8 0%, #1E56A0 52%, #241B5B 100%)',
  },
  canopy: {
    chapter: 'Dünya III',
    title: 'Gölge Ormanı',
    guardian: 'Bekçi: Kuro',
    threat: 'Orman Işığını Yitiriyor',
    desc: 'Sarkaç gibi salınan halkalar ağaçların ışığını yiyor. Muhafız Kuro gölgelerin arasında kayboldu.',
    goal: 'Sabırla zamanla, gölge halkalarını geç ve orman çekirdeğini uyandır.',
    unlock: "35 Skor, 40 Yörünge veya Turkuaz Alacakaranlık'ı kurtar",
    speed: 'Hız: 1.2x',
    gradient: 'linear-gradient(150deg, #186A3B 0%, #0F4C28 50%, #072414 100%)',
  },
  inferno: {
    chapter: 'Dünya IV',
    title: 'Kızıl Cehennem',
    guardian: 'Bekçi: Solaris',
    threat: 'Çekirdek Aşırı Isınıyor',
    desc: "Kaos Halkaları Kızıl Cehennem'in ısısını hapsediyor. Solaris'in kor tacı sönmek üzere.",
    goal: 'Sıcak yörüngelerde oyalanma, hızlı karar ver ve kor çekirdeğini soğut.',
    unlock: "65 Skor, 80 Yörünge veya Gölge Ormanı'nı kurtar",
    speed: 'Hız: 1.3x',
    gradient: 'linear-gradient(150deg, #A3162D 0%, #6E0D1E 50%, #2A040C 100%)',
  },
  astral: {
    chapter: 'Dünya V',
    title: 'Astral Boşluk',
    guardian: 'Bekçi: Nova',
    threat: 'Büyük Çekirdek Tehlikede',
    desc: "Sessiz Girdap Büyük Çekirdek'in etrafını son Kaos Halkalarıyla sardı. Nova'nın yıldız kanatları donuyor.",
    goal: "Son halkaları aş, Girdap'ı dağıt ve evrenin kalbini yeniden ateşle.",
    unlock: "100 Skor, 130 Yörünge veya Kızıl Cehennem'i kurtar",
    speed: 'Hız: 1.4x',
    gradient: 'linear-gradient(150deg, #5B21B6 0%, #1E1B4B 52%, #070B19 100%)',
  },
};

const RATING_LABELS = {
  1: '1 / 5 — Çok geliştirilmeli',
  2: '2 / 5 — Eksikler var',
  3: '3 / 5 — Fena değil',
  4: '4 / 5 — Çok iyi',
  5: '5 / 5 — Harika!',
};

/* ── Toast Helper ───────────────────────────────────────────────────────── */
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ── 2. Subtle Animated Starfield Background ────────────────────────────── */
function initStarfield() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  const stars = [];
  const STAR_COUNT = 64;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      alpha: Math.random() * 0.6 + 0.2,
      speed: Math.random() * 0.18 + 0.04,
      color: i % 5 === 0 ? '#22d3ee' : i % 7 === 0 ? '#ffe066' : '#ffffff',
    });
  }

  function frame() {
    ctx.clearRect(0, 0, width, height);
    for (const s of stars) {
      s.y -= s.speed;
      if (s.y < -4) {
        s.y = height + 4;
        s.x = Math.random() * width;
      }
      ctx.globalAlpha = s.alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}

/* ── 3. Inline Playable Game & Fullscreen Modal ─────────────────────────── */
function initGamePlayer() {
  const launcher = document.getElementById('game-launcher');
  const iframe = document.getElementById('game-iframe');
  const btnLaunch = document.getElementById('btn-launch-game');
  const btnStartInline = document.getElementById('btn-start-inline');
  const btnRestart = document.getElementById('btn-restart-game');
  const btnFullscreen = document.getElementById('btn-fullscreen-game');
  const fsModal = document.getElementById('fullscreen-modal');
  const fsIframe = document.getElementById('fullscreen-iframe');
  const btnCloseFs = document.getElementById('btn-close-fullscreen');

  let gameLoaded = false;

  function launchInlineGame() {
    if (!gameLoaded) {
      iframe.src = GAME_URL;
      gameLoaded = true;
    }
    launcher.hidden = true;
    iframe.hidden = false;
    btnRestart.disabled = false;
    document.getElementById('phone-frame').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  btnLaunch?.addEventListener('click', launchInlineGame);
  btnStartInline?.addEventListener('click', launchInlineGame);

  btnRestart?.addEventListener('click', () => {
    if (!gameLoaded) return;
    iframe.src = GAME_URL + '?r=' + Date.now();
    showToast('Oyun yeniden başlatıldı');
  });

  btnFullscreen?.addEventListener('click', () => {
    fsIframe.src = GAME_URL;
    fsModal.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  function closeFullscreen() {
    fsModal.hidden = true;
    fsIframe.src = 'about:blank';
    document.body.style.overflow = '';
  }

  btnCloseFs?.addEventListener('click', closeFullscreen);
  fsModal?.addEventListener('click', (e) => {
    if (e.target === fsModal) closeFullscreen();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !fsModal.hidden) closeFullscreen();
  });

  return { launchInlineGame };
}

/* ── 4. Android Modal ───────────────────────────────────────────────────── */
function initAndroidModal(launchInlineGame) {
  const modal = document.getElementById('android-modal');
  const btnOpen = document.getElementById('btn-open-android');
  const btnClose = document.getElementById('btn-close-android');
  const btnDownload = document.getElementById('btn-apk-download');
  const btnSwitchWeb = document.getElementById('btn-switch-to-web');

  if (APK_DOWNLOAD_URL) {
    btnDownload.href = APK_DOWNLOAD_URL;
    btnDownload.textContent = 'ORBIX-v1.0.0-beta.apk İndir';
    btnDownload.setAttribute('download', '');
  } else {
    btnDownload.addEventListener('click', (e) => {
      e.preventDefault();
      showToast('APK bağlantısı henüz eklenmedi — tarayıcıda hemen oynayabilirsin!');
    });
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  btnOpen?.addEventListener('click', () => {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  btnClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  btnSwitchWeb?.addEventListener('click', () => {
    closeModal();
    launchInlineGame();
  });
}

/* ── 5. Interactive Worlds Explorer ─────────────────────────────────────── */
function initWorldsExplorer() {
  const tabs = document.querySelectorAll('.world-tab');
  const visual = document.getElementById('world-visual');
  const chapter = document.getElementById('world-chapter');
  const guardian = document.getElementById('world-guardian');
  const title = document.getElementById('world-title');
  const threat = document.getElementById('world-threat');
  const desc = document.getElementById('world-desc');
  const goal = document.getElementById('world-goal');
  const unlock = document.getElementById('world-unlock');
  const speed = document.getElementById('world-speed');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.world;
      const data = WORLDS_DATA[key];
      if (!data) return;

      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      visual.style.background = data.gradient;
      chapter.textContent = data.chapter;
      guardian.textContent = data.guardian;
      title.textContent = data.title;
      threat.textContent = data.threat;
      desc.textContent = data.desc;
      goal.textContent = data.goal;
      unlock.textContent = data.unlock;
      speed.textContent = data.speed;
    });
  });
}

/* ── 6. Feedback & Bug Report Form ──────────────────────────────────────── */
function initFeedbackForm() {
  const form = document.getElementById('feedback-form');
  const chips = document.querySelectorAll('#category-chips .chip');
  const stars = document.querySelectorAll('#star-rating .star-btn');
  const ratingText = document.getElementById('rating-text');
  const successBox = document.getElementById('form-success');
  const btnCopyReport = document.getElementById('btn-copy-report');
  const btnNewReport = document.getElementById('btn-new-report');
  const recentSection = document.getElementById('recent-notes');
  const notesList = document.getElementById('notes-list');

  let selectedCategory = 'Hata Bildirimi';
  let selectedRating = 5;
  let lastReportText = '';

  const STORAGE_KEY = 'orbix_beta_feedback_v1';

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      selectedCategory = chip.dataset.value || 'Genel Yorum';
    });
  });

  stars.forEach((star) => {
    star.addEventListener('click', () => {
      selectedRating = Number(star.dataset.rate) || 5;
      stars.forEach((s) => {
        s.classList.toggle('active', Number(s.dataset.rate) <= selectedRating);
      });
      ratingText.textContent = RATING_LABELS[selectedRating];
    });
  });

  function loadSavedNotes() {
    try {
      const items = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(items) || items.length === 0) return;
      recentSection.hidden = false;
      notesList.innerHTML = items
        .slice(0, 6)
        .map(
          (item) => `
          <div class="note-card">
            <div class="note-top">
              <span>${escapeHtml(item.category)}</span>
              <span>${'★'.repeat(item.rating)}</span>
            </div>
            <p class="note-body">${escapeHtml(item.message)}</p>
            <div class="note-foot">${escapeHtml(item.name)} &bull; ${escapeHtml(item.device)} &bull; ${escapeHtml(item.date)}</div>
          </div>
        `
        )
        .join('');
    } catch {
      // Ignore storage errors
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('tester-name');
    const deviceInput = document.getElementById('tester-device');
    const messageInput = document.getElementById('tester-message');

    const message = messageInput.value.trim();
    if (!message) {
      showToast('Lütfen kısa bir yorum veya hata detayı yaz.');
      messageInput.focus();
      return;
    }

    const entry = {
      category: selectedCategory,
      rating: selectedRating,
      name: nameInput.value.trim() || 'Anonim Testçi',
      device: deviceInput.value,
      message,
      date: new Date().toLocaleString('tr-TR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    lastReportText = `[ORBIX Beta v1.0] ${entry.category} (${entry.rating}/5)\nTestçi: ${entry.name}\nCihaz: ${entry.device}\nMesaj: ${entry.message}`;

    // Save locally so tester sees their submission immediately
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      existing.unshift(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(0, 20)));
    } catch {
      // Ignore storage errors
    }

    // Optional webhook forwarding if configured
    if (FEEDBACK_WEBHOOK_URL) {
      try {
        await fetch(FEEDBACK_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry),
        });
      } catch {
        // Fallback already saved locally
      }
    }

    successBox.hidden = false;
    messageInput.value = '';
    loadSavedNotes();
    showToast('Geri bildirimin kaydedildi, teşekkürler!');
  });

  btnCopyReport?.addEventListener('click', async () => {
    if (!lastReportText) return;
    try {
      await navigator.clipboard.writeText(lastReportText);
      showToast('Rapor panoya kopyalandı!');
    } catch {
      showToast('Kopyalama desteklenmiyor.');
    }
  });

  btnNewReport?.addEventListener('click', () => {
    successBox.hidden = true;
    document.getElementById('tester-message')?.focus();
  });

  loadSavedNotes();
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ── 7. Share Link & Group Copy Buttons ─────────────────────────────────── */
function initShareButton() {
  const btn = document.getElementById('btn-share-link');
  btn?.addEventListener('click', async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'ORBIX — Google Play Kapalı Testi',
          text: 'ORBIX oyununun Google Play kapalı testine katıl veya tarayıcıda hemen dene!',
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Test linki panoya kopyalandı!');
      }
    } catch {
      // User canceled share
    }
  });

  const btnCopyGroup = document.getElementById('btn-copy-group');
  btnCopyGroup?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('uygulama-test-srm-grubu@googlegroups.com');
      showToast('Test grubu adresi kopyalandı!');
    } catch {
      showToast('Kopyalama desteklenmiyor.');
    }
  });
}

/* ── Boot ───────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initStarfield();
  initWorldsExplorer();
  initFeedbackForm();
  initShareButton();
});
