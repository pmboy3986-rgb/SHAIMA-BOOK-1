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

  document.documentElement.style.overflowX = 'hidden';
  document.body.style.overflowX = 'hidden';
  document.body.style.maxWidth = '100vw';
  document.body.classList.add('shaima-owner-mode');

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
  // 2. VIDEO POSTER & FULLSCREEN PLAYER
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
  // 3. ALERTS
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
  // 4. PROFILE YA MTUMIAJI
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

    injectFollowBarIntoOwnProfile();
  }

  // =========================================================================
  // 5. SHAIMA PAGES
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
  // 6. AUTH (SIGN UP + OTP + LOG IN)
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
  // 8. REELS PAGE (#page-discover + #btn-discover-upload)
  // =========================================================================
  let activeReelMode = 'for-you';
  let followedUserIds = new Set();

  function triggerReelUpload() {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    reelInput?.click();
  }

  document.getElementById('btn-discover-upload')?.addEventListener('click', triggerReelUpload);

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
    document.getElementById('reel-add-btn')?.addEventListener('click', triggerReelUpload);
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
  // 11. MEDIA, FILTERS, KAMERA & SHAIMA STUDIO (#shaima-fs-post)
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
    { label: '⚡ Neon Pulse', css: 'saturate(2.2) contrast(1.25) hue-rotate(-12deg) brightness(1.05)' },
    { label: '🌆 Cyberpunk', css: 'contrast(1.35) saturate(1.9) hue-rotate(285deg) brightness(0.95)' },
    { label: '🔮 Hologram', css: 'hue-rotate(160deg) saturate(1.8) brightness(1.15) contrast(1.1)' },
    { label: '🟢 Matrix', css: 'grayscale(1) sepia(1) hue-rotate(60deg) saturate(3) contrast(1.2)' },
    { label: '🥇 Gold Luxe', css: 'sepia(0.6) saturate(1.8) contrast(1.15) brightness(1.08)' },
    { label: '🪞 Chrome 2090', css: 'grayscale(0.7) contrast(1.4) brightness(1.1) saturate(1.3)' },
    { label: '🌴 Vapor', css: 'hue-rotate(300deg) saturate(2) contrast(1.1) brightness(1.1)' },
    { label: '🧊 Ice Cold', css: 'hue-rotate(180deg) saturate(1.4) brightness(1.1) contrast(1.15)' },
    { label: '☀️ Solar Flare', css: 'sepia(0.5) saturate(2.6) hue-rotate(-20deg) contrast(1.2)' },
    { label: '🖤 Noir 3000', css: 'grayscale(1) contrast(1.6) brightness(0.9)' },
    { label: '👾 Glitch Pop', css: 'saturate(2.5) contrast(1.5) hue-rotate(90deg)' }
  ];

  let mediaTargetMode = 'post';
  let selectedImageData = '';
  let selectedVideoData = '';
  let selectedMediaFilter = 'none';
  let storyImageData = '';
  let storyVideoData = '';
  let storyMediaFilter = 'none';
  let selectedPostSong = null;

  function updateSelectedSongBadge() {
    let badge = document.getElementById('selected-post-song');
    const composerBox = document.querySelector('.composer-actions')?.parentElement;
    if (!badge && composerBox) {
      badge = document.createElement('div');
      badge.id = 'selected-post-song';
      badge.style.cssText = 'display:none;margin-top:8px;padding:6px 10px;border-radius:10px;background:rgba(212,255,0,0.12);border:1px solid rgba(212,255,0,0.35);font-size:12px;font-weight:700;color:#d4ff00;align-items:center;justify-content:space-between;gap:8px;';
      composerBox.appendChild(badge);
    }
    if (!badge) return;
    if (!selectedPostSong) {
      badge.style.display = 'none';
      badge.innerHTML = '';
      return;
    }
    badge.style.display = 'flex';
    badge.innerHTML = `
      <span>🎵 ${escapeHTML(selectedPostSong.artist)} — ${escapeHTML(selectedPostSong.title)}</span>
      <button type="button" id="btn-clear-post-song" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:700;">✕</button>
    `;
    document.getElementById('btn-clear-post-song')?.addEventListener('click', () => {
      selectedPostSong = null;
      updateSelectedSongBadge();
    });
  }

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

  // SHAIMA FULLSCREEN PHOTO POST + PRO EDIT + MUSIC (#shaima-fs-post)
  (() => {
    const fsScreen = document.getElementById('shaima-fs-post');
    const fsCanvas = document.getElementById('shaima-fs-canvas');
    const fsCtx = fsCanvas?.getContext('2d');
    const overlaysWrap = document.getElementById('shaima-fs-overlays');
    if (!fsScreen || !fsCanvas || !fsCtx) return;

    const STUDIO_PRESETS = {
      normal:   { bright: 100, contrast: 100, saturate: 100, warmth: 0,  vignette: 0,  blur: 0, hue: 0 },
      vivid:    { bright: 106, contrast: 125, saturate: 150, warmth: 5,  vignette: 10, blur: 0, hue: 0 },
      golden:   { bright: 108, contrast: 112, saturate: 135, warmth: 35, vignette: 20, blur: 0, hue: -8 },
      warm:     { bright: 104, contrast: 108, saturate: 122, warmth: 42, vignette: 12, blur: 0, hue: 0 },
      cool:     { bright: 103, contrast: 112, saturate: 95,  warmth: 0,  vignette: 15, blur: 0, hue: 185 },
      bw:       { bright: 102, contrast: 128, saturate: 0,   warmth: 0,  vignette: 25, blur: 0, hue: 0 },
      vintage:  { bright: 96,  contrast: 105, saturate: 72,  warmth: 55, vignette: 35, blur: 0.3, hue: 0 },
      dramatic: { bright: 92,  contrast: 152, saturate: 115, warmth: 10, vignette: 45, blur: 0, hue: 0 },
      cyber:    { bright: 105, contrast: 135, saturate: 165, warmth: 0,  vignette: 30, blur: 0, hue: 260 }
    };

    let studioImg = new Image();
    let studioTextStyle = 'classic';
    let studioUploadedAudioUrl = '';
    let studioUploadedAudioName = '';

    let state = {
      bright: 100,
      contrast: 100,
      saturate: 100,
      warmth: 0,
      vignette: 0,
      blur: 0,
      hue: 0,
      zoom: 1,
      rotate: 0,
      flipX: false,
      ratio: 'orig'
    };

    const els = {
      bright: document.getElementById('fs-adj-bright'),
      contrast: document.getElementById('fs-adj-contrast'),
      saturate: document.getElementById('fs-adj-saturate'),
      warmth: document.getElementById('fs-adj-warmth'),
      vignette: document.getElementById('fs-adj-vignette'),
      blur: document.getElementById('fs-adj-blur'),
      zoom: document.getElementById('shaima-fs-crop-range')
    };

    function updateLabels() {
      const b1 = document.getElementById('lbl-fs-bright');
      const b2 = document.getElementById('lbl-fs-contrast');
      const b3 = document.getElementById('lbl-fs-saturate');
      const b4 = document.getElementById('lbl-fs-warmth');
      const b5 = document.getElementById('lbl-fs-vignette');
      const b6 = document.getElementById('lbl-fs-blur');
      if (b1) b1.textContent = `${state.bright}%`;
      if (b2) b2.textContent = `${state.contrast}%`;
      if (b3) b3.textContent = `${state.saturate}%`;
      if (b4) b4.textContent = `${state.warmth}%`;
      if (b5) b5.textContent = `${state.vignette}%`;
      if (b6) b6.textContent = `${state.blur}px`;
    }

    function computeTargetSize(srcW, srcH) {
      const swap = (state.rotate % 180) !== 0;
      let w = swap ? srcH : srcW;
      let h = swap ? srcW : srcH;

      if (state.ratio === '1:1') {
        const side = Math.min(w, h);
        w = side; h = side;
      } else if (state.ratio === '4:5') {
        if (w / h > 0.8) w = Math.round(h * 0.8);
        else h = Math.round(w / 0.8);
      } else if (state.ratio === '16:9') {
        if (w / h > 16 / 9) w = Math.round(h * (16 / 9));
        else h = Math.round(w / (16 / 9));
      }

      const maxEdge = 1080;
      const scale = Math.min(1, maxEdge / Math.max(w, h));
      return { width: Math.round(w * scale), height: Math.round(h * scale) };
    }

    function renderStudioCanvas(includeOverlays = false) {
      if (!studioImg.complete || !studioImg.naturalWidth) return;
      updateLabels();

      const { width, height } = computeTargetSize(studioImg.naturalWidth, studioImg.naturalHeight);
      fsCanvas.width = width;
      fsCanvas.height = height;

      fsCtx.save();
      fsCtx.clearRect(0, 0, width, height);
      fsCtx.translate(width / 2, height / 2);
      fsCtx.rotate((state.rotate * Math.PI) / 180);
      fsCtx.scale((state.flipX ? -1 : 1) * state.zoom, state.zoom);

      fsCtx.filter = [
        `brightness(${state.bright}%)`,
        `contrast(${state.contrast}%)`,
        `saturate(${state.saturate}%)`,
        `sepia(${state.warmth}%)`,
        `hue-rotate(${state.hue}deg)`,
        `blur(${state.blur}px)`
      ].join(' ');

      const swap = (state.rotate % 180) !== 0;
      const drawW = swap ? height : width;
      const drawH = swap ? width : height;
      const imgRatio = studioImg.naturalWidth / studioImg.naturalHeight;
      const boxRatio = drawW / drawH;

      let renderW = drawW;
      let renderH = drawH;
      if (imgRatio > boxRatio) {
        renderW = drawH * imgRatio;
      } else {
        renderH = drawW / imgRatio;
      }

      fsCtx.drawImage(studioImg, -renderW / 2, -renderH / 2, renderW, renderH);
      fsCtx.restore();

      if (state.vignette > 0) {
        const grad = fsCtx.createRadialGradient(
          width / 2, height / 2, width * 0.25,
          width / 2, height / 2, Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(1, `rgba(0,0,0,${(state.vignette / 100) * 0.88})`);
        fsCtx.fillStyle = grad;
        fsCtx.fillRect(0, 0, width, height);
      }

      if (includeOverlays && overlaysWrap) {
        const canvasRect = fsCanvas.getBoundingClientRect();
        if (canvasRect.width > 0 && canvasRect.height > 0) {
          const scaleX = width / canvasRect.width;
          const scaleY = height / canvasRect.height;

          overlaysWrap.querySelectorAll('.fs-draggable-item').forEach((item) => {
            const itemRect = item.getBoundingClientRect();
            const cx = (itemRect.left - canvasRect.left + itemRect.width / 2) * scaleX;
            const cy = (itemRect.top - canvasRect.top + itemRect.height / 2) * scaleY;
            const isSticker = item.classList.contains('is-sticker');
            const fontSize = Math.round((isSticker ? 38 : 22) * scaleX);

            fsCtx.save();
            fsCtx.font = `800 ${fontSize}px sans-serif`;
            fsCtx.textAlign = 'center';
            fsCtx.textBaseline = 'middle';
            fsCtx.shadowColor = 'rgba(0,0,0,0.85)';
            fsCtx.shadowBlur = 8;
            fsCtx.fillStyle = item.style.color || '#ffffff';
            fsCtx.fillText(item.textContent, cx, cy);
            fsCtx.restore();
          });
        }
      }
    }

    function makeDraggable(el) {
      let startX = 0, startY = 0, origLeft = 0, origTop = 0, dragging = false;

      el.addEventListener('pointerdown', (e) => {
        dragging = true;
        el.setPointerCapture(e.pointerId);
        startX = e.clientX;
        startY = e.clientY;
        origLeft = el.offsetLeft;
        origTop = el.offsetTop;
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        el.style.left = `${origLeft + (e.clientX - startX)}px`;
        el.style.top = `${origTop + (e.clientY - startY)}px`;
      });

      el.addEventListener('pointerup', () => { dragging = false; });
      el.addEventListener('dblclick', () => el.remove());
    }

    function addOverlayItem(content, type, color = '#ffffff') {
      if (!overlaysWrap || !content) return;
      const el = document.createElement('div');
      el.className = `fs-draggable-item is-${type}`;
      el.textContent = content;
      el.style.position = 'absolute';
      el.style.left = '24px';
      el.style.top = '28px';
      el.style.cursor = 'grab';
      el.style.userSelect = 'none';
      el.style.fontWeight = '800';
      el.style.fontSize = type === 'sticker' ? '36px' : '20px';
      el.style.textShadow = '0 2px 8px rgba(0,0,0,0.85)';

      if (type === 'text') {
        el.style.color = color;
        if (studioTextStyle === 'badge') {
          el.style.background = '#d4ff00';
          el.style.color = '#090a0d';
          el.style.padding = '4px 10px';
          el.style.borderRadius = '999px';
          el.style.textShadow = 'none';
        } else if (studioTextStyle === 'neon') {
          el.style.textShadow = '0 0 10px #00f0ff, 0 0 18px #00f0ff';
        } else if (studioTextStyle === 'italic') {
          el.style.fontStyle = 'italic';
          el.style.fontFamily = 'Georgia, serif';
        } else if (studioTextStyle === 'outline') {
          el.style.webkitTextStroke = '1px #fff';
          el.style.color = 'transparent';
        }
      }

      overlaysWrap.appendChild(el);
      makeDraggable(el);
    }

    function applyPreset(presetKey) {
      const p = STUDIO_PRESETS[presetKey] || STUDIO_PRESETS.normal;
      Object.assign(state, p);
      if (els.bright) els.bright.value = p.bright;
      if (els.contrast) els.contrast.value = p.contrast;
      if (els.saturate) els.saturate.value = p.saturate;
      if (els.warmth) els.warmth.value = p.warmth;
      if (els.vignette) els.vignette.value = p.vignette;
      if (els.blur) els.blur.value = p.blur;

      document.querySelectorAll('.fs-filter-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.preset === presetKey);
      });
      renderStudioCanvas(false);
    }

    function resetStudio() {
      state.zoom = 1;
      state.rotate = 0;
      state.flipX = false;
      state.ratio = 'orig';
      studioUploadedAudioUrl = '';
      studioUploadedAudioName = '';
      if (els.zoom) els.zoom.value = 1;
      if (overlaysWrap) overlaysWrap.innerHTML = '';
      const cap = document.getElementById('shaima-fs-caption');
      if (cap) cap.value = '';
      const sel = document.getElementById('shaima-fs-music-select');
      if (sel) sel.value = '';
      const lbl = document.getElementById('shaima-fs-music-label');
      if (lbl) lbl.textContent = 'Chagua Wimbo (Wasanii)';
      document.querySelectorAll('.fs-ratio-btn').forEach((b) => b.classList.toggle('active', b.dataset.ratio === 'orig'));
      applyPreset('normal');
    }

    document.querySelectorAll('[data-fs-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.fsTool;
        document.querySelectorAll('.shaima-fs-panel').forEach((p) => {
          p.hidden = p.id !== `shaima-fs-tool-${target}` ? true : !p.hidden;
        });
        document.querySelectorAll('[data-fs-tool]').forEach((b) => b.classList.remove('active'));
        const activePanel = document.getElementById(`shaima-fs-tool-${target}`);
        if (activePanel && !activePanel.hidden) btn.classList.add('active');
      });
    });

    Object.entries(els).forEach(([key, input]) => {
      input?.addEventListener('input', () => {
        state[key] = parseFloat(input.value);
        renderStudioCanvas(false);
      });
    });

    document.querySelectorAll('.fs-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    document.getElementById('fs-btn-rotate')?.addEventListener('click', () => {
      state.rotate = (state.rotate + 90) % 360;
      renderStudioCanvas(false);
    });

    document.getElementById('fs-btn-flip')?.addEventListener('click', () => {
      state.flipX = !state.flipX;
      renderStudioCanvas(false);
    });

    document.querySelectorAll('.fs-ratio-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ratio = btn.dataset.ratio;
        document.querySelectorAll('.fs-ratio-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderStudioCanvas(false);
      });
    });

    document.querySelectorAll('.fs-tstyle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioTextStyle = btn.dataset.tstyle || 'classic';
        document.querySelectorAll('.fs-tstyle-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('fs-add-text-btn')?.addEventListener('click', () => {
      const txtInput = document.getElementById('fs-text-input');
      const colorInput = document.getElementById('fs-text-color');
      const val = (txtInput?.value || '').trim();
      if (!val) return;
      addOverlayItem(val, 'text', colorInput?.value || '#ffffff');
      txtInput.value = '';
    });

    document.querySelectorAll('.fs-sticker-btn').forEach((btn) => {
      btn.addEventListener('click', () => addOverlayItem(btn.textContent.trim(), 'sticker'));
    });

    document.getElementById('fs-clear-overlays')?.addEventListener('click', () => {
      if (overlaysWrap) overlaysWrap.innerHTML = '';
    });

    document.getElementById('shaima-fs-reset-all')?.addEventListener('click', resetStudio);

    document.getElementById('shaima-fs-close')?.addEventListener('click', () => {
      fsScreen.hidden = true;
    });

    document.getElementById('shaima-fs-music-btn')?.addEventListener('click', () => {
      window.openShaimaMusicModal?.('studio-photo');
    });

    document.getElementById('shaima-fs-music-select')?.addEventListener('change', (e) => {
      const val = e.target.value;
      const lbl = document.getElementById('shaima-fs-music-label');
      if (lbl) lbl.textContent = val || 'Chagua Wimbo (Wasanii)';
    });

    document.getElementById('shaima-fs-audio-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) {
        alert('Faili la audio ni kubwa sana. Chagua chini ya 12MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        studioUploadedAudioUrl = ev.target.result || '';
        studioUploadedAudioName = f.name.replace(/\.[^/.]+$/, '');
        const lbl = document.getElementById('shaima-fs-music-label');
        if (lbl) lbl.textContent = studioUploadedAudioName;
      };
      reader.readAsDataURL(f);
    });

    document.getElementById('shaima-fs-publish')?.addEventListener('click', () => {
      renderStudioCanvas(true);
      const exportedImg = fsCanvas.toDataURL('image/jpeg', 0.85);
      const caption = (document.getElementById('shaima-fs-caption')?.value || '').trim();
      const selMusic = (document.getElementById('shaima-fs-music-select')?.value || '').trim();
      const musicTitle = studioUploadedAudioName || selMusic || '';
      const audioSrc = studioUploadedAudioUrl || '';

      createAndSavePost(caption, exportedImg, '', 'none', (ok) => {
        if (ok && (musicTitle || audioSrc) && savedPosts.length) {
          savedPosts[0].photoTrack = {
            title: musicTitle || 'Wimbo wa Picha',
            audioDataUrl: audioSrc
          };
          savePostsToStorage();
          renderAllFeedPosts();
        }
        fsScreen.hidden = true;
      });
    });

    window.setStudioSelectedTrack = function (trackTitle, audioDataUrl = '') {
      const lbl = document.getElementById('shaima-fs-music-label');
      if (lbl) lbl.textContent = trackTitle || 'Chagua Wimbo (Wasanii)';
      if (audioDataUrl) {
        studioUploadedAudioUrl = audioDataUrl;
        studioUploadedAudioName = trackTitle || 'Artist Track';
      }
    };

    window.openShaimaProStudio = function (imageDataUrl) {
      if (!imageDataUrl) return;
      studioImg = new Image();
      studioImg.onload = () => {
        resetStudio();
        fsScreen.hidden = false;
      };
      studioImg.src = imageDataUrl;
    };

    window.exportShaimaStudioImage = function () {
      renderStudioCanvas(true);
      return fsCanvas.toDataURL('image/jpeg', 0.85);
    };
  })();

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

  const camBar = document.getElementById('cam-filters-bar');
  if (camBar) {
    camBar.innerHTML = FILTER_PRESETS.map((f, i) => `
      <button type="button" class="shaima-reels-subtab ${i === 0 ? 'active' : ''}" data-cam-filter="${escapeHTML(f.css)}" style="white-space:nowrap;padding:6px 11px;font-size:12px;">${escapeHTML(f.label)}</button>
    `).join('');
  }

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
  // 12. STORIES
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
      const now = Date.now();
      const newStory = {
        id: `story_${now}`,
        ownerId: savedProfile.id,
        author: savedProfile.name,
        text: textVal,
        image: bakedImg,
        video: storyVideoData,
        time: 'Now',
        createdAt: now,
        expiresAt: now + 24 * 60 * 60 * 1000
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
  // 13. POSTS (PAMOJA NA WIMBO KWENYE PICHA AU POST YA KAWAIDA)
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

    const trackData = postObj.photoTrack || postObj.songTrack || null;
    const trackHTML = trackData ? `
      <div class="shaima-photo-music-tag" style="margin-top:8px;padding:9px 12px;border-radius:12px;background:rgba(212,255,0,0.1);border:1px solid rgba(212,255,0,0.35);">
        <div style="font-size:12.5px;font-weight:700;color:#d4ff00;">🎵 ${escapeHTML(trackData.title || 'Artist Track')}</div>
        ${trackData.audioDataUrl ? `<audio controls preload="metadata" src="${trackData.audioDataUrl}" style="width:100%;height:34px;margin-top:6px;"></audio>` : ''}
      </div>
    ` : '';

    const imageHTML = postObj.image ? `
      <div class="post-image-wrap" style="max-width:100%;overflow:hidden;">
        <img src="${postObj.image}" alt="Picha" class="post-uploaded-img" data-full-src="${postObj.image}" style="width:100%;max-height:360px;object-fit:cover;border-radius:14px;margin-top:10px;display:block;cursor:pointer;">
        ${trackHTML}
        ${isOwnPost ? `<button type="button" class="btn-delete-post-photo">🗑️ Futa Picha</button>` : ''}
      </div>` : trackHTML;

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

  window.addEventListener('shaima:posts-updated', () => {
    try { savedPosts = JSON.parse(localStorage.getItem('shaima_posts') || '[]'); } catch (_) {}
    renderAllFeedPosts();
    renderFbStyleProfile(activeFbProfileTab);
  });

  feedList?.addEventListener('play', (e) => {
    const vid = e.target.closest('video');
    const postId = vid?.closest('.vibe-post')?.dataset.postId;
    if (postId) registerPostView(postId);
  }, true);

  function createAndSavePost(rawText, rawImage = '', rawVideo = '', filterCss = 'none', onDone = null) {
    const cleanText = (rawText || '').trim();
    if (!cleanText && !rawImage && !rawVideo && !selectedPostSong) {
      if (onDone) onDone(false);
      return false;
    }

    const saveFinal = (finalImg) => {
      const now = Date.now();
      const newPost = {
        id: `post_${now}`,
        ownerId: savedProfile.id,
        author: savedProfile.name,
        text: cleanText,
        image: finalImg,
        video: rawVideo,
        time: 'Now',
        createdAt: now,
        likes: 0,
        views: 0,
        liked: false,
        comments: []
      };

      if (selectedPostSong) {
        newPost.songTrack = {
          title: `${selectedPostSong.artist} — ${selectedPostSong.title}`,
          audioDataUrl: selectedPostSong.audioUrl || ''
        };
        selectedPostSong = null;
        updateSelectedSongBadge();
      }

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
    if (!text.trim() && !selectedImageData && !selectedVideoData && !selectedPostSong) {
      alert('Andika ujumbe au chagua picha/video/wimbo kwanza kisha bonyeza Post Now!');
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
  // 14. CREATE MENU (+)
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
  document.getElementById('menu-act-reel')?.addEventListener('click', triggerReelUpload);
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
    if (!text.trim() && !selectedImageData && !selectedVideoData && !selectedPostSong) {
      alert('Andika ujumbe au chagua picha/video/wimbo kwanza!');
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
  // 15. FULLSCREEN POST / PHOTO VIEWER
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
        delete postObj.photoTrack;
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
      !e.target.closest('button, a, input, textarea, form, video, audio, .comments-panel')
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
  // 15B. FOLLOW SYSTEM, FOLLOWERS/FOLLOWING LIST & VIEWING ANY USER PROFILE
  // =========================================================================
  const FOLLOWS_KEY = 'shaima_social_follows_v1';

  let socialFollowsMap = {};
  try {
    socialFollowsMap = JSON.parse(localStorage.getItem(FOLLOWS_KEY) || '{}') || {};
  } catch (e) {
    socialFollowsMap = {};
  }

  function saveSocialFollows() {
    try {
      localStorage.setItem(FOLLOWS_KEY, JSON.stringify(socialFollowsMap));
    } catch (e) {}
  }

  function ensureUserFollowNode(key) {
    const cleanKey = String(key || '').trim();
    if (!cleanKey) return { followers: [], following: [] };
    if (!socialFollowsMap[cleanKey]) {
      socialFollowsMap[cleanKey] = { followers: [], following: [] };
    }
    if (!Array.isArray(socialFollowsMap[cleanKey].followers)) socialFollowsMap[cleanKey].followers = [];
    if (!Array.isArray(socialFollowsMap[cleanKey].following)) socialFollowsMap[cleanKey].following = [];
    return socialFollowsMap[cleanKey];
  }

  function resolveKnownUser(queryOrId) {
    const q = String(queryOrId || '').trim();
    if (!q) return null;
    const qLower = q.toLowerCase();

    if (savedProfile && (savedProfile.id === q || (savedProfile.name || '').toLowerCase() === qLower || (savedProfile.handle || '').toLowerCase() === qLower)) {
      return {
        id: savedProfile.id || 'me',
        name: savedProfile.name || 'Mtumiaji',
        handle: savedProfile.handle || '',
        bio: savedProfile.bio || 'Karibu SHAIMA BOOK ✨',
        media: profileMediaData
      };
    }

    const foundUser = usersList.find(u =>
      u.id === q ||
      (u.name || '').toLowerCase() === qLower ||
      (u.handle || '').toLowerCase() === qLower
    );

    if (foundUser) {
      let media = defaultProfileMedia(foundUser.phone || '', foundUser.email || '');
      try {
        const rawMedia = localStorage.getItem(`shaima_profile_media_${foundUser.id}`);
        if (rawMedia) media = { ...media, ...JSON.parse(rawMedia) };
      } catch (e) {}
      return {
        id: foundUser.id,
        name: foundUser.name,
        handle: foundUser.handle || '',
        bio: foundUser.bio || 'Mtumiaji wa SHAIMA BOOK ✨',
        media
      };
    }

    const foundPost = savedPosts.find(p =>
      (p.ownerId && p.ownerId === q) ||
      (p.author || '').toLowerCase() === qLower
    );

    if (foundPost) {
      const pid = foundPost.ownerId || `usr_${foundPost.author.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
      return {
        id: pid,
        name: foundPost.author || q,
        handle: `@${(foundPost.author || 'user').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'member'}`,
        bio: 'Mwanajamii wa SHAIMA BOOK ✨',
        media: defaultProfileMedia()
      };
    }

    const slugId = `usr_${qLower.replace(/[^a-z0-9]+/g, '_')}`;
    return {
      id: slugId,
      name: q,
      handle: `@${qLower.replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'member'}`,
      bio: 'Mwanajamii wa SHAIMA BOOK ✨',
      media: defaultProfileMedia()
    };
  }

  function getFollowerIds(targetId) {
    const node = ensureUserFollowNode(targetId);
    const set = new Set(node.followers);
    Object.entries(socialFollowsMap).forEach(([actorId, data]) => {
      if (data && Array.isArray(data.following) && data.following.includes(targetId)) {
        set.add(actorId);
      }
    });
    return Array.from(set);
  }

  function getFollowingIds(targetId) {
    const node = ensureUserFollowNode(targetId);
    return Array.from(new Set(node.following));
  }

  function isFollowingUser(targetId) {
    const myId = savedProfile?.id;
    if (!myId || !targetId || myId === targetId) return false;
    return getFollowingIds(myId).includes(targetId);
  }

  function toggleFollowUser(targetProfile) {
    const myId = savedProfile?.id;
    const targetId = targetProfile?.id;
    if (!myId) {
      alert('Tafadhali ingia kwenye akaunti yako kwanza.');
      return false;
    }
    if (!targetId || myId === targetId) return false;

    const myNode = ensureUserFollowNode(myId);
    const targetNode = ensureUserFollowNode(targetId);

    const already = isFollowingUser(targetId);
    if (already) {
      myNode.following = myNode.following.filter(id => id !== targetId);
      targetNode.followers = targetNode.followers.filter(id => id !== myId);
    } else {
      if (!myNode.following.includes(targetId)) myNode.following.push(targetId);
      if (!targetNode.followers.includes(myId)) targetNode.followers.push(myId);

      savedAlerts.unshift({
        id: `al_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        targetUserId: targetId,
        actor: savedProfile.name || 'Mtumiaji',
        type: 'follow',
        text: 'alianza kukufuata kwenye SHAIMA BOOK',
        time: 'Sasa hivi',
        unread: true
      });
      saveAlertsToStorage();
    }

    saveSocialFollows();
    refreshAllFollowDisplays();
    return !already;
  }

  function ensureFollowListModal() {
    let modal = document.getElementById('shaima-follow-list-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'shaima-follow-list-modal';
    modal.hidden = true;
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 10040; background: rgba(3, 5, 10, 0.88);
      display: none; align-items: flex-end; justify-content: center; padding: 0;
    `;

    modal.innerHTML = `
      <div style="width:100%;max-width:540px;max-height:78dvh;background:#111520;color:#fff;border-top-left-radius:20px;border-top-right-radius:20px;border:1px solid rgba(255,255,255,0.12);display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,0.1);">
          <strong id="fl-modal-title" style="font-size:15px;">Followers & Following</strong>
          <button type="button" id="fl-modal-close" style="background:rgba(255,255,255,0.12);color:#fff;border:none;border-radius:999px;padding:6px 12px;font-weight:700;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <button type="button" id="fl-tab-followers" class="shaima-reels-subtab active" style="padding:8px;font-size:12.5px;">Followers (<span id="fl-count-followers">0</span>)</button>
          <button type="button" id="fl-tab-following" class="shaima-reels-subtab" style="padding:8px;font-size:12.5px;">Following (<span id="fl-count-following">0</span>)</button>
        </div>
        <div id="fl-modal-body" style="flex:1;overflow-y:auto;padding:12px 16px 22px;"></div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeFlModal = () => {
      modal.hidden = true;
      modal.style.display = 'none';
    };

    document.getElementById('fl-modal-close')?.addEventListener('click', closeFlModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeFlModal();
    });

    return modal;
  }

  let currentFlTargetId = '';
  let currentFlTargetName = '';
  let currentFlMode = 'followers';

  function renderFollowListBody() {
    const followersIds = getFollowerIds(currentFlTargetId);
    const followingIds = getFollowingIds(currentFlTargetId);
    const activeIds = currentFlMode === 'followers' ? followersIds : followingIds;

    const titleEl = document.getElementById('fl-modal-title');
    const cFollowers = document.getElementById('fl-count-followers');
    const cFollowing = document.getElementById('fl-count-following');
    const tabF = document.getElementById('fl-tab-followers');
    const tabG = document.getElementById('fl-tab-following');
    const bodyEl = document.getElementById('fl-modal-body');

    if (titleEl) {
      titleEl.textContent = `${currentFlTargetName || 'Mtumiaji'} • ${currentFlMode === 'followers' ? 'Followers' : 'Following'}`;
    }
    if (cFollowers) cFollowers.textContent = String(followersIds.length);
    if (cFollowing) cFollowing.textContent = String(followingIds.length);
    if (tabF) tabF.classList.toggle('active', currentFlMode === 'followers');
    if (tabG) tabG.classList.toggle('active', currentFlMode === 'following');

    if (!bodyEl) return;

    if (!activeIds.length) {
      bodyEl.innerHTML = `<p style="opacity:0.7;font-size:13px;text-align:center;padding:24px 8px;">
        ${currentFlMode === 'followers' ? 'Hakuna followers bado.' : 'Hajafuata mtu yeyote bado.'}
      </p>`;
      return;
    }

    bodyEl.innerHTML = activeIds.map(uid => {
      const person = resolveKnownUser(uid);
      const initial = (person.name || 'U').trim().charAt(0).toUpperCase();
      const isMe = uid === savedProfile?.id;
      const followedByMe = isFollowingUser(uid);

      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,0.06);">
          <div class="fl-open-person" data-uid="${escapeHTML(uid)}" style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;cursor:pointer;">
            <div class="mini-avatar" style="flex-shrink:0;">${escapeHTML(initial)}</div>
            <div style="min-width:0;">
              <strong style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(person.name)}</strong>
              <small style="opacity:0.7;font-size:11.5px;">${escapeHTML(person.handle || '')}</small>
            </div>
          </div>
          ${!isMe ? `
            <button type="button" class="fl-row-follow-btn ${followedByMe ? 'fb-pro-btn-secondary' : 'fb-pro-btn-primary'}" data-uid="${escapeHTML(uid)}" style="padding:6px 12px;font-size:12px;border-radius:999px;white-space:nowrap;">
              ${followedByMe ? 'Following' : 'Follow'}
            </button>
          ` : `<span style="font-size:11.5px;opacity:0.65;">Wewe</span>`}
        </div>
      `;
    }).join('');

    bodyEl.querySelectorAll('.fl-open-person[data-uid]').forEach(el => {
      el.addEventListener('click', () => {
        const modal = ensureFollowListModal();
        modal.hidden = true;
        modal.style.display = 'none';
        window.openUserProfile(el.dataset.uid);
      });
    });

    bodyEl.querySelectorAll('.fl-row-follow-btn[data-uid]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const person = resolveKnownUser(btn.dataset.uid);
        toggleFollowUser(person);
        renderFollowListBody();
      });
    });
  }

  function openFollowListModal(targetId, targetName, initialTab = 'followers') {
    if (!targetId) return;
    currentFlTargetId = targetId;
    currentFlTargetName = targetName || 'Mtumiaji';
    currentFlMode = initialTab === 'following' ? 'following' : 'followers';

    const modal = ensureFollowListModal();
    document.getElementById('fl-tab-followers')?.addEventListener('click', () => {
      currentFlMode = 'followers';
      renderFollowListBody();
    }, { once: true });
    document.getElementById('fl-tab-following')?.addEventListener('click', () => {
      currentFlMode = 'following';
      renderFollowListBody();
    }, { once: true });

    renderFollowListBody();
    modal.hidden = false;
    modal.style.display = 'flex';
  }

  function ensureOtherUserProfileModal() {
    let modal = document.getElementById('shaima-other-user-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'shaima-other-user-modal';
    modal.hidden = true;
    modal.style.cssText = `
      position: fixed; inset: 0; z-index: 10030; background: #090b10; color: #fff;
      display: none; flex-direction: column; width: 100vw; max-width: 100%; height: 100dvh; overflow-y: auto; box-sizing: border-box;
    `;
    modal.innerHTML = `<div id="other-user-profile-mount" style="width:100%;box-sizing:border-box;"></div>`;
    document.body.appendChild(modal);
    return modal;
  }

  let activeViewingOtherUser = null;

  function renderOtherUserProfileModal(person) {
    if (!person) return;
    activeViewingOtherUser = person;
    const modal = ensureOtherUserProfileModal();
    const mount = document.getElementById('other-user-profile-mount');
    if (!mount) return;

    const followersCount = getFollowerIds(person.id).length;
    const followingCount = getFollowingIds(person.id).length;
    const followedByMe = isFollowingUser(person.id);
    const isMe = person.id === savedProfile?.id;

    const userPosts = savedPosts.filter(p =>
      (p.ownerId && p.ownerId === person.id) ||
      ((p.author || '').trim().toLowerCase() === (person.name || '').trim().toLowerCase())
    );
    const userVideos = userPosts.filter(p => Boolean(p.video));
    const totalViews = userPosts.reduce((sum, p) => sum + Number(p.views || 0), 0);

    const initial = (person.name || 'U').trim().charAt(0).toUpperCase();
    const media = person.media || defaultProfileMedia();

    const coverHtml = media.cover
      ? `<img src="${media.cover}" alt="Cover" class="fb-pro-cover-img">`
      : '';
    const avatarHtml = media.avatar
      ? `<img src="${media.avatar}" alt="${escapeHTML(person.name)}">`
      : escapeHTML(initial);

    const postsHtml = userPosts.length
      ? userPosts.map(p => `
          <article class="vibe-post" style="margin-bottom:10px;">
            <div class="post-head">
              <div class="author-info">
                <div class="mini-avatar">${escapeHTML(initial)}</div>
                <div>
                  <strong>${escapeHTML(person.name)} <span class="badge-check">✔</span></strong>
                  <small>${escapeHTML(p.time || 'Sasa hivi')}</small>
                </div>
              </div>
            </div>
            ${p.text ? `<p class="post-body">${escapeHTML(p.text)}</p>` : ''}
            ${p.image ? `<img src="${p.image}" alt="Post" class="post-uploaded-img" data-full-src="${p.image}" style="width:100%;max-height:320px;object-fit:cover;border-radius:12px;margin-top:8px;cursor:pointer;">` : ''}
            ${p.video ? `<div class="fs-reel-tile" data-post-id="${escapeHTML(p.id)}" data-video-src="${escapeHTML(p.video)}" style="margin-top:8px;padding:14px;border-radius:12px;background:#141824;text-align:center;cursor:pointer;">▶ Gusa kucheza Reel</div>` : ''}
          </article>
        `).join('')
      : `<p style="opacity:0.7;font-size:13px;text-align:center;padding:20px 8px;">Hakuna machapisho bado.</p>`;

    mount.innerHTML = `
      <div class="fb-pro-wrap" style="padding-bottom:40px;">
        <div class="fb-pro-cover">
          ${coverHtml}
          <div class="fb-pro-cover-top-actions">
            <button type="button" class="fb-pro-circle-btn" id="other-pro-back-btn" aria-label="Rudi">←</button>
            <span style="font-size:13px;font-weight:700;background:rgba(0,0,0,0.55);padding:5px 11px;border-radius:999px;">${escapeHTML(person.handle || '')}</span>
          </div>
        </div>

        <div class="fb-pro-avatar-zone">
          <div class="fb-pro-avatar-ring">
            <div class="fb-pro-avatar-inner">${avatarHtml}</div>
          </div>
        </div>

        <div class="fb-pro-identity">
          <h2 class="fb-pro-name">${escapeHTML(person.name)} <span class="badge-check">✔</span></h2>
          <div class="fb-pro-stats">
            <button type="button" class="fl-trigger-btn" data-fl-uid="${escapeHTML(person.id)}" data-fl-name="${escapeHTML(person.name)}" data-fl-tab="followers" style="background:none;border:none;color:inherit;font:inherit;padding:0;cursor:pointer;">
              <strong id="other-followers-num">${followersCount}</strong> Followers
            </button>
            •
            <button type="button" class="fl-trigger-btn" data-fl-uid="${escapeHTML(person.id)}" data-fl-name="${escapeHTML(person.name)}" data-fl-tab="following" style="background:none;border:none;color:inherit;font:inherit;padding:0;cursor:pointer;">
              <strong id="other-following-num">${followingCount}</strong> Following
            </button>
          </div>
          <div class="fb-pro-stats" style="margin-top:4px;opacity:0.85;">
            <strong>${userPosts.length}</strong> posts • <strong>${userVideos.length}</strong> reels • <strong>${totalViews}</strong> views
          </div>
          <div class="fb-pro-bio-line">
            💼 ${escapeHTML(media.category || 'Creator')} • 📍 ${escapeHTML(media.currentLocation || 'Tanzania')}<br>
            ${escapeHTML(person.bio || 'Karibu SHAIMA BOOK ✨')}
          </div>
        </div>

        <div class="fb-pro-cta-row">
          ${!isMe ? `
            <button type="button" class="${followedByMe ? 'fb-pro-btn-secondary' : 'fb-pro-btn-primary'}" id="other-pro-follow-btn">
              ${followedByMe ? '✓ Following' : '+ Follow'}
            </button>
          ` : `
            <button type="button" class="fb-pro-btn-secondary" id="other-pro-my-fl-btn">👥 Followers & Following Yangu</button>
          `}
          <button type="button" class="fb-pro-btn-secondary" id="other-pro-msg-btn">💬 Message</button>
        </div>

        <div class="fb-pro-posts-zone" style="padding:0 16px;">
          ${postsHtml}
        </div>
      </div>
    `;

    hydrateVideoPosters(mount);
    modal.hidden = false;
    modal.style.display = 'flex';

    document.getElementById('other-pro-back-btn')?.addEventListener('click', () => {
      modal.hidden = true;
      modal.style.display = 'none';
      activeViewingOtherUser = null;
    });

    document.getElementById('other-pro-follow-btn')?.addEventListener('click', () => {
      toggleFollowUser(person);
      renderOtherUserProfileModal(person);
    });

    document.getElementById('other-pro-my-fl-btn')?.addEventListener('click', () => {
      openFollowListModal(person.id, person.name, 'followers');
    });

    document.getElementById('other-pro-msg-btn')?.addEventListener('click', () => {
      modal.hidden = true;
      modal.style.display = 'none';
      activeViewingOtherUser = null;
      switchPage('page-sms');
      openThreadPanel(null);
      const recInp = document.getElementById('chat-recipient-input');
      if (recInp) recInp.value = person.name;
    });

    mount.querySelectorAll('.fl-trigger-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openFollowListModal(btn.dataset.flUid, btn.dataset.flName, btn.dataset.flTab || 'followers');
      });
    });

    mount.querySelectorAll('.fs-reel-tile[data-video-src]').forEach(tile => {
      tile.addEventListener('click', () => {
        const linked = savedPosts.find(p => p.id === tile.dataset.postId) || null;
        playVideoFullScreen(tile.dataset.videoSrc, linked);
      });
    });
  }

  window.openUserProfile = function (nameOrId) {
    const person = resolveKnownUser(nameOrId);
    if (!person) return;
    if (person.id === savedProfile?.id) {
      const m = document.getElementById('shaima-other-user-modal');
      if (m) { m.hidden = true; m.style.display = 'none'; }
      switchPage('page-profile');
      injectFollowBarIntoOwnProfile();
      return;
    }
    renderOtherUserProfileModal(person);
  };

  function injectFollowBarIntoOwnProfile() {
    const profilePage = document.getElementById('page-profile');
    if (!profilePage || !savedProfile?.id) return;
    const statsEl = profilePage.querySelector('.fb-pro-stats');
    if (!statsEl) return;

    const followersCount = getFollowerIds(savedProfile.id).length;
    const followingCount = getFollowingIds(savedProfile.id).length;

    let bar = document.getElementById('own-profile-follow-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'own-profile-follow-bar';
      bar.style.cssText = 'display:flex;align-items:center;gap:14px;margin-top:6px;font-size:13px;';
      statsEl.insertAdjacentElement('afterend', bar);
    }

    bar.innerHTML = `
      <button type="button" class="fl-trigger-btn" data-fl-uid="${escapeHTML(savedProfile.id)}" data-fl-name="${escapeHTML(savedProfile.name)}" data-fl-tab="followers" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#fff;border-radius:999px;padding:4px 11px;font-size:12.5px;cursor:pointer;">
        <strong id="my-followers-count">${followersCount}</strong> Followers
      </button>
      <button type="button" class="fl-trigger-btn" data-fl-uid="${escapeHTML(savedProfile.id)}" data-fl-name="${escapeHTML(savedProfile.name)}" data-fl-tab="following" style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);color:#fff;border-radius:999px;padding:4px 11px;font-size:12.5px;cursor:pointer;">
        <strong id="my-following-count">${followingCount}</strong> Following
      </button>
    `;

    bar.querySelectorAll('.fl-trigger-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        openFollowListModal(btn.dataset.flUid, btn.dataset.flName, btn.dataset.flTab || 'followers');
      });
    });
  }

  function refreshAllFollowDisplays() {
    injectFollowBarIntoOwnProfile();
    if (activeViewingOtherUser) {
      renderOtherUserProfileModal(activeViewingOtherUser);
    }
    const flModal = document.getElementById('shaima-follow-list-modal');
    if (flModal && !flModal.hidden) {
      renderFollowListBody();
    }
  }

  document.addEventListener('click', (e) => {
    const authorStrong = e.target.closest('.vibe-post .author-info strong');
    if (authorStrong) {
      const card = authorStrong.closest('.vibe-post');
      const postObj = savedPosts.find(p => p.id === card?.dataset.postId);
      const targetKey = postObj?.ownerId || postObj?.author || authorStrong.textContent.replace('✔', '').trim();
      if (targetKey) {
        e.stopPropagation();
        window.openUserProfile(targetKey);
      }
    }
  });

  // =========================================================================
  // 12D. KIPIMA MUDA KINACHOONEKANA NA KUHESABU (24H LIVE COUNTDOWN)
  // =========================================================================
  (() => {
    const DAY_MS = 24 * 60 * 60 * 1000;
    let countdownTimer = null;

    function formatRemaining(msLeft) {
      const safe = Math.max(0, msLeft);
      const totalSec = Math.floor(safe / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const pad = (n) => String(n).padStart(2, '0');
      return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
    }

    function getOrCreateTimerBadge() {
      let badge = document.getElementById('shaima-story-live-countdown');
      if (badge) return badge;

      const viewerModal = document.getElementById('story-viewer-modal');
      if (!viewerModal) return null;

      badge = document.createElement('div');
      badge.id = 'shaima-story-live-countdown';
      badge.style.cssText =
        'margin-top:4px;font-size:11.5px;font-weight:700;color:#d4ff00;letter-spacing:0.3px;';

      const timeEl = document.getElementById('story-viewer-time');
      if (timeEl && timeEl.parentElement) {
        timeEl.insertAdjacentElement('afterend', badge);
      } else {
        const headerBox = viewerModal.querySelector('[class*="header"], [class*="top"], [class*="author"]');
        if (headerBox) headerBox.appendChild(badge);
        else viewerModal.appendChild(badge);
      }

      return badge;
    }

    function ensureStoryHasExpiry(storyObj) {
      if (!storyObj) return null;
      const now = Date.now();
      if (typeof storyObj.expiresAt !== 'number' || storyObj.expiresAt <= now - DAY_MS * 30) {
        const base = typeof storyObj.createdAt === 'number' ? storyObj.createdAt : now;
        storyObj.createdAt = base;
        storyObj.expiresAt = base + DAY_MS;
        saveStoriesToStorage();
      }
      return storyObj;
    }

    function stopLiveCountdown() {
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
    }

    function startLiveCountdownForStory(storyObj) {
      stopLiveCountdown();
      const badge = getOrCreateTimerBadge();
      if (!badge || !storyObj) return;

      ensureStoryHasExpiry(storyObj);

      const tick = () => {
        const left = (storyObj.expiresAt || 0) - Date.now();
        badge.textContent = `⏳ ${formatRemaining(left)} / 24h`;

        if (left <= 0) {
          stopLiveCountdown();
          savedStories = savedStories.filter((s) => s.id !== storyObj.id);
          saveStoriesToStorage();
          renderUserStories();
          closeStoryViewer();
        }
      };

      tick();
      countdownTimer = setInterval(tick, 1000);
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('.user-story-item')) {
        setTimeout(() => {
          const current =
            savedStories.find((s) => s.id === activeViewingStoryId) ||
            activeStoryQueue[activeStoryIndex] ||
            savedStories[0] ||
            null;

          if (current) startLiveCountdownForStory(current);
        }, 120);
      }

      if (e.target.closest('#btn-close-story-viewer, #close-story-viewer-backdrop')) {
        stopLiveCountdown();
      }
    });
  })();

  // =========================================================================
  // 15D. MUDA HALISI WA POST & STORY (KUANZIA 1 MIN NA KUENDELEA)
  // =========================================================================
  (() => {
    function ensureCreatedAtStamp(item) {
      if (!item) return Date.now();
      if (typeof item.createdAt === 'number' && !Number.isNaN(item.createdAt)) {
        return item.createdAt;
      }
      if (typeof item.expiresAt === 'number' && !Number.isNaN(item.expiresAt)) {
        item.createdAt = item.expiresAt - 24 * 60 * 60 * 1000;
        return item.createdAt;
      }
      item.createdAt = Date.now();
      return item.createdAt;
    }

    function formatLiveElapsedTime(createdAtMs) {
      const diffSec = Math.max(0, Math.floor((Date.now() - createdAtMs) / 1000));
      if (diffSec < 60) return 'Now';

      const mins = Math.floor(diffSec / 60);
      if (mins < 60) {
        return mins === 1 ? '1 min' : `${mins} min`;
      }

      const hrs = Math.floor(mins / 60);
      if (hrs < 24) {
        return hrs === 1 ? '1 hr' : `${hrs} hrs`;
      }

      const days = Math.floor(hrs / 24);
      return days === 1 ? '1 day' : `${days} days`;
    }

    function refreshAllTimestamps() {
      let changed = false;

      savedPosts.forEach((p) => {
        const hadStamp = typeof p.createdAt === 'number';
        const ts = ensureCreatedAtStamp(p);
        if (!hadStamp) changed = true;

        const formatted = formatLiveElapsedTime(ts);
        p.time = formatted;

        const card = document.querySelector(`.vibe-post[data-post-id="${p.id}"]`);
        const timeNode = card?.querySelector('.post-head small');
        if (timeNode && timeNode.textContent !== formatted) {
          timeNode.textContent = formatted;
        }
      });
      if (changed) savePostsToStorage();

      let storyChanged = false;
      savedStories.forEach((s) => {
        const hadStamp = typeof s.createdAt === 'number';
        const ts = ensureCreatedAtStamp(s);
        if (!hadStamp) storyChanged = true;
        s.time = formatLiveElapsedTime(ts);
      });
      if (storyChanged) saveStoriesToStorage();

      if (activeViewingStoryId) {
        const currentStory = savedStories.find((s) => s.id === activeViewingStoryId);
        const viewerTimeEl = document.getElementById('story-viewer-time');
        if (currentStory && viewerTimeEl) {
          viewerTimeEl.textContent = formatLiveElapsedTime(ensureCreatedAtStamp(currentStory));
        }
      }
    }

    refreshAllTimestamps();
    setInterval(refreshAllTimestamps, 30 * 1000);
  })();

  // =========================================================================
  // 12E. STORY AUTO-PLAY, PROGRESS BAR & AUTO-NEXT STATUS
  // =========================================================================
  (() => {
    const STORY_SLIDE_MS = 10000;
    let advanceTimer = null;
    let progressRaf = null;
    let slideStartTs = 0;
    let slideDurationMs = STORY_SLIDE_MS;

    function getOrCreateProgressBar() {
      let wrap = document.getElementById('shaima-story-progress-wrap');
      if (wrap) return wrap;

      const modal = document.getElementById('story-viewer-modal');
      if (!modal) return null;

      wrap = document.createElement('div');
      wrap.id = 'shaima-story-progress-wrap';
      wrap.style.cssText =
        'position:fixed;top:0;left:0;right:0;z-index:10060;height:4px;background:rgba(255,255,255,0.2);pointer-events:none;';

      const fill = document.createElement('div');
      fill.id = 'shaima-story-progress-fill';
      fill.style.cssText =
        'height:100%;width:0%;background:#d4ff00;transition:none;';

      wrap.appendChild(fill);
      modal.appendChild(wrap);
      return wrap;
    }

    function clearAutoAdvance() {
      if (advanceTimer) {
        clearTimeout(advanceTimer);
        advanceTimer = null;
      }
      if (progressRaf) {
        cancelAnimationFrame(progressRaf);
        progressRaf = null;
      }
      const fill = document.getElementById('shaima-story-progress-fill');
      if (fill) fill.style.width = '0%';
    }

    function buildFullStoriesQueue(startStoryObj) {
      if (!savedStories.length) return [];
      const now = Date.now();
      const alive = savedStories.filter(s => s && (typeof s.expiresAt !== 'number' || s.expiresAt > now));
      if (!alive.length) return [];

      const ordered = [];
      const seenIds = new Set();

      if (startStoryObj && startStoryObj.id) {
        const ownerKey = startStoryObj.ownerId || startStoryObj.author || '';
        alive
          .filter(s => (s.ownerId || s.author || '') === ownerKey)
          .forEach(s => {
            if (!seenIds.has(s.id)) {
              seenIds.add(s.id);
              ordered.push(s);
            }
          });
      }

      alive.forEach(s => {
        if (!seenIds.has(s.id)) {
          seenIds.add(s.id);
          ordered.push(s);
        }
      });

      return ordered;
    }

    function goToNextStatusOrClose() {
      clearAutoAdvance();

      if (!activeStoryQueue.length) {
        closeStoryViewer();
        return;
      }

      const nextIdx = activeStoryIndex + 1;
      if (nextIdx < activeStoryQueue.length) {
        activeStoryIndex = nextIdx;
        showStoryAtIndex(nextIdx);
        startSlideTimerForCurrentStory();
      } else {
        closeStoryViewer();
      }
    }

    function startSlideTimerForCurrentStory() {
      clearAutoAdvance();
      getOrCreateProgressBar();

      const currentStory =
        activeStoryQueue[activeStoryIndex] ||
        savedStories.find(s => s.id === activeViewingStoryId) ||
        null;

      if (!currentStory) return;

      if (typeof currentStory.expiresAt === 'number' && currentStory.expiresAt <= Date.now()) {
        savedStories = savedStories.filter(s => s.id !== currentStory.id);
        saveStoriesToStorage();
        renderUserStories();
        goToNextStatusOrClose();
        return;
      }

      slideDurationMs = STORY_SLIDE_MS;
      const stageVid = document.querySelector('#story-viewer-stage video');
      if (stageVid) {
        const applyVidDur = () => {
          if (stageVid.duration && isFinite(stageVid.duration) && stageVid.duration > 1) {
            slideDurationMs = Math.min(Math.round(stageVid.duration * 1000), 30000);
            resetAndRunTimer();
          }
        };
        if (stageVid.readyState >= 1) applyVidDur();
        stageVid.addEventListener('loadedmetadata', applyVidDur, { once: true });
      }

      function resetAndRunTimer() {
        if (advanceTimer) clearTimeout(advanceTimer);
        if (progressRaf) cancelAnimationFrame(progressRaf);

        slideStartTs = performance.now();
        const fill = document.getElementById('shaima-story-progress-fill');

        const stepBar = (nowTs) => {
          const pct = Math.min(100, ((nowTs - slideStartTs) / slideDurationMs) * 100);
          if (fill) fill.style.width = `${pct}%`;
          if (pct < 100) {
            progressRaf = requestAnimationFrame(stepBar);
          }
        };

        progressRaf = requestAnimationFrame(stepBar);
        advanceTimer = setTimeout(goToNextStatusOrClose, slideDurationMs);
      }

      resetAndRunTimer();
    }

    document.addEventListener('click', (e) => {
      if (e.target.closest('.user-story-item')) {
        setTimeout(() => {
          const clickedStory =
            activeStoryQueue[0] ||
            savedStories.find(s => s.id === activeViewingStoryId) ||
            null;

          if (clickedStory) {
            activeStoryQueue = buildFullStoriesQueue(clickedStory);
            activeStoryIndex = Math.max(0, activeStoryQueue.findIndex(s => s.id === clickedStory.id));
          }
          startSlideTimerForCurrentStory();
        }, 140);
      }

      if (e.target.closest('#btn-close-story-viewer, #close-story-viewer-backdrop')) {
        clearAutoAdvance();
      }
    });
  })();

  // =========================================================================
  // 15E. SHAIMA OFFICIAL PAGE — MATANGAZO YANAYOONEKANA KWA KILA MTU
  // =========================================================================
  (() => {
    const SHAIMA_ADS_KEY = 'shaima_official_page_ads_v1';
    const OFFICIAL_PAGE_META = {
      id: 'shaima_official_page',
      name: 'SHAIMA BOOK Official',
      handle: '@shaimabook',
      badge: '✔'
    };

    let officialAds = [];
    try {
      officialAds = JSON.parse(localStorage.getItem(SHAIMA_ADS_KEY) || '[]');
    } catch (_) {
      officialAds = [];
    }
    if (!Array.isArray(officialAds)) officialAds = [];

    if (!officialAds.length) {
      officialAds = [
        {
          id: 'ad_shaima_welcome_1',
          author: OFFICIAL_PAGE_META.name,
          handle: OFFICIAL_PAGE_META.handle,
          title: 'Tangazo Rasmi la SHAIMA BOOK',
          text: 'Karibu SHAIMA BOOK — Your World. Your Vibe. Pakia post, story ya masaa 24, au muziki wako kupitia SHAIMA Music Library!',
          image: '',
          video: '',
          ctaText: 'Jifunze Zaidi',
          createdAt: Date.now()
        }
      ];
      try { localStorage.setItem(SHAIMA_ADS_KEY, JSON.stringify(officialAds)); } catch (_) {}
    }

    function saveOfficialAds() {
      try { localStorage.setItem(SHAIMA_ADS_KEY, JSON.stringify(officialAds)); } catch (_) {}
    }

    function ensureAdComposerModal() {
      let modal = document.getElementById('shaima-official-ad-modal');
      if (modal) return modal;

      modal = document.createElement('div');
      modal.id = 'shaima-official-ad-modal';
      modal.hidden = true;
      modal.style.cssText =
        'position:fixed;inset:0;z-index:10070;background:rgba(3,5,10,0.88);display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';

      modal.innerHTML = `
        <div style="width:100%;max-width:440px;background:#121722;color:#fff;border:1px solid rgba(212,255,0,0.35);border-radius:18px;padding:16px;box-sizing:border-box;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <strong style="font-size:15px;">📢 Chapisha Tangazo — SHAIMA Page</strong>
            <button type="button" id="shaima-ad-modal-close" style="background:rgba(255,255,255,0.12);color:#fff;border:none;border-radius:999px;padding:5px 11px;cursor:pointer;">✕</button>
          </div>
          <p style="font-size:12px;opacity:0.8;margin:0 0 10px;">
            Tangazo hili litapostiwa kupitia <strong>SHAIMA BOOK Official</strong> bila kuzuiwa na litaonekana kwa kila mtu.
          </p>
          <textarea id="shaima-ad-text-inp" rows="3" placeholder="Andika ujumbe wa tangazo la Shaima Page..." style="width:100%;box-sizing:border-box;padding:10px;border-radius:12px;background:#0b0e15;color:#fff;border:1px solid rgba(255,255,255,0.16);margin-bottom:10px;font-size:13px;"></textarea>
          <label style="display:block;font-size:12px;opacity:0.85;margin-bottom:5px;">🖼️ Picha ya Tangazo (Hiari)</label>
          <input type="file" id="shaima-ad-img-inp" accept="image/*" style="width:100%;font-size:12px;margin-bottom:12px;color:#cbd5e1;">
          <button type="button" id="shaima-ad-publish-btn" style="width:100%;padding:11px;border:none;border-radius:12px;background:#d4ff00;color:#090a0d;font-weight:700;font-size:13.5px;cursor:pointer;">
            🚀 Post Tangazo la Shaima Page
          </button>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById('shaima-ad-modal-close')?.addEventListener('click', () => {
        modal.hidden = true;
        modal.style.display = 'none';
      });

      document.getElementById('shaima-ad-publish-btn')?.addEventListener('click', () => {
        const txt = (document.getElementById('shaima-ad-text-inp')?.value || '').trim();
        const fileInp = document.getElementById('shaima-ad-img-inp');
        const file = fileInp?.files && fileInp.files[0];

        const pushAd = (imgUrl) => {
          if (!txt && !imgUrl) {
            alert('Andika ujumbe wa tangazo au chagua picha kwanza.');
            return;
          }
          officialAds.unshift({
            id: 'ad_' + Date.now(),
            author: OFFICIAL_PAGE_META.name,
            handle: OFFICIAL_PAGE_META.handle,
            title: 'Tangazo Rasmi • SHAIMA Page',
            text: txt || 'Tangazo Rasmi la SHAIMA BOOK',
            image: imgUrl || '',
            video: '',
            ctaText: 'Jifunze Zaidi',
            createdAt: Date.now()
          });
          saveOfficialAds();
          renderForcedShaimaAdsBanner();

          if (document.getElementById('shaima-ad-text-inp')) document.getElementById('shaima-ad-text-inp').value = '';
          if (fileInp) fileInp.value = '';
          modal.hidden = true;
          modal.style.display = 'none';
        };

        if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => pushAd(ev.target.result || '');
          reader.readAsDataURL(file);
        } else {
          pushAd('');
        }
      });

      return modal;
    }

    function openAdComposerModal() {
      const modal = ensureAdComposerModal();
      modal.hidden = false;
      modal.style.display = 'flex';
      setTimeout(() => document.getElementById('shaima-ad-text-inp')?.focus(), 50);
    }

    function renderForcedShaimaAdsBanner() {
      if (!feedList || !feedList.parentElement) return;

      let container = document.getElementById('shaima-forced-ads-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'shaima-forced-ads-container';
        container.style.cssText = 'margin-bottom:12px;';
        feedList.parentElement.insertBefore(container, feedList);
      }

      if (!document.getElementById('shaima-post-official-ad-btn')) {
        const homePage = document.getElementById('page-home');
        const headings = homePage ? Array.from(homePage.querySelectorAll('h2, h3, strong')) : [];
        const targetHeading = headings.find(h => (h.textContent || '').includes('Machapisho ya hivi karibuni'));
        if (targetHeading && targetHeading.parentElement) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'shaima-post-official-ad-btn';
          btn.textContent = '📢 Post Tangazo';
          btn.style.cssText =
            'margin-left:auto;background:#d4ff00;color:#090a0d;border:none;border-radius:999px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer;';
          targetHeading.parentElement.style.display = 'flex';
          targetHeading.parentElement.style.alignItems = 'center';
          targetHeading.parentElement.style.justifyContent = 'space-between';
          targetHeading.parentElement.style.gap = '8px';
          targetHeading.parentElement.appendChild(btn);
          btn.addEventListener('click', openAdComposerModal);
        }
      }

      if (!officialAds.length) {
        container.innerHTML = '';
        return;
      }

      container.innerHTML = officialAds
        .map((ad, idx) => `
          <article class="vibe-post shaima-official-ad-card" data-ad-id="${escapeHTML(ad.id)}" style="border:1px solid rgba(212,255,0,0.45);background:linear-gradient(145deg,rgba(23,105,255,0.12),rgba(18,23,34,0.96));margin-bottom:10px;position:relative;">
            <div class="post-head" style="justify-content:space-between;">
              <div class="author-info">
                <div class="mini-avatar" style="background:linear-gradient(135deg,#1769ff,#d4ff00);color:#090a0d;font-weight:800;">S</div>
                <div>
                  <strong>${escapeHTML(ad.author || OFFICIAL_PAGE_META.name)} <span class="badge-check">✔</span></strong>
                  <small style="color:#d4ff00;font-weight:600;">📢 Tangazo Rasmi • Lazima Lionewe</small>
                </div>
              </div>
              ${officialAds.length > 1 || idx > 0 ? `<button type="button" class="ghost-btn shaima-del-ad-btn" data-del-ad="${escapeHTML(ad.id)}" title="Futa Tangazo" style="font-size:11.5px;padding:4px 8px;">🗑️ Futa</button>` : ''}
            </div>
            <p class="post-body" style="margin-top:8px;font-size:14px;">${escapeHTML(ad.text || '')}</p>
            ${ad.image ? `<img src="${ad.image}" alt="Tangazo la Shaima" class="post-uploaded-img" data-full-src="${ad.image}" style="width:100%;max-height:340px;object-fit:cover;border-radius:12px;margin-top:8px;cursor:pointer;">` : ''}
            <div class="post-tags" style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;">
              <span>#ShaimaOfficial #Tangazo</span>
              <span style="font-size:11.5px;color:#d4ff00;font-weight:700;">PINNED AD</span>
            </div>
          </article>
        `)
        .join('');

      container.querySelectorAll('.shaima-del-ad-btn[data-del-ad]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-del-ad');
          officialAds = officialAds.filter(a => a.id !== id);
          saveOfficialAds();
          renderForcedShaimaAdsBanner();
        });
      });
    }

    renderForcedShaimaAdsBanner();

    const feedObserver = new MutationObserver(() => {
      const container = document.getElementById('shaima-forced-ads-container');
      if (container && feedList && container.nextElementSibling !== feedList) {
        feedList.parentElement?.insertBefore(container, feedList);
      }
      if (!document.getElementById('shaima-forced-ads-container')) {
        renderForcedShaimaAdsBanner();
      }
    });

    const homePage = document.getElementById('page-home');
    if (homePage) {
      feedObserver.observe(homePage, { childList: true, subtree: true });
    }
  })();

  // =========================================================================
  // 16B. SHAIMA PAGE — NAFASI MOJA YA PIN & KUFUTWA AKAUNTI KWA KOSA LA 2
  // =========================================================================
  (() => {
    const PAGE_PIN_KEY = 'shaima_page_pin_strikes_v1';
    const WARN_TEXT = 'Onyo: Ukikosea mara mbili unatolewa kwenye app na akaunti yako kufutwa kabisa.';

    function getValidPagePins() {
      let customPin = '';
      try {
        customPin = (localStorage.getItem('shaima_admin_pin') || '').trim();
      } catch (_) {}
      const list = [customPin, '7788', '2025', '000123456789'].filter(Boolean);
      return Array.from(new Set(list));
    }

    function readStrikes() {
      try {
        const raw = JSON.parse(sessionStorage.getItem(PAGE_PIN_KEY) || '{}');
        return Number(raw?.wrongCount || 0);
      } catch (_) {
        return 0;
      }
    }

    function writeStrikes(count) {
      try {
        sessionStorage.setItem(PAGE_PIN_KEY, JSON.stringify({ wrongCount: count }));
      } catch (_) {}
    }

    function purgeCurrentAccountAndKickOut() {
      try {
        const targetId = String(savedProfile?.id || '').trim();
        const targetName = String(savedProfile?.name || '').trim().toLowerCase();

        usersList = usersList.filter((u) => {
          if (!u) return false;
          const uid = String(u.id || '').trim();
          const uname = String(u.name || '').trim().toLowerCase();
          if (targetId && uid === targetId) return false;
          if (targetName && uname === targetName) return false;
          return true;
        });
        saveUsersToStorage();

        if (targetId) {
          try { localStorage.removeItem(`shaima_profile_media_${targetId}`); } catch (_) {}
        }
        localStorage.removeItem('shaima_active_user');
        localStorage.removeItem('shaima_profile');
        localStorage.setItem('shaima_session_logged_in', 'false');
        sessionStorage.removeItem('shaima_admin_ok');
        sessionStorage.removeItem(PAGE_PIN_KEY);
      } catch (_) {}

      alert('Umekosea PIN mara mbili! Akaunti yako imefutwa kabisa na umetolewa kwenye app.');
      window.location.reload();
    }

    function openSinglePinModal(onSuccess) {
      let modal = document.getElementById('shaima-single-pin-modal');
      if (modal) modal.remove();

      modal = document.createElement('div');
      modal.id = 'shaima-single-pin-modal';
      modal.style.cssText =
        'position:fixed;inset:0;z-index:10095;background:rgba(2,6,15,0.92);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';

      const currentStrikes = readStrikes();

      modal.innerHTML = `
        <div style="width:100%;max-width:380px;background:#111726;color:#f8fafc;border:1px solid rgba(255,255,255,0.16);border-radius:18px;padding:18px;box-sizing:border-box;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
            <strong style="font-size:15px;">🔐 Uthibitisho wa SHAIMA Page</strong>
            <button type="button" id="sp-single-pin-cancel" style="background:rgba(255,255,255,0.12);color:#fff;border:none;border-radius:999px;padding:5px 11px;cursor:pointer;">✕</button>
          </div>

          <div style="background:rgba(220,38,38,0.16);border:1px solid rgba(248,113,113,0.45);color:#fca5a5;border-radius:12px;padding:10px;font-size:12px;font-weight:700;margin-bottom:12px;line-height:1.45;">
            ⚠️ ${WARN_TEXT}
          </div>

          <label style="display:block;font-size:12px;color:#cbd5e1;margin-bottom:6px;">
            Nafasi moja ya PIN (Makosa: ${currentStrikes}/2)
          </label>
          <input type="password" id="sp-single-pin-input" autocomplete="off" placeholder="Ingiza PIN ya SHAIMA Page..." style="width:100%;box-sizing:border-box;padding:11px 12px;border-radius:12px;background:#090d16;color:#fff;border:1px solid rgba(255,255,255,0.2);font-size:14px;margin-bottom:12px;">

          <button type="button" id="sp-single-pin-submit" style="width:100%;padding:11px;border:none;border-radius:12px;background:#d4ff00;color:#090a0d;font-weight:800;font-size:13.5px;cursor:pointer;">
            Thibitisha PIN
          </button>
        </div>
      `;

      document.body.appendChild(modal);

      const inputEl = document.getElementById('sp-single-pin-input');
      setTimeout(() => inputEl?.focus(), 50);

      const closeModal = () => modal.remove();

      document.getElementById('sp-single-pin-cancel')?.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      const verifyPin = () => {
        const val = String(inputEl?.value || '').trim();
        const validPins = getValidPagePins();

        if (validPins.includes(val)) {
          writeStrikes(0);
          try { sessionStorage.setItem('shaima_admin_ok', '1'); } catch (_) {}
          closeModal();
          if (typeof onSuccess === 'function') onSuccess();
          return;
        }

        const nextWrong = readStrikes() + 1;
        writeStrikes(nextWrong);

        if (nextWrong >= 2) {
          closeModal();
          purgeCurrentAccountAndKickOut();
        } else {
          alert(`PIN si sahihi (Kosa 1/2). ${WARN_TEXT}`);
          if (inputEl) {
            inputEl.value = '';
            inputEl.focus();
          }
          const lbl = modal.querySelector('label');
          if (lbl) lbl.textContent = `Nafasi moja ya PIN (Makosa: ${nextWrong}/2)`;
        }
      };

      document.getElementById('sp-single-pin-submit')?.addEventListener('click', verifyPin);
      inputEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          verifyPin();
        }
      });
    }

    document.addEventListener('click', (e) => {
      const protectedTrigger = e.target.closest('#shaima-post-official-ad-btn, #shaima-ad-publish-btn, .shaima-del-ad-btn');
      if (!protectedTrigger) return;

      try {
        if (sessionStorage.getItem('shaima_admin_ok') === '1') return;
      } catch (_) {}

      e.preventDefault();
      e.stopImmediatePropagation();

      openSinglePinModal(() => {
        protectedTrigger.click();
      });
    }, true);
  })();

  // =========================================================================
  // 16C. SEHEMU YA KUBADILI PASSWORD / PIN YA SHAIMA PAGE NDANI YA DASHBOARD
  // =========================================================================
  (() => {
    const PAGE_PIN_STORAGE = 'shaima_admin_pin';

    function readCurrentPagePin() {
      try {
        return String(localStorage.getItem(PAGE_PIN_STORAGE) || '').trim() || '7788';
      } catch (_) {
        return '7788';
      }
    }

    function saveNewPagePin(newPin) {
      try {
        localStorage.setItem(PAGE_PIN_STORAGE, String(newPin).trim());
        sessionStorage.removeItem('shaima_admin_ok');
      } catch (_) {}
    }

    function ensureChangePagePinBox() {
      const dashModal = document.getElementById('shaima-page-dashboard-modal');
      if (!dashModal) return;
      if (document.getElementById('shaima-change-page-pin-box')) return;

      const innerCard = dashModal.firstElementChild;
      if (!innerCard) return;

      const box = document.createElement('div');
      box.id = 'shaima-change-page-pin-box';
      box.style.cssText =
        'background:#131c2e;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:12px;margin-top:14px;margin-bottom:14px;';

      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <strong style="font-size:13.5px;">🔑 Badili Password / PIN ya SHAIMA Page</strong>
          <span style="font-size:11px;color:#94a3b8;">Ulinzi wa Page</span>
        </div>

        <input type="password" id="sp-current-pin-input" autocomplete="off" placeholder="Password / PIN ya sasa..." style="width:100%;box-sizing:border-box;padding:9px 11px;border-radius:11px;background:#0b101b;color:#fff;border:1px solid rgba(255,255,255,0.16);margin-bottom:8px;font-size:13px;">

        <input type="password" id="sp-new-pin-input" autocomplete="off" placeholder="Password / PIN mpya ya SHAIMA Page..." style="width:100%;box-sizing:border-box;padding:9px 11px;border-radius:11px;background:#0b101b;color:#fff;border:1px solid rgba(255,255,255,0.16);margin-bottom:10px;font-size:13px;">

        <button type="button" id="sp-save-new-pin-btn" style="width:100%;padding:10px;border:none;border-radius:11px;background:#38bdf8;color:#06101c;font-weight:800;font-size:13px;cursor:pointer;">
          Hifadhi Password Mpya ya Page
        </button>

        <div id="sp-pin-change-status" style="font-size:12px;margin-top:7px;min-height:16px;"></div>
      `;

      const listSection = document.getElementById('sp-dash-ads-list')?.parentElement;
      if (listSection && listSection.parentElement === innerCard) {
        innerCard.insertBefore(box, listSection);
      } else {
        innerCard.appendChild(box);
      }

      document.getElementById('sp-save-new-pin-btn')?.addEventListener('click', () => {
        const curInp = document.getElementById('sp-current-pin-input');
        const newInp = document.getElementById('sp-new-pin-input');
        const statusEl = document.getElementById('sp-pin-change-status');

        const curVal = String(curInp?.value || '').trim();
        const newVal = String(newInp?.value || '').trim();
        const activePin = readCurrentPagePin();

        if (!curVal || !newVal) {
          if (statusEl) {
            statusEl.style.color = '#fca5a5';
            statusEl.textContent = 'Weka password ya sasa na password mpya ya SHAIMA Page.';
          }
          return;
        }

        if (curVal !== activePin && curVal !== '7788' && curVal !== '2025') {
          if (statusEl) {
            statusEl.style.color = '#fca5a5';
            statusEl.textContent = 'Password / PIN ya sasa si sahihi.';
          }
          return;
        }

        if (newVal.length < 4) {
          if (statusEl) {
            statusEl.style.color = '#fca5a5';
            statusEl.textContent = 'Password mpya iwe na angalau herufi/tarakimu 4.';
          }
          return;
        }

        saveNewPagePin(newVal);
        if (curInp) curInp.value = '';
        if (newInp) newInp.value = '';

        if (statusEl) {
          statusEl.style.color = '#86efac';
          statusEl.textContent = '✅ Password / PIN mpya ya SHAIMA Page imehifadhiwa kikamilifu!';
        }
      });
    }

    const observer = new MutationObserver(() => {
      const m = document.getElementById('shaima-page-dashboard-modal');
      if (m && !m.hidden && m.style.display !== 'none') {
        ensureChangePagePinBox();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'hidden']
    });
  })();

  // =========================================================================
  // 16. SHAIMA MUSIC LIBRARY (INDEXEDDB) + ARTIST POSTING + ADMIN APPROVAL
  // =========================================================================
  (() => {
    const DB_NAME = 'shaima_music_db_v1';
    const STORE_NAME = 'songs';
    const ADMIN_PIN_KEY = 'shaima_music_admin_pin_v1';
    const PASSCODE_KEY = 'shaima_artist_passcodes_v1';
    const SONG_PRICE_KEY = 'shaima_song_price_v1';
    const DEFAULT_ADMIN_PIN = '000123456789';
    const DEFAULT_PASSCODES = ['SHAIMA2026', 'TRUST2026', 'CHIMALA100'];
    const DEFAULT_SONG_PRICE = 'TZS 5,000';
    const PAYMENT_PHONE = '0786494798';

    let mlTargetMode = 'library';
    let pickedAudioFile = null;
    let adminUnlocked = false;
    let dbPromise = null;

    function openMusicDB() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
          reject(new Error('IndexedDB haipatikani'));
          return;
        }
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbPromise;
    }

    async function dbGetAllSongs() {
      const db = await openMusicDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => reject(req.error);
      });
    }

    async function dbPutSong(songObj) {
      const db = await openMusicDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(songObj);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }

    async function dbDeleteSong(songId) {
      const db = await openMusicDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(songId);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }

    function getAdminPin() {
      const saved = (localStorage.getItem(ADMIN_PIN_KEY) || '').trim();
      return saved || DEFAULT_ADMIN_PIN;
    }

    function getPasscodes() {
      try {
        const parsed = JSON.parse(localStorage.getItem(PASSCODE_KEY) || 'null');
        if (Array.isArray(parsed) && parsed.length) return parsed;
      } catch (e) {}
      localStorage.setItem(PASSCODE_KEY, JSON.stringify(DEFAULT_PASSCODES));
      return [...DEFAULT_PASSCODES];
    }

    function savePasscodes(list) {
      localStorage.setItem(PASSCODE_KEY, JSON.stringify(list));
    }

    function getSongPrice() {
      return (localStorage.getItem(SONG_PRICE_KEY) || '').trim() || DEFAULT_SONG_PRICE;
    }

    function setSongPrice(val) {
      localStorage.setItem(SONG_PRICE_KEY, (val || '').trim() || DEFAULT_SONG_PRICE);
    }

    function blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result || '');
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      });
    }

    function readAudioDuration(audioSrc) {
      return new Promise((resolve) => {
        const a = new Audio();
        a.preload = 'metadata';
        a.src = audioSrc;
        a.onloadedmetadata = () => {
          const secs = Math.round(a.duration || 0);
          if (!secs || !isFinite(secs)) {
            resolve('Audio');
            return;
          }
          const m = Math.floor(secs / 60);
          const s = secs % 60;
          resolve(`${m}:${String(s).padStart(2, '0')}`);
        };
        a.onerror = () => resolve('Audio');
      });
    }

    function ensureMusicLibraryModal() {
      let modal = document.getElementById('shaima-music-library-modal');
      if (modal) return modal;

      modal = document.createElement('div');
      modal.id = 'shaima-music-library-modal';
      modal.style.cssText = `
        position: fixed; inset: 0; z-index: 10050; background: #07090f; color: #fff;
        display: none; flex-direction: column; width: 100vw; max-width: 100%;
        height: 100dvh; box-sizing: border-box;
      `;

      modal.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(13,16,24,0.98);border-bottom:1px solid rgba(255,255,255,0.1);flex-shrink:0;">
          <div>
            <strong style="font-size:15px;">🎵 SHAIMA Music Library</strong>
            <div style="font-size:11.5px;opacity:0.75;">Nyimbo zilizoidhinishwa na Admin</div>
          </div>
          <button type="button" id="ml-close-btn" style="background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.22);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer;">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:10px 14px;background:#0c0f17;border-bottom:1px solid rgba(255,255,255,0.08);flex-shrink:0;">
          <button type="button" class="ml-tab-btn active" data-ml-tab="approved" style="padding:8px 6px;border-radius:10px;border:1px solid #d4ff00;background:rgba(212,255,00,0.16);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">🎧 Nyimbo Zote</button>
          <button type="button" class="ml-tab-btn" data-ml-tab="artist" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">🎤 Post Wimbo</button>
          <button type="button" class="ml-tab-btn" data-ml-tab="admin" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,0.18);background:rgba(255,255,255,0.06);color:#fff;font-size:12px;font-weight:700;cursor:pointer;">🛡️ Admin (<span id="ml-pending-badge">0</span>)</button>
        </div>

        <div id="ml-panel-approved" style="flex:1;overflow-y:auto;padding:14px;">
          <input type="search" id="ml-search-input" placeholder="Tafuta jina la wimbo au msanii..." style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:10px 12px;font-size:13px;margin-bottom:12px;outline:none;">
          <div id="ml-approved-list"></div>
        </div>

        <div id="ml-panel-artist" style="display:none;flex:1;overflow-y:auto;padding:14px;">
          <div style="background:rgba(212,255,0,0.08);border:1px solid rgba(212,255,0,0.3);border-radius:14px;padding:12px;margin-bottom:14px;font-size:12.5px;line-height:1.5;">
            <strong style="color:#d4ff00;">💰 Gharama & Passcode ya Kupost Wimbo:</strong><br>
            1. Gharama ya kupost wimbo mmoja ni <strong id="ml-price-display">${escapeHTML(getSongPrice())}</strong>.<br>
            2. Lipa kwenda namba <strong>${PAYMENT_PHONE}</strong> kisha upate <strong>Passcode</strong> kutoka kwa Admin.<br>
            3. Ukishapost, Admin atakagua na kuidhinisha wimbo wako uonekane kwa watu wote.
          </div>

          <form id="ml-artist-upload-form" style="display:flex;flex-direction:column;gap:10px;">
            <input type="text" id="ml-song-title" placeholder="Jina la Wimbo (mf. Nakupenda)" required style="background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:12px;padding:11px 12px;font-size:13.5px;outline:none;">
            <input type="text" id="ml-song-artist" placeholder="Jina la Msanii" value="${escapeHTML(savedProfile.name || '')}" required style="background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:12px;padding:11px 12px;font-size:13.5px;outline:none;">
            <input type="text" id="ml-artist-phone" placeholder="Namba yako ya Simu iliyofanya malipo" value="${escapeHTML(savedProfile.phone || '')}" required style="background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:12px;padding:11px 12px;font-size:13.5px;outline:none;">
            <input type="text" id="ml-artist-passcode" placeholder="Weka Passcode ya Malipo (kutoka Admin)" required style="background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(212,255,0,0.4);border-radius:12px;padding:11px 12px;font-size:13.5px;outline:none;">

            <div style="border:1px dashed rgba(255,255,255,0.25);border-radius:12px;padding:12px;text-align:center;">
              <input type="file" id="ml-audio-file-input" accept="audio/*" hidden>
              <button type="button" id="ml-pick-audio-btn" style="background:rgba(255,255,255,0.14);color:#fff;border:1px solid rgba(255,255,255,0.24);border-radius:999px;padding:8px 14px;font-size:12.5px;font-weight:700;cursor:pointer;">📁 Chagua Faili la Audio (MP3 / M4A / WAV)</button>
              <div id="ml-picked-audio-name" style="font-size:12px;opacity:0.8;margin-top:6px;">Hakuna faili lililochaguliwa</div>
            </div>

            <button type="submit" id="ml-submit-song-btn" style="background:#d4ff00;color:#090a0d;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;cursor:pointer;">🚀 Tuma Wimbo kwa Ukaguzi wa Admin</button>
          </form>
        </div>

        <div id="ml-panel-admin" style="display:none;flex:1;overflow-y:auto;padding:14px;">
          <div id="ml-admin-lock-box" style="max-width:360px;margin:20px auto;text-align:center;">
            <p style="font-size:13px;opacity:0.85;margin-bottom:10px;">🔒 Sehemu ya Admin pekee. Ingiza PIN ya siri:</p>
            <input type="password" id="ml-admin-pin-input" placeholder="Ingiza PIN ya Admin" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.08);color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:11px;font-size:14px;margin-bottom:10px;text-align:center;">
            <button type="button" id="ml-admin-unlock-btn" style="width:100%;background:#d4ff00;color:#090a0d;border:none;border-radius:12px;padding:11px;font-size:13.5px;font-weight:800;cursor:pointer;">Fungua Admin Panel</button>
          </div>

          <div id="ml-admin-workspace" style="display:none;">
            <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:12px;margin-bottom:14px;">
              <strong style="font-size:13.5px;display:block;margin-bottom:8px;">⚙️ Mipangilio ya Malipo & Passcodes (Namba: ${PAYMENT_PHONE})</strong>
              <div style="display:flex;gap:8px;margin-bottom:10px;">
                <input type="text" id="ml-admin-price-input" value="${escapeHTML(getSongPrice())}" placeholder="Gharama (mf. TZS 5,000)" style="flex:1;background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:10px;padding:8px 10px;font-size:12.5px;">
                <button type="button" id="ml-admin-save-price-btn" style="background:#d4ff00;color:#090a0d;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;">Hifadhi Bei</button>
              </div>
              <div style="display:flex;gap:8px;margin-bottom:8px;">
                <input type="text" id="ml-admin-new-passcode" placeholder="Tengeneza Passcode mpya..." style="flex:1;background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:10px;padding:8px 10px;font-size:12.5px;">
                <button type="button" id="ml-admin-add-passcode-btn" style="background:#1769ff;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;">+ Ongeza</button>
              </div>
              <div id="ml-admin-passcodes-list" style="display:flex;flex-wrap:wrap;gap:6px;"></div>
            </div>

            <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:12px;margin-bottom:14px;">
              <strong style="font-size:13.5px;display:block;margin-bottom:8px;">🔐 Badili PIN ya Siri ya Admin</strong>
              <div style="display:flex;gap:8px;">
                <input type="password" id="ml-admin-new-pin-input" placeholder="Weka PIN mpya (angalau tarakimu 6)" style="flex:1;background:rgba(0,0,0,0.35);color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:10px;padding:8px 10px;font-size:12.5px;">
                <button type="button" id="ml-admin-change-pin-btn" style="background:#d4ff00;color:#090a0d;border:none;border-radius:10px;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;">Badili PIN</button>
              </div>
            </div>

            <h4 style="margin:0 0 8px;font-size:14px;color:#d4ff00;">⏳ Nyimbo Zinazosubiri Ruhusa (Pending)</h4>
            <div id="ml-admin-pending-list" style="margin-bottom:16px;"></div>

            <h4 style="margin:0 0 8px;font-size:14px;">✅ Nyimbo Zilizoidhinishwa (Approved)</h4>
            <div id="ml-admin-approved-list"></div>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      document.getElementById('ml-close-btn')?.addEventListener('click', () => {
        modal.style.display = 'none';
        modal.hidden = true;
      });

      modal.querySelectorAll('.ml-tab-btn[data-ml-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.mlTab;
          modal.querySelectorAll('.ml-tab-btn').forEach(b => {
            const active = b === btn;
            b.style.borderColor = active ? '#d4ff00' : 'rgba(255,255,255,0.18)';
            b.style.background = active ? 'rgba(212,255,0,0.16)' : 'rgba(255,255,255,0.06)';
          });
          document.getElementById('ml-panel-approved').style.display = tab === 'approved' ? 'block' : 'none';
          document.getElementById('ml-panel-artist').style.display = tab === 'artist' ? 'block' : 'none';
          document.getElementById('ml-panel-admin').style.display = tab === 'admin' ? 'block' : 'none';
          refreshMusicLibraryUI();
        });
      });

      document.getElementById('ml-search-input')?.addEventListener('input', refreshMusicLibraryUI);

      document.getElementById('ml-pick-audio-btn')?.addEventListener('click', () => {
        document.getElementById('ml-audio-file-input')?.click();
      });

      document.getElementById('ml-audio-file-input')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        const lbl = document.getElementById('ml-picked-audio-name');
        if (!f) {
          pickedAudioFile = null;
          if (lbl) lbl.textContent = 'Hakuna faili lililochaguliwa';
          return;
        }
        if (f.size > 25 * 1024 * 1024) {
          alert('Faili la wimbo ni kubwa sana (zaidi ya 25MB). Chagua faili dogo zaidi.');
          e.target.value = '';
          pickedAudioFile = null;
          return;
        }
        pickedAudioFile = f;
        if (lbl) lbl.textContent = `✅ ${f.name} (${(f.size / (1024 * 1024)).toFixed(1)} MB)`;
      });

      document.getElementById('ml-artist-upload-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = (document.getElementById('ml-song-title')?.value || '').trim();
        const artist = (document.getElementById('ml-song-artist')?.value || '').trim();
        const phone = (document.getElementById('ml-artist-phone')?.value || '').trim();
        const passcode = (document.getElementById('ml-artist-passcode')?.value || '').trim().toUpperCase();

        if (!title || !artist || !phone || !passcode) {
          alert('Jaza taarifa zote kwanza.');
          return;
        }
        if (!pickedAudioFile) {
          alert('Chagua faili la wimbo (audio) kwanza!');
          return;
        }

        const validCodes = getPasscodes().map(c => c.toUpperCase());
        if (!validCodes.includes(passcode)) {
          alert(`Passcode si sahihi! Lipia ${getSongPrice()} kwenda ${PAYMENT_PHONE} ili kupata Passcode halali kutoka kwa Admin.`);
          return;
        }

        const submitBtn = document.getElementById('ml-submit-song-btn');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = '⏳ Inapakia wimbo...';
        }

        try {
          const tempUrl = URL.createObjectURL(pickedAudioFile);
          const durationLabel = await readAudioDuration(tempUrl);
          URL.revokeObjectURL(tempUrl);

          const newSong = {
            id: `song_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            artist,
            uploaderId: savedProfile.id,
            uploaderPhone: phone,
            passcodeUsed: passcode,
            duration: durationLabel,
            status: 'pending',
            audioBlob: pickedAudioFile,
            createdAt: Date.now()
          };

          await dbPutSong(newSong);

          e.target.reset();
          pickedAudioFile = null;
          const lbl = document.getElementById('ml-picked-audio-name');
          if (lbl) lbl.textContent = 'Hakuna faili lililochaguliwa';

          alert('✅ Wimbo wako umetumwa! Unasubiri ruhusa ya Admin ili uonekane kwenye SHAIMA Music Library.');
          refreshMusicLibraryUI();
        } catch (err) {
          alert('Imeshindikana kuhifadhi wimbo. Jaribu tena.');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '🚀 Tuma Wimbo kwa Ukaguzi wa Admin';
          }
        }
      });

      document.getElementById('ml-admin-unlock-btn')?.addEventListener('click', () => {
        const pinVal = (document.getElementById('ml-admin-pin-input')?.value || '').trim();
        if (pinVal === getAdminPin()) {
          adminUnlocked = true;
          document.getElementById('ml-admin-lock-box').style.display = 'none';
          document.getElementById('ml-admin-workspace').style.display = 'block';
          refreshMusicLibraryUI();
        } else {
          alert('PIN ya Admin si sahihi!');
        }
      });

      document.getElementById('ml-admin-save-price-btn')?.addEventListener('click', () => {
        const val = document.getElementById('ml-admin-price-input')?.value || '';
        setSongPrice(val);
        const disp = document.getElementById('ml-price-display');
        if (disp) disp.textContent = getSongPrice();
        alert(`Gharama imesasishwa kuwa: ${getSongPrice()}`);
      });

      document.getElementById('ml-admin-add-passcode-btn')?.addEventListener('click', () => {
        const inp = document.getElementById('ml-admin-new-passcode');
        const code = (inp?.value || '').trim().toUpperCase();
        if (!code) return;
        const list = getPasscodes();
        if (!list.includes(code)) {
          list.unshift(code);
          savePasscodes(list);
        }
        if (inp) inp.value = '';
        refreshMusicLibraryUI();
      });

      document.getElementById('ml-admin-change-pin-btn')?.addEventListener('click', () => {
        const inp = document.getElementById('ml-admin-new-pin-input');
        const nextPin = (inp?.value || '').trim();
        if (nextPin.length < 6) {
          alert('PIN mpya lazima iwe na angalau tarakimu au herufi 6.');
          return;
        }
        localStorage.setItem(ADMIN_PIN_KEY, nextPin);
        if (inp) inp.value = '';
        alert('✅ PIN ya siri ya Admin imebadilishwa kikamilifu!');
      });

      return modal;
    }

    async function refreshMusicLibraryUI() {
      let allSongs = [];
      try {
        allSongs = await dbGetAllSongs();
      } catch (e) {
        allSongs = [];
      }

      allSongs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

      const approvedSongs = allSongs.filter(s => s.status === 'approved');
      const pendingSongs = allSongs.filter(s => s.status === 'pending');

      const badge = document.getElementById('ml-pending-badge');
      if (badge) badge.textContent = String(pendingSongs.length);

      const q = (document.getElementById('ml-search-input')?.value || '').trim().toLowerCase();
      const filteredApproved = approvedSongs.filter(s =>
        !q ||
        (s.title || '').toLowerCase().includes(q) ||
        (s.artist || '').toLowerCase().includes(q)
      );

      const approvedBox = document.getElementById('ml-approved-list');
      if (approvedBox) {
        approvedBox.innerHTML = filteredApproved.length
          ? filteredApproved.map(song => {
              const objUrl = song.audioBlob ? URL.createObjectURL(song.audioBlob) : '';
              return `
                <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:11px 12px;margin-bottom:10px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                    <div style="min-width:0;">
                      <strong style="display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🎵 ${escapeHTML(song.title)}</strong>
                      <small style="opacity:0.75;font-size:12px;">${escapeHTML(song.artist)} • ${escapeHTML(song.duration || 'Audio')}</small>
                    </div>
                    <button type="button" class="ml-use-song-btn" data-song-id="${escapeHTML(song.id)}" style="background:#d4ff00;color:#090a0d;border:none;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;cursor:pointer;flex-shrink:0;">
                      ${mlTargetMode === 'studio-photo' ? '+ Weka Kwenye Picha' : '+ Weka Kwenye Post'}
                    </button>
                  </div>
                  ${objUrl ? `<audio controls preload="none" src="${objUrl}" style="width:100%;height:34px;"></audio>` : ''}
                </div>
              `;
            }).join('')
          : `<p style="text-align:center;opacity:0.7;font-size:13px;padding:26px 10px;">Hakuna wimbo ulioidhinishwa bado. Wasanii wanaweza kupost kwenye tab ya <strong>🎤 Post Wimbo</strong>.</p>`;

        approvedBox.querySelectorAll('.ml-use-song-btn[data-song-id]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const song = approvedSongs.find(s => s.id === btn.dataset.songId);
            if (!song) return;

            let dataUrl = '';
            if (song.audioBlob) {
              try {
                dataUrl = await blobToDataUrl(song.audioBlob);
              } catch (e) {}
            }

            if (mlTargetMode === 'studio-photo') {
              window.setStudioSelectedTrack?.(`${song.artist} — ${song.title}`, dataUrl);
            } else {
              selectedPostSong = {
                id: song.id,
                title: song.title,
                artist: song.artist,
                duration: song.duration || 'Audio',
                audioUrl: dataUrl || (song.audioBlob ? URL.createObjectURL(song.audioBlob) : '')
              };
              updateSelectedSongBadge();
            }

            const modal = document.getElementById('shaima-music-library-modal');
            if (modal) {
              modal.style.display = 'none';
              modal.hidden = true;
            }
          });
        });
      }

      if (!adminUnlocked) return;

      const codesBox = document.getElementById('ml-admin-passcodes-list');
      if (codesBox) {
        const codes = getPasscodes();
        codesBox.innerHTML = codes.map(c => `
          <span style="display:inline-flex;align-items:center;gap:6px;background:rgba(212,255,0,0.15);border:1px solid rgba(212,255,0,0.35);color:#d4ff00;padding:4px 9px;border-radius:999px;font-size:11.5px;font-weight:700;">
            ${escapeHTML(c)}
            <button type="button" data-del-passcode="${escapeHTML(c)}" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:700;padding:0;">✕</button>
          </span>
        `).join('');

        codesBox.querySelectorAll('[data-del-passcode]').forEach(b => {
          b.addEventListener('click', () => {
            const next = getPasscodes().filter(x => x !== b.dataset.delPasscode);
            savePasscodes(next);
            refreshMusicLibraryUI();
          });
        });
      }

      const pendingBox = document.getElementById('ml-admin-pending-list');
      if (pendingBox) {
        pendingBox.innerHTML = pendingSongs.length
          ? pendingSongs.map(s => {
              const objUrl = s.audioBlob ? URL.createObjectURL(s.audioBlob) : '';
              return `
                <div style="background:rgba(255,193,7,0.08);border:1px solid rgba(255,193,7,0.35);border-radius:14px;padding:11px 12px;margin-bottom:10px;">
                  <strong style="display:block;font-size:13.5px;">🎵 ${escapeHTML(s.title)} — ${escapeHTML(s.artist)}</strong>
                  <small style="display:block;opacity:0.8;font-size:11.5px;margin-bottom:6px;">
                    Simu: ${escapeHTML(s.uploaderPhone || '-')} • Passcode: <strong>${escapeHTML(s.passcodeUsed || '-')}</strong>
                  </small>
                  ${objUrl ? `<audio controls preload="none" src="${objUrl}" style="width:100%;height:34px;margin-bottom:8px;"></audio>` : ''}
                  <div style="display:flex;gap:8px;">
                    <button type="button" data-approve-song="${escapeHTML(s.id)}" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:8px;font-size:12px;font-weight:700;cursor:pointer;">✅ Idhinisha (Approve)</button>
                    <button type="button" data-reject-song="${escapeHTML(s.id)}" style="flex:1;background:#ef4444;color:#fff;border:none;border-radius:10px;padding:8px;font-size:12px;font-weight:700;cursor:pointer;">🗑️ Kataa / Futa</button>
                  </div>
                </div>
              `;
            }).join('')
          : `<p style="opacity:0.7;font-size:12.5px;">Hakuna wimbo unaosubiri ruhusa.</p>`;

        pendingBox.querySelectorAll('[data-approve-song]').forEach(btn => {
          btn.addEventListener('click', async () => {
            const s = pendingSongs.find(x => x.id === btn.dataset.approveSong);
            if (!s) return;
            s.status = 'approved';
            await dbPutSong(s);
            refreshMusicLibraryUI();
          });
        });

        pendingBox.querySelectorAll('[data-reject-song]').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('Unataka kufuta wimbo huu?')) return;
            await dbDeleteSong(btn.dataset.rejectSong);
            refreshMusicLibraryUI();
          });
        });
      }

      const adminApprovedBox = document.getElementById('ml-admin-approved-list');
      if (adminApprovedBox) {
        adminApprovedBox.innerHTML = approvedSongs.length
          ? approvedSongs.map(s => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:9px 11px;margin-bottom:8px;">
                <div style="min-width:0;">
                  <strong style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(s.title)}</strong>
                  <small style="opacity:0.75;font-size:11.5px;">${escapeHTML(s.artist)}</small>
                </div>
                <button type="button" data-delete-approved="${escapeHTML(s.id)}" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 10px;font-size:11.5px;font-weight:700;cursor:pointer;">Futa</button>
              </div>
            `).join('')
          : `<p style="opacity:0.7;font-size:12.5px;">Hakuna nyimbo zilizoidhinishwa bado.</p>`;

        adminApprovedBox.querySelectorAll('[data-delete-approved]').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('Unataka kufuta wimbo huu kutoka SHAIMA Music Library?')) return;
            await dbDeleteSong(btn.dataset.deleteApproved);
            refreshMusicLibraryUI();
          });
        });
      }
    }

    function openMusicLibraryModal(mode = 'library') {
      mlTargetMode = mode;
      const modal = ensureMusicLibraryModal();
      modal.hidden = false;
      modal.style.display = 'flex';
      refreshMusicLibraryUI();
    }

    window.openShaimaMusicModal = openMusicLibraryModal;

    function injectMusicLibraryButtons() {
      const homeRow = document.querySelector('.composer-actions');
      if (homeRow && !document.getElementById('btn-open-music-library')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'btn-open-music-library';
        btn.className = 'ghost-btn';
        btn.innerHTML = '🎵 Muziki';
        btn.addEventListener('click', () => openMusicLibraryModal('library'));
        homeRow.appendChild(btn);
      }

      const modalRow = document.getElementById('modal-pick-reel')?.parentElement;
      if (modalRow && !document.getElementById('modal-open-music-library')) {
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.id = 'modal-open-music-library';
        mBtn.className = 'ghost-btn';
        mBtn.innerHTML = '🎵 Muziki';
        mBtn.addEventListener('click', () => openMusicLibraryModal('library'));
        modalRow.appendChild(mBtn);
      }

      const menuAnchor = document.getElementById('quick-create-page')?.parentElement;
      if (menuAnchor && !document.getElementById('menu-open-music-library')) {
        const sBtn = document.createElement('button');
        sBtn.type = 'button';
        sBtn.id = 'menu-open-music-library';
        sBtn.className = 'shaima-page-shortcut-chip';
        sBtn.style.marginTop = '8px';
        sBtn.innerHTML = '<span>🎵</span><span>SHAIMA Music Library & Artist Upload</span>';
        sBtn.addEventListener('click', () => {
          closeAllSheets();
          openMusicLibraryModal('library');
        });
        menuAnchor.appendChild(sBtn);
      }
    }

    injectMusicLibraryButtons();
  })();

  // =========================================================================
  // 17. KUFUNGUA APP (SESSION CHECK)
  // =========================================================================
  const isLoggedIn = localStorage.getItem('shaima_session_logged_in') === 'true';

  if (isLoggedIn && activeUser && activeUser.id) {
    const validUser = usersList.find(u => u.id === activeUser.id) || activeUser;
    enterAppAsUser(validUser);
  } else {
    showAuthScreen('login');
  }

  switchPage('page-home');
});
// =========================================================================
// KITUFE CHA SPIKA (MUTE / UNMUTE) KWENYE POST ZENYE AUDIO
// =========================================================================
(function () {
  function attachSpeakerButtons() {
    const audios = document.querySelectorAll('.feed-list audio');
    audios.forEach(audio => {
      const parent = audio.parentElement;
      if (!parent || parent.querySelector('.shaima-speaker-toggle')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'shaima-speaker-toggle';
      btn.textContent = audio.muted ? '🔇' : '🔊';
      btn.style.cssText =
        'margin-top:6px;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(15,23,42,0.85);color:#fff;font-size:13px;cursor:pointer;';

      btn.addEventListener('click', () => {
        audio.muted = !audio.muted;
        btn.textContent = audio.muted ? '🔇' : '🔊';
      });

      parent.appendChild(btn);
    });
  }

  document.addEventListener('click', () => setTimeout(attachSpeakerButtons, 150), true);
  setInterval(attachSpeakerButtons, 1200);
})();
// =========================================================================
// ADMIN MODERATION: FUTA PICHA AU POST YOYOTE KWA SASA (BILA PIN)
// =========================================================================
(function () {
  const PANEL_ID = 'shaima-admin-feed-moderator';

  function removePostFromStorage(postText) {
    try {
      const cleanSnippet = (postText || '').trim().slice(0, 60);
      if (!cleanSnippet) return;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key) continue;
        const low = key.toLowerCase();
        if (!low.includes('post') && !low.includes('feed')) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(item => {
            const blob = JSON.stringify(item || {});
            return !blob.includes(cleanSnippet);
          });
          localStorage.setItem(key, JSON.stringify(filtered));
        }
      }
    } catch (_) {}
  }

  function renderAdminFeedModerator() {
    const adminPanel = document.getElementById('ml-panel-admin');
    if (!adminPanel) return;

    // Hakikisha panel inaonekana hata kama gate/workspace ya zamani imefichwa
    const gate = document.getElementById('shaima-admin-gate');
    const workspace = document.getElementById('shaima-admin-workspace');
    if (gate) gate.hidden = true;
    if (workspace) workspace.hidden = false;

    let box = document.getElementById(PANEL_ID);
    if (!box) {
      box = document.createElement('div');
      box.id = PANEL_ID;
      box.style.cssText =
        'margin-top:12px;display:flex;flex-direction:column;gap:10px;max-height:58vh;overflow-y:auto;padding-right:2px;';
      adminPanel.appendChild(box);
    }

    const feedList = document.getElementById('feed-list') || document.querySelector('.feed-list');
    const posts = feedList ? Array.from(feedList.children) : [];

    box.innerHTML = '';

    const head = document.createElement('div');
    head.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:800;color:#e2e8f0;';
    head.textContent = 'Machapisho Kwenye Feed (' + posts.length + ')';
    box.appendChild(head);

    if (!posts.length) {
      const empty = document.createElement('div');
      empty.style.cssText =
        'padding:14px;border-radius:12px;background:rgba(255,255,255,0.05);font-size:12px;color:#94a3b8;';
      empty.textContent = 'Hakuna machapisho yoyote kwenye feed kwa sasa.';
      box.appendChild(empty);
      return;
    }

    posts.forEach((post, idx) => {
      const card = document.createElement('div');
      card.style.cssText =
        'padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);display:flex;flex-direction:column;gap:8px;';

      const label = document.createElement('div');
      label.style.cssText = 'font-size:12px;color:#f8fafc;word-break:break-word;';
      const rawText = (post.innerText || '').replace(/\s+/g, ' ').trim();
      label.textContent = (idx + 1) + '. ' + (rawText.slice(0, 95) || 'Chapisho');

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';

      const delImgBtn = document.createElement('button');
      delImgBtn.type = 'button';
      delImgBtn.textContent = '🖼️ Futa Picha';
      delImgBtn.style.cssText =
        'padding:6px 10px;border-radius:8px;border:1px solid rgba(251,191,36,0.4);background:rgba(251,191,36,0.14);color:#fde68a;font-size:11.5px;font-weight:700;cursor:pointer;';

      delImgBtn.addEventListener('click', () => {
        post.querySelectorAll('img, video, .media-preview-box').forEach(el => el.remove());
        renderAdminFeedModerator();
      });

      const delPostBtn = document.createElement('button');
      delPostBtn.type = 'button';
      delPostBtn.textContent = '🗑️ Futa Post';
      delPostBtn.style.cssText =
        'padding:6px 10px;border-radius:8px;border:1px solid rgba(244,63,94,0.45);background:rgba(244,63,94,0.18);color:#fda4af;font-size:11.5px;font-weight:700;cursor:pointer;';

      delPostBtn.addEventListener('click', () => {
        removePostFromStorage(rawText);
        post.remove();
        renderAdminFeedModerator();
      });

      actions.appendChild(delImgBtn);
      actions.appendChild(delPostBtn);
      card.appendChild(label);
      card.appendChild(actions);
      box.appendChild(card);
    });
  }

  document.addEventListener('click', e => {
    const tab = e.target && e.target.closest ? e.target.closest('[data-ml-tab="admin"]') : null;
    if (tab) {
      setTimeout(renderAdminFeedModerator, 80);
    }
  }, true);

  setInterval(() => {
    const adminPanel = document.getElementById('ml-panel-admin');
    if (adminPanel && !adminPanel.hidden) {
      renderAdminFeedModerator();
    }
  }, 1500);
})();
