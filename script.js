document.addEventListener('DOMContentLoaded', () => {
  // =========================================================================
  // 1. MSAIDIZI WA USALAMA, NAMBA YA SIMU, NYWILA & DATA
  // =========================================================================
  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizePhone(raw) {
    let cleaned = String(raw || '').trim().replace(/[\s\-()]/g, '');
    if (!cleaned) return '';
    if (/^0[67]\d{8}$/.test(cleaned)) {
      cleaned = '+255' + cleaned.slice(1);
    } else if (/^255[67]\d{8}$/.test(cleaned)) {
      cleaned = '+' + cleaned;
    }
    return cleaned;
  }

  function isValidPhoneNumber(phone) {
    return /^\+\d{10,15}$/.test(phone) || /^\d{9,15}$/.test(phone);
  }

  function isValidEmail(email) {
    if (!email) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  async function hashPassword(password) {
    const salt = 'SHAIMA_BOOK_SEC_2026_V1';
    const data = new TextEncoder().encode(salt + password);
    if (window.crypto && window.crypto.subtle) {
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let hash = 0;
    const str = salt + password;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return 'fb_' + Math.abs(hash).toString(16);
  }

  function validatePasswordStrength(pass) {
    if (!pass || pass.length < 6) {
      return 'Nywila lazima iwe na angalau herufi 6.';
    }
    if (!/[A-Za-z]/.test(pass) || !/\d/.test(pass)) {
      return 'Nywila lazima ichanganye HERUFI na NAMBA (mf. Shaima2026).';
    }
    return '';
  }

  let usersList = [];
  try { usersList = JSON.parse(localStorage.getItem('shaima_users') || '[]'); } catch (e) { usersList = []; }
  if (!Array.isArray(usersList)) usersList = [];

  let activeUser = null;
  try { activeUser = JSON.parse(localStorage.getItem('shaima_active_user') || 'null'); } catch (e) { activeUser = null; }

  let savedProfile = {
    id: '',
    name: '',
    handle: '',
    phone: '',
    email: '',
    bio: 'Karibu SHAIMA BOOK ✨'
  };

  let savedPosts = [];
  try { savedPosts = JSON.parse(localStorage.getItem('shaima_posts') || '[]'); } catch (e) { savedPosts = []; }
  if (!Array.isArray(savedPosts)) savedPosts = [];

  let savedStories = [];
  try { savedStories = JSON.parse(localStorage.getItem('shaima_stories') || '[]'); } catch (e) { savedStories = []; }
  if (!Array.isArray(savedStories)) savedStories = [];

  let savedShaimaPages = [];
  try { savedShaimaPages = JSON.parse(localStorage.getItem('shaima_pages') || '[]'); } catch (e) { savedShaimaPages = []; }
  if (!Array.isArray(savedShaimaPages)) savedShaimaPages = [];

  let savedItemsList = [];
  try { savedItemsList = JSON.parse(localStorage.getItem('shaima_saved_items') || '[]'); } catch (e) { savedItemsList = []; }
  if (!Array.isArray(savedItemsList)) savedItemsList = [];

  let savedAlerts = [];
  try { savedAlerts = JSON.parse(localStorage.getItem('shaima_alerts') || '[]'); } catch (e) { savedAlerts = []; }
  if (!Array.isArray(savedAlerts)) savedAlerts = [];

  function defaultProfileMedia(phoneVal = '', emailVal = '') {
    return {
      cover: '',
      avatar: '',
      category: 'Creator',
      fromPlace: 'Tanzania',
      livesIn: 'Tanzania',
      currentLocation: 'Tanzania',
      gender: 'Male',
      relationship: 'Single',
      hobbies: 'Music & Vibe',
      interests: 'Creativity',
      phone: phoneVal,
      email: emailVal
    };
  }

  let profileMediaData = defaultProfileMedia();

  function loadUserProfileMedia(userId, phoneVal = '', emailVal = '') {
    if (!userId) {
      profileMediaData = defaultProfileMedia(phoneVal, emailVal);
      return;
    }
    try {
      const raw = localStorage.getItem(`shaima_profile_media_${userId}`);
      profileMediaData = raw
        ? { ...defaultProfileMedia(phoneVal, emailVal), ...JSON.parse(raw) }
        : defaultProfileMedia(phoneVal, emailVal);
    } catch (e) {
      profileMediaData = defaultProfileMedia(phoneVal, emailVal);
    }
  }

  function saveProfileMedia() {
    if (!savedProfile.id) return;
    try {
      localStorage.setItem(`shaima_profile_media_${savedProfile.id}`, JSON.stringify(profileMediaData));
    } catch (e) {
      alert('Picha ni kubwa sana kuhifadhi kwenye simu. Jaribu picha nyingine ndogo.');
    }
  }

  function saveUsersToStorage() {
    try { localStorage.setItem('shaima_users', JSON.stringify(usersList)); } catch (e) {}
  }

  function savePostsToStorage() {
    try {
      localStorage.setItem('shaima_posts', JSON.stringify(savedPosts));
    } catch (e) {
      alert('Hifadhi ya kivinjari imejaa. Jaribu kufuta machapisho ya zamani.');
    }
  }

  function saveStoriesToStorage() {
    try {
      localStorage.setItem('shaima_stories', JSON.stringify(savedStories));
    } catch (e) {
      alert('Hifadhi ya Story imejaa. Jaribu picha au video fupi zaidi.');
    }
  }

  function saveShaimaPagesToStorage() {
    try { localStorage.setItem('shaima_pages', JSON.stringify(savedShaimaPages)); } catch (e) {}
  }

  function saveSavedItemsToStorage() {
    try { localStorage.setItem('shaima_saved_items', JSON.stringify(savedItemsList)); } catch (e) {}
  }

  function saveAlertsToStorage() {
    try { localStorage.setItem('shaima_alerts', JSON.stringify(savedAlerts)); } catch (e) {}
  }

  function isSameOwner(itemOwnerId, itemAuthorName) {
    if (savedProfile.id && itemOwnerId) return itemOwnerId === savedProfile.id;
    return (itemAuthorName || '').trim().toLowerCase() === (savedProfile.name || '').trim().toLowerCase();
  }

  // Zuia overflow ya upana wa skrini
  document.documentElement.style.overflowX = 'hidden';
  document.body.style.overflowX = 'hidden';
  document.body.style.maxWidth = '100vw';

  // Rejea kuu za UI & sheets
  const navItems = document.querySelectorAll('.nav-item[data-target]');
  const pages = document.querySelectorAll('.page');
  const appHeader = document.getElementById('app-header');

  const sheetSettings = document.getElementById('sheet-settings');
  const sheetEdit = document.getElementById('sheet-edit');
  const sheetCreatePost = document.getElementById('sheet-create-post');
  const sheetCreateStory = document.getElementById('sheet-create-story');
  const createMenuModal = document.getElementById('create-menu-modal');

  const fileInput = document.getElementById('post-image-input');
  const reelInput = document.getElementById('post-reel-input');

  function closeAllSheets() {
    if (sheetSettings) sheetSettings.classList.remove('open');
    if (sheetEdit) sheetEdit.classList.remove('open');
    if (sheetCreatePost) sheetCreatePost.classList.remove('open');
    if (sheetCreateStory) sheetCreateStory.classList.remove('open');
    if (createMenuModal) createMenuModal.hidden = true;
  }

  function openSheet(sheetEl) {
    closeAllSheets();
    if (sheetEl) sheetEl.classList.add('open');
  }

  function switchPage(targetId) {
    pages.forEach(page => page.classList.toggle('active', page.id === targetId));
    navItems.forEach(btn => btn.classList.toggle('active', btn.dataset.target === targetId));
    if (appHeader) {
      appHeader.style.display = targetId === 'page-home' ? 'flex' : 'none';
    }
  }

  function copyTextFallback(textToCopy, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => alert(successMsg)).catch(() => {
        const temp = document.createElement('textarea');
        temp.value = textToCopy;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        alert(successMsg);
      });
    } else {
      const temp = document.createElement('textarea');
      temp.value = textToCopy;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      alert(successMsg);
    }
  }

  function openShareModalForItem(itemId, authorName, bodyText) {
    const postLink = `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(itemId || 'post')}`;
    const fullText = `${authorName || 'SHAIMA BOOK'} — SHAIMA BOOK:\n${bodyText || 'Angalia chapisho hili kwenye SHAIMA BOOK'}\n${postLink}`;
    const encText = encodeURIComponent(fullText);
    const encLink = encodeURIComponent(postLink);

    const modal = document.getElementById('share-modal');
    const preview = document.getElementById('share-preview-text');
    const linkField = document.getElementById('share-link-field');

    if (preview) preview.textContent = `${authorName || 'SHAIMA BOOK'}: ${bodyText || 'Chapisho la SHAIMA BOOK'}`;
    if (linkField) {
      linkField.value = postLink;
      linkField.dataset.fullText = fullText;
    }

    const wa = document.getElementById('share-opt-whatsapp');
    const tg = document.getElementById('share-opt-telegram');
    const fb = document.getElementById('share-opt-facebook');
    const xBtn = document.getElementById('share-opt-x');
    const sms = document.getElementById('share-opt-sms');
    const mail = document.getElementById('share-opt-email');

    if (wa) wa.href = `https://wa.me/?text=${encText}`;
    if (tg) tg.href = `https://t.me/share/url?url=${encLink}&text=${encodeURIComponent(`${authorName || 'SHAIMA BOOK'} — ${bodyText || ''}`)}`;
    if (fb) fb.href = `https://www.facebook.com/sharer/sharer.php?u=${encLink}`;
    if (xBtn) xBtn.href = `https://twitter.com/intent/tweet?text=${encText}`;
    if (sms) sms.href = `sms:?body=${encText}`;
    if (mail) mail.href = `mailto:?subject=${encodeURIComponent('SHAIMA BOOK')}&body=${encText}`;

    if (modal) {
      modal.hidden = false;
      modal.style.display = 'flex';
    }
  }

  // =========================================================================
  // EXTRACT VIDEO POSTER FRAME & FULL SCREEN VIDEO PLAYER
  // =========================================================================
  const videoPosterCache = new Map();

  function captureVideoPoster(videoSrc, targetEl) {
    if (!videoSrc || !targetEl) return;
    const applyPoster = (dataUrl) => {
      if (targetEl.tagName === 'IMG') targetEl.src = dataUrl;
      else if (targetEl.tagName === 'VIDEO') targetEl.poster = dataUrl;
    };

    if (videoPosterCache.has(videoSrc)) {
      applyPoster(videoPosterCache.get(videoSrc));
      return;
    }

    const tempVid = document.createElement('video');
    tempVid.muted = true;
    tempVid.playsInline = true;
    tempVid.preload = 'metadata';
    tempVid.src = videoSrc;

    tempVid.addEventListener('loadeddata', () => {
      try { tempVid.currentTime = 0.1; } catch (e) {}
    }, { once: true });

    tempVid.addEventListener('seeked', () => {
      try {
        if (tempVid.videoWidth && tempVid.videoHeight) {
          const c = document.createElement('canvas');
          c.width = Math.min(tempVid.videoWidth, 480);
          c.height = Math.round((c.width * tempVid.videoHeight) / tempVid.videoWidth);
          c.getContext('2d').drawImage(tempVid, 0, 0, c.width, c.height);
          const dataUrl = c.toDataURL('image/jpeg', 0.72);
          videoPosterCache.set(videoSrc, dataUrl);
          applyPoster(dataUrl);
        }
      } catch (e) {}
    }, { once: true });
  }

  function hydrateVideoPosters(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('img.reel-poster-img[data-video-src]').forEach(img => {
      const src = img.dataset.videoSrc;
      if (src) captureVideoPoster(src, img);
    });
    rootEl.querySelectorAll('video[src]').forEach(vid => {
      const src = vid.getAttribute('src');
      if (src && !vid.poster) captureVideoPoster(src, vid);
    });
  }

  let activeModalPostObj = null;

  function findPostByVideoSrc(videoSrc) {
    if (!videoSrc) return null;
    return savedPosts.find(p => p.video === videoSrc) || null;
  }

  function isItemSaved(itemId) {
    if (!itemId) return false;
    return savedItemsList.some(it => it.id === itemId && it.ownerId === savedProfile.id);
  }

  function toggleSaveItem(itemObj) {
    if (!itemObj || !itemObj.id) return false;
    const idx = savedItemsList.findIndex(it => it.id === itemObj.id && it.ownerId === savedProfile.id);
    if (idx >= 0) {
      savedItemsList.splice(idx, 1);
      saveSavedItemsToStorage();
      return false;
    }
    savedItemsList.unshift({
      id: itemObj.id,
      ownerId: savedProfile.id,
      author: itemObj.author || savedProfile.name,
      text: itemObj.text || 'Reel / Video',
      video: itemObj.video || '',
      image: itemObj.image || '',
      savedAt: 'Sasa hivi'
    });
    saveSavedItemsToStorage();
    return true;
  }

  function syncPostCardUI(postObj) {
    if (!postObj || !postObj.id) return;
    const likes = Number(postObj.likes || 0);
    const liked = Boolean(postObj.liked);
    const comments = Array.isArray(postObj.comments) ? postObj.comments : [];
    const saved = isItemSaved(postObj.id);

    document.querySelectorAll(`.vibe-post[data-post-id="${postObj.id}"]`).forEach(card => {
      const likeBtn = card.querySelector('.btn-post-like');
      if (likeBtn) {
        likeBtn.classList.toggle('liked', liked);
        const em = likeBtn.querySelector('.like-emoji');
        const num = likeBtn.querySelector('.like-num');
        if (em) em.textContent = liked ? '💖' : '❤️';
        if (num) num.textContent = String(likes);
      }

      const cNum = card.querySelector('.comment-num');
      if (cNum) cNum.textContent = String(comments.length);

      const saveBtn = card.querySelector('.btn-post-save');
      if (saveBtn) {
        saveBtn.classList.toggle('is-saved', saved);
        const lbl = saveBtn.querySelector('.save-label');
        if (lbl) lbl.textContent = saved ? 'Saved' : 'Save';
      }
    });
  }

  function refreshVideoModalActions() {
    const likeBtn = document.getElementById('fs-vid-like-btn');
    const likeCountEl = document.getElementById('fs-vid-like-count');
    const commentCountEl = document.getElementById('fs-vid-comment-count');
    const saveBtn = document.getElementById('fs-vid-save-btn');
    const saveLabelEl = document.getElementById('fs-vid-save-label');
    const commentsListEl = document.getElementById('fs-vid-comments-list');

    if (!activeModalPostObj) return;

    const liked = Boolean(activeModalPostObj.liked);
    const likes = Number(activeModalPostObj.likes || 0);
    const comments = Array.isArray(activeModalPostObj.comments) ? activeModalPostObj.comments : [];
    const saved = isItemSaved(activeModalPostObj.id);

    if (likeBtn) {
      likeBtn.style.background = liked ? 'rgba(212, 255, 0, 0.22)' : 'rgba(255,255,255,0.12)';
      likeBtn.style.borderColor = liked ? '#d4ff00' : 'rgba(255,255,255,0.22)';
      const emojiSpan = likeBtn.querySelector('.fs-like-emoji');
      if (emojiSpan) emojiSpan.textContent = liked ? '💖' : '❤️';
    }
    if (likeCountEl) likeCountEl.textContent = String(likes);
    if (commentCountEl) commentCountEl.textContent = String(comments.length);

    if (saveBtn) {
      saveBtn.style.background = saved ? 'rgba(212, 255, 0, 0.22)' : 'rgba(255,255,255,0.12)';
      saveBtn.style.borderColor = saved ? '#d4ff00' : 'rgba(255,255,255,0.22)';
    }
    if (saveLabelEl) saveLabelEl.textContent = saved ? 'Saved' : 'Save';

    if (commentsListEl) {
      commentsListEl.innerHTML = comments.length
        ? comments.map(c => `
            <div style="background:rgba(255,255,255,0.08);padding:7px 10px;border-radius:10px;font-size:12.5px;margin-bottom:6px;">
              <strong>${escapeHTML(c.author)}:</strong> ${escapeHTML(c.text)}
            </div>
          `).join('')
        : `<div style="font-size:12px;opacity:0.7;padding:4px 0;">Hakuna comment bado. Kuwa wa kwanza kucomment!</div>`;
    }
  }

  function ensureFullScreenVideoModal() {
    let modal = document.getElementById('shaima-fullscreen-video-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'shaima-fullscreen-video-modal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 9999; background: #050608;
      display: none; flex-direction: column; justify-content: space-between;
      align-items: center; width: 100vw; max-width: 100%; box-sizing: border-box;
    `;

    modal.innerHTML = `
      <div style="width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(10,12,18,0.88);z-index:10001;">
        <div style="color:#fff;font-size:13px;font-weight:700;" id="fs-vid-author-label">SHAIMA REEL</div>
        <button type="button" id="fs-video-close-btn" aria-label="Funga Video" style="background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.24);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer;">✕</button>
      </div>
      <div style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;">
        <video id="fs-video-player" controls autoplay playsinline style="width:100%;height:100%;max-height:100%;object-fit:contain;background:#000;"></video>
      </div>
      <div id="fs-vid-comment-drawer" style="display:none;width:100%;box-sizing:border-box;max-height:210px;background:rgba(14,17,24,0.96);border-top:1px solid rgba(255,255,255,0.14);padding:10px 14px;flex-direction:column;gap:8px;z-index:10001;">
        <div id="fs-vid-comments-list" style="overflow-y:auto;max-height:125px;color:#fff;"></div>
        <form id="fs-vid-comment-form" style="display:flex;gap:8px;">
          <input type="text" id="fs-vid-comment-input" placeholder="Andika comment..." required style="flex:1;min-width:0;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:999px;padding:8px 12px;font-size:13px;outline:none;">
          <button type="submit" style="background:#d4ff00;color:#090a0d;border:none;border-radius:999px;padding:8px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">Tuma</button>
        </form>
      </div>
      <div id="fs-vid-action-bar" style="width:100%;box-sizing:border-box;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:10px 10px 14px;background:rgba(10,12,18,0.95);border-top:1px solid rgba(255,255,255,0.12);z-index:10001;">
        <button type="button" id="fs-vid-like-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;">
          <span class="fs-like-emoji">❤️</span><span>Like</span><span id="fs-vid-like-count">0</span>
        </button>
        <button type="button" id="fs-vid-comment-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;">
          <span>💬</span><span>Comment</span><span id="fs-vid-comment-count">0</span>
        </button>
        <button type="button" id="fs-vid-save-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;">
          <span>🔖</span><span id="fs-vid-save-label">Save</span>
        </button>
        <button type="button" id="fs-vid-share-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;">
          <span>↗️</span><span>Share</span>
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const closeFsVideo = () => {
      const player = document.getElementById('fs-video-player');
      const drawer = document.getElementById('fs-vid-comment-drawer');
      if (player) {
        player.pause();
        player.removeAttribute('src');
        player.load();
      }
      if (drawer) drawer.style.display = 'none';
      modal.style.display = 'none';
      modal.hidden = true;
      activeModalPostObj = null;
    };

    document.getElementById('fs-video-close-btn')?.addEventListener('click', closeFsVideo);

    document.getElementById('fs-vid-like-btn')?.addEventListener('click', () => {
      if (!activeModalPostObj) return;
      activeModalPostObj.liked = !activeModalPostObj.liked;
      activeModalPostObj.likes = activeModalPostObj.liked
        ? Number(activeModalPostObj.likes || 0) + 1
        : Math.max(0, Number(activeModalPostObj.likes || 0) - 1);
      savePostsToStorage();
      refreshVideoModalActions();
      syncPostCardUI(activeModalPostObj);
    });

    document.getElementById('fs-vid-comment-btn')?.addEventListener('click', () => {
      const drawer = document.getElementById('fs-vid-comment-drawer');
      if (!drawer) return;
      const isOpen = drawer.style.display === 'flex';
      drawer.style.display = isOpen ? 'none' : 'flex';
      if (!isOpen) {
        refreshVideoModalActions();
        document.getElementById('fs-vid-comment-input')?.focus();
      }
    });

    document.getElementById('fs-vid-comment-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeModalPostObj) return;
      const inp = document.getElementById('fs-vid-comment-input');
      const txt = (inp?.value || '').trim();
      if (!txt) return;

      if (!Array.isArray(activeModalPostObj.comments)) activeModalPostObj.comments = [];
      const newC = { author: savedProfile.name || 'Mtumiaji', text: txt };
      activeModalPostObj.comments.push(newC);
      savePostsToStorage();

      if (inp) inp.value = '';
      refreshVideoModalActions();
      syncPostCardUI(activeModalPostObj);

      const feedCard = document.querySelector(`.vibe-post[data-post-id="${activeModalPostObj.id}"]`);
      const itemsBox = feedCard?.querySelector('.comments-items');
      if (itemsBox) {
        const b = document.createElement('div');
        b.className = 'comment-bubble';
        b.innerHTML = `<strong>${escapeHTML(newC.author)}:</strong> ${escapeHTML(newC.text)}`;
        itemsBox.appendChild(b);
      }
    });

    document.getElementById('fs-vid-save-btn')?.addEventListener('click', () => {
      if (!activeModalPostObj) return;
      toggleSaveItem(activeModalPostObj);
      refreshVideoModalActions();
      syncPostCardUI(activeModalPostObj);
    });

    document.getElementById('fs-vid-share-btn')?.addEventListener('click', () => {
      if (!activeModalPostObj) return;
      openShareModalForItem(
        activeModalPostObj.id,
        activeModalPostObj.author || savedProfile.name || 'SHAIMA BOOK',
        activeModalPostObj.text || 'Reel / Video kwenye SHAIMA BOOK'
      );
    });

    return modal;
  }

  function playVideoFullScreen(videoSrc, linkedPost = null) {
    if (!videoSrc) return;
    const modal = ensureFullScreenVideoModal();
    const player = document.getElementById('fs-video-player');
    const authorLabel = document.getElementById('fs-vid-author-label');
    const drawer = document.getElementById('fs-vid-comment-drawer');
    if (!player) return;

    const matched = linkedPost || findPostByVideoSrc(videoSrc);
    activeModalPostObj = matched || {
      id: `vid_${Date.now()}`,
      author: savedProfile.name || 'SHAIMA BOOK',
      text: 'SHAIMA REEL',
      video: videoSrc,
      likes: 0,
      liked: false,
      comments: []
    };

    if (authorLabel) authorLabel.textContent = `${activeModalPostObj.author || 'SHAIMA REEL'} • Reel`;
    if (drawer) drawer.style.display = 'none';

    refreshVideoModalActions();
    modal.hidden = false;
    modal.style.display = 'flex';
    player.src = videoSrc;
    player.muted = false;
    player.play().catch(() => {
      player.muted = true;
      player.play().catch(() => {});
    });
  }

  // =========================================================================
  // 2. ALERTS SAFI ZA AKAUNTI HUSIKA
  // =========================================================================
  let activeAlertFilter = 'all';

  function getAlertIcon(type) {
    if (type === 'like') return '❤️';
    if (type === 'comment') return '💬';
    if (type === 'follow') return '➕';
    if (type === 'share') return '↗️';
    return '🔔';
  }

  function renderAlertsPage() {
    const alertsPage = document.getElementById('page-alerts');
    if (!alertsPage) return;

    let mount = document.getElementById('alerts-dynamic-mount');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'alerts-dynamic-mount';
      alertsPage.appendChild(mount);
    }

    const myAlerts = savedAlerts.filter(a => !a.targetUserId || a.targetUserId === savedProfile.id);
    const unreadCount = myAlerts.filter(a => Boolean(a.unread)).length;
    const filtered = myAlerts.filter(a => {
      if (activeAlertFilter === 'all') return true;
      if (activeAlertFilter === 'unread') return Boolean(a.unread);
      return a.type === activeAlertFilter;
    });

    const listHTML = filtered.length
      ? filtered.map(item => {
          const initial = (item.actor || 'S').trim().charAt(0).toUpperCase();
          return `
            <div class="vibe-post alert-row-item ${item.unread ? 'is-unread' : ''}" data-alert-id="${escapeHTML(item.id)}" style="cursor:pointer;margin-bottom:10px;display:flex;align-items:center;gap:12px;border:${item.unread ? '1px solid rgba(212,255,0,0.45)' : '1px solid rgba(255,255,255,0.08)'};">
              <div class="mini-avatar" style="flex-shrink:0;">${escapeHTML(initial)}</div>
              <div style="flex:1;min-width:0;">
                <div style="font-size:13.5px;line-height:1.35;">
                  <strong>${escapeHTML(item.actor)}</strong> ${escapeHTML(item.text)}
                </div>
                <small style="opacity:0.7;font-size:11.5px;">${getAlertIcon(item.type)} ${escapeHTML(item.time || 'Hivi karibuni')}</small>
              </div>
              ${item.unread ? '<span style="width:9px;height:9px;border-radius:50%;background:#d4ff00;flex-shrink:0;"></span>' : ''}
            </div>
          `;
        }).join('')
      : `<p style="opacity:0.7;font-size:13px;text-align:center;padding:24px 12px;">Hakuna arifa mpya kwa akaunti hii.</p>`;

    mount.innerHTML = `
      <div style="padding:14px 16px 90px;max-width:100%;box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <div>
            <h2 style="margin:0;font-size:20px;">🔔 Alerts</h2>
            <small style="opacity:0.75;">${unreadCount} hazijasomwa • Jumla ${myAlerts.length}</small>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="fb-pro-btn-secondary" id="alerts-mark-all-btn" style="padding:7px 11px;font-size:12px;">Soma Zote</button>
            <button type="button" class="ghost-btn" id="alerts-clear-btn" style="padding:7px 10px;font-size:12px;">Futa</button>
          </div>
        </div>

        <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;">
          <button type="button" class="shaima-reels-subtab ${activeAlertFilter === 'all' ? 'active' : ''}" data-alert-filter="all">All</button>
          <button type="button" class="shaima-reels-subtab ${activeAlertFilter === 'unread' ? 'active' : ''}" data-alert-filter="unread">Unread (${unreadCount})</button>
          <button type="button" class="shaima-reels-subtab ${activeAlertFilter === 'like' ? 'active' : ''}" data-alert-filter="like">Likes</button>
          <button type="button" class="shaima-reels-subtab ${activeAlertFilter === 'comment' ? 'active' : ''}" data-alert-filter="comment">Comments</button>
          <button type="button" class="shaima-reels-subtab ${activeAlertFilter === 'follow' ? 'active' : ''}" data-alert-filter="follow">Follows</button>
        </div>

        <div>${listHTML}</div>
      </div>
    `;

    mount.querySelectorAll('[data-alert-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeAlertFilter = btn.dataset.alertFilter || 'all';
        renderAlertsPage();
      });
    });

    mount.querySelectorAll('.alert-row-item[data-alert-id]').forEach(card => {
      card.addEventListener('click', () => {
        const found = savedAlerts.find(a => a.id === card.dataset.alertId);
        if (found) {
          found.unread = false;
          saveAlertsToStorage();
          renderAlertsPage();
        }
      });
    });

    document.getElementById('alerts-mark-all-btn')?.addEventListener('click', () => {
      savedAlerts = savedAlerts.map(a => (a.targetUserId === savedProfile.id ? { ...a, unread: false } : a));
      saveAlertsToStorage();
      renderAlertsPage();
    });

    document.getElementById('alerts-clear-btn')?.addEventListener('click', () => {
      if (!myAlerts.length) return;
      if (!confirm('Unataka kufuta arifa zako zote?')) return;
      savedAlerts = savedAlerts.filter(a => a.targetUserId !== savedProfile.id);
      saveAlertsToStorage();
      renderAlertsPage();
    });
  }

  // =========================================================================
  // 3. PROFILE YA MTUMIAJI HUSIKA PEKEE
  // =========================================================================
  let activeFbProfileTab = 'all';
  let showProfileDashPanel = false;
  let showDetailsEditor = false;

  function compressAndSaveProfileImg(file, targetKey) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = targetKey === 'cover' ? 800 : 400;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        profileMediaData[targetKey] = canvas.toDataURL('image/jpeg', 0.75);
        saveProfileMedia();
        renderFbStyleProfile(activeFbProfileTab);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderFbStyleProfile(tabMode = activeFbProfileTab) {
    const profilePage = document.getElementById('page-profile');
    if (!profilePage) return;

    activeFbProfileTab = tabMode;
    const myPosts = savedPosts.filter(p => isSameOwner(p.ownerId, p.author));
    const myVideos = myPosts.filter(p => Boolean(p.video));
    const myPhotos = myPosts.filter(p => Boolean(p.image));
    const totalViews = myPosts.reduce((sum, p) => sum + Number(p.views || 0), 0);

    const displayName = savedProfile.name || 'Mtumiaji Mpya';
    const initial = displayName.trim().charAt(0).toUpperCase();

    const coverContentHTML = profileMediaData.cover
      ? `<img src="${profileMediaData.cover}" alt="Cover Photo" class="fb-pro-cover-img">`
      : '';

    const avatarInnerHTML = profileMediaData.avatar
      ? `<img src="${profileMediaData.avatar}" alt="Profile">`
      : escapeHTML(initial);

    const threeColReelsGridHTML = myVideos.length
      ? `
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:14px;">
          ${myVideos.map(v => {
            const cachedPoster = videoPosterCache.get(v.video) || '';
            return `
              <div class="fs-reel-tile" data-post-id="${escapeHTML(v.id)}" data-video-src="${escapeHTML(v.video)}" style="position:relative;aspect-ratio:9/14;border-radius:10px;overflow:hidden;background:#141720;cursor:pointer;">
                <img class="reel-poster-img" data-video-src="${escapeHTML(v.video)}" src="${cachedPoster}" alt="Reel" style="width:100%;height:100%;object-fit:cover;display:block;">
                <span style="position:absolute;top:7px;right:7px;background:rgba(0,0,0,0.65);color:#fff;font-size:11px;padding:3px 7px;border-radius:999px;">▶</span>
              </div>
            `;
          }).join('')}
        </div>
      `
      : '';

    const threeColPhotosGridHTML = myPhotos.length
      ? `
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:14px;">
          ${myPhotos.map(ph => `
            <img src="${ph.image}" alt="Photo" class="post-uploaded-img" data-full-src="${ph.image}" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:10px;cursor:pointer;">
          `).join('')}
        </div>
      `
      : '';

    let mediaZoneHTML = '';
    if (activeFbProfileTab === 'reels') {
      mediaZoneHTML = myVideos.length
        ? threeColReelsGridHTML
        : `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna video/reel yoyote bado.</p>`;
    } else if (activeFbProfileTab === 'photos') {
      mediaZoneHTML = myPhotos.length
        ? threeColPhotosGridHTML
        : `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna picha yoyote bado.</p>`;
    } else {
      mediaZoneHTML = `${threeColReelsGridHTML}${threeColPhotosGridHTML}` || `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna video au picha bado.</p>`;
    }

    const shownPhone = profileMediaData.phone || savedProfile.phone || '';
    const shownEmail = profileMediaData.email || savedProfile.email || '';

    profilePage.innerHTML = `
      <div class="fb-pro-wrap" style="max-width:100%;box-sizing:border-box;overflow-x:hidden;">
        <div class="fb-pro-cover">
          ${coverContentHTML}
          <div class="fb-pro-cover-top-actions">
            <button type="button" class="fb-pro-circle-btn" id="fb-pro-menu-btn" aria-label="Menu">☰</button>
            <div style="display:flex;gap:8px;">
              <button type="button" class="fb-pro-circle-btn" id="fb-pro-edit-top-btn" aria-label="Edit">✎</button>
              <button type="button" class="fb-pro-circle-btn" id="fb-pro-search-btn" aria-label="Search">🔍</button>
            </div>
          </div>
          <button type="button" class="fb-pro-circle-btn fb-pro-cover-cam" id="fb-pro-cover-cam-btn" aria-label="Badili Cover">📷</button>
          <input type="file" id="fb-pro-cover-input" accept="image/*" hidden>
        </div>

        <div class="fb-pro-avatar-zone">
          <button type="button" class="fb-pro-thought-pill" id="fb-pro-thought-btn">Drop a thought...</button>
          <div class="fb-pro-avatar-ring">
            <div class="fb-pro-avatar-inner">${avatarInnerHTML}</div>
            <button type="button" class="fb-pro-circle-btn fb-pro-avatar-cam" id="fb-pro-avatar-cam-btn" aria-label="Badili Picha">📷</button>
            <input type="file" id="fb-pro-avatar-input" accept="image/*" hidden>
          </div>
        </div>

        <div class="fb-pro-identity">
          <h2 class="fb-pro-name">${escapeHTML(displayName)} <span class="badge-check">✔</span></h2>
          <div class="fb-pro-stats">
            <strong>${myPosts.length}</strong> posts • <strong>${myVideos.length}</strong> reels • <strong>${totalViews}</strong> views
          </div>
          <div class="fb-pro-bio-line">
            💼 ${escapeHTML(profileMediaData.category)} • 📍 ${escapeHTML(profileMediaData.currentLocation)} • 💕 ${escapeHTML(profileMediaData.relationship)}<br>
            <span>${escapeHTML(savedProfile.handle || '')}</span>
            ${shownPhone ? `<div style="margin-top:3px;font-size:12px;opacity:0.85;">📱 ${escapeHTML(shownPhone)} ${shownEmail ? `• ✉️ ${escapeHTML(shownEmail)}` : ''}</div>` : ''}
            ${savedProfile.bio ? `<div style="margin-top:4px;opacity:0.9;">${escapeHTML(savedProfile.bio)}</div>` : ''}
          </div>
        </div>

        <div class="fb-pro-cta-row">
          <button type="button" class="fb-pro-btn-primary" id="fb-pro-toggle-dash">📊 Dashboard</button>
          <button type="button" class="fb-pro-btn-secondary" id="fb-pro-add-story">➕ Add to story</button>
        </div>

        <div id="fb-pro-dashboard-box" class="shaima-account-dashboard" style="margin:0 16px 12px;" ${showProfileDashPanel ? '' : 'hidden'}>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong>📊 Dashboard ya ${escapeHTML(displayName)}</strong>
            <small style="opacity:0.75;">🔒 Verified Account</small>
          </div>
          <div class="shaima-dash-grid">
            <div class="shaima-dash-box"><strong>${myPosts.length}</strong><span>Machapisho</span></div>
            <div class="shaima-dash-box"><strong>${myVideos.length}</strong><span>Reels</span></div>
            <div class="shaima-dash-box"><strong>${myPhotos.length}</strong><span>Photos</span></div>
            <div class="shaima-dash-box"><strong>${totalViews}</strong><span>Views</span></div>
          </div>
        </div>

        <div class="fb-pro-tabs">
          <button type="button" class="fb-pro-tab ${activeFbProfileTab === 'all' ? 'active' : ''}" data-fb-tab="all">All</button>
          <button type="button" class="fb-pro-tab ${activeFbProfileTab === 'reels' ? 'active' : ''}" data-fb-tab="reels">Reels</button>
          <button type="button" class="fb-pro-tab ${activeFbProfileTab === 'photos' ? 'active' : ''}" data-fb-tab="photos">Photos</button>
          <button type="button" class="fb-pro-tab" id="fb-pro-more-edit">More ▾</button>
        </div>

        <div class="fb-pro-info-group">
          <div class="fb-pro-info-title-row">
            <h3>Personal details</h3>
            <button type="button" class="ghost-btn" id="fb-pro-toggle-details-edit" aria-label="Hariri Taarifa">✎</button>
          </div>

          <div class="fb-pro-info-row"><span>🧭</span><div><strong>Alikotoka:</strong> ${escapeHTML(profileMediaData.fromPlace)}</div></div>
          <div class="fb-pro-info-row"><span>🏠</span><div><strong>Anaishi:</strong> ${escapeHTML(profileMediaData.livesIn)}</div></div>
          <div class="fb-pro-info-row"><span>📍</span><div><strong>Yupo wapi sasa:</strong> ${escapeHTML(profileMediaData.currentLocation)}</div></div>
          <div class="fb-pro-info-row"><span>⚧️</span><div><strong>Jinsia:</strong> ${escapeHTML(profileMediaData.gender)}</div></div>
          <div class="fb-pro-info-row"><span>💕</span><div><strong>Hali ya mahusiano:</strong> ${escapeHTML(profileMediaData.relationship)}</div></div>
          <div class="fb-pro-info-row"><span>🎯</span><div><strong>Hobbies:</strong> ${escapeHTML(profileMediaData.hobbies)}</div></div>
          <div class="fb-pro-info-row"><span>✨</span><div><strong>Interests:</strong> ${escapeHTML(profileMediaData.interests)}</div></div>
          ${shownPhone ? `<div class="fb-pro-info-row"><span>📱</span><div><strong>Namba ya Simu:</strong> ${escapeHTML(shownPhone)}</div></div>` : ''}
          ${shownEmail ? `<div class="fb-pro-info-row"><span>✉️</span><div><strong>Email:</strong> ${escapeHTML(shownEmail)}</div></div>` : ''}

          <div id="fb-pro-details-editor" class="fb-pro-edit-box" ${showDetailsEditor ? '' : 'hidden'}>
            <input type="text" id="pro-f-from" placeholder="Alikotoka" value="${escapeHTML(profileMediaData.fromPlace)}">
            <input type="text" id="pro-f-lives" placeholder="Anaishi wapi" value="${escapeHTML(profileMediaData.livesIn)}">
            <input type="text" id="pro-f-now" placeholder="Yupo wapi sasa" value="${escapeHTML(profileMediaData.currentLocation)}">
            <select id="pro-f-gender">
              <option value="Male" ${profileMediaData.gender === 'Male' ? 'selected' : ''}>Male</option>
              <option value="Female" ${profileMediaData.gender === 'Female' ? 'selected' : ''}>Female</option>
              <option value="Other" ${profileMediaData.gender === 'Other' ? 'selected' : ''}>Other</option>
            </select>
            <input type="text" id="pro-f-rel" placeholder="Hali ya mahusiano" value="${escapeHTML(profileMediaData.relationship)}">
            <input type="text" id="pro-f-hobbies" placeholder="Hobbies" value="${escapeHTML(profileMediaData.hobbies)}">
            <input type="text" id="pro-f-interests" placeholder="Interests" value="${escapeHTML(profileMediaData.interests)}">
            <input type="email" id="pro-f-email" placeholder="Email (Hiari)" value="${escapeHTML(shownEmail)}">
            <button type="button" class="fb-pro-btn-primary" id="pro-f-save-btn">Hifadhi Taarifa</button>
          </div>
        </div>

        <div class="fb-pro-posts-zone">
          ${mediaZoneHTML}
        </div>
      </div>
    `;

    hydrateVideoPosters(profilePage);

    profilePage.querySelectorAll('.fs-reel-tile[data-video-src]').forEach(tile => {
      tile.addEventListener('click', () => {
        const src = tile.dataset.videoSrc;
        const pid = tile.dataset.postId;
        const linked = savedPosts.find(p => p.id === pid) || null;
        if (src) playVideoFullScreen(src, linked);
      });
    });

    document.getElementById('fb-pro-cover-cam-btn')?.addEventListener('click', () => {
      document.getElementById('fb-pro-cover-input')?.click();
    });
    document.getElementById('fb-pro-cover-input')?.addEventListener('change', (e) => {
      compressAndSaveProfileImg(e.target.files?.[0], 'cover');
    });

    document.getElementById('fb-pro-avatar-cam-btn')?.addEventListener('click', () => {
      document.getElementById('fb-pro-avatar-input')?.click();
    });
    document.getElementById('fb-pro-avatar-input')?.addEventListener('change', (e) => {
      compressAndSaveProfileImg(e.target.files?.[0], 'avatar');
    });

    document.getElementById('fb-pro-toggle-dash')?.addEventListener('click', () => {
      showProfileDashPanel = !showProfileDashPanel;
      const box = document.getElementById('fb-pro-dashboard-box');
      if (box) box.hidden = !showProfileDashPanel;
    });

    document.getElementById('fb-pro-toggle-details-edit')?.addEventListener('click', () => {
      showDetailsEditor = !showDetailsEditor;
      const box = document.getElementById('fb-pro-details-editor');
      if (box) box.hidden = !showDetailsEditor;
    });

    document.getElementById('pro-f-save-btn')?.addEventListener('click', () => {
      profileMediaData.fromPlace = (document.getElementById('pro-f-from')?.value || '').trim() || 'Tanzania';
      profileMediaData.livesIn = (document.getElementById('pro-f-lives')?.value || '').trim() || 'Tanzania';
      profileMediaData.currentLocation = (document.getElementById('pro-f-now')?.value || '').trim() || 'Tanzania';
      profileMediaData.gender = document.getElementById('pro-f-gender')?.value || 'Male';
      profileMediaData.relationship = (document.getElementById('pro-f-rel')?.value || '').trim() || 'Single';
      profileMediaData.hobbies = (document.getElementById('pro-f-hobbies')?.value || '').trim() || 'Music & Vibe';
      profileMediaData.interests = (document.getElementById('pro-f-interests')?.value || '').trim() || 'Creativity';
      const newEmail = (document.getElementById('pro-f-email')?.value || '').trim().toLowerCase();
      if (newEmail && isValidEmail(newEmail)) {
        profileMediaData.email = newEmail;
        savedProfile.email = newEmail;
      }
      showDetailsEditor = false;
      saveProfileMedia();
      renderFbStyleProfile(activeFbProfileTab);
    });

    document.getElementById('fb-pro-add-story')?.addEventListener('click', openCreateStorySheet);
    document.getElementById('fb-pro-thought-btn')?.addEventListener('click', openCreateStorySheet);
    document.getElementById('fb-pro-menu-btn')?.addEventListener('click', () => openSheet(sheetSettings));
    document.getElementById('fb-pro-edit-top-btn')?.addEventListener('click', () => openSheet(sheetEdit));
    document.getElementById('fb-pro-more-edit')?.addEventListener('click', () => openSheet(sheetEdit));
    document.getElementById('fb-pro-search-btn')?.addEventListener('click', () => switchPage('page-search'));

    profilePage.querySelectorAll('.fb-pro-tab[data-fb-tab]').forEach(btn => {
      btn.addEventListener('click', () => renderFbStyleProfile(btn.dataset.fbTab || 'all'));
    });
  }

  // =========================================================================
  // 4. MFUMO WA SHAIMA PAGE
  // =========================================================================
  function ensureShaimaPageModal() {
    let modal = document.getElementById('shaima-page-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'shaima-page-modal';
    modal.className = 'shaima-page-modal';
    modal.hidden = true;
    modal.innerHTML = `<div class="shaima-page-card" id="shaima-page-card-content"></div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) modal.hidden = true;
    });
    return modal;
  }

  function openCreateShaimaPageModal() {
    const modal = ensureShaimaPageModal();
    const card = document.getElementById('shaima-page-card-content');
    if (!card) return;

    card.innerHTML = `
      <div class="shaima-page-header">
        <h3>📄 Fungua Shaima Page</h3>
        <button type="button" class="ghost-btn" id="close-sp-modal">✕</button>
      </div>
      <p style="font-size:12.5px;opacity:0.8;margin:0 0 12px;">
        Akaunti yako (<strong>${escapeHTML(savedProfile.name)}</strong>) inaruhusiwa kufungua Shaima Page.
      </p>
      <form id="create-shaima-page-form" class="shaima-page-form">
        <input type="text" id="sp-name-input" placeholder="Jina la Page" required>
        <select id="sp-category-select">
          <option value="Musician/Band">Musician / Band</option>
          <option value="Creator & Entertainment">Creator & Entertainment</option>
          <option value="Business & Brand">Business & Brand</option>
          <option value="Community & News">Community & News</option>
        </select>
        <input type="text" id="sp-location-input" placeholder="Eneo" value="${escapeHTML(profileMediaData.currentLocation || 'Tanzania')}">
        <textarea id="sp-bio-input" rows="3" placeholder="Eleza kwa ufupi Page yako inahusu nini..."></textarea>
        <button type="submit" class="fb-pro-btn-primary">🚀 Unda Shaima Page</button>
      </form>
    `;

    modal.hidden = false;
    document.getElementById('close-sp-modal')?.addEventListener('click', () => { modal.hidden = true; });

    document.getElementById('create-shaima-page-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pageName = (document.getElementById('sp-name-input')?.value || '').trim();
      const category = document.getElementById('sp-category-select')?.value || 'Creator & Entertainment';
      const location = (document.getElementById('sp-location-input')?.value || '').trim() || 'Tanzania';
      const bio = (document.getElementById('sp-bio-input')?.value || '').trim() || 'Karibu kwenye Shaima Page yangu rasmi.';
      if (!pageName) return;

      const cleanSlug = pageName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 18) || 'shaimapage';
      const newPage = {
        id: `sp_${Date.now()}`,
        ownerId: savedProfile.id,
        name: pageName,
        handle: `@${cleanSlug}`,
        category,
        location,
        bio,
        ownerName: savedProfile.name,
        ownerHandle: savedProfile.handle,
        followers: 1,
        posts: []
      };

      savedShaimaPages.unshift(newPage);
      saveShaimaPagesToStorage();
      renderPageShortcutsInMenu();
      openShaimaPageView(newPage.id);
    });
  }

  function openShaimaPageView(pageId) {
    const pageObj = savedShaimaPages.find(p => p.id === pageId);
    if (!pageObj) return;
    const modal = ensureShaimaPageModal();
    const card = document.getElementById('shaima-page-card-content');
    if (!card) return;

    const pagePosts = Array.isArray(pageObj.posts) ? pageObj.posts : [];
    const postsListHTML = pagePosts.length
      ? pagePosts.map(item => `
          <article class="vibe-post" style="margin-bottom:10px;">
            <div class="post-head">
              <div class="author-info">
                <div class="mini-avatar">${escapeHTML((pageObj.name || 'P').charAt(0).toUpperCase())}</div>
                <div>
                  <strong>${escapeHTML(pageObj.name)} <span class="badge-check">✔</span></strong>
                  <small>${escapeHTML(item.time || 'Sasa hivi')}</small>
                </div>
              </div>
            </div>
            <p class="post-body">${escapeHTML(item.text || '')}</p>
          </article>
        `).join('')
      : `<p style="font-size:12.5px;opacity:0.7;text-align:center;padding:12px 0;">Hakuna chapisho ndani ya Page hii bado.</p>`;

    card.innerHTML = `
      <div class="shaima-page-header">
        <h3>${escapeHTML(pageObj.name)} <span class="badge-check">✔</span></h3>
        <button type="button" class="ghost-btn" id="close-sp-view">✕</button>
      </div>
      <div class="shaima-page-banner">
        <div style="font-size:12.5px;opacity:0.85;">${escapeHTML(pageObj.handle)} • ${escapeHTML(pageObj.category)}</div>
        <p style="margin:8px 0;font-size:13.5px;">${escapeHTML(pageObj.bio)}</p>
        <div style="font-size:12px;opacity:0.85;">
          📍 ${escapeHTML(pageObj.location)} • 👥 <strong>${Number(pageObj.followers || 1)}</strong> followers • Mmiliki: <strong>${escapeHTML(pageObj.ownerName)}</strong>
        </div>
      </div>
      <form id="sp-new-post-form" class="shaima-page-form" style="margin-bottom:14px;">
        <input type="text" id="sp-post-text" placeholder="Chapisha kitu kwenye ${escapeHTML(pageObj.name)}...">
        <div style="display:flex;gap:8px;">
          <button type="submit" class="fb-pro-btn-primary" style="flex:1;">Chapisha Kwenye Page</button>
          <button type="button" class="fb-pro-btn-secondary" id="sp-new-page-btn">+ Page Mpya</button>
        </div>
      </form>
      <div>${postsListHTML}</div>
    `;

    modal.hidden = false;
    document.getElementById('close-sp-view')?.addEventListener('click', () => { modal.hidden = true; });
    document.getElementById('sp-new-page-btn')?.addEventListener('click', openCreateShaimaPageModal);

    document.getElementById('sp-new-post-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('sp-post-text');
      const txt = (inp?.value || '').trim();
      if (!txt) return;
      if (!Array.isArray(pageObj.posts)) pageObj.posts = [];
      pageObj.posts.unshift({ id: `spp_${Date.now()}`, text: txt, time: 'Sasa hivi' });
      saveShaimaPagesToStorage();
      openShaimaPageView(pageObj.id);
    });
  }

  function renderPageShortcutsInMenu() {
    if (!sheetSettings) return;
    const myPages = savedShaimaPages.filter(p => !p.ownerId || p.ownerId === savedProfile.id);
    let strip = document.getElementById('shaima-pages-shortcut-strip');
    if (!myPages.length) {
      if (strip) strip.innerHTML = '';
      return;
    }
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'shaima-pages-shortcut-strip';
      strip.style.padding = '0 16px 10px';
      const anchor = document.getElementById('shortcut-profile') || sheetSettings.firstElementChild;
      anchor?.insertAdjacentElement('afterend', strip);
    }

    strip.innerHTML = myPages.map(p => `
      <button type="button" class="shaima-page-shortcut-chip" data-open-sp="${escapeHTML(p.id)}">
        <span>📄</span><span>${escapeHTML(p.name)}</span>
      </button>
    `).join('');

    strip.querySelectorAll('[data-open-sp]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeAllSheets();
        openShaimaPageView(btn.dataset.openSp);
      });
    });
  }

  // =========================================================================
  // 5. SASISHA TAARIFA ZA PROFILE KWENYE UI NA MENU
  // =========================================================================
  function applyProfileUI(profile) {
    const safeName = profile.name || 'Mtumiaji';
    const initial = safeName.trim().charAt(0).toUpperCase();

    const composerAvatar = document.getElementById('composer-avatar');
    const sheetName = document.getElementById('sheet-name');
    const sheetHandle = document.getElementById('sheet-handle');
    const sheetAvatar = document.getElementById('sheet-avatar');
    const shortcutHandleLabel = document.getElementById('shortcut-handle-label');

    const modalAuthorName = document.getElementById('modal-author-name');
    const modalAuthorAvatar = document.getElementById('modal-author-avatar');

    const storyAuthorName = document.getElementById('story-author-name');
    const storyAuthorAvatar = document.getElementById('story-author-avatar');

    const editName = document.getElementById('edit-name');
    const editHandle = document.getElementById('edit-handle');
    const editBio = document.getElementById('edit-bio');

    if (composerAvatar) composerAvatar.textContent = initial;
    if (sheetName) sheetName.textContent = safeName;
    if (sheetHandle) sheetHandle.textContent = profile.handle || '';
    if (sheetAvatar) sheetAvatar.textContent = initial;
    if (shortcutHandleLabel) shortcutHandleLabel.textContent = profile.handle || '';

    if (modalAuthorName) modalAuthorName.textContent = safeName;
    if (modalAuthorAvatar) modalAuthorAvatar.textContent = initial;

    if (storyAuthorName) storyAuthorName.textContent = safeName;
    if (storyAuthorAvatar) storyAuthorAvatar.textContent = initial;

    if (editName) editName.value = safeName;
    if (editHandle) editHandle.value = profile.handle || '';
    if (editBio) editBio.value = profile.bio || '';

    renderFbStyleProfile(activeFbProfileTab);
    renderPageShortcutsInMenu();
  }

  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      switchPage(btn.dataset.target);
      if (btn.dataset.target === 'page-alerts') renderAlertsPage();
      if (btn.dataset.target === 'page-discover') renderDiscoverReelsPage();
      if (btn.dataset.target === 'page-profile') renderFbStyleProfile(activeFbProfileTab);
    });
  });

  // =========================================================================
  // 6. MFUMO MKALI WA ULINZI: SIGN UP (NAMBA YA SIMU + OTP) & LOG IN + LOCKOUT
  // =========================================================================
  const authScreen = document.getElementById('auth-screen');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const authErrorMsg = document.getElementById('auth-error-msg');
  const signupErrorMsg = document.getElementById('signup-error-msg');

  let pendingSignupUser = null;
  let generatedOTP = '';
  let loginFailCount = Number(localStorage.getItem('shaima_login_fails') || 0);
  let lockoutUntil = Number(localStorage.getItem('shaima_lockout_until') || 0);

  function ensureAuthInputsExist() {
    if (!signupForm) return;
    const oldContact = document.getElementById('signup-contact');
    if (oldContact && !document.getElementById('signup-phone')) {
      oldContact.id = 'signup-phone';
      oldContact.type = 'tel';
      oldContact.placeholder = 'Namba ya Simu (LAZIMA - mf. 0712345678)';
    }
    if (!document.getElementById('signup-otp-box')) {
      const otpBox = document.createElement('div');
      otpBox.id = 'signup-otp-box';
      otpBox.className = 'input-card';
      otpBox.hidden = true;
      otpBox.style.border = '1px solid #d4ff00';
      otpBox.innerHTML = `
        <label for="signup-otp-input">🔐 Uthibitishaji wa Namba ya Simu (OTP)</label>
        <p id="otp-hint-text" style="font-size:12px;margin:4px 0 8px;opacity:0.9;"></p>
        <div style="display:flex;gap:8px;">
          <input type="text" id="signup-otp-input" maxlength="6" inputmode="numeric" placeholder="Kodi ya tarakimu 6" style="flex:1;text-align:center;letter-spacing:3px;font-weight:700;">
          <button type="button" id="btn-verify-otp" class="btn-post">Thibitisha</button>
        </div>
      `;
      const submitBtn = signupForm.querySelector('button[type="submit"]');
      signupForm.insertBefore(otpBox, submitBtn);
    }
  }
  ensureAuthInputsExist();

  function showAuthError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  function hideAuthErrors() {
    if (authErrorMsg) { authErrorMsg.textContent = ''; authErrorMsg.hidden = true; }
    if (signupErrorMsg) { signupErrorMsg.textContent = ''; signupErrorMsg.hidden = true; }
  }

  function resetOtpState() {
    pendingSignupUser = null;
    generatedOTP = '';
    const otpBox = document.getElementById('signup-otp-box');
    const otpInput = document.getElementById('signup-otp-input');
    if (otpBox) otpBox.hidden = true;
    if (otpInput) otpInput.value = '';
  }

  function enterAppAsUser(userObj) {
    const verifiedPhone = normalizePhone(userObj?.phone || userObj?.contact || '');
    if (!verifiedPhone || !isValidPhoneNumber(verifiedPhone)) {
      localStorage.setItem('shaima_session_logged_in', 'false');
      localStorage.removeItem('shaima_active_user');
      showAuthScreen('signup');
      showAuthError(signupErrorMsg, 'Akaunti yako haina namba ya simu halali. Tafadhali jisajili upya ukiwa na namba ya simu.');
      return;
    }

    savedProfile = {
      id: userObj.id,
      name: userObj.name,
      handle: userObj.handle,
      phone: verifiedPhone,
      email: userObj.email || '',
      bio: userObj.bio || 'Karibu SHAIMA BOOK ✨'
    };
    loadUserProfileMedia(savedProfile.id, savedProfile.phone, savedProfile.email);

    localStorage.setItem('shaima_active_user', JSON.stringify(userObj));
    localStorage.setItem('shaima_profile', JSON.stringify(savedProfile));
    localStorage.setItem('shaima_session_logged_in', 'true');

    applyProfileUI(savedProfile);
    renderAllFeedPosts();
    renderUserStories();
    renderDiscoverReelsPage();
    renderAlertsPage();
    renderNotesStrip();
    renderChatThreads();

    if (authScreen) {
      authScreen.classList.add('hidden-auth');
      authScreen.style.display = 'none';
    }
  }

  function showAuthScreen(mode = 'login') {
    hideAuthErrors();
    resetOtpState();
    const isSignup = mode === 'signup';
    tabLogin?.classList.toggle('active', !isSignup);
    tabSignup?.classList.toggle('active', isSignup);
    if (loginForm) loginForm.hidden = isSignup;
    if (signupForm) signupForm.hidden = !isSignup;
    if (authScreen) {
      authScreen.classList.remove('hidden-auth');
      authScreen.style.display = 'flex';
    }
  }

  tabLogin?.addEventListener('click', () => showAuthScreen('login'));
  tabSignup?.addEventListener('click', () => showAuthScreen('signup'));

  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthErrors();

    const fullName = (document.getElementById('signup-name')?.value || '').trim();
    let rawHandle = (document.getElementById('signup-handle')?.value || '').trim();
    const rawPhone = (document.getElementById('signup-phone')?.value || '').trim();
    const rawEmail = (document.getElementById('signup-email')?.value || '').trim().toLowerCase();
    const pass = document.getElementById('signup-password')?.value || '';

    const cleanPhone = normalizePhone(rawPhone);

    if (fullName.length < 3) {
      showAuthError(signupErrorMsg, 'Weka jina lako kamili (angalau herufi 3).');
      return;
    }

    if (!cleanPhone || !isValidPhoneNumber(cleanPhone)) {
      showAuthError(signupErrorMsg, 'Namba ya simu ni LAZIMA! Weka namba sahihi (mf. 0712345678 au +255712345678).');
      return;
    }

    if (!isValidEmail(rawEmail)) {
      showAuthError(signupErrorMsg, 'Muundo wa email ulioingiza si sahihi.');
      return;
    }

    const passError = validatePasswordStrength(pass);
    if (passError) {
      showAuthError(signupErrorMsg, passError);
      return;
    }

    if (!rawHandle) {
      const baseSlug = fullName.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'user';
      rawHandle = `@${baseSlug}${Math.floor(10 + Math.random() * 89)}`;
    } else if (!rawHandle.startsWith('@')) {
      rawHandle = `@${rawHandle}`;
    }

    const cleanHandle = rawHandle.toLowerCase();

    if (usersList.some(u => normalizePhone(u.phone || u.contact) === cleanPhone)) {
      showAuthError(signupErrorMsg, 'Namba hii ya simu tayari imesajiliwa! Nenda kwenye Log In kuingia.');
      return;
    }

    if (rawEmail && usersList.some(u => (u.email || '').toLowerCase() === rawEmail)) {
      showAuthError(signupErrorMsg, 'Email hii tayari imetumika kwenye akaunti nyingine.');
      return;
    }

    if (usersList.some(u => (u.handle || '').toLowerCase() === cleanHandle)) {
      showAuthError(signupErrorMsg, 'Username hiyo tayari imetumika. Chagua nyingine.');
      return;
    }

    const hashedPassword = await hashPassword(pass);
    generatedOTP = String(Math.floor(100000 + Math.random() * 900000));

    pendingSignupUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: fullName,
      handle: rawHandle,
      phone: cleanPhone,
      email: rawEmail,
      passwordHash: hashedPassword,
      verifiedPhone: true,
      bio: 'Karibu SHAIMA BOOK ✨',
      createdAt: new Date().toISOString()
    };

    const otpBox = document.getElementById('signup-otp-box');
    const otpHint = document.getElementById('otp-hint-text');
    if (otpHint) {
      otpHint.innerHTML = `Kodi ya usalama ya <strong>${escapeHTML(cleanPhone)}</strong> ni: <strong style="background:#d4ff00;color:#000;padding:2px 6px;border-radius:4px;">${generatedOTP}</strong>`;
    }
    if (otpBox) {
      otpBox.hidden = false;
      document.getElementById('signup-otp-input')?.focus();
    }
  });

  document.getElementById('btn-verify-otp')?.addEventListener('click', () => {
    hideAuthErrors();
    if (!pendingSignupUser || !generatedOTP) {
      showAuthError(signupErrorMsg, 'Jaza fomu ya usajili kwanza.');
      return;
    }
    const enteredOtp = (document.getElementById('signup-otp-input')?.value || '').trim();
    if (enteredOtp !== generatedOTP) {
      showAuthError(signupErrorMsg, 'Kodi ya uthibitishaji (OTP) si sahihi. Jaribu tena.');
      return;
    }

    usersList.push(pendingSignupUser);
    saveUsersToStorage();

    const createdUser = pendingSignupUser;
    resetOtpState();
    signupForm?.reset();
    enterAppAsUser(createdUser);
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAuthErrors();

    const now = Date.now();
    if (lockoutUntil > now) {
      const secsLeft = Math.ceil((lockoutUntil - now) / 1000);
      showAuthError(authErrorMsg, `Ulinzi umewashwa: Umekosea mara nyingi. Subiri sekunde ${secsLeft} ujaribu tena.`);
      return;
    }

    const rawPhone = (document.getElementById('login-identifier')?.value || '').trim();
    const cleanPhone = normalizePhone(rawPhone);
    const passInput = document.getElementById('login-password')?.value || '';

    if (!cleanPhone || !isValidPhoneNumber(cleanPhone)) {
      showAuthError(authErrorMsg, 'Ingiza namba sahihi ya simu iliyosajiliwa (mf. 0712345678).');
      return;
    }

    const inputHash = await hashPassword(passInput);

    const matched = usersList.find(u => {
      const uPhone = normalizePhone(u.phone || u.contact);
      if (uPhone !== cleanPhone) return false;
      return (u.passwordHash && u.passwordHash === inputHash) || (u.password && u.password === passInput);
    });

    if (!matched) {
      loginFailCount += 1;
      localStorage.setItem('shaima_login_fails', String(loginFailCount));

      if (loginFailCount >= 5) {
        lockoutUntil = Date.now() + 2 * 60 * 1000;
        localStorage.setItem('shaima_lockout_until', String(lockoutUntil));
        loginFailCount = 0;
        localStorage.setItem('shaima_login_fails', '0');
        showAuthError(authErrorMsg, 'Umekosea nywila mara 5. Akaunti imefungwa kwa dakika 2 kwa usalama.');
      } else {
        showAuthError(authErrorMsg, `Namba ya simu au nywila si sahihi. (Jaribio ${loginFailCount}/5)`);
      }
      return;
    }

    loginFailCount = 0;
    lockoutUntil = 0;
    localStorage.removeItem('shaima_login_fails');
    localStorage.removeItem('shaima_lockout_until');

    if (!matched.passwordHash && matched.password) {
      matched.passwordHash = inputHash;
      delete matched.password;
      saveUsersToStorage();
    }

    loginForm.reset();
    enterAppAsUser(matched);
  });

  // =========================================================================
  // 7. MENU, SETTINGS, DARK MODE, LUGHA & EDIT PROFILE
  // =========================================================================
  const savedTheme = localStorage.getItem('shaima_theme') || 'dark';
  const darkSwitch = document.getElementById('dark-switch');

  if (savedTheme === 'light') {
    document.body.classList.remove('theme-dark');
    document.body.classList.add('theme-light');
    if (darkSwitch) darkSwitch.checked = false;
  } else if (darkSwitch) {
    darkSwitch.checked = true;
  }

  const notifSwitch = document.getElementById('notif-switch');
  const savedNotif = localStorage.getItem('shaima_notif');
  if (notifSwitch && savedNotif !== null) notifSwitch.checked = savedNotif === 'true';
  notifSwitch?.addEventListener('change', (e) => {
    localStorage.setItem('shaima_notif', String(e.target.checked));
  });

  const langLabel = document.getElementById('lang-label');
  let currentLang = localStorage.getItem('shaima_lang') || 'Kiswahili';
  if (langLabel) langLabel.textContent = currentLang;

  document.getElementById('row-clear-posts')?.addEventListener('click', () => {
    if (!confirm('Una uhakika unataka kufuta machapisho yako yote yaliyohifadhiwa?')) return;
    savedPosts = savedPosts.filter(p => !isSameOwner(p.ownerId, p.author));
    savePostsToStorage();
    renderAllFeedPosts();
    renderFbStyleProfile(activeFbProfileTab);
    renderDiscoverReelsPage();
    alert('Machapisho yako yamefutwa.');
  });

  document.getElementById('open-settings')?.addEventListener('click', () => openSheet(sheetSettings));
  document.getElementById('close-settings')?.addEventListener('click', closeAllSheets);

  document.getElementById('menu-search-btn')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-search');
    setTimeout(() => document.getElementById('search-query-input')?.focus(), 60);
  });

  document.getElementById('quick-create-page')?.addEventListener('click', () => {
    closeAllSheets();
    openCreateShaimaPageModal();
  });

  document.getElementById('shortcut-profile')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-profile');
  });

  const btnSeeMoreMenu = document.getElementById('btn-see-more-menu');
  const extraMenuGroup = document.getElementById('extra-menu-group');
  btnSeeMoreMenu?.addEventListener('click', () => {
    if (!extraMenuGroup) return;
    const isHidden = extraMenuGroup.hidden;
    extraMenuGroup.hidden = !isHidden;
    btnSeeMoreMenu.textContent = isHidden ? 'See less' : 'See more';
  });

  const toggleHelp = document.getElementById('toggle-help');
  const panelHelp = document.getElementById('panel-help');
  const helpChevron = document.getElementById('help-chevron');
  toggleHelp?.addEventListener('click', () => {
    if (!panelHelp) return;
    const isHidden = panelHelp.hidden;
    panelHelp.hidden = !isHidden;
    toggleHelp.setAttribute('aria-expanded', String(isHidden));
    if (helpChevron) helpChevron.textContent = isHidden ? '⌃' : '⌄';
  });

  const togglePrivacySection = document.getElementById('toggle-privacy-section');
  const panelPrivacySection = document.getElementById('panel-privacy-section');
  const privacyChevron = document.getElementById('privacy-chevron');
  togglePrivacySection?.addEventListener('click', () => {
    if (!panelPrivacySection) return;
    const isHidden = panelPrivacySection.hidden;
    panelPrivacySection.hidden = !isHidden;
    togglePrivacySection.setAttribute('aria-expanded', String(isHidden));
    if (privacyChevron) privacyChevron.textContent = isHidden ? '⌃' : '⌄';
  });

  document.getElementById('sheet-to-edit')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('row-edit-profile')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('close-edit')?.addEventListener('click', closeAllSheets);

  document.getElementById('btn-logout-demo')?.addEventListener('click', () => {
    localStorage.setItem('shaima_session_logged_in', 'false');
    localStorage.removeItem('shaima_active_user');
    closeAllSheets();
    showAuthScreen('login');
  });

  darkSwitch?.addEventListener('change', (e) => {
    if (e.target.checked) {
      document.body.classList.remove('theme-light');
      document.body.classList.add('theme-dark');
      localStorage.setItem('shaima_theme', 'dark');
    } else {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-light');
      localStorage.setItem('shaima_theme', 'light');
    }
  });

  document.getElementById('edit-profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const newName = document.getElementById('edit-name').value.trim() || savedProfile.name;
    let newHandle = document.getElementById('edit-handle').value.trim() || savedProfile.handle;
    if (newHandle && !newHandle.startsWith('@')) newHandle = `@${newHandle}`;
    const newBio = document.getElementById('edit-bio').value.trim() || '';

    const handleTaken = usersList.some(u => u.id !== savedProfile.id && (u.handle || '').toLowerCase() === newHandle.toLowerCase());
    if (handleTaken) {
      alert('Username hiyo tayari inatumiwa na mtu mwingine.');
      return;
    }

    savedProfile.name = newName;
    savedProfile.handle = newHandle;
    savedProfile.bio = newBio;

    const uIdx = usersList.findIndex(u => u.id === savedProfile.id);
    if (uIdx >= 0) {
      usersList[uIdx] = { ...usersList[uIdx], name: newName, handle: newHandle, bio: newBio };
      saveUsersToStorage();
      localStorage.setItem('shaima_active_user', JSON.stringify(usersList[uIdx]));
    }

    savedPosts = savedPosts.map(p => (p.ownerId === savedProfile.id ? { ...p, author: newName } : p));
    savePostsToStorage();

    localStorage.setItem('shaima_profile', JSON.stringify(savedProfile));
    applyProfileUI(savedProfile);
    renderAllFeedPosts();
    closeAllSheets();
  });

  function applyShaimaLanguage(langName) {
    currentLang = langName === 'English' ? 'English' : 'Kiswahili';
    localStorage.setItem('shaima_lang', currentLang);
    document.documentElement.setAttribute('lang', currentLang === 'English' ? 'en' : 'sw');
    if (langLabel) langLabel.textContent = currentLang;
  }

  document.getElementById('row-language')?.addEventListener('click', () => {
    applyShaimaLanguage(currentLang === 'Kiswahili' ? 'English' : 'Kiswahili');
  });
  applyShaimaLanguage(currentLang);

  // =========================================================================
  // 8. REELS PAGE
  // =========================================================================
  let activeReelMode = 'for-you';
  let followedUserIds = new Set();

  function renderDiscoverReelsPage() {
    const discoverPage = document.getElementById('page-discover');
    if (!discoverPage) return;

    const allReels = savedPosts.filter(p => Boolean(p.video));
    const reelsList = activeReelMode === 'following'
      ? allReels.filter(r => r.ownerId === savedProfile.id || followedUserIds.has(r.ownerId))
      : allReels;

    const reelsGridHTML = reelsList.length
      ? `
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:0 16px 90px;box-sizing:border-box;">
          ${reelsList.map(r => {
            const cachedPoster = videoPosterCache.get(r.video) || '';
            return `
              <div class="fs-reel-tile" data-post-id="${escapeHTML(r.id)}" data-video-src="${escapeHTML(r.video)}" style="position:relative;aspect-ratio:9/14;border-radius:10px;overflow:hidden;background:#141720;cursor:pointer;">
                <img class="reel-poster-img" data-video-src="${escapeHTML(r.video)}" src="${cachedPoster}" alt="Reel" style="width:100%;height:100%;object-fit:cover;display:block;">
                <span style="position:absolute;top:7px;right:7px;background:rgba(0,0,0,0.65);color:#fff;font-size:11px;padding:3px 7px;border-radius:999px;">▶</span>
              </div>
            `;
          }).join('')}
        </div>
      `
      : `<p style="opacity:0.72;font-size:13px;text-align:center;padding:26px 16px 90px;">Hakuna video/reel iliyopakiwa bado. Bonyeza <strong>+ Weka Reel</strong> kupakia video.</p>`;

    discoverPage.innerHTML = `
      <div class="shaima-reels-shell" style="max-width:100%;box-sizing:border-box;overflow-x:hidden;">
        <div class="shaima-reels-topbar">
          <div class="shaima-reels-title-wrap">
            <button type="button" class="fb-pro-circle-btn" id="reel-open-menu-btn" aria-label="Menu">☰</button>
            <h2>Reels</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="fb-pro-circle-btn" id="reel-open-search-btn" aria-label="Search">🔍</button>
            <button type="button" class="fb-pro-btn-primary" id="reel-add-btn" style="padding:7px 12px;font-size:12.5px;">+ Weka Reel</button>
          </div>
        </div>
        <div class="shaima-reels-subtabs">
          <button type="button" class="shaima-reels-subtab ${activeReelMode === 'following' ? 'active' : ''}" id="reel-tab-following">Following</button>
          <button type="button" class="shaima-reels-subtab ${activeReelMode === 'for-you' ? 'active' : ''}" id="reel-tab-foryou">For You</button>
        </div>
        ${reelsGridHTML}
      </div>
    `;

    hydrateVideoPosters(discoverPage);

    discoverPage.querySelectorAll('.fs-reel-tile[data-video-src]').forEach(tile => {
      tile.addEventListener('click', () => {
        const src = tile.dataset.videoSrc;
        const pid = tile.dataset.postId;
        const linked = savedPosts.find(p => p.id === pid) || null;
        if (src) playVideoFullScreen(src, linked);
      });
    });

    document.getElementById('reel-open-menu-btn')?.addEventListener('click', () => openSheet(sheetSettings));
    document.getElementById('reel-open-search-btn')?.addEventListener('click', () => switchPage('page-search'));
    document.getElementById('reel-add-btn')?.addEventListener('click', () => {
      mediaTargetMode = 'post';
      openSheet(sheetCreatePost);
      reelInput?.click();
    });
    document.getElementById('reel-tab-following')?.addEventListener('click', () => {
      activeReelMode = 'following';
      renderDiscoverReelsPage();
    });
    document.getElementById('reel-tab-foryou')?.addEventListener('click', () => {
      activeReelMode = 'for-you';
      renderDiscoverReelsPage();
    });
  }

  // =========================================================================
  // 9. SEARCH
  // =========================================================================
  const searchQueryInput = document.getElementById('search-query-input');
  const searchResultsList = document.getElementById('search-results-list');

  function runShaimaSearch(rawQuery) {
    if (!searchResultsList) return;
    const q = (rawQuery || '').trim().toLowerCase();

    if (!q) {
      searchResultsList.innerHTML = `<p style="opacity:0.7;font-size:13px;">Andika jina, @username, au neno la chapisho kutafuta.</p>`;
      return;
    }

    const matchedUsers = usersList.filter(u =>
      (u.name || '').toLowerCase().includes(q) ||
      (u.handle || '').toLowerCase().includes(q)
    );

    const matchedPosts = savedPosts.filter(p =>
      (p.text || '').toLowerCase().includes(q) ||
      (p.author || '').toLowerCase().includes(q)
    );

    let html = '';
    if (matchedUsers.length) {
      html += matchedUsers.map(u => `
        <article class="vibe-post">
          <div class="post-head">
            <div class="author-info">
              <div class="mini-avatar">${escapeHTML((u.name || 'U').charAt(0).toUpperCase())}</div>
              <div>
                <strong>${escapeHTML(u.name)} <span class="badge-check">✔</span></strong>
                <small>${escapeHTML(u.handle)}</small>
              </div>
            </div>
          </div>
          <p class="post-body">${escapeHTML(u.bio || 'Mtumiaji wa SHAIMA BOOK')}</p>
        </article>
      `).join('');
    }

    if (matchedPosts.length) {
      html += matchedPosts.map(p => `
        <article class="vibe-post" data-post-id="${escapeHTML(p.id)}">
          <div class="post-head">
            <div class="author-info">
              <div class="mini-avatar">${escapeHTML((p.author || 'S').charAt(0).toUpperCase())}</div>
              <div>
                <strong>${escapeHTML(p.author)}</strong>
                <small>${escapeHTML(p.time || 'Chapisho')}</small>
              </div>
            </div>
          </div>
          ${p.text ? `<p class="post-body">${escapeHTML(p.text)}</p>` : ''}
        </article>
      `).join('');
    }

    searchResultsList.innerHTML = html || `<p style="opacity:0.7;font-size:13px;">Hakuna matokeo kwa "${escapeHTML(rawQuery)}".</p>`;
  }

  document.getElementById('open-search')?.addEventListener('click', () => {
    switchPage('page-search');
    runShaimaSearch(searchQueryInput?.value || '');
    setTimeout(() => searchQueryInput?.focus(), 60);
  });
  document.getElementById('close-search-page')?.addEventListener('click', () => switchPage('page-home'));
  searchQueryInput?.addEventListener('input', (e) => runShaimaSearch(e.target.value));

  // =========================================================================
  // 10. CHATS
  // =========================================================================
  document.getElementById('open-dm')?.addEventListener('click', () => switchPage('page-sms'));
  document.getElementById('close-sms-page')?.addEventListener('click', () => switchPage('page-home'));

  let chatThreads = [];
  try { chatThreads = JSON.parse(localStorage.getItem('shaima_chat_threads') || '[]'); } catch (e) { chatThreads = []; }
  if (!Array.isArray(chatThreads)) chatThreads = [];

  function saveChatsToStorage() {
    try { localStorage.setItem('shaima_chat_threads', JSON.stringify(chatThreads)); } catch (e) {}
  }

  let activeChatTab = 'inbox';
  let activeThreadId = null;

  function renderNotesStrip() {
    const strip = document.getElementById('notes-strip');
    if (!strip) return;
    const initial = (savedProfile.name || 'Y').trim().charAt(0).toUpperCase();
    strip.innerHTML = `
      <button type="button" class="note-item" data-note-id="self">
        <span class="note-bubble">Share a thought</span>
        <div class="note-avatar-wrap">
          <div class="note-avatar">${escapeHTML(initial)}</div>
          <span class="online-badge"></span>
        </div>
        <span class="note-label">Your note</span>
      </button>
    `;
  }

  function renderChatThreads() {
    const listEl = document.getElementById('thread-list');
    if (!listEl) return;
    const q = (document.getElementById('chat-search-input')?.value || '').trim().toLowerCase();

    const filtered = chatThreads.filter(t => {
      if (t.ownerId && t.ownerId !== savedProfile.id) return false;
      const matchesTab =
        activeChatTab === 'inbox' ||
        (activeChatTab === 'unread' && t.unread) ||
        (activeChatTab === 'marketplace' && t.category === 'marketplace') ||
        (activeChatTab === 'communities' && t.category === 'communities');
      const matchesQuery = !q || t.name.toLowerCase().includes(q) || t.preview.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<p style="padding:18px;opacity:0.7;font-size:13px;">Hakuna ujumbe bado. Bonyeza ✎ kuandika ujumbe mpya.</p>`;
      return;
    }

    listEl.innerHTML = filtered.map(t => `
      <button type="button" class="thread-row ${t.unread ? 'is-unread' : ''}" data-thread-id="${t.id}">
        <div class="thread-avatar-box">
          <div class="thread-avatar">${escapeHTML(t.initial)}</div>
          ${t.online ? '<span class="online-badge"></span>' : ''}
        </div>
        <div class="thread-meta">
          <span class="thread-title">${escapeHTML(t.name)}</span>
          <span class="thread-sub"><span>${escapeHTML(t.preview)}</span><span>•</span><span>${escapeHTML(t.time)}</span></span>
        </div>
        ${t.unread ? '<span class="unread-dot"></span>' : ''}
      </button>
    `).join('');

    listEl.querySelectorAll('.thread-row[data-thread-id]').forEach(row => {
      row.addEventListener('click', () => openThreadPanel(row.dataset.threadId));
    });
  }

  function openThreadPanel(threadId = null) {
    const panel = document.getElementById('chat-composer-panel');
    const titleEl = document.getElementById('chat-active-target');
    const boxEl = document.getElementById('chat-messages-box');
    if (!panel || !titleEl || !boxEl) return;

    activeThreadId = threadId;
    const thread = chatThreads.find(item => item.id === threadId);

    if (thread) {
      thread.unread = false;
      titleEl.textContent = thread.name;
      boxEl.innerHTML = (thread.messages || []).map(m => `
        <div class="chat-msg-bubble ${m.from === 'me' ? 'me' : ''}">${escapeHTML(m.text)}</div>
      `).join('');
      saveChatsToStorage();
      renderChatThreads();
    } else {
      titleEl.textContent = 'Ujumbe Mpya';
      boxEl.innerHTML = '';
    }

    panel.hidden = false;
    document.getElementById('chat-body-input')?.focus();
  }

  document.querySelectorAll('.chat-tab').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      document.querySelectorAll('.chat-tab').forEach(b => b.classList.remove('active'));
      tabBtn.classList.add('active');
      activeChatTab = tabBtn.dataset.tab || 'inbox';
      renderChatThreads();
    });
  });

  document.getElementById('chat-search-input')?.addEventListener('input', renderChatThreads);
  document.getElementById('chat-new-btn')?.addEventListener('click', () => openThreadPanel(null));
  document.getElementById('chat-close-panel')?.addEventListener('click', () => {
    const panel = document.getElementById('chat-composer-panel');
    if (panel) panel.hidden = true;
  });

  document.getElementById('chat-send-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const bodyInput = document.getElementById('chat-body-input');
    const recipientInput = document.getElementById('chat-recipient-input');
    const text = (bodyInput?.value || '').trim();
    const recipient = (recipientInput?.value || '').trim();
    if (!text) return;

    if (activeThreadId) {
      const thread = chatThreads.find(item => item.id === activeThreadId);
      if (thread) {
        thread.messages.push({ from: 'me', text });
        thread.preview = `You: ${text}`;
        thread.time = 'Now';
        thread.unread = false;
        saveChatsToStorage();
        openThreadPanel(thread.id);
      }
    } else {
      const newThread = {
        id: `t_${Date.now()}`,
        ownerId: savedProfile.id,
        name: recipient || 'New Chat',
        preview: `You: ${text}`,
        time: 'Now',
        unread: false,
        category: 'inbox',
        initial: (recipient || 'N').charAt(0).toUpperCase(),
        online: false,
        messages: [{ from: 'me', text }]
      };
      chatThreads.unshift(newThread);
      saveChatsToStorage();
      renderChatThreads();
      openThreadPanel(newThread.id);
    }

    if (bodyInput) bodyInput.value = '';
  });

  // =========================================================================
  // 11. KUCHAGUA PICHA & REEL + FILTERS + KAMERA & RECORD YA MOJA KWA MOJA
  // =========================================================================
  const btnPickPhoto = document.getElementById('btn-pick-photo');
  const btnPickReel = document.getElementById('btn-pick-reel');
  const mediaPreviewBox = document.getElementById('media-preview-box');
  const previewImage = document.getElementById('preview-image');
  const previewVideo = document.getElementById('preview-video');
  const removeMediaBtn = document.getElementById('btn-remove-media');

  const modalMediaPreview = document.getElementById('modal-media-preview');
  const modalPreviewImg = document.getElementById('modal-preview-img');
  const modalPreviewVid = document.getElementById('modal-preview-vid');
  const modalRemoveMedia = document.getElementById('modal-remove-media');
  const modalPostTextarea = document.getElementById('modal-post-textarea');

  const storyMediaPreview = document.getElementById('story-media-preview');
  const storyPreviewImg = document.getElementById('story-preview-img');
  const storyPreviewVid = document.getElementById('story-preview-vid');
  const storyRemoveMedia = document.getElementById('story-remove-media');
  const storyTextInput = document.getElementById('story-text-input');

  const FILTER_PRESETS = [
    { label: 'Normal', css: 'none' },
    { label: 'Vivid', css: 'saturate(1.45) contrast(1.12)' },
    { label: 'Warm', css: 'sepia(0.28) saturate(1.25)' },
    { label: 'Cool', css: 'hue-rotate(15deg) saturate(1.15)' },
    { label: 'B&W', css: 'grayscale(1) contrast(1.15)' },
    { label: 'Drama', css: 'contrast(1.32) brightness(0.95)' }
  ];

  let mediaTargetMode = 'post';
  let selectedImageData = '';
  let selectedVideoData = '';
  let selectedMediaFilter = 'none';
  let storyImageData = '';
  let storyVideoData = '';
  let storyMediaFilter = 'none';

  function renderFilterChipsForContainer(containerId, targetType) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const currentFilter = targetType === 'story' ? storyMediaFilter : selectedMediaFilter;
    box.innerHTML = FILTER_PRESETS.map(f => `
      <button type="button" class="shaima-reels-subtab ${currentFilter === f.css ? 'active' : ''}" data-media-filter-target="${targetType}" data-filter-css="${escapeHTML(f.css)}" style="padding:5px 10px;font-size:11.5px;white-space:nowrap;">
        ${escapeHTML(f.label)}
      </button>
    `).join('');
  }

  function ensureMediaFilterBars() {
    [
      { parent: mediaPreviewBox, id: 'post-inline-filter-bar', type: 'post' },
      { parent: modalMediaPreview, id: 'modal-inline-filter-bar', type: 'post' },
      { parent: storyMediaPreview, id: 'story-inline-filter-bar', type: 'story' }
    ].forEach(cfg => {
      if (cfg.parent && !document.getElementById(cfg.id)) {
        const bar = document.createElement('div');
        bar.id = cfg.id;
        bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;';
        cfg.parent.appendChild(bar);
      }
      renderFilterChipsForContainer(cfg.id, cfg.type);
    });
  }

  document.addEventListener('click', (e) => {
    const fBtn = e.target.closest('[data-media-filter-target][data-filter-css]');
    if (!fBtn) return;
    if (fBtn.dataset.mediaFilterTarget === 'story') storyMediaFilter = fBtn.dataset.filterCss || 'none';
    else selectedMediaFilter = fBtn.dataset.filterCss || 'none';
    syncMediaPreviews();
  });

  function syncMediaPreviews() {
    ensureMediaFilterBars();

    if (selectedImageData) {
      if (previewVideo) { previewVideo.src = ''; previewVideo.hidden = true; }
      if (previewImage) { previewImage.src = selectedImageData; previewImage.style.filter = selectedMediaFilter; previewImage.hidden = false; }
      if (mediaPreviewBox) mediaPreviewBox.hidden = false;

      if (modalPreviewVid) { modalPreviewVid.src = ''; modalPreviewVid.hidden = true; }
      if (modalPreviewImg) { modalPreviewImg.src = selectedImageData; modalPreviewImg.style.filter = selectedMediaFilter; modalPreviewImg.hidden = false; }
      if (modalMediaPreview) modalMediaPreview.hidden = false;
    } else if (selectedVideoData) {
      if (previewImage) { previewImage.src = ''; previewImage.hidden = true; }
      if (previewVideo) { previewVideo.src = selectedVideoData; previewVideo.style.filter = selectedMediaFilter; previewVideo.hidden = false; }
      if (mediaPreviewBox) mediaPreviewBox.hidden = false;

      if (modalPreviewImg) { modalPreviewImg.src = ''; modalPreviewImg.hidden = true; }
      if (modalPreviewVid) { modalPreviewVid.src = selectedVideoData; modalPreviewVid.style.filter = selectedMediaFilter; modalPreviewVid.hidden = false; }
      if (modalMediaPreview) modalMediaPreview.hidden = false;
    } else {
      if (previewImage) { previewImage.src = ''; previewImage.hidden = true; }
      if (previewVideo) { previewVideo.src = ''; previewVideo.hidden = true; }
      if (mediaPreviewBox) mediaPreviewBox.hidden = true;
      if (modalPreviewImg) { modalPreviewImg.src = ''; modalPreviewImg.hidden = true; }
      if (modalPreviewVid) { modalPreviewVid.src = ''; modalPreviewVid.hidden = true; }
      if (modalMediaPreview) modalMediaPreview.hidden = true;
    }

    if (storyImageData) {
      if (storyPreviewVid) { storyPreviewVid.src = ''; storyPreviewVid.hidden = true; }
      if (storyPreviewImg) { storyPreviewImg.src = storyImageData; storyPreviewImg.style.filter = storyMediaFilter; storyPreviewImg.hidden = false; }
      if (storyMediaPreview) storyMediaPreview.hidden = false;
    } else if (storyVideoData) {
      if (storyPreviewImg) { storyPreviewImg.src = ''; storyPreviewImg.hidden = true; }
      if (storyPreviewVid) { storyPreviewVid.src = storyVideoData; storyPreviewVid.style.filter = storyMediaFilter; storyPreviewVid.hidden = false; }
      if (storyMediaPreview) storyMediaPreview.hidden = false;
    } else {
      if (storyPreviewImg) { storyPreviewImg.src = ''; storyPreviewImg.hidden = true; }
      if (storyPreviewVid) { storyPreviewVid.src = ''; storyPreviewVid.hidden = true; }
      if (storyMediaPreview) storyMediaPreview.hidden = true;
    }
  }

  function bakeFilterIntoImageDataUrl(dataUrl, filterCss, callback) {
    if (!dataUrl || !filterCss || filterCss === 'none') {
      callback(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      ctx.filter = filterCss;
      ctx.drawImage(img, 0, 0, c.width, c.height);
      callback(c.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => callback(dataUrl);
    img.src = dataUrl;
  }

  function clearSelectedMedia() {
    selectedImageData = '';
    selectedVideoData = '';
    selectedMediaFilter = 'none';
    if (fileInput) fileInput.value = '';
    if (reelInput) reelInput.value = '';
    syncMediaPreviews();
  }

  function clearStoryMedia() {
    storyImageData = '';
    storyVideoData = '';
    storyMediaFilter = 'none';
    if (fileInput) fileInput.value = '';
    if (reelInput) reelInput.value = '';
    syncMediaPreviews();
  }

  btnPickPhoto?.addEventListener('click', () => { mediaTargetMode = 'post'; fileInput?.click(); });
  btnPickReel?.addEventListener('click', () => { mediaTargetMode = 'post'; reelInput?.click(); });
  document.getElementById('modal-pick-photo')?.addEventListener('click', () => { mediaTargetMode = 'post'; fileInput?.click(); });
  document.getElementById('modal-pick-reel')?.addEventListener('click', () => { mediaTargetMode = 'post'; reelInput?.click(); });
  document.getElementById('story-pick-photo')?.addEventListener('click', () => { mediaTargetMode = 'story'; fileInput?.click(); });
  document.getElementById('story-pick-reel')?.addEventListener('click', () => { mediaTargetMode = 'story'; reelInput?.click(); });

  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxWidth = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) { h = Math.round((h * maxWidth) / w); w = maxWidth; }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);

        if (mediaTargetMode === 'story') { storyVideoData = ''; storyImageData = dataUrl; storyMediaFilter = 'none'; }
        else { selectedVideoData = ''; selectedImageData = dataUrl; selectedMediaFilter = 'none'; }
        syncMediaPreviews();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

  reelInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      alert('Video ni kubwa sana. Chagua video fupi chini ya 12MB.');
      reelInput.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      if (mediaTargetMode === 'story') { storyImageData = ''; storyVideoData = dataUrl; storyMediaFilter = 'none'; }
      else { selectedImageData = ''; selectedVideoData = dataUrl; selectedMediaFilter = 'none'; }
      syncMediaPreviews();
    };
    reader.readAsDataURL(file);
  });

  removeMediaBtn?.addEventListener('click', clearSelectedMedia);
  modalRemoveMedia?.addEventListener('click', clearSelectedMedia);
  storyRemoveMedia?.addEventListener('click', clearStoryMedia);

  // Kamera & Record ya moja kwa moja
  const camModal = document.getElementById('shaima-camera-record-modal');
  const camVideo = document.getElementById('cam-rec-video');
  const camTimerEl = document.getElementById('cam-rec-timer');
  const camRecordBtn = document.getElementById('cam-toggle-record-btn');
  let camStream = null;
  let camFacingMode = 'user';
  let activeCamFilter = 'none';
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordTimerInterval = null;
  let recordSeconds = 0;

  function stopCameraStream() {
    clearInterval(recordTimerInterval);
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (e) {}
    }
    if (camStream) {
      camStream.getTracks().forEach(t => t.stop());
      camStream = null;
    }
    if (camVideo) camVideo.srcObject = null;
    if (camTimerEl) camTimerEl.hidden = true;
    if (camRecordBtn) camRecordBtn.textContent = '⏺️ Anza Record';
  }

  async function openCameraModal(targetMode = 'post', autoStartRecord = false) {
    mediaTargetMode = targetMode;
    if (!camModal || !camVideo) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Kivinjari hiki hakiruhusu kamera ya moja kwa moja. Tumia Picha au Reel kuchagua faili.');
      return;
    }

    stopCameraStream();
    try {
      camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: camFacingMode },
        audio: true
      });
    } catch (err) {
      try {
        camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: camFacingMode }, audio: false });
      } catch (e2) {
        alert('Imeshindikana kufungua kamera. Hakikisha umeruhusu ruhusa (Permissions) za kamera.');
        return;
      }
    }

    camVideo.srcObject = camStream;
    camVideo.style.filter = activeCamFilter;
    camModal.hidden = false;
    camModal.style.display = 'flex';

    if (autoStartRecord) {
      setTimeout(() => startVideoRecording(), 350);
    }
  }

  function closeCameraModal() {
    stopCameraStream();
    if (camModal) {
      camModal.hidden = true;
      camModal.style.display = 'none';
    }
  }

  function startVideoRecording() {
    if (!camStream || typeof MediaRecorder === 'undefined') {
      alert('Kurekodi video hakusapotiwi kwenye kifaa hiki.');
      return;
    }
    recordedChunks = [];
    try {
      mediaRecorder = new MediaRecorder(camStream);
    } catch (e) {
      alert('Imeshindikana kuanza kurekodi.');
      return;
    }

    mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
    };

    mediaRecorder.onstop = () => {
      if (!recordedChunks.length) return;
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const reader = new FileReader();
      reader.onload = (ev) => {
        const videoUrl = ev.target.result;
        if (mediaTargetMode === 'story') {
          storyImageData = '';
          storyVideoData = videoUrl;
          storyMediaFilter = activeCamFilter;
        } else {
          selectedImageData = '';
          selectedVideoData = videoUrl;
          selectedMediaFilter = activeCamFilter;
        }
        syncMediaPreviews();
        closeCameraModal();
      };
      reader.readAsDataURL(blob);
    };

    mediaRecorder.start();
    recordSeconds = 0;
    if (camTimerEl) {
      camTimerEl.textContent = '● REC 00s';
      camTimerEl.hidden = false;
    }
    if (camRecordBtn) camRecordBtn.textContent = '⏹️ Simamisha Record';

    recordTimerInterval = setInterval(() => {
      recordSeconds += 1;
      if (camTimerEl) camTimerEl.textContent = `● REC ${String(recordSeconds).padStart(2, '0')}s`;
      if (recordSeconds >= 30 && mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      }
    }, 1000);
  }

  document.getElementById('btn-open-camera')?.addEventListener('click', () => openCameraModal('post', false));
  document.getElementById('btn-open-record')?.addEventListener('click', () => openCameraModal('post', true));
  document.getElementById('modal-open-camera')?.addEventListener('click', () => openCameraModal('post', false));
  document.getElementById('modal-open-record')?.addEventListener('click', () => openCameraModal('post', true));
  document.getElementById('story-open-camera')?.addEventListener('click', () => openCameraModal('story', false));
  document.getElementById('story-open-record')?.addEventListener('click', () => openCameraModal('story', true));

  document.getElementById('cam-close-btn')?.addEventListener('click', closeCameraModal);
  document.getElementById('cam-flip-btn')?.addEventListener('click', () => {
    camFacingMode = camFacingMode === 'user' ? 'environment' : 'user';
    openCameraModal(mediaTargetMode, false);
  });

  document.querySelectorAll('#cam-filters-bar [data-cam-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#cam-filters-bar [data-cam-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCamFilter = btn.dataset.camFilter || 'none';
      if (camVideo) camVideo.style.filter = activeCamFilter;
    });
  });

  document.getElementById('cam-snap-photo-btn')?.addEventListener('click', () => {
    if (!camVideo || !camVideo.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = camVideo.videoWidth;
    c.height = camVideo.videoHeight;
    const ctx = c.getContext('2d');
    ctx.filter = activeCamFilter;
    ctx.drawImage(camVideo, 0, 0, c.width, c.height);
    const snapUrl = c.toDataURL('image/jpeg', 0.82);

    if (mediaTargetMode === 'story') {
      storyVideoData = '';
      storyImageData = snapUrl;
      storyMediaFilter = 'none';
    } else {
      selectedVideoData = '';
      selectedImageData = snapUrl;
      selectedMediaFilter = 'none';
    }
    syncMediaPreviews();
    closeCameraModal();
  });

  camRecordBtn?.addEventListener('click', () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    } else {
      startVideoRecording();
    }
  });

  // =========================================================================
  // 12. STORIES ZA WATUMIAJI HALISI PEKEE
  // =========================================================================
  const storiesScroller = document.getElementById('stories-scroller');
  const storyViewerModal = document.getElementById('story-viewer-modal');
  const storyViewerStage = document.getElementById('story-viewer-stage');
  const storyViewerCaption = document.getElementById('story-viewer-caption');
  const storyViewerAuthorName = document.getElementById('story-viewer-author-name');
  const storyViewerAvatar = document.getElementById('story-viewer-avatar');
  const storyViewerTime = document.getElementById('story-viewer-time');
  const btnDeleteStory = document.getElementById('btn-delete-story');

  let activeViewingStoryId = null;
  let activeStoryQueue = [];
  let activeStoryIndex = 0;

  function openCreateStorySheet() {
    mediaTargetMode = 'story';
    openSheet(sheetCreateStory);
    ensureMediaFilterBars();
    setTimeout(() => storyTextInput?.focus(), 60);
  }

  function showStoryAtIndex(idx) {
    if (!activeStoryQueue.length) return;
    activeStoryIndex = Math.max(0, Math.min(idx, activeStoryQueue.length - 1));
    const storyObj = activeStoryQueue[activeStoryIndex];
    if (!storyObj || !storyViewerModal || !storyViewerStage) return;

    activeViewingStoryId = storyObj.id;
    const initial = (storyObj.author || 'U').trim().charAt(0).toUpperCase();
    if (storyViewerAvatar) storyViewerAvatar.textContent = initial;
    if (storyViewerAuthorName) storyViewerAuthorName.textContent = storyObj.author || 'Mtumiaji';
    if (storyViewerTime) storyViewerTime.textContent = storyObj.time || 'Sasa hivi';

    if (storyObj.video) {
      storyViewerStage.innerHTML = `<video src="${storyObj.video}" controls autoplay playsinline class="story-viewer-media"></video>`;
    } else if (storyObj.image) {
      storyViewerStage.innerHTML = `<img src="${storyObj.image}" alt="Story" class="story-viewer-media">`;
    } else {
      storyViewerStage.innerHTML = `
        <div class="story-text-slide">
          <span>✨ SHAIMA STORY</span>
          <p>${escapeHTML(storyObj.text || '')}</p>
        </div>
      `;
    }

    if (storyViewerCaption) {
      storyViewerCaption.textContent = (storyObj.image || storyObj.video) && storyObj.text ? storyObj.text : '';
      storyViewerCaption.hidden = !storyViewerCaption.textContent;
    }

    if (btnDeleteStory) {
      btnDeleteStory.hidden = !isSameOwner(storyObj.ownerId, storyObj.author);
    }

    storyViewerModal.hidden = false;
    storyViewerModal.style.display = 'flex';
  }

  function closeStoryViewer() {
    if (!storyViewerModal) return;
    storyViewerModal.hidden = true;
    storyViewerModal.style.display = 'none';
    activeViewingStoryId = null;
    if (storyViewerStage) storyViewerStage.innerHTML = '';
  }

  document.getElementById('btn-close-story-viewer')?.addEventListener('click', closeStoryViewer);
  document.getElementById('close-story-viewer-backdrop')?.addEventListener('click', closeStoryViewer);
  document.getElementById('story-act-add-new')?.addEventListener('click', () => {
    closeStoryViewer();
    openCreateStorySheet();
  });
  document.getElementById('story-act-share')?.addEventListener('click', () => {
    const currentS = activeStoryQueue[activeStoryIndex];
    if (currentS) openShareModalForItem(currentS.id, currentS.author, currentS.text || 'Story kwenye SHAIMA BOOK');
  });

  btnDeleteStory?.addEventListener('click', () => {
    if (!activeViewingStoryId) return;
    if (!confirm('Unataka kufuta Story hii?')) return;
    savedStories = savedStories.filter(s => s.id !== activeViewingStoryId);
    saveStoriesToStorage();
    renderUserStories();
    closeStoryViewer();
  });

  function renderUserStories() {
    if (!storiesScroller) return;
    storiesScroller.querySelectorAll('.story-card:not(.add-card)').forEach(el => el.remove());
    if (!savedStories.length) return;

    const byOwner = new Map();
    savedStories.forEach(s => {
      const key = s.ownerId || s.author || 'unknown';
      if (!byOwner.has(key)) byOwner.set(key, []);
      byOwner.get(key).push(s);
    });

    byOwner.forEach((ownerStories) => {
      const latest = ownerStories[0];
      const isMine = isSameOwner(latest.ownerId, latest.author);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-card user-story-item';

      const initial = (latest.author || 'U').trim().charAt(0).toUpperCase();
      let innerAvatarHTML = `<div class="story-avatar" style="background:linear-gradient(135deg,#d4ff00,#1769ff);color:#090a0d;">${escapeHTML(initial)}</div>`;
      if (latest.image) innerAvatarHTML = `<img src="${latest.image}" alt="Story" class="story-avatar-media">`;

      btn.innerHTML = `
        <div class="story-ring vibe-ring">${innerAvatarHTML}</div>
        <span>${escapeHTML(isMine ? 'Story Yako' : latest.author)}</span>
      `;
      btn.addEventListener('click', () => {
        activeStoryQueue = ownerStories;
        showStoryAtIndex(0);
      });
      storiesScroller.appendChild(btn);
    });
  }

  document.getElementById('btn-add-story')?.addEventListener('click', openCreateStorySheet);
  document.getElementById('close-create-story')?.addEventListener('click', () => {
    clearStoryMedia();
    closeAllSheets();
  });

  document.getElementById('story-publish-btn')?.addEventListener('click', () => {
    const textVal = (storyTextInput?.value || '').trim();
    if (!textVal && !storyImageData && !storyVideoData) {
      alert('Andika ujumbe au chagua Picha / Video ya Story yako kwanza!');
      return;
    }

    const finalizeStory = (bakedImg) => {
      const newStory = {
        id: `story_${Date.now()}`,
        ownerId: savedProfile.id,
        author: savedProfile.name,
        text: textVal,
        image: bakedImg,
        video: storyVideoData,
        time: 'Sasa hivi'
      };
      savedStories.unshift(newStory);
      saveStoriesToStorage();
      renderUserStories();
      if (storyTextInput) storyTextInput.value = '';
      clearStoryMedia();
      closeAllSheets();
      switchPage('page-home');
    };

    if (storyImageData) bakeFilterIntoImageDataUrl(storyImageData, storyMediaFilter, finalizeStory);
    else finalizeStory('');
  });

  // =========================================================================
  // 13. MACHAPISHO (POSTS)
  // =========================================================================
  const postInput = document.getElementById('post-text-input');
  const feedList = document.getElementById('feed-list');
  const viewedInSession = new Set();
  let activeFeedFilter = 'all';

  function applyFeedFilter() {
    if (!feedList) return;
    feedList.querySelectorAll('.vibe-post[data-post-id]').forEach(card => {
      const obj = savedPosts.find(p => p.id === card.dataset.postId);
      if (!obj) {
        card.style.display = activeFeedFilter === 'all' ? '' : 'none';
        return;
      }
      const isMine = isSameOwner(obj.ownerId, obj.author);
      let show = true;
      if (activeFeedFilter === 'others') show = !isMine;
      else if (activeFeedFilter === 'reels') show = Boolean(obj.video);
      else if (activeFeedFilter === 'photos') show = Boolean(obj.image);
      else if (activeFeedFilter === 'mine') show = isMine;
      card.style.display = show ? '' : 'none';
    });
  }

  function ensureFeedFilterBar() {
    if (!feedList || document.getElementById('feed-filter-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'feed-filter-bar';
    bar.style.cssText = 'display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px;';
    const filters = [
      { id: 'all', label: 'All' },
      { id: 'mine', label: '👤 My Posts' },
      { id: 'others', label: '👥 Watu Wengine' },
      { id: 'reels', label: '🎬 Reels' },
      { id: 'photos', label: '🖼️ Photos' }
    ];
    bar.innerHTML = filters.map(f => `
      <button type="button" class="shaima-reels-subtab ${activeFeedFilter === f.id ? 'active' : ''}" data-feed-filter="${f.id}" style="padding:6px 12px;font-size:12px;white-space:nowrap;">
        ${f.label}
      </button>
    `).join('');
    feedList.parentElement?.insertBefore(bar, feedList);

    bar.querySelectorAll('[data-feed-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFeedFilter = btn.dataset.feedFilter || 'all';
        bar.querySelectorAll('[data-feed-filter]').forEach(b => b.classList.toggle('active', b.dataset.feedFilter === activeFeedFilter));
        applyFeedFilter();
      });
    });
  }

  function registerPostView(postId) {
    if (!postId || viewedInSession.has(postId)) return;
    viewedInSession.add(postId);
    const postObj = savedPosts.find(item => item.id === postId);
    if (!postObj) return;
    postObj.views = Number(postObj.views || 0) + 1;
    savePostsToStorage();
    document.querySelectorAll(`.vibe-post[data-post-id="${postId}"] .view-num`).forEach(el => { el.textContent = postObj.views; });
    renderFbStyleProfile(activeFbProfileTab);
  }

  function buildCommentsHTML(comments = []) {
    return comments.map(c => `
      <div class="comment-bubble"><strong>${escapeHTML(c.author)}:</strong> ${escapeHTML(c.text)}</div>
    `).join('');
  }

  function renderPostCard(postObj) {
    if (!feedList) return;
    ensureFeedFilterBar();

    const initial = (postObj.author || 'U').charAt(0).toUpperCase();
    const likes = Number(postObj.likes || 0);
    const views = Number(postObj.views || 0);
    const likedClass = postObj.liked ? 'liked' : '';
    const heartIcon = postObj.liked ? '💖' : '❤️';
    const savedActive = isItemSaved(postObj.id);
    const commentsList = Array.isArray(postObj.comments) ? postObj.comments : [];
    const isOwnPost = isSameOwner(postObj.ownerId, postObj.author);
    const cachedPoster = postObj.video ? (videoPosterCache.get(postObj.video) || '') : '';

    const textHTML = postObj.text ? `<p class="post-body" style="word-break:break-word;overflow-wrap:anywhere;">${escapeHTML(postObj.text)}</p>` : '';
    const imageHTML = postObj.image ? `
      <div class="post-image-wrap" style="max-width:100%;overflow:hidden;">
        <img src="${postObj.image}" alt="Picha" class="post-uploaded-img" data-full-src="${postObj.image}" style="width:100%;max-height:360px;object-fit:cover;border-radius:14px;margin-top:10px;display:block;cursor:pointer;">
        ${isOwnPost ? `<button type="button" class="btn-delete-post-photo">🗑️ Futa Picha</button>` : ''}
      </div>` : '';

    const videoHTML = postObj.video ? `
      <div class="post-image-wrap" style="position:relative;max-width:100%;overflow:hidden;border-radius:14px;margin-top:10px;background:#0d1017;">
        <span class="reel-badge-pill">🎬 SHAIMA REEL</span>
        <video src="${postObj.video}" ${cachedPoster ? `poster="${cachedPoster}"` : ''} controls playsinline preload="metadata" style="width:100%;max-height:380px;object-fit:contain;display:block;background:#000;"></video>
      </div>` : '';

    const article = document.createElement('article');
    article.className = 'vibe-post';
    article.dataset.postId = postObj.id;
    article.style.cssText = 'max-width:100%;box-sizing:border-box;overflow-x:hidden;cursor:pointer;';
    article.innerHTML = `
      <div class="post-head" style="min-width:0;">
        <div class="author-info" style="min-width:0;">
          <div class="mini-avatar" style="flex-shrink:0;">${escapeHTML(initial)}</div>
          <div style="min-width:0;">
            <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(postObj.author)} <span class="badge-check">✔</span></strong>
            <small>${escapeHTML(postObj.time)}</small>
          </div>
        </div>
      </div>
      ${textHTML}
      ${imageHTML}
      ${videoHTML}
      <div class="post-tags" style="flex-wrap:wrap;">
        <span>#ShaimaBook</span>
        <span class="post-views-badge">👁️ <span class="view-num">${views}</span> views</span>
      </div>
      <div class="post-actions-bar" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:100%;box-sizing:border-box;">
        <button type="button" class="post-act-btn btn-post-like ${likedClass}" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span class="like-emoji">${heartIcon}</span><span>Like</span><span class="like-num">${likes}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-comment-toggle" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>💬</span><span>Comment</span><span class="comment-num">${commentsList.length}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-save ${savedActive ? 'is-saved' : ''}" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>🔖</span><span class="save-label">${savedActive ? 'Saved' : 'Save'}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-share" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>↗️</span><span>Share</span>
        </button>
      </div>
      <div class="comments-panel">
        <div class="comments-items">${buildCommentsHTML(commentsList)}</div>
        <form class="comment-input-row">
          <input type="text" class="comment-field" placeholder="Andika maoni yako..." required>
          <button type="submit" class="comment-send-btn">Tuma</button>
        </form>
      </div>
    `;

    feedList.prepend(article);
    hydrateVideoPosters(article);
    applyFeedFilter();
  }

  function renderAllFeedPosts() {
    if (!feedList) return;
    feedList.innerHTML = '';
    if (!savedPosts.length) {
      feedList.innerHTML = `<p style="opacity:0.7;font-size:13px;text-align:center;padding:24px 12px;">Hakuna chapisho bado. Andika ujumbe hapo juu au pakia picha/video!</p>`;
      return;
    }
    savedPosts.slice().reverse().forEach(p => renderPostCard(p));
  }

  feedList?.addEventListener('play', (e) => {
    const vid = e.target.closest('video');
    const postId = vid?.closest('.vibe-post')?.dataset.postId;
    if (postId) registerPostView(postId);
  }, true);

  function createAndSavePost(rawText, rawImage = '', rawVideo = '', filterCss = 'none', onDone = null) {
    const cleanText = (rawText || '').trim();
    if (!cleanText && !rawImage && !rawVideo) {
      if (onDone) onDone(false);
      return false;
    }

    const saveFinal = (finalImg) => {
      const newPost = {
        id: `post_${Date.now()}`,
        ownerId: savedProfile.id,
        author: savedProfile.name,
        text: cleanText,
        image: finalImg,
        video: rawVideo,
        time: 'Sasa hivi',
        likes: 0,
        views: 0,
        liked: false,
        comments: []
      };

      savedPosts.unshift(newPost);
      savePostsToStorage();
      renderAllFeedPosts();
      renderFbStyleProfile(activeFbProfileTab);
      renderDiscoverReelsPage();
      if (onDone) onDone(true);
    };

    if (rawImage) bakeFilterIntoImageDataUrl(rawImage, filterCss, saveFinal);
    else saveFinal('');
    return true;
  }

  document.getElementById('btn-publish-post')?.addEventListener('click', () => {
    const text = postInput ? postInput.value : '';
    if (!text.trim() && !selectedImageData && !selectedVideoData) {
      alert('Andika ujumbe au chagua picha/video kwanza kisha bonyeza Post Now!');
      postInput?.focus();
      return;
    }
    createAndSavePost(text, selectedImageData, selectedVideoData, selectedMediaFilter, (ok) => {
      if (!ok) return;
      if (postInput) postInput.value = '';
      if (modalPostTextarea) modalPostTextarea.value = '';
      clearSelectedMedia();
    });
  });

  postInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      createAndSavePost(postInput.value, selectedImageData, selectedVideoData, selectedMediaFilter, (ok) => {
        if (!ok) return;
        postInput.value = '';
        if (modalPostTextarea) modalPostTextarea.value = '';
        clearSelectedMedia();
      });
    }
  });

  // =========================================================================
  // 14. MENU YA ALAMA YA PLUS (+) & CREATE POST
  // =========================================================================
  document.getElementById('bottom-create-btn')?.addEventListener('click', () => {
    if (createMenuModal) createMenuModal.hidden = !createMenuModal.hidden;
  });
  createMenuModal?.addEventListener('click', (e) => {
    if (e.target === createMenuModal) createMenuModal.hidden = true;
  });

  document.getElementById('menu-act-post')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    if (modalPostTextarea && postInput?.value) modalPostTextarea.value = postInput.value;
    setTimeout(() => modalPostTextarea?.focus(), 60);
  });

  document.getElementById('menu-act-story')?.addEventListener('click', openCreateStorySheet);
  document.getElementById('menu-act-reel')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    reelInput?.click();
  });
  document.getElementById('menu-act-live')?.addEventListener('click', () => {
    closeAllSheets();
    openCameraModal('post', true);
  });
  document.getElementById('menu-act-note')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-sms');
  });

  document.getElementById('close-create-post')?.addEventListener('click', closeAllSheets);
  document.getElementById('modal-add-tag')?.addEventListener('click', () => {
    if (!modalPostTextarea) return;
    modalPostTextarea.value += (modalPostTextarea.value ? ' ' : '') + '#ShaimaVibe ';
    modalPostTextarea.focus();
  });

  document.getElementById('modal-publish-btn')?.addEventListener('click', () => {
    const text = modalPostTextarea ? modalPostTextarea.value : '';
    if (!text.trim() && !selectedImageData && !selectedVideoData) {
      alert('Andika ujumbe au chagua picha/video kwanza!');
      return;
    }
    createAndSavePost(text, selectedImageData, selectedVideoData, selectedMediaFilter, (ok) => {
      if (!ok) return;
      if (modalPostTextarea) modalPostTextarea.value = '';
      if (postInput) postInput.value = '';
      clearSelectedMedia();
      closeAllSheets();
      switchPage('page-home');
    });
  });

  document.getElementById('btn-add-tag')?.addEventListener('click', () => {
    if (!postInput) return;
    postInput.value += (postInput.value ? ' ' : '') + '#ShaimaVibe ';
    postInput.focus();
  });

  // =========================================================================
  // 15. FULL SCREEN VIEWER YA PICHA & POST ZOTE + LIKE/COMMENT/SAVE/SHARE
  // =========================================================================
  let activeFsPostObj = null;

  function refreshFullScreenPostModal() {
    if (!activeFsPostObj) return;
    const likeBtn = document.getElementById('fs-post-like-btn');
    const likeEmoji = document.getElementById('fs-post-like-emoji');
    const likeCount = document.getElementById('fs-post-like-count');
    const commentCount = document.getElementById('fs-post-comment-count');
    const saveBtn = document.getElementById('fs-post-save-btn');
    const saveLabel = document.getElementById('fs-post-save-label');
    const commentsBox = document.getElementById('fs-post-comments-list');

    const liked = Boolean(activeFsPostObj.liked);
    const likes = Number(activeFsPostObj.likes || 0);
    const comments = Array.isArray(activeFsPostObj.comments) ? activeFsPostObj.comments : [];
    const saved = Boolean(activeFsPostObj.id && isItemSaved(activeFsPostObj.id));

    if (likeBtn) {
      likeBtn.style.background = liked ? 'rgba(212, 255, 0, 0.22)' : 'rgba(255,255,255,0.12)';
      likeBtn.style.borderColor = liked ? '#d4ff00' : 'rgba(255,255,255,0.22)';
    }
    if (likeEmoji) likeEmoji.textContent = liked ? '💖' : '❤️';
    if (likeCount) likeCount.textContent = String(likes);
    if (commentCount) commentCount.textContent = String(comments.length);

    if (saveBtn) {
      saveBtn.style.background = saved ? 'rgba(212, 255, 0, 0.22)' : 'rgba(255,255,255,0.12)';
      saveBtn.style.borderColor = saved ? '#d4ff00' : 'rgba(255,255,255,0.22)';
    }
    if (saveLabel) saveLabel.textContent = saved ? 'Saved' : 'Save';

    if (commentsBox) {
      commentsBox.innerHTML = comments.length
        ? comments.map(c => `
            <div style="background:rgba(255,255,255,0.08);padding:8px 11px;border-radius:10px;font-size:13px;margin-bottom:6px;line-height:1.4;">
              <strong style="color:#d4ff00;">${escapeHTML(c.author)}:</strong> ${escapeHTML(c.text)}
            </div>
          `).join('')
        : `<div style="font-size:12px;opacity:0.65;padding:4px 0;">Hakuna maoni bado. Kuwa wa kwanza kucomment!</div>`;
    }
  }

  function ensureFullScreenPostModal() {
    let modal = document.getElementById('shaima-fullscreen-post-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'shaima-fullscreen-post-modal';
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 10020; background: #06070b;
      display: none; flex-direction: column; justify-content: space-between;
      width: 100vw; max-width: 100%; height: 100dvh; box-sizing: border-box; color: #fff;
    `;

    modal.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(12,15,22,0.95);border-bottom:1px solid rgba(255,255,255,0.1);flex-shrink:0;">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <div id="fs-post-avatar" class="mini-avatar" style="flex-shrink:0;">S</div>
          <div style="min-width:0;">
            <strong id="fs-post-author" style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">SHAIMA BOOK</strong>
            <small id="fs-post-time" style="opacity:0.7;font-size:11.5px;">Sasa hivi</small>
          </div>
        </div>
        <button type="button" id="fs-post-close-btn" aria-label="Funga" style="background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.24);border-radius:999px;padding:6px 13px;font-size:14px;font-weight:700;cursor:pointer;">✕</button>
      </div>

      <div id="fs-post-stage" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:14px;box-sizing:border-box;background:#050609;">
        <img id="fs-post-img" src="" alt="Full Screen" style="display:none;max-width:100%;max-height:62vh;object-fit:contain;border-radius:12px;">
        <div id="fs-post-text-wrap" style="width:100%;max-width:560px;margin-top:12px;text-align:left;">
          <p id="fs-post-body" style="margin:0;font-size:16px;line-height:1.55;white-space:pre-wrap;word-break:break-word;"></p>
        </div>
      </div>

      <div id="fs-post-comment-drawer" style="display:none;width:100%;box-sizing:border-box;max-height:220px;background:rgba(14,17,24,0.98);border-top:1px solid rgba(255,255,255,0.14);padding:10px 14px;flex-direction:column;gap:8px;flex-shrink:0;">
        <div id="fs-post-comments-list" style="overflow-y:auto;max-height:135px;"></div>
        <form id="fs-post-comment-form" style="display:flex;gap:8px;">
          <input type="text" id="fs-post-comment-input" placeholder="Andika comment yako..." required style="flex:1;min-width:0;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:999px;padding:9px 13px;font-size:13px;outline:none;">
          <button type="submit" style="background:#d4ff00;color:#090a0d;border:none;border-radius:999px;padding:9px 15px;font-size:12.5px;font-weight:700;cursor:pointer;">Tuma</button>
        </form>
      </div>

      <div id="fs-post-action-bar" style="width:100%;box-sizing:border-box;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:10px 12px 14px;background:rgba(12,15,22,0.98);border-top:1px solid rgba(255,255,255,0.12);flex-shrink:0;">
        <button type="button" id="fs-post-like-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;">
          <span id="fs-post-like-emoji">❤️</span><span>Like</span><span id="fs-post-like-count">0</span>
        </button>
        <button type="button" id="fs-post-comment-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;">
          <span>💬</span><span>Comment</span><span id="fs-post-comment-count">0</span>
        </button>
        <button type="button" id="fs-post-save-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;">
          <span>🔖</span><span id="fs-post-save-label">Save</span>
        </button>
        <button type="button" id="fs-post-share-btn" style="display:flex;align-items:center;justify-content:center;gap:4px;padding:10px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;">
          <span>↗️</span><span>Share</span>
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const closeFsPost = () => {
      modal.style.display = 'none';
      modal.hidden = true;
      const drawer = document.getElementById('fs-post-comment-drawer');
      if (drawer) drawer.style.display = 'none';
      activeFsPostObj = null;
    };

    document.getElementById('fs-post-close-btn')?.addEventListener('click', closeFsPost);

    document.getElementById('fs-post-like-btn')?.addEventListener('click', () => {
      if (!activeFsPostObj || !activeFsPostObj.id) return;
      activeFsPostObj.liked = !activeFsPostObj.liked;
      activeFsPostObj.likes = activeFsPostObj.liked
        ? Number(activeFsPostObj.likes || 0) + 1
        : Math.max(0, Number(activeFsPostObj.likes || 0) - 1);
      savePostsToStorage();
      refreshFullScreenPostModal();
      syncPostCardUI(activeFsPostObj);
    });

    document.getElementById('fs-post-comment-btn')?.addEventListener('click', () => {
      const drawer = document.getElementById('fs-post-comment-drawer');
      if (!drawer) return;
      const isOpen = drawer.style.display === 'flex';
      drawer.style.display = isOpen ? 'none' : 'flex';
      if (!isOpen) {
        refreshFullScreenPostModal();
        document.getElementById('fs-post-comment-input')?.focus();
      }
    });

    document.getElementById('fs-post-comment-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!activeFsPostObj || !activeFsPostObj.id) return;
      const inp = document.getElementById('fs-post-comment-input');
      const txt = (inp?.value || '').trim();
      if (!txt) return;

      if (!Array.isArray(activeFsPostObj.comments)) activeFsPostObj.comments = [];
      const newC = { author: savedProfile.name || 'Mtumiaji', text: txt };
      activeFsPostObj.comments.push(newC);
      savePostsToStorage();

      if (inp) inp.value = '';
      refreshFullScreenPostModal();
      syncPostCardUI(activeFsPostObj);

      const feedCard = document.querySelector(`.vibe-post[data-post-id="${activeFsPostObj.id}"]`);
      const itemsBox = feedCard?.querySelector('.comments-items');
      if (itemsBox) {
        const b = document.createElement('div');
        b.className = 'comment-bubble';
        b.innerHTML = `<strong>${escapeHTML(newC.author)}:</strong> ${escapeHTML(newC.text)}`;
        itemsBox.appendChild(b);
      }
    });

    document.getElementById('fs-post-save-btn')?.addEventListener('click', () => {
      if (!activeFsPostObj || !activeFsPostObj.id) return;
      toggleSaveItem(activeFsPostObj);
      refreshFullScreenPostModal();
      syncPostCardUI(activeFsPostObj);
    });

    document.getElementById('fs-post-share-btn')?.addEventListener('click', () => {
      if (!activeFsPostObj) return;
      openShareModalForItem(
        activeFsPostObj.id || 'media',
        activeFsPostObj.author || savedProfile.name || 'SHAIMA BOOK',
        activeFsPostObj.text || 'Angalia kwenye SHAIMA BOOK'
      );
    });

    return modal;
  }

  function openFullScreenPostOrPhoto({ postObj = null, imageSrc = '', author = '', time = '', text = '' }) {
    if (postObj && postObj.video && !imageSrc) {
      playVideoFullScreen(postObj.video, postObj);
      return;
    }

    const modal = ensureFullScreenPostModal();
    const avatarEl = document.getElementById('fs-post-avatar');
    const authorEl = document.getElementById('fs-post-author');
    const timeEl = document.getElementById('fs-post-time');
    const imgEl = document.getElementById('fs-post-img');
    const bodyEl = document.getElementById('fs-post-body');
    const textWrap = document.getElementById('fs-post-text-wrap');
    const actionBar = document.getElementById('fs-post-action-bar');
    const drawer = document.getElementById('fs-post-comment-drawer');

    const finalAuthor = postObj?.author || author || savedProfile.name || 'SHAIMA BOOK';
    const finalTime = postObj?.time || time || 'SHAIMA BOOK';
    const finalImg = imageSrc || postObj?.image || '';
    const finalText = postObj?.text || text || '';

    activeFsPostObj = postObj;

    if (avatarEl) avatarEl.textContent = finalAuthor.trim().charAt(0).toUpperCase();
    if (authorEl) authorEl.textContent = finalAuthor;
    if (timeEl) timeEl.textContent = finalTime;

    if (imgEl) {
      if (finalImg) {
        imgEl.src = finalImg;
        imgEl.style.display = 'block';
      } else {
        imgEl.src = '';
        imgEl.style.display = 'none';
      }
    }

    if (bodyEl && textWrap) {
      if (finalText) {
        bodyEl.textContent = finalText;
        textWrap.style.display = 'block';
        bodyEl.style.fontSize = finalImg ? '14.5px' : '20px';
        bodyEl.style.textAlign = finalImg ? 'left' : 'center';
      } else {
        bodyEl.textContent = '';
        textWrap.style.display = 'none';
      }
    }

    if (actionBar) {
      actionBar.style.display = postObj && postObj.id ? 'grid' : 'none';
    }
    if (drawer) drawer.style.display = 'none';

    if (postObj && postObj.id) {
      registerPostView(postObj.id);
      refreshFullScreenPostModal();
    }

    modal.hidden = false;
    modal.style.display = 'flex';
  }

  document.getElementById('close-share-modal')?.addEventListener('click', () => {
    const modal = document.getElementById('share-modal');
    if (modal) { modal.hidden = true; modal.style.display = 'none'; }
  });

  document.getElementById('share-opt-copy-link')?.addEventListener('click', () => {
    const linkField = document.getElementById('share-link-field');
    if (linkField?.value) copyTextFallback(linkField.value, 'Link imenakiliwa!');
  });

  document.getElementById('share-opt-copy-text')?.addEventListener('click', () => {
    const linkField = document.getElementById('share-link-field');
    const txt = linkField?.dataset?.fullText || linkField?.value;
    if (txt) copyTextFallback(txt, 'Maandishi yamenakiliwa!');
  });

  document.addEventListener('click', (e) => {
    const postLikeBtn = e.target.closest('.btn-post-like');
    if (postLikeBtn) {
      const postId = postLikeBtn.closest('.vibe-post')?.dataset.postId;
      const postObj = savedPosts.find(item => item.id === postId);
      if (postObj) {
        postObj.liked = !postObj.liked;
        postObj.likes = postObj.liked ? postObj.likes + 1 : Math.max(0, postObj.likes - 1);
        savePostsToStorage();
        syncPostCardUI(postObj);
      }
      return;
    }

    const postSaveBtn = e.target.closest('.btn-post-save');
    if (postSaveBtn) {
      const postId = postSaveBtn.closest('.vibe-post')?.dataset.postId;
      const postObj = savedPosts.find(item => item.id === postId);
      if (postObj) {
        toggleSaveItem(postObj);
        syncPostCardUI(postObj);
      }
      return;
    }

    const deletePhotoBtn = e.target.closest('.btn-delete-post-photo');
    if (deletePhotoBtn) {
      if (!confirm('Unataka kufuta picha hii?')) return;
      const card = deletePhotoBtn.closest('.vibe-post');
      const postObj = savedPosts.find(item => item.id === card?.dataset.postId);
      if (postObj) {
        postObj.image = '';
        savePostsToStorage();
      }
      card?.querySelector('.post-image-wrap')?.remove();
      renderFbStyleProfile(activeFbProfileTab);
      return;
    }

    const commentToggle = e.target.closest('.btn-post-comment-toggle');
    if (commentToggle) {
      const panel = commentToggle.closest('.vibe-post')?.querySelector('.comments-panel');
      if (panel) panel.classList.toggle('open');
      return;
    }

    const shareBtn = e.target.closest('.btn-post-share');
    if (shareBtn) {
      const card = shareBtn.closest('.vibe-post');
      const postId = card?.dataset.postId || 'post';
      const author = card?.querySelector('.author-info strong')?.textContent?.trim() || 'SHAIMA BOOK';
      const bodyText = card?.querySelector('.post-body')?.textContent?.trim() || 'Chapisho kutoka SHAIMA BOOK';
      openShareModalForItem(postId, author, bodyText);
      return;
    }

    if (e.target.closest('#btn-close-viewer') || e.target.closest('#close-image-viewer')) {
      const viewerModal = document.getElementById('image-viewer-modal');
      if (viewerModal) viewerModal.hidden = true;
      return;
    }

    const clickedPostImg = e.target.closest('.post-uploaded-img');
    if (clickedPostImg) {
      const imgSrc = clickedPostImg.dataset.fullSrc || clickedPostImg.src;
      const card = clickedPostImg.closest('.vibe-post');
      const linkedPost = card
        ? savedPosts.find(p => p.id === card.dataset.postId)
        : savedPosts.find(p => p.image === imgSrc);

      openFullScreenPostOrPhoto({
        postObj: linkedPost || null,
        imageSrc: imgSrc,
        author: linkedPost?.author || savedProfile.name,
        time: linkedPost?.time || 'Picha'
      });
      return;
    }

    if (e.target.closest('.fb-pro-cover-img') && !e.target.closest('button')) {
      openFullScreenPostOrPhoto({
        imageSrc: profileMediaData.cover,
        author: savedProfile.name,
        time: 'Cover Photo'
      });
      return;
    }

    if (e.target.closest('.fb-pro-avatar-inner img') && !e.target.closest('button')) {
      openFullScreenPostOrPhoto({
        imageSrc: profileMediaData.avatar,
        author: savedProfile.name,
        time: 'Profile Picture'
      });
      return;
    }

    const clickedPostCard = e.target.closest('.vibe-post[data-post-id]');
    if (
      clickedPostCard &&
      !e.target.closest('button, a, input, textarea, form, video, .comments-panel')
    ) {
      const postObj = savedPosts.find(p => p.id === clickedPostCard.dataset.postId);
      if (postObj) {
        openFullScreenPostOrPhoto({ postObj });
      }
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('.comment-input-row');
    if (!form) return;
    e.preventDefault();
    const input = form.querySelector('.comment-field');
    const commentText = input?.value.trim();
    if (!commentText) return;

    const card = form.closest('.vibe-post');
    const postObj = savedPosts.find(item => item.id === card?.dataset.postId);
    const newComment = { author: savedProfile.name, text: commentText };

    if (postObj) {
      postObj.comments.push(newComment);
      savePostsToStorage();
      syncPostCardUI(postObj);
    }

    const itemsContainer = card?.querySelector('.comments-items');
    if (itemsContainer) {
      const bubble = document.createElement('div');
      bubble.className = 'comment-bubble';
      bubble.innerHTML = `<strong>${escapeHTML(newComment.author)}:</strong> ${escapeHTML(newComment.text)}`;
      itemsContainer.appendChild(bubble);
    }
    input.value = '';
  });

  // =========================================================================
  // ANZISHA APP KULINGANA NA HALI YA SESSION
  // =========================================================================
  const validActiveUser = activeUser && activeUser.id
    ? usersList.find(u => u.id === activeUser.id && isValidPhoneNumber(normalizePhone(u.phone || u.contact)))
    : null;

  if (validActiveUser && localStorage.getItem('shaima_session_logged_in') === 'true') {
    enterAppAsUser(validActiveUser);
  } else {
    localStorage.setItem('shaima_session_logged_in', 'false');
    localStorage.removeItem('shaima_active_user');
    showAuthScreen('login');
  }
});

// =========================================================================
// 16. SPLASH SCREEN YA MWANZO
// =========================================================================
function hideSplashScreen() {
  const splash = document.getElementById('splash-screen');
  if (!splash || splash.dataset.hidden === 'true') return;
  splash.dataset.hidden = 'true';

  splash.classList.add('splash-hide');
  setTimeout(() => {
    splash.style.display = 'none';
  }, 380);
}

window.addEventListener('load', () => {
  setTimeout(hideSplashScreen, 1200);
});

setTimeout(hideSplashScreen, 3500);
