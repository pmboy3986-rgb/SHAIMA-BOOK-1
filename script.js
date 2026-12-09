document.addEventListener('DOMContentLoaded', () => {
  // 1. VUTA DATA ZILIZOHIFADHIWA KWENYE SIMU
  let savedProfile = {
    name: 'Trust Music Baby',
    handle: '@trustmusicbaby',
    bio: 'Karibu SHAIMA BOOK ✨'
  };

  try {
    const rawProfile = localStorage.getItem('shaima_profile');
    if (rawProfile) savedProfile = JSON.parse(rawProfile);
  } catch (e) {}

  let savedPosts = [];
  try {
    const rawPosts = localStorage.getItem('shaima_posts');
    if (rawPosts) savedPosts = JSON.parse(rawPosts);
  } catch (e) {
    savedPosts = [];
  }

  // Machapisho chaguo-msingi ya watu wengine ili feed iwe na uhai na kichupo cha "Watu Wengine" kifanye kazi mara moja
  const defaultOtherPosts = [
    {
      id: 'other_post_amina',
      author: 'Amina',
      text: 'Vibe ya leo ni moto 🔥 Tukutane kwenye mtaa wa SHAIMA BOOK!',
      image: '',
      video: '',
      time: '35m ago',
      likes: 18,
      views: 124,
      liked: false,
      isDefaultOther: true,
      comments: [
        { author: 'Juma', text: 'Kweli kabisa Amina 🙌' }
      ]
    },
    {
      id: 'other_post_juma',
      author: 'Juma',
      text: 'Studio session inaendelea vizuri sana leo. Muziki mpya unakuja 🎵',
      image: '',
      video: '',
      time: '1h ago',
      likes: 24,
      views: 210,
      liked: false,
      isDefaultOther: true,
      comments: []
    },
    {
      id: 'other_post_zainab',
      author: 'Zainab',
      text: 'Asante kwa wote mliotazama status yangu ya leo 💖 #ShaimaVibe',
      image: '',
      video: '',
      time: '2h ago',
      likes: 31,
      views: 340,
      liked: false,
      isDefaultOther: true,
      comments: []
    }
  ];

  let savedStories = [];
  try {
    const rawStories = localStorage.getItem('shaima_stories');
    if (rawStories) savedStories = JSON.parse(rawStories);
  } catch (e) {
    savedStories = [];
  }

  let savedShaimaPages = [];
  try {
    savedShaimaPages = JSON.parse(localStorage.getItem('shaima_pages') || '[]');
  } catch (e) {
    savedShaimaPages = [];
  }
  if (!Array.isArray(savedShaimaPages)) savedShaimaPages = [];

  let savedItemsList = [];
  try {
    savedItemsList = JSON.parse(localStorage.getItem('shaima_saved_items') || '[]');
  } catch (e) {
    savedItemsList = [];
  }
  if (!Array.isArray(savedItemsList)) savedItemsList = [];

  let usersList = [];
  try {
    usersList = JSON.parse(localStorage.getItem('shaima_users') || '[]');
  } catch (e) {
    usersList = [];
  }

  if (!Array.isArray(usersList) || usersList.length === 0) {
    usersList = [
      {
        name: savedProfile.name || 'Trust Music Baby',
        handle: (savedProfile.handle || '@trustmusicbaby').startsWith('@')
          ? savedProfile.handle
          : `@${savedProfile.handle || 'trustmusicbaby'}`,
        password: '1234',
        bio: savedProfile.bio || 'Karibu SHAIMA BOOK ✨'
      },
      { name: 'Amina', handle: '@amina_vibe', password: '1234', bio: 'Vibe & Lifestyle ✨' },
      { name: 'Juma', handle: '@juma_beats', password: '1234', bio: 'Producer & Creator 🎵' },
      { name: 'Zainab', handle: '@zainab_style', password: '1234', bio: 'Fashion & Trends 💖' }
    ];
    localStorage.setItem('shaima_users', JSON.stringify(usersList));
  }

  let profileMediaData = {
    cover: '',
    avatar: '',
    category: 'Musician/band',
    fromPlace: 'Mbeya, Tanzania',
    livesIn: 'Chimala, Mbeya, Tanzania',
    currentLocation: 'Chimala, Tanzania',
    gender: 'Male',
    relationship: 'Single',
    hobbies: 'Listening to music',
    interests: 'Music',
    contact: ''
  };

  try {
    const rawProMedia = localStorage.getItem('shaima_profile_media');
    if (rawProMedia) {
      profileMediaData = { ...profileMediaData, ...JSON.parse(rawProMedia) };
    }
  } catch (e) {}

  function saveProfileMedia() {
    try {
      localStorage.setItem('shaima_profile_media', JSON.stringify(profileMediaData));
    } catch (e) {
      alert('Picha ni kubwa sana kuhifadhi kwenye simu. Jaribu picha nyingine ndogo.');
    }
  }

  function savePostsToStorage() {
    try {
      const userOnlyPosts = savedPosts.filter(p => !p.isDefaultOther);
      localStorage.setItem('shaima_posts', JSON.stringify(userOnlyPosts));
    } catch (e) {
      alert('Hifadhi ya kivinjari imejaa. Jaribu kufuta machapisho ya zamani.');
    }
  }

  function saveStoriesToStorage() {
    try {
      localStorage.setItem('shaima_stories', JSON.stringify(savedStories));
    } catch (e) {
      alert('Hifadhi ya Story imejaa (hasa ukipakia video kubwa). Jaribu picha au video fupi zaidi.');
    }
  }

  function saveShaimaPagesToStorage() {
    try {
      localStorage.setItem('shaima_pages', JSON.stringify(savedShaimaPages));
    } catch (e) {
      alert('Hifadhi ya Shaima Pages imejaa.');
    }
  }

  function saveSavedItemsToStorage() {
    try {
      localStorage.setItem('shaima_saved_items', JSON.stringify(savedItemsList));
    } catch (e) {}
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ZUIA OVERFLOW YA UPANA WA SKRINI
  document.documentElement.style.overflowX = 'hidden';
  document.body.style.overflowX = 'hidden';
  document.body.style.maxWidth = '100vw';

  // REJEA KUU ZA UI & SHEETS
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
    pages.forEach(page => {
      page.classList.toggle('active', page.id === targetId);
    });

    navItems.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.target === targetId);
    });

    if (appHeader) {
      appHeader.style.display = targetId === 'page-home' ? 'flex' : 'none';
    }
  }

  function copyTextFallback(textToCopy, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        alert(successMsg);
      }).catch(() => {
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
    const fullText = `${authorName || 'SHAIMA BOOK'} — SHAIMA BOOK:\n${bodyText || 'Angalia video/chapisho hili kwenye SHAIMA BOOK'}\n${postLink}`;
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

  // EXTRACT VIDEO POSTER FRAME
  const videoPosterCache = new Map();

  function captureVideoPoster(videoSrc, targetEl) {
    if (!videoSrc || !targetEl) return;

    const applyPoster = (dataUrl) => {
      if (targetEl.tagName === 'IMG') {
        targetEl.src = dataUrl;
      } else if (targetEl.tagName === 'VIDEO') {
        targetEl.poster = dataUrl;
      }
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
      try {
        tempVid.currentTime = 0.1;
      } catch (e) {}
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

  // VIDEO PLAYER MODAL + BUTTON ZA LIKE, COMMENT, SAVE, SHARE
  let activeModalPostObj = null;

  function findPostByVideoSrc(videoSrc) {
    if (!videoSrc) return null;
    return savedPosts.find(p => p.video === videoSrc) || null;
  }

  function isItemSaved(itemId) {
    if (!itemId) return false;
    return savedItemsList.some(it => it.id === itemId);
  }

  function toggleSaveItem(itemObj) {
    if (!itemObj || !itemObj.id) return false;
    const idx = savedItemsList.findIndex(it => it.id === itemObj.id);
    if (idx >= 0) {
      savedItemsList.splice(idx, 1);
      saveSavedItemsToStorage();
      return false;
    }
    savedItemsList.unshift({
      id: itemObj.id,
      author: itemObj.author || savedProfile.name || 'Trust Music Baby',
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
      position: fixed;
      inset: 0;
      z-index: 9999;
      background: #050608;
      display: none;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      width: 100vw;
      max-width: 100%;
      box-sizing: border-box;
    `;

    modal.innerHTML = `
      <div style="width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:rgba(10,12,18,0.88);z-index:10001;">
        <div style="color:#fff;font-size:13px;font-weight:700;" id="fs-vid-author-label">SHAIMA REEL</div>
        <button type="button" id="fs-video-close-btn" aria-label="Funga Video" style="
          background: rgba(255,255,255,0.14);
          color: #ffffff;
          border: 1px solid rgba(255,255,255,0.24);
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        ">✕</button>
      </div>

      <div style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative;">
        <video id="fs-video-player" controls autoplay playsinline style="
          width: 100%;
          height: 100%;
          max-height: 100%;
          object-fit: contain;
          background: #000000;
        "></video>
      </div>

      <div id="fs-vid-comment-drawer" style="display:none;width:100%;box-sizing:border-box;max-height:210px;background:rgba(14,17,24,0.96);border-top:1px solid rgba(255,255,255,0.14);padding:10px 14px;flex-direction:column;gap:8px;z-index:10001;">
        <div id="fs-vid-comments-list" style="overflow-y:auto;max-height:125px;color:#fff;"></div>
        <form id="fs-vid-comment-form" style="display:flex;gap:8px;">
          <input type="text" id="fs-vid-comment-input" placeholder="Andika comment..." required style="
            flex:1;
            min-width:0;
            background:rgba(255,255,255,0.1);
            color:#fff;
            border:1px solid rgba(255,255,255,0.2);
            border-radius:999px;
            padding:8px 12px;
            font-size:13px;
            outline:none;
          ">
          <button type="submit" style="
            background:#d4ff00;
            color:#090a0d;
            border:none;
            border-radius:999px;
            padding:8px 14px;
            font-size:12.5px;
            font-weight:700;
            cursor:pointer;
          ">Tuma</button>
        </form>
      </div>

      <div id="fs-vid-action-bar" style="
        width:100%;
        box-sizing:border-box;
        display:grid;
        grid-template-columns:repeat(4,minmax(0,1fr));
        gap:6px;
        padding:10px 10px 14px;
        background:rgba(10,12,18,0.95);
        border-top:1px solid rgba(255,255,255,0.12);
        z-index:10001;
      ">
        <button type="button" id="fs-vid-like-btn" style="
          display:flex;align-items:center;justify-content:center;gap:4px;
          padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;
          border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;
        ">
          <span class="fs-like-emoji">❤️</span>
          <span>Like</span>
          <span id="fs-vid-like-count">0</span>
        </button>

        <button type="button" id="fs-vid-comment-btn" style="
          display:flex;align-items:center;justify-content:center;gap:4px;
          padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;
          border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;
        ">
          <span>💬</span>
          <span>Comment</span>
          <span id="fs-vid-comment-count">0</span>
        </button>

        <button type="button" id="fs-vid-save-btn" style="
          display:flex;align-items:center;justify-content:center;gap:4px;
          padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;
          border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;
        ">
          <span>🔖</span>
          <span id="fs-vid-save-label">Save</span>
        </button>

        <button type="button" id="fs-vid-share-btn" style="
          display:flex;align-items:center;justify-content:center;gap:4px;
          padding:9px 4px;border-radius:12px;color:#fff;font-size:12px;font-weight:700;
          border:1px solid rgba(255,255,255,0.22);background:rgba(255,255,255,0.12);cursor:pointer;min-width:0;
        ">
          <span>↗️</span>
          <span>Share</span>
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

      if (!Array.isArray(activeModalPostObj.comments)) {
        activeModalPostObj.comments = [];
      }
      const newC = {
        author: savedProfile.name || 'Trust Music Baby',
        text: txt
      };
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
      author: savedProfile.name || 'Trust Music Baby',
      text: 'SHAIMA REEL',
      video: videoSrc,
      likes: 0,
      liked: false,
      comments: []
    };

    if (authorLabel) {
      authorLabel.textContent = `${activeModalPostObj.author || 'SHAIMA REEL'} • Reel`;
    }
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

  // --- MFUMO WA ALERTS (#page-alerts) ---
  let savedAlerts = [];
  try {
    const rawAlerts = localStorage.getItem('shaima_alerts');
    savedAlerts = rawAlerts ? JSON.parse(rawAlerts) : [];
  } catch (e) {
    savedAlerts = [];
  }
  if (!Array.isArray(savedAlerts)) savedAlerts = [];

  if (savedAlerts.length === 0) {
    savedAlerts = [
      { id: 'al_1', type: 'like', actor: 'Nadia Vibes', text: 'amelike chapisho lako kwenye SHAIMA BOOK', time: '5m ago', unread: true },
      { id: 'al_2', type: 'comment', actor: 'Juma', text: 'amecomment: "Vibe kali sana hii kaka 🔥"', time: '24m ago', unread: true },
      { id: 'al_3', type: 'follow', actor: 'Zainab', text: 'ameanza kukufuatilia (Follow)', time: '1h ago', unread: false }
    ];
    try {
      localStorage.setItem('shaima_alerts', JSON.stringify(savedAlerts));
    } catch (e) {}
  }

  let activeAlertFilter = 'all';

  function saveAlertsToStorage() {
    try {
      localStorage.setItem('shaima_alerts', JSON.stringify(savedAlerts));
    } catch (e) {}
  }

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

    const unreadCount = savedAlerts.filter(a => Boolean(a.unread)).length;
    const filtered = savedAlerts.filter(a => {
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
      : `<p style="opacity:0.7;font-size:13px;text-align:center;padding:24px 12px;">Hakuna arifa katika kundi hili kwa sasa.</p>`;

    mount.innerHTML = `
      <div style="padding:14px 16px 90px;max-width:100%;box-sizing:border-box;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <div>
            <h2 style="margin:0;font-size:20px;">🔔 Alerts</h2>
            <small style="opacity:0.75;">${unreadCount} hazijasomwa • Jumla ${savedAlerts.length}</small>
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
        const id = card.dataset.alertId;
        const found = savedAlerts.find(a => a.id === id);
        if (found) {
          found.unread = false;
          saveAlertsToStorage();
          renderAlertsPage();
        }
      });
    });

    document.getElementById('alerts-mark-all-btn')?.addEventListener('click', () => {
      savedAlerts = savedAlerts.map(a => ({ ...a, unread: false }));
      saveAlertsToStorage();
      renderAlertsPage();
    });

    document.getElementById('alerts-clear-btn')?.addEventListener('click', () => {
      if (!savedAlerts.length) return;
      if (!confirm('Unataka kufuta arifa zote?')) return;
      savedAlerts = [];
      saveAlertsToStorage();
      renderAlertsPage();
    });
  }

  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.target === 'page-alerts') {
        renderAlertsPage();
      }
      if (btn.dataset.target === 'page-discover') {
        renderDiscoverReelsPage();
      }
      if (btn.dataset.target === 'page-profile') {
        renderFbStyleProfile(activeFbProfileTab);
      }
    });
  });

  renderAlertsPage();

  // 2. PROFILE KAMILI + GRID YA MISTARI MITATU YA VIDEO/REEL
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

    const currentAuthor = (savedProfile.name || 'Trust Music Baby').trim().toLowerCase();
    const myPosts = savedPosts.filter(
      p => (p.author || '').trim().toLowerCase() === currentAuthor
    );

    const myVideos = myPosts.filter(p => Boolean(p.video));
    const myPhotos = myPosts.filter(p => Boolean(p.image));
    const totalViews = myPosts.reduce((sum, p) => sum + Number(p.views || 0), 0);

    const initial = (savedProfile.name || 'T').trim().charAt(0).toUpperCase();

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
        : `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna video/reel yoyote bado. Pakia Reel ili ionekane kwenye grid ya mistari mitatu.</p>`;
    } else if (activeFbProfileTab === 'photos') {
      mediaZoneHTML = myPhotos.length
        ? threeColPhotosGridHTML
        : `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna picha yoyote bado.</p>`;
    } else {
      mediaZoneHTML = `${threeColReelsGridHTML}${threeColPhotosGridHTML}` || `<p style="opacity:0.75;font-size:13px;text-align:center;padding:22px 10px;">Hakuna video au picha bado.</p>`;
    }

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
          <h2 class="fb-pro-name">${escapeHTML(savedProfile.name || 'Trust Music Baby')} <span class="badge-check">✔</span></h2>
          <div class="fb-pro-stats">
            <strong>10.45M</strong> followers • <strong>142</strong> following • <strong>${myPosts.length}</strong> posts
          </div>
          <div class="fb-pro-bio-line">
            💼 ${escapeHTML(profileMediaData.category)} • 📍 ${escapeHTML(profileMediaData.currentLocation)} • 💕 ${escapeHTML(profileMediaData.relationship)}<br>
            <span>${escapeHTML(savedProfile.handle || '@trustmusicbaby')}</span>
            ${savedProfile.bio ? `<div style="margin-top:4px;opacity:0.9;">${escapeHTML(savedProfile.bio)}</div>` : ''}
          </div>
        </div>

        <div class="fb-pro-cta-row">
          <button type="button" class="fb-pro-btn-primary" id="fb-pro-toggle-dash">📊 Dashboard</button>
          <button type="button" class="fb-pro-btn-secondary" id="fb-pro-add-story">➕ Add to story</button>
        </div>

        <div id="fb-pro-dashboard-box" class="shaima-account-dashboard" style="margin:0 16px 12px;" ${showProfileDashPanel ? '' : 'hidden'}>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong>📊 Dashboard ya ${escapeHTML(savedProfile.name || 'Akaunti')}</strong>
            <small style="opacity:0.75;">${escapeHTML(savedProfile.handle || '')}</small>
          </div>
          <div class="shaima-dash-grid">
            <div class="shaima-dash-box">
              <strong>${myPosts.length}</strong>
              <span>Machapisho Yako</span>
            </div>
            <div class="shaima-dash-box">
              <strong>${myVideos.length}</strong>
              <span>Reels Zako</span>
            </div>
            <div class="shaima-dash-box">
              <strong>${myPhotos.length}</strong>
              <span>Photos Zako</span>
            </div>
            <div class="shaima-dash-box">
              <strong>${totalViews}</strong>
              <span>Jumla ya Views</span>
            </div>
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
          ${profileMediaData.contact ? `<div class="fb-pro-info-row"><span>📞</span><div><strong>Contact:</strong> ${escapeHTML(profileMediaData.contact)}</div></div>` : ''}

          <div id="fb-pro-details-editor" class="fb-pro-edit-box" ${showDetailsEditor ? '' : 'hidden'}>
            <input type="text" id="pro-f-from" placeholder="Alikotoka (mf. Mbeya)" value="${escapeHTML(profileMediaData.fromPlace)}">
            <input type="text" id="pro-f-lives" placeholder="Anaishi wapi (mf. Chimala, Mbeya)" value="${escapeHTML(profileMediaData.livesIn)}">
            <input type="text" id="pro-f-now" placeholder="Yupo wapi sasa (mf. Chimala)" value="${escapeHTML(profileMediaData.currentLocation)}">
            <select id="pro-f-gender">
              <option value="Male" ${profileMediaData.gender === 'Male' ? 'selected' : ''}>Male</option>
              <option value="Female" ${profileMediaData.gender === 'Female' ? 'selected' : ''}>Female</option>
              <option value="Other" ${profileMediaData.gender === 'Other' ? 'selected' : ''}>Other</option>
            </select>
            <input type="text" id="pro-f-rel" placeholder="Hali ya mahusiano (mf. Single)" value="${escapeHTML(profileMediaData.relationship)}">
            <input type="text" id="pro-f-hobbies" placeholder="Hobbies (mf. Listening to music)" value="${escapeHTML(profileMediaData.hobbies)}">
            <input type="text" id="pro-f-interests" placeholder="Interests (mf. Music)" value="${escapeHTML(profileMediaData.interests)}">
            <input type="text" id="pro-f-contact" placeholder="Contact / Link (hiari)" value="${escapeHTML(profileMediaData.contact)}">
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
      profileMediaData.fromPlace = (document.getElementById('pro-f-from')?.value || '').trim() || 'Mbeya, Tanzania';
      profileMediaData.livesIn = (document.getElementById('pro-f-lives')?.value || '').trim() || 'Chimala, Mbeya, Tanzania';
      profileMediaData.currentLocation = (document.getElementById('pro-f-now')?.value || '').trim() || 'Chimala, Tanzania';
      profileMediaData.gender = document.getElementById('pro-f-gender')?.value || 'Male';
      profileMediaData.relationship = (document.getElementById('pro-f-rel')?.value || '').trim() || 'Single';
      profileMediaData.hobbies = (document.getElementById('pro-f-hobbies')?.value || '').trim() || 'Listening to music';
      profileMediaData.interests = (document.getElementById('pro-f-interests')?.value || '').trim() || 'Music';
      profileMediaData.contact = (document.getElementById('pro-f-contact')?.value || '').trim();
      showDetailsEditor = false;
      saveProfileMedia();
      renderFbStyleProfile(activeFbProfileTab);
    });

    document.getElementById('fb-pro-add-story')?.addEventListener('click', () => {
      openCreateStorySheet();
    });

    document.getElementById('fb-pro-thought-btn')?.addEventListener('click', () => {
      openCreateStorySheet();
    });

    document.getElementById('fb-pro-menu-btn')?.addEventListener('click', () => openSheet(sheetSettings));
    document.getElementById('fb-pro-edit-top-btn')?.addEventListener('click', () => openSheet(sheetEdit));
    document.getElementById('fb-pro-more-edit')?.addEventListener('click', () => openSheet(sheetEdit));
    document.getElementById('fb-pro-search-btn')?.addEventListener('click', () => switchPage('page-search'));

    profilePage.querySelectorAll('.fb-pro-tab[data-fb-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        renderFbStyleProfile(btn.dataset.fbTab || 'all');
      });
    });
  }

  // 3. MFUMO WA SHAIMA PAGE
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
        <input type="text" id="sp-name-input" placeholder="Jina la Page (mf. Chimala Vibe TV)" required>
        <select id="sp-category-select">
          <option value="Musician/Band">Musician / Band</option>
          <option value="Creator & Entertainment">Creator & Entertainment</option>
          <option value="Business & Brand">Business & Brand</option>
          <option value="Community & News">Community & News</option>
        </select>
        <input type="text" id="sp-location-input" placeholder="Eneo (mf. Chimala, Mbeya)" value="${escapeHTML(profileMediaData.currentLocation || 'Chimala, Tanzania')}">
        <textarea id="sp-bio-input" rows="3" placeholder="Eleza kwa ufupi Page yako inahusu nini..."></textarea>
        <button type="submit" class="fb-pro-btn-primary">🚀 Unda Shaima Page</button>
      </form>
    `;

    modal.hidden = false;

    document.getElementById('close-sp-modal')?.addEventListener('click', () => {
      modal.hidden = true;
    });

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
        name: pageName,
        handle: `@${cleanSlug}`,
        category,
        location,
        bio,
        ownerName: savedProfile.name || 'Trust Music Baby',
        ownerHandle: savedProfile.handle || '@trustmusicbaby',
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

    document.getElementById('close-sp-view')?.addEventListener('click', () => {
      modal.hidden = true;
    });

    document.getElementById('sp-new-page-btn')?.addEventListener('click', () => {
      openCreateShaimaPageModal();
    });

    document.getElementById('sp-new-post-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('sp-post-text');
      const txt = (inp?.value || '').trim();
      if (!txt) return;

      if (!Array.isArray(pageObj.posts)) pageObj.posts = [];
      pageObj.posts.unshift({
        id: `spp_${Date.now()}`,
        text: txt,
        time: 'Sasa hivi'
      });
      saveShaimaPagesToStorage();
      openShaimaPageView(pageObj.id);
    });
  }

  function renderPageShortcutsInMenu() {
    if (!sheetSettings || !savedShaimaPages.length) return;
    let strip = document.getElementById('shaima-pages-shortcut-strip');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'shaima-pages-shortcut-strip';
      strip.style.padding = '0 16px 10px';
      const anchor = document.getElementById('shortcut-profile') || sheetSettings.firstElementChild;
      anchor?.insertAdjacentElement('afterend', strip);
    }

    strip.innerHTML = savedShaimaPages.map(p => `
      <button type="button" class="shaima-page-shortcut-chip" data-open-sp="${escapeHTML(p.id)}">
        <span>📄</span>
        <span>${escapeHTML(p.name)}</span>
      </button>
    `).join('');

    strip.querySelectorAll('[data-open-sp]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeAllSheets();
        openShaimaPageView(btn.dataset.openSp);
      });
    });
  }

  sheetSettings?.addEventListener('click', (e) => {
    const targetEl = e.target.closest('button, a, div, span');
    if (!targetEl) return;
    const label = (targetEl.textContent || '').trim().toLowerCase();
    if (label.includes('create shaima page') || label.includes('fungua shaima page')) {
      e.preventDefault();
      e.stopPropagation();
      closeAllSheets();
      openCreateShaimaPageModal();
    }
  }, true);

  renderPageShortcutsInMenu();

  // 4. SASISHA TAARIFA ZA PROFILE KWENYE UI NA MENU
  function applyProfileUI(profile) {
    const initial = (profile.name || 'T').trim().charAt(0).toUpperCase();

    const nameDisplay = document.getElementById('profile-name-display');
    const handleDisplay = document.getElementById('profile-handle-display');
    const bioDisplay = document.getElementById('profile-bio-display');
    const bigAvatar = document.getElementById('profile-avatar-big');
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

    if (nameDisplay) nameDisplay.innerHTML = `${escapeHTML(profile.name)} <span class="neon-check">✔</span>`;
    if (handleDisplay) handleDisplay.textContent = profile.handle;
    if (bioDisplay) bioDisplay.textContent = profile.bio;
    if (bigAvatar) bigAvatar.textContent = initial;
    if (composerAvatar) composerAvatar.textContent = initial;

    if (sheetName) sheetName.textContent = profile.name;
    if (sheetHandle) sheetHandle.textContent = profile.handle;
    if (sheetAvatar) sheetAvatar.textContent = initial;
    if (shortcutHandleLabel) shortcutHandleLabel.textContent = profile.handle;

    if (modalAuthorName) modalAuthorName.textContent = profile.name;
    if (modalAuthorAvatar) modalAuthorAvatar.textContent = initial;

    if (storyAuthorName) storyAuthorName.textContent = profile.name;
    if (storyAuthorAvatar) storyAuthorAvatar.textContent = initial;

    if (editName) editName.value = profile.name;
    if (editHandle) editHandle.value = profile.handle;
    if (editBio) editBio.value = profile.bio;

    renderFbStyleProfile(activeFbProfileTab);
  }

  applyProfileUI(savedProfile);

  // 5. KUBADILISHA KURASA
  navItems.forEach(btn => {
    btn.addEventListener('click', () => {
      switchPage(btn.dataset.target);
    });
  });

  // 6. MFUMO WA KUJISAJILI (SIGN UP) NA KUINGIA (LOG IN)
  const authScreen = document.getElementById('auth-screen');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const authErrorMsg = document.getElementById('auth-error-msg');
  const signupErrorMsg = document.getElementById('signup-error-msg');

  function showAuthError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  function hideAuthErrors() {
    if (authErrorMsg) {
      authErrorMsg.textContent = '';
      authErrorMsg.hidden = true;
    }
    if (signupErrorMsg) {
      signupErrorMsg.textContent = '';
      signupErrorMsg.hidden = true;
    }
  }

  function enterAppAsUser(userObj) {
    savedProfile = {
      name: userObj.name,
      handle: userObj.handle,
      bio: userObj.bio || 'Karibu SHAIMA BOOK ✨'
    };
    localStorage.setItem('shaima_active_user', JSON.stringify(userObj));
    localStorage.setItem('shaima_profile', JSON.stringify(savedProfile));
    localStorage.setItem('shaima_session_logged_in', 'true');
    applyProfileUI(savedProfile);

    if (authScreen) {
      authScreen.classList.add('hidden-auth');
      authScreen.style.display = 'none';
    }
  }

  function showAuthScreen(mode = 'login') {
    hideAuthErrors();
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

  let activeUser = null;
  try {
    activeUser = JSON.parse(localStorage.getItem('shaima_active_user') || 'null');
  } catch (e) {
    activeUser = null;
  }

  if (activeUser && activeUser.name && localStorage.getItem('shaima_session_logged_in') === 'true') {
    enterAppAsUser(activeUser);
  } else {
    showAuthScreen('login');
  }

  tabLogin?.addEventListener('click', () => showAuthScreen('login'));
  tabSignup?.addEventListener('click', () => showAuthScreen('signup'));

  signupForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideAuthErrors();

    const fullName = document.getElementById('signup-name')?.value.trim() || '';
    let rawHandle = document.getElementById('signup-handle')?.value.trim() || '';
    const pass = document.getElementById('signup-password')?.value || '';

    if (!fullName || !rawHandle || pass.length < 4) {
      showAuthError(signupErrorMsg, 'Jaza jina, username, na nywila ya angalau herufi 4.');
      return;
    }

    if (!rawHandle.startsWith('@')) rawHandle = `@${rawHandle}`;
    const cleanHandle = rawHandle.toLowerCase();

    if (usersList.some(u => (u.handle || '').toLowerCase() === cleanHandle)) {
      showAuthError(signupErrorMsg, 'Username hiyo tayari imetumika. Chagua nyingine.');
      return;
    }

    const newUser = {
      name: fullName,
      handle: rawHandle,
      password: pass,
      bio: 'Karibu SHAIMA BOOK ✨'
    };

    usersList.push(newUser);
    localStorage.setItem('shaima_users', JSON.stringify(usersList));
    signupForm.reset();
    enterAppAsUser(newUser);
  });

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    hideAuthErrors();

    const idInput = document.getElementById('login-identifier')?.value.trim().toLowerCase() || '';
    const passInput = document.getElementById('login-password')?.value || '';

    const matched = usersList.find(u => {
      const h = (u.handle || '').toLowerCase();
      const hNoAt = h.replace(/^@/, '');
      const n = (u.name || '').toLowerCase();
      return (idInput === h || idInput === hNoAt || idInput === n) && u.password === passInput;
    });

    if (!matched) {
      showAuthError(authErrorMsg, 'Username/jina au nywila si sahihi. Jaribu tena au Jisajili.');
      return;
    }

    loginForm.reset();
    enterAppAsUser(matched);
  });

  // 7. MENU, SETTINGS, DARK MODE, LUGHA & EDIT PROFILE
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
  if (notifSwitch && savedNotif !== null) {
    notifSwitch.checked = savedNotif === 'true';
  }
  notifSwitch?.addEventListener('change', (e) => {
    localStorage.setItem('shaima_notif', String(e.target.checked));
  });

  const langLabel = document.getElementById('lang-label');
  let currentLang = localStorage.getItem('shaima_lang') || 'Kiswahili';
  if (langLabel) langLabel.textContent = currentLang;

  document.getElementById('row-clear-posts')?.addEventListener('click', () => {
    const sure = confirm('Una uhakika unataka kufuta machapisho yako yote yaliyohifadhiwa?');
    if (!sure) return;
    savedPosts = savedPosts.filter(p => Boolean(p.isDefaultOther));
    savePostsToStorage();
    document.querySelectorAll('#feed-list .vibe-post[data-post-id]').forEach(el => {
      const pid = el.dataset.postId;
      const obj = savedPosts.find(item => item.id === pid);
      if (!obj || !obj.isDefaultOther) el.remove();
    });
    renderFbStyleProfile(activeFbProfileTab);
    renderDiscoverReelsPage();
    alert('Machapisho yako yamefutwa.');
  });

  document.getElementById('open-settings')?.addEventListener('click', () => openSheet(sheetSettings));
  document.getElementById('profile-settings-btn')?.addEventListener('click', () => openSheet(sheetSettings));
  document.getElementById('close-settings')?.addEventListener('click', closeAllSheets);

  document.getElementById('menu-search-btn')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-search');
    setTimeout(() => document.getElementById('search-query-input')?.focus(), 60);
  });

  document.getElementById('quick-create-page')?.addEventListener('click', () => {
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

  document.getElementById('btn-open-edit')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('open-edit-from-pic')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('sheet-to-edit')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('row-edit-profile')?.addEventListener('click', () => openSheet(sheetEdit));
  document.getElementById('close-edit')?.addEventListener('click', closeAllSheets);

  document.getElementById('btn-logout-demo')?.addEventListener('click', () => {
    localStorage.setItem('shaima_session_logged_in', 'false');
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
    savedProfile = {
      name: document.getElementById('edit-name').value.trim() || 'Trust Music Baby',
      handle: document.getElementById('edit-handle').value.trim() || '@trustmusicbaby',
      bio: document.getElementById('edit-bio').value.trim() || ''
    };
    localStorage.setItem('shaima_profile', JSON.stringify(savedProfile));
    applyProfileUI(savedProfile);
    closeAllSheets();
  });

  const SHAIMA_I18N = {
    Kiswahili: {
      friends: 'Marafiki',
      dashboard: 'Dashibodi ya Mtayarishaji',
      ai: 'Shaima AI',
      saved: 'Zilizohifadhiwa',
      memories: 'Kumbukumbu',
      seeMore: 'Ona zaidi',
      seeLess: 'Ona machache',
      help: 'Msaada na usaidizi',
      settings: 'Mipangilio na faragha',
      darkMode: 'Hali ya Giza',
      pushNotif: 'Arifa za Papo Hapo',
      language: 'Lugha',
      logout: 'Toka Nje',
      toastMsg: 'Lugha imebadilishwa kuwa Kiswahili'
    },
    English: {
      friends: 'Friends',
      dashboard: 'Creator Dashboard',
      ai: 'Shaima AI',
      saved: 'Saved',
      memories: 'Memories',
      seeMore: 'See more',
      seeLess: 'See less',
      help: 'Help and support',
      settings: 'Settings and privacy',
      darkMode: 'Dark Mode',
      pushNotif: 'Push Notifications',
      language: 'Language',
      logout: 'Log Out',
      toastMsg: 'Language switched to English'
    }
  };

  function showLangToast(message) {
    let toast = document.getElementById('shaima-lang-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'shaima-lang-toast';
      toast.className = 'shaima-lang-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      toast.hidden = true;
    }, 1800);
  }

  function applyShaimaLanguage(langName, notify = false) {
    const cleanLang = SHAIMA_I18N[langName] ? langName : 'Kiswahili';
    currentLang = cleanLang;
    localStorage.setItem('shaima_lang', currentLang);
    document.documentElement.setAttribute('lang', currentLang === 'English' ? 'en' : 'sw');

    const dict = SHAIMA_I18N[currentLang];
    if (langLabel) {
      langLabel.textContent = currentLang;
      langLabel.classList.add('shaima-lang-badge');
    }

    const menuItems = document.querySelectorAll('#sheet-settings .menu-row, #sheet-settings .sheet-row, #sheet-settings button, #sheet-settings span');
    menuItems.forEach(el => {
      if (el.children.length > 0) return;
      const txt = (el.textContent || '').trim();
      if (/^Friends\b/i.test(txt) || /^Marafiki\b/i.test(txt)) {
        el.textContent = txt.replace(/^(Friends|Marafiki)/i, dict.friends);
      } else if (txt === 'Creator Dashboard' || txt === 'Dashibodi ya Mtayarishaji') {
        el.textContent = dict.dashboard;
      } else if (txt === 'Saved' || txt === 'Zilizohifadhiwa') {
        el.textContent = dict.saved;
      } else if (txt === 'Memories' || txt === 'Kumbukumbu') {
        el.textContent = dict.memories;
      } else if (txt === 'See more' || txt === 'Ona zaidi') {
        el.textContent = dict.seeMore;
      } else if (txt === 'See less' || txt === 'Ona machache') {
        el.textContent = dict.seeLess;
      } else if (txt === 'Help and support' || txt === 'Msaada na usaidizi') {
        el.textContent = dict.help;
      } else if (txt === 'Settings and privacy' || txt === 'Mipangilio na faragha') {
        el.textContent = dict.settings;
      } else if (txt === 'Dark Mode' || txt === 'Hali ya Giza') {
        el.textContent = dict.darkMode;
      } else if (txt === 'Push Notifications' || txt === 'Arifa za Papo Hapo') {
        el.textContent = dict.pushNotif;
      } else if (txt === 'Language' || txt === 'Lugha') {
        el.textContent = dict.language;
      } else if (txt === 'Log Out' || txt === 'Toka Nje') {
        el.textContent = dict.logout;
      }
    });

    if (notify) {
      showLangToast(dict.toastMsg);
    }
  }

  const langRowEl = document.getElementById('row-language') || langLabel?.closest('.menu-row, .sheet-row, button, div');
  langRowEl?.addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    const nextLang = currentLang === 'Kiswahili' ? 'English' : 'Kiswahili';
    applyShaimaLanguage(nextLang, true);
  }, true);

  applyShaimaLanguage(currentLang, false);

  // 8. REELS + CREATORS REELS
  let activeReelMode = 'for-you';
  let followedCreators = new Set(['Trust Music Baby']);

  const featuredCreators = [
    { name: 'Trust Music Baby', role: 'Musician • Chimala', badge: '✔' },
    { name: 'Nadia Vibes', role: 'Afrobeats • Arusha', badge: '✔' },
    { name: 'Juma Beats', role: 'Producer • Mbeya', badge: '✔' },
    { name: 'Zainab Style', role: 'Creator • Dar', badge: '✔' }
  ];

  function getAllAvailableReels() {
    const userReels = (Array.isArray(savedPosts) ? savedPosts : [])
      .filter(p => Boolean(p.video))
      .map(p => ({
        id: p.id,
        author: p.author || savedProfile.name || 'Trust Music Baby',
        video: p.video,
        postObj: p,
        isFollowingDefault: true
      }));

    if (activeReelMode === 'following') {
      const onlyFollowed = userReels.filter(
        r => followedCreators.has(r.author) || r.isFollowingDefault
      );
      return onlyFollowed.length ? onlyFollowed : userReels;
    }
    return userReels;
  }

  function renderDiscoverReelsPage() {
    const discoverPage = document.getElementById('page-discover');
    if (!discoverPage) return;

    const reelsList = getAllAvailableReels();

    const creatorsStripHTML = featuredCreators.map(cr => {
      const f = followedCreators.has(cr.name);
      const av = cr.name.charAt(0).toUpperCase();
      return `
        <div class="vibe-post" style="min-width:142px;padding:10px;margin:0;flex-shrink:0;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <div class="mini-avatar" style="width:32px;height:32px;font-size:13px;flex-shrink:0;">${escapeHTML(av)}</div>
            <div style="min-width:0;">
              <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(cr.name)} ${cr.badge}</div>
              <small style="font-size:10.5px;opacity:0.72;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(cr.role)}</small>
            </div>
          </div>
          <button type="button" class="shaima-reel-follow-btn ${f ? 'following' : ''}" data-creator-follow="${escapeHTML(cr.name)}" style="width:100%;padding:5px 8px;font-size:11.5px;">
            ${f ? 'Following' : '+ Follow'}
          </button>
        </div>
      `;
    }).join('');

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
      : `<p style="opacity:0.72;font-size:13px;text-align:center;padding:26px 16px 90px;">Hakuna video/reel yoyote iliyopakiwa bado. Bonyeza <strong>+ Weka Reel</strong> kupakia video.</p>`;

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

        <div style="padding:0 16px 12px;max-width:100%;box-sizing:border-box;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <strong style="font-size:12.5px;opacity:0.9;">🎬 Creators Reels</strong>
          </div>
          <div style="display:flex;gap:10px;overflow-x:auto;padding-bottom:4px;max-width:100%;">
            ${creatorsStripHTML}
          </div>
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

    discoverPage.querySelectorAll('[data-creator-follow]').forEach(btn => {
      btn.addEventListener('click', () => {
        const crName = btn.dataset.creatorFollow;
        if (!crName) return;
        if (followedCreators.has(crName)) {
          followedCreators.delete(crName);
        } else {
          followedCreators.add(crName);
        }
        renderDiscoverReelsPage();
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

  renderDiscoverReelsPage();

  // 9. MFUMO WA SEARCH
  const searchQueryInput = document.getElementById('search-query-input');
  const searchResultsList = document.getElementById('search-results-list');

  function runShaimaSearch(rawQuery) {
    if (!searchResultsList) return;
    const q = (rawQuery || '').trim().toLowerCase();

    if (!q) {
      searchResultsList.innerHTML = `<p style="opacity:0.7;font-size:13px;">Andika neno hapo juu kuanza kutafuta.</p>`;
      return;
    }

    const matchedUsers = (Array.isArray(usersList) ? usersList : []).filter(u => {
      const nameMatch = (u.name || '').toLowerCase().includes(q);
      const handleMatch = (u.handle || '').toLowerCase().includes(q);
      return nameMatch || handleMatch;
    });

    const matchedSavedPosts = (Array.isArray(savedPosts) ? savedPosts : []).filter(p => {
      const textMatch = (p.text || '').toLowerCase().includes(q);
      const authorMatch = (p.author || '').toLowerCase().includes(q);
      return textMatch || authorMatch;
    });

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

    if (matchedSavedPosts.length) {
      html += matchedSavedPosts.map(p => `
        <article class="vibe-post">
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

    if (!html) {
      searchResultsList.innerHTML = `<p style="opacity:0.7;font-size:13px;">Hakuna matokeo yaliyopatikana kwa "${escapeHTML(rawQuery)}".</p>`;
      return;
    }

    searchResultsList.innerHTML = html;
  }

  document.getElementById('open-search')?.addEventListener('click', () => {
    switchPage('page-search');
    runShaimaSearch(searchQueryInput?.value || '');
    setTimeout(() => searchQueryInput?.focus(), 60);
  });

  document.getElementById('close-search-page')?.addEventListener('click', () => {
    switchPage('page-home');
  });

  searchQueryInput?.addEventListener('input', (e) => {
    runShaimaSearch(e.target.value);
  });

  // 10. MFUMO WA CHATS NA THREAD VIEW
  document.getElementById('open-dm')?.addEventListener('click', () => {
    switchPage('page-sms');
  });

  document.getElementById('close-sms-page')?.addEventListener('click', () => {
    switchPage('page-home');
  });

  const notesData = [
    { id: 'n1', title: 'Your note', noteText: 'Share a thought', initial: 'Y', online: true, isSelf: true },
    { id: 'n2', title: 'Contact 1', noteText: '', initial: 'C', online: true },
    { id: 'n3', title: 'Contact 2', noteText: '', initial: 'C', online: true },
    { id: 'n4', title: 'Contact 3', noteText: '', initial: 'C', online: true },
    { id: 'n5', title: 'Group 1', noteText: '', initial: 'G', online: false }
  ];

  let chatThreads = [
    { id: 't1', name: 'Channel / Page 1', preview: '2 new messages', time: 'Tue', unread: true, category: 'inbox', initial: 'P', online: false, messages: [{ from: 'them', text: '2 new messages' }] },
    { id: 't2', name: 'Assistant / Bot', verified: true, preview: 'Ujumbe mpya umeingia...', time: 'Sat', unread: false, category: 'inbox', initial: 'A', online: false, messages: [{ from: 'them', text: 'Ujumbe mpya umeingia...' }] },
    { id: 't3', name: 'Contact 4', preview: 'Reaction', time: '5 Dec', unread: false, category: 'inbox', initial: 'C', online: true, messages: [{ from: 'them', text: 'Reaction' }] },
    { id: 't4', name: 'Contact 5', preview: 'You: 👍', time: '1 Dec', unread: false, category: 'inbox', initial: 'C', online: false, seenInitial: 'C', messages: [{ from: 'me', text: '👍' }] },
    { id: 't5', name: 'Contact 6', preview: '2 new messages', time: '1 Dec', unread: true, category: 'unread', initial: 'C', online: false, messages: [{ from: 'them', text: '2 new messages' }] },
    { id: 't6', name: 'Listing / Item 1', preview: 'Offer sent', time: '29 Nov', unread: false, category: 'marketplace', initial: 'M', online: false, messages: [{ from: 'them', text: 'Offer sent' }] },
    { id: 't7', name: 'Community Chat 1', preview: 'You: 👍', time: '28 Nov', unread: false, category: 'communities', initial: 'C', online: false, seenInitial: 'C', messages: [{ from: 'me', text: '👍' }] }
  ];

  let activeChatTab = 'inbox';
  let activeThreadId = null;

  function renderNotesStrip() {
    const strip = document.getElementById('notes-strip');
    if (!strip) return;

    strip.innerHTML = notesData.map(n => `
      <button type="button" class="note-item" data-note-id="${n.id}">
        ${n.noteText ? `<span class="note-bubble">${escapeHTML(n.noteText)}</span>` : ''}
        <div class="note-avatar-wrap">
          <div class="note-avatar">${escapeHTML(n.initial)}</div>
          ${n.online ? '<span class="online-badge"></span>' : ''}
        </div>
        <span class="note-label">${escapeHTML(n.title)}</span>
      </button>
    `).join('');
  }

  function renderChatThreads() {
    const listEl = document.getElementById('thread-list');
    if (!listEl) return;

    const q = (document.getElementById('chat-search-input')?.value || '').trim().toLowerCase();

    const filtered = chatThreads.filter(t => {
      const matchesTab =
        activeChatTab === 'inbox' ||
        (activeChatTab === 'unread' && t.unread) ||
        (activeChatTab === 'marketplace' && t.category === 'marketplace') ||
        (activeChatTab === 'communities' && t.category === 'communities');

      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.preview.toLowerCase().includes(q);

      return matchesTab && matchesQuery;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<p style="padding:18px;opacity:0.7;font-size:13px;">Hakuna mazungumzo katika sehemu hii.</p>`;
      return;
    }

    listEl.innerHTML = filtered.map(t => `
      <button type="button" class="thread-row ${t.unread ? 'is-unread' : ''}" data-thread-id="${t.id}">
        <div class="thread-avatar-box">
          <div class="thread-avatar">${escapeHTML(t.initial)}</div>
          ${t.online ? '<span class="online-badge"></span>' : ''}
        </div>
        <div class="thread-meta">
          <span class="thread-title">
            ${escapeHTML(t.name)} ${t.verified ? '<span class="badge-check">✔</span>' : ''}
          </span>
          <span class="thread-sub">
            <span>${escapeHTML(t.preview)}</span>
            <span>•</span>
            <span>${escapeHTML(t.time)}</span>
          </span>
        </div>
        ${
          t.unread
            ? '<span class="unread-dot"></span>'
            : (t.seenInitial ? `<span class="seen-mini-av">${escapeHTML(t.seenInitial)}</span>` : '')
        }
      </button>
    `).join('');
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
      renderChatThreads();
    } else {
      titleEl.textContent = 'Ujumbe Mpya';
      boxEl.innerHTML = '';
    }

    panel.hidden = false;
    document.getElementById('chat-body-input')?.focus();
  }

  renderNotesStrip();
  renderChatThreads();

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
        openThreadPanel(thread.id);
      }
    } else {
      const newThread = {
        id: `t_${Date.now()}`,
        name: recipient || 'New Chat',
        preview: `You: ${text}`,
        time: 'Now',
        unread: false,
        category: 'inbox',
        initial: (recipient || 'N').charAt(0).toUpperCase(),
        online: false,
        seenInitial: 'U',
        messages: [{ from: 'me', text }]
      };
      chatThreads.unshift(newThread);
      renderChatThreads();
      openThreadPanel(newThread.id);
    }

    if (bodyInput) bodyInput.value = '';
  });

  const threadViewEl = document.getElementById('chat-thread-view');
  const threadBackBtn = document.getElementById('thread-back-btn');
  const threadViewAv = document.getElementById('thread-view-avatar');
  const threadViewName = document.getElementById('thread-view-name');
  const threadViewStatus = document.getElementById('thread-view-status');
  const threadStreamEl = document.getElementById('thread-messages-stream');
  const threadComposeForm = document.getElementById('thread-compose-form');
  const threadMsgInput = document.getElementById('thread-message-input');
  const threadSubmitBtn = document.getElementById('thread-submit-btn');

  function syncThreadSubmitIcon() {
    if (!threadMsgInput || !threadSubmitBtn) return;
    const hasText = threadMsgInput.value.trim().length > 0;
    threadSubmitBtn.textContent = hasText ? '➤' : '👍';
  }

  function buildSampleThreadMessages(thread) {
    if (Array.isArray(thread.richMessages) && thread.richMessages.length) {
      return thread.richMessages;
    }
    return [
      { type: 'time', text: thread.time || 'TODAY' },
      ...(thread.messages || []).map(m => ({
        type: 'text',
        direction: m.from === 'me' ? 'outgoing' : 'incoming',
        text: m.text
      }))
    ];
  }

  function renderFullThreadView(thread) {
    if (!threadViewEl || !threadStreamEl || !thread) return;

    if (threadViewAv) threadViewAv.textContent = thread.initial || 'C';
    if (threadViewName) threadViewName.textContent = thread.name || 'Contact';
    if (threadViewStatus) {
      threadViewStatus.textContent = thread.online ? 'Active now' : 'Active recently';
    }

    const items = buildSampleThreadMessages(thread);

    threadStreamEl.innerHTML = items.map(item => {
      if (item.type === 'time') {
        return `<div class="thread-timestamp">${escapeHTML(item.text)}</div>`;
      }

      const dirClass = item.direction === 'outgoing' ? 'outgoing' : 'incoming';

      if (item.type === 'link') {
        return `
          <div class="msg-row ${dirClass}">
            <span class="msg-link-bubble">${escapeHTML(item.text)}</span>
          </div>
        `;
      }

      if (item.type === 'media') {
        return `
          <div class="msg-row ${dirClass}">
            ${item.context ? `<div class="thread-reply-context">${escapeHTML(item.context)}</div>` : ''}
            <div class="msg-media-card">
              <div class="msg-media-preview">${escapeHTML(item.label || 'Media Attachment')}</div>
            </div>
            ${item.reaction ? `<span>${escapeHTML(item.reaction)}</span>` : ''}
          </div>
        `;
      }

      return `
        <div class="msg-row ${dirClass}">
          <div class="msg-bubble">${escapeHTML(item.text)}</div>
        </div>
      `;
    }).join('');

    threadStreamEl.scrollTop = threadStreamEl.scrollHeight;
  }

  function openFullThreadView(threadId) {
    const thread = chatThreads.find(t => t.id === threadId);
    if (!thread || !threadViewEl) return;

    activeThreadId = thread.id;
    thread.unread = false;
    renderChatThreads();
    renderFullThreadView(thread);
    syncThreadSubmitIcon();

    threadViewEl.hidden = false;
    threadMsgInput?.focus();
  }

  document.getElementById('thread-list')?.addEventListener('click', (e) => {
    const row = e.target.closest('.thread-row');
    if (!row) return;
    openFullThreadView(row.dataset.threadId);
  });

  threadBackBtn?.addEventListener('click', () => {
    if (threadViewEl) threadViewEl.hidden = true;
    activeThreadId = null;
  });

  threadMsgInput?.addEventListener('input', syncThreadSubmitIcon);

  threadComposeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeThreadId) return;

    const thread = chatThreads.find(t => t.id === activeThreadId);
    if (!thread) return;

    const typed = (threadMsgInput?.value || '').trim();
    const payload = typed || '👍';

    thread.richMessages = buildSampleThreadMessages(thread);
    thread.richMessages.push({
      type: 'text',
      direction: 'outgoing',
      text: payload
    });
    thread.preview = `You: ${payload}`;
    thread.time = 'Now';
    thread.unread = false;

    if (threadMsgInput) threadMsgInput.value = '';
    syncThreadSubmitIcon();
    renderFullThreadView(thread);
    renderChatThreads();
  });

  document.getElementById('thread-emoji-btn')?.addEventListener('click', () => {
    if (!threadMsgInput) return;
    threadMsgInput.value += ' 😊';
    syncThreadSubmitIcon();
    threadMsgInput.focus();
  });

  // 11. KUCHAGUA PICHA & REEL + FILTERS ZA MEDIA KWA POST NA STORY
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

    box.innerHTML = FILTER_PRESETS.map(f => {
      const isAct = currentFilter === f.css;
      return `
        <button type="button" class="shaima-reels-subtab ${isAct ? 'active' : ''}" data-media-filter-target="${targetType}" data-filter-css="${escapeHTML(f.css)}" style="padding:5px 10px;font-size:11.5px;white-space:nowrap;">
          ${escapeHTML(f.label)}
        </button>
      `;
    }).join('');
  }

  function ensureMediaFilterBars() {
    if (mediaPreviewBox && !document.getElementById('post-inline-filter-bar')) {
      const bar = document.createElement('div');
      bar.id = 'post-inline-filter-bar';
      bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;';
      mediaPreviewBox.appendChild(bar);
    }

    if (modalMediaPreview && !document.getElementById('modal-inline-filter-bar')) {
      const bar = document.createElement('div');
      bar.id = 'modal-inline-filter-bar';
      bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;';
      modalMediaPreview.appendChild(bar);
    }

    if (storyMediaPreview && !document.getElementById('story-inline-filter-bar')) {
      const bar = document.createElement('div');
      bar.id = 'story-inline-filter-bar';
      bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;';
      storyMediaPreview.appendChild(bar);
    }

    renderFilterChipsForContainer('post-inline-filter-bar', 'post');
    renderFilterChipsForContainer('modal-inline-filter-bar', 'post');
    renderFilterChipsForContainer('story-inline-filter-bar', 'story');
  }

  document.addEventListener('click', (e) => {
    const fBtn = e.target.closest('[data-media-filter-target][data-filter-css]');
    if (!fBtn) return;
    const tType = fBtn.dataset.mediaFilterTarget;
    const cssVal = fBtn.dataset.filterCss || 'none';
    if (tType === 'story') {
      storyMediaFilter = cssVal;
    } else {
      selectedMediaFilter = cssVal;
    }
    syncMediaPreviews();
  });

  function syncMediaPreviews() {
    ensureMediaFilterBars();

    if (selectedImageData) {
      if (previewVideo) { previewVideo.src = ''; previewVideo.hidden = true; }
      if (previewImage) {
        previewImage.src = selectedImageData;
        previewImage.style.filter = selectedMediaFilter;
        previewImage.hidden = false;
      }
      if (mediaPreviewBox) mediaPreviewBox.hidden = false;

      if (modalPreviewVid) { modalPreviewVid.src = ''; modalPreviewVid.hidden = true; }
      if (modalPreviewImg) {
        modalPreviewImg.src = selectedImageData;
        modalPreviewImg.style.filter = selectedMediaFilter;
        modalPreviewImg.hidden = false;
      }
      if (modalMediaPreview) modalMediaPreview.hidden = false;
    } else if (selectedVideoData) {
      if (previewImage) { previewImage.src = ''; previewImage.hidden = true; }
      if (previewVideo) {
        previewVideo.src = selectedVideoData;
        previewVideo.style.filter = selectedMediaFilter;
        previewVideo.hidden = false;
      }
      if (mediaPreviewBox) mediaPreviewBox.hidden = false;

      if (modalPreviewImg) { modalPreviewImg.src = ''; modalPreviewImg.hidden = true; }
      if (modalPreviewVid) {
        modalPreviewVid.src = selectedVideoData;
        modalPreviewVid.style.filter = selectedMediaFilter;
        modalPreviewVid.hidden = false;
      }
      if (modalMediaPreview) modalMediaPreview.hidden = false;
    } else {
      if (previewImage) { previewImage.src = ''; previewImage.style.filter = 'none'; previewImage.hidden = true; }
      if (previewVideo) { previewVideo.src = ''; previewVideo.style.filter = 'none'; previewVideo.hidden = true; }
      if (mediaPreviewBox) mediaPreviewBox.hidden = true;

      if (modalPreviewImg) { modalPreviewImg.src = ''; modalPreviewImg.style.filter = 'none'; modalPreviewImg.hidden = true; }
      if (modalPreviewVid) { modalPreviewVid.src = ''; modalPreviewVid.style.filter = 'none'; modalPreviewVid.hidden = true; }
      if (modalMediaPreview) modalMediaPreview.hidden = true;
    }

    if (storyImageData) {
      if (storyPreviewVid) { storyPreviewVid.src = ''; storyPreviewVid.hidden = true; }
      if (storyPreviewImg) {
        storyPreviewImg.src = storyImageData;
        storyPreviewImg.style.filter = storyMediaFilter;
        storyPreviewImg.hidden = false;
      }
      if (storyMediaPreview) storyMediaPreview.hidden = false;
    } else if (storyVideoData) {
      if (storyPreviewImg) { storyPreviewImg.src = ''; storyPreviewImg.hidden = true; }
      if (storyPreviewVid) {
        storyPreviewVid.src = storyVideoData;
        storyPreviewVid.style.filter = storyMediaFilter;
        storyPreviewVid.hidden = false;
      }
      if (storyMediaPreview) storyMediaPreview.hidden = false;
    } else {
      if (storyPreviewImg) { storyPreviewImg.src = ''; storyPreviewImg.style.filter = 'none'; storyPreviewImg.hidden = true; }
      if (storyPreviewVid) { storyPreviewVid.src = ''; storyPreviewVid.style.filter = 'none'; storyPreviewVid.hidden = true; }
      if (storyMediaPreview) storyMediaPreview.hidden = true;
    }

    renderFilterChipsForContainer('post-inline-filter-bar', 'post');
    renderFilterChipsForContainer('modal-inline-filter-bar', 'post');
    renderFilterChipsForContainer('story-inline-filter-bar', 'story');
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

  btnPickPhoto?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    fileInput?.click();
  });

  btnPickReel?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    reelInput?.click();
  });

  document.getElementById('btn-discover-upload')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    reelInput?.click();
  });

  document.getElementById('modal-pick-photo')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    fileInput?.click();
  });

  document.getElementById('modal-pick-reel')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    reelInput?.click();
  });

  document.getElementById('story-pick-photo')?.addEventListener('click', () => {
    mediaTargetMode = 'story';
    fileInput?.click();
  });

  document.getElementById('story-pick-reel')?.addEventListener('click', () => {
    mediaTargetMode = 'story';
    reelInput?.click();
  });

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

        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }

        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        if (mediaTargetMode === 'story') {
          storyVideoData = '';
          storyImageData = dataUrl;
          storyMediaFilter = 'none';
        } else {
          selectedVideoData = '';
          selectedImageData = dataUrl;
          selectedMediaFilter = 'none';
        }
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
      if (mediaTargetMode === 'story') {
        storyImageData = '';
        storyVideoData = dataUrl;
        storyMediaFilter = 'none';
      } else {
        selectedImageData = '';
        selectedVideoData = dataUrl;
        selectedMediaFilter = 'none';
      }
      syncMediaPreviews();
    };
    reader.readAsDataURL(file);
  });

  removeMediaBtn?.addEventListener('click', clearSelectedMedia);
  modalRemoveMedia?.addEventListener('click', clearSelectedMedia);
  storyRemoveMedia?.addEventListener('click', clearStoryMedia);

  // 12. MFUMO WA STORIES
  const storiesScroller = document.getElementById('stories-scroller');
  const storyViewerModal = document.getElementById('story-viewer-modal');
  const storyViewerStage = document.getElementById('story-viewer-stage');
  const storyViewerCaption = document.getElementById('story-viewer-caption');
  const storyViewerAuthorName = document.getElementById('story-viewer-author-name');
  const storyViewerAvatar = document.getElementById('story-viewer-avatar');
  const storyViewerTime = document.getElementById('story-viewer-time');
  const btnDeleteStory = document.getElementById('btn-delete-story');
  const storyViewerViewersCount = document.getElementById('story-viewers-count');
  const storyViewerViewersList = document.getElementById('story-viewers-list');
  const fbStoryBodyEl = document.querySelector('#story-viewer-modal .fb-story-body');
  const fbStoryFrameEl = document.querySelector('#story-viewer-modal .fb-story-frame');

  let activeViewingStoryId = null;
  let activeStoryQueue = [];
  let activeStoryIndex = 0;
  let storyProgressTimer = null;

  const defaultStoryViewers = [
    { name: 'Yuster Samson', badge: '✨' },
    { name: 'Olivia Nestor', badge: '🔥' }
  ];

  function openCreateStorySheet() {
    mediaTargetMode = 'story';
    openSheet(sheetCreateStory);
    ensureMediaFilterBars();
    setTimeout(() => storyTextInput?.focus(), 60);
  }

  function renderStoryViewers(storyObj) {
    const viewers = Array.isArray(storyObj?.viewers) && storyObj.viewers.length
      ? storyObj.viewers
      : defaultStoryViewers;

    if (storyViewerViewersCount) {
      storyViewerViewersCount.textContent = `${viewers.length} ${viewers.length === 1 ? 'viewer' : 'viewers'}`;
    }

    if (storyViewerViewersList) {
      storyViewerViewersList.innerHTML = viewers.map(v => {
        const av = (v.name || 'U').trim().charAt(0).toUpperCase();
        return `
          <div class="fb-viewer-item">
            <div class="fb-viewer-av">${escapeHTML(av)}</div>
            <span>${escapeHTML(v.name)}</span>
          </div>
        `;
      }).join('');
    }
  }

  function ensureStorySegmentsBar() {
    if (!fbStoryFrameEl) return null;
    let bar = document.getElementById('fb-story-segments');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'fb-story-segments';
      bar.className = 'fb-story-segments';
      const oldTrack = document.querySelector('.fb-story-progress-track');
      if (oldTrack) {
        oldTrack.replaceWith(bar);
      } else {
        fbStoryFrameEl.prepend(bar);
      }
    }

    bar.innerHTML = activeStoryQueue.map((_, idx) => `
      <div class="fb-story-seg">
        <div class="fb-story-seg-fill" id="story-seg-fill-${idx}"></div>
      </div>
    `).join('');

    return bar;
  }

  function startStoryProgress() {
    clearInterval(storyProgressTimer);
    ensureStorySegmentsBar();

    activeStoryQueue.forEach((_, idx) => {
      const fill = document.getElementById(`story-seg-fill-${idx}`);
      if (!fill) return;
      if (idx < activeStoryIndex) {
        fill.style.width = '100%';
      } else {
        fill.style.width = '0%';
      }
    });

    const activeFill = document.getElementById(`story-seg-fill-${activeStoryIndex}`);
    if (!activeFill) return;

    let pct = 0;
    storyProgressTimer = setInterval(() => {
      pct += 2;
      if (pct >= 100) {
        pct = 100;
        clearInterval(storyProgressTimer);
        if (activeStoryIndex < activeStoryQueue.length - 1) {
          showStoryAtIndex(activeStoryIndex + 1);
        }
        return;
      }
      activeFill.style.width = `${pct}%`;
    }, 120);
  }

  function showStoryAtIndex(idx) {
    if (!Array.isArray(activeStoryQueue) || !activeStoryQueue.length) return;
    const boundedIdx = Math.max(0, Math.min(idx, activeStoryQueue.length - 1));
    activeStoryIndex = boundedIdx;
    const storyObj = activeStoryQueue[activeStoryIndex];
    if (!storyObj || !storyViewerModal || !storyViewerStage) return;

    activeViewingStoryId = storyObj.id;

    const initial = (storyObj.author || 'T').trim().charAt(0).toUpperCase();
    if (storyViewerAvatar) storyViewerAvatar.textContent = initial;
    if (storyViewerAuthorName) storyViewerAuthorName.textContent = storyObj.author || 'Trust Music Baby';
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
      const isMine = (storyObj.author || '').trim().toLowerCase() === (savedProfile.name || '').trim().toLowerCase();
      btnDeleteStory.hidden = !isMine;
    }

    renderStoryViewers(storyObj);
    startStoryProgress();

    storyViewerModal.removeAttribute('hidden');
    storyViewerModal.hidden = false;
    storyViewerModal.style.display = 'flex';
  }

  function ensureOtherReplyBar() {
    const bottomEl = document.querySelector('#story-viewer-modal .fb-story-bottom');
    if (!bottomEl) return null;

    let bar = document.getElementById('story-other-reply-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'story-other-reply-bar';
      bar.className = 'story-other-reply-bar';
      bar.innerHTML = `
        <input type="text" id="story-other-reply-input" class="story-other-reply-input" placeholder="Jibu status hii...">
        <button type="button" class="story-other-react-btn" data-react="❤️" aria-label="Like">❤️</button>
        <button type="button" class="story-other-react-btn" data-react="🔥" aria-label="Fire">🔥</button>
        <button type="button" class="story-other-react-btn" id="story-other-send-reply" aria-label="Tuma">➤</button>
      `;
      bottomEl.appendChild(bar);

      bar.querySelectorAll('.story-other-react-btn[data-react]').forEach(btn => {
        btn.addEventListener('click', () => {
          const currentSt = activeStoryQueue[activeStoryIndex];
          const emoji = btn.dataset.react || '❤️';
          alert(`Umetuma ${emoji} kwenye status ya ${currentSt?.author || 'mtumiaji'}!`);
        });
      });

      document.getElementById('story-other-send-reply')?.addEventListener('click', () => {
        const inp = document.getElementById('story-other-reply-input');
        const msg = (inp?.value || '').trim();
        if (!msg) return;
        const currentSt = activeStoryQueue[activeStoryIndex];
        alert(`Jibu lako "${msg}" limetumwa kwa ${currentSt?.author || 'mtumiaji'}!`);
        if (inp) inp.value = '';
      });
    }
    return bar;
  }

  function openStoryViewer(storyObj, queueList = null) {
    if (!storyObj) return;

    const replyBar = ensureOtherReplyBar();
    if (replyBar) {
      const isMine = (storyObj?.author || '').trim().toLowerCase() === (savedProfile.name || '').trim().toLowerCase();
      replyBar.hidden = isMine;
    }

    if (Array.isArray(queueList) && queueList.length) {
      activeStoryQueue = queueList;
      const foundIdx = activeStoryQueue.findIndex(item => item.id === storyObj.id);
      activeStoryIndex = foundIdx >= 0 ? foundIdx : 0;
    } else {
      activeStoryQueue = [storyObj];
      activeStoryIndex = 0;
    }
    showStoryAtIndex(activeStoryIndex);
  }

  function closeStoryViewer() {
    clearInterval(storyProgressTimer);
    if (!storyViewerModal) return;
    storyViewerModal.hidden = true;
    storyViewerModal.setAttribute('hidden', '');
    storyViewerModal.style.display = 'none';
    activeViewingStoryId = null;
    activeStoryQueue = [];
    activeStoryIndex = 0;
    if (storyViewerStage) storyViewerStage.innerHTML = '';
  }

  let touchStartX = 0;
  let touchStartY = 0;

  fbStoryBodyEl?.addEventListener('touchstart', (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  }, { passive: true });

  fbStoryBodyEl?.addEventListener('touchend', (e) => {
    const touch = e.changedTouches?.[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;

    if (dy < -55 && Math.abs(dy) > Math.abs(dx)) {
      closeStoryViewer();
      return;
    }

    if (dx < -40 && Math.abs(dx) > Math.abs(dy)) {
      if (activeStoryIndex < activeStoryQueue.length - 1) {
        showStoryAtIndex(activeStoryIndex + 1);
      }
      return;
    }

    if (dx > 40 && Math.abs(dx) > Math.abs(dy)) {
      if (activeStoryIndex > 0) {
        showStoryAtIndex(activeStoryIndex - 1);
      } else {
        showStoryAtIndex(0);
      }
    }
  }, { passive: true });

  document.getElementById('btn-close-story-viewer')?.addEventListener('click', closeStoryViewer);
  document.getElementById('close-story-viewer-backdrop')?.addEventListener('click', closeStoryViewer);

  document.getElementById('story-act-add-new')?.addEventListener('click', () => {
    closeStoryViewer();
    openCreateStorySheet();
  });

  document.getElementById('story-act-highlight')?.addEventListener('click', () => {
    alert('Story imewekwa kwenye Highlights yako! ✨');
  });

  document.getElementById('story-act-share')?.addEventListener('click', () => {
    const st = activeStoryQueue[activeStoryIndex] || savedStories.find(item => item.id === activeViewingStoryId);
    const shareText = st?.text || 'Angalia Story yangu mpya kwenye SHAIMA BOOK!';
    copyTextFallback(shareText, 'Ujumbe wa Story umenakiliwa ili kushare!');
  });

  btnDeleteStory?.addEventListener('click', () => {
    if (!activeViewingStoryId) return;
    const sure = confirm('Unataka kufuta Story hii?');
    if (!sure) return;
    savedStories = savedStories.filter(s => s.id !== activeViewingStoryId);
    saveStoriesToStorage();
    renderUserStories();

    if (savedStories.length > 0) {
      activeStoryQueue = savedStories.slice().reverse();
      showStoryAtIndex(Math.min(activeStoryIndex, activeStoryQueue.length - 1));
    } else {
      closeStoryViewer();
    }
  });

  function renderUserStories() {
    if (!storiesScroller) return;
    storiesScroller.querySelectorAll('.user-story-item').forEach(el => el.remove());

    if (!Array.isArray(savedStories) || savedStories.length === 0) return;

    const orderedStories = savedStories.slice().reverse();
    const latestStory = orderedStories[orderedStories.length - 1];

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'story-card user-story-item';

    const initial = (savedProfile.name || latestStory.author || 'T').trim().charAt(0).toUpperCase();
    let innerAvatarHTML = `<div class="story-avatar" style="background: linear-gradient(135deg, #d4ff00, #1769ff); color: #090a0d;">${escapeHTML(initial)}</div>`;

    if (latestStory.image) {
      innerAvatarHTML = `<img src="${latestStory.image}" alt="Story" class="story-avatar-media">`;
    } else if (latestStory.video) {
      innerAvatarHTML = `
        <div class="story-avatar-media story-video-thumb">
          <video src="${latestStory.video}" muted playsinline preload="metadata"></video>
          <span class="story-reel-dot">▶</span>
        </div>
      `;
    }

    const labelText = orderedStories.length > 1
      ? `Story (${orderedStories.length})`
      : (latestStory.label || 'Story Yako');

    btn.innerHTML = `
      <div class="story-ring vibe-ring">
        ${innerAvatarHTML}
      </div>
      <span>${escapeHTML(labelText)}</span>
    `;

    btn.addEventListener('click', () => openStoryViewer(orderedStories[0], orderedStories));

    const addBtn = document.getElementById('btn-add-story');
    const insertAnchor = addBtn ? addBtn.nextElementSibling : null;
    if (insertAnchor) {
      storiesScroller.insertBefore(btn, insertAnchor);
    } else {
      storiesScroller.appendChild(btn);
    }
  }

  savedStories = (Array.isArray(savedStories) ? savedStories : []).map((s, idx) => ({
    id: s.id || `story_${Date.now()}_${idx}`,
    author: s.author || savedProfile.name || 'Trust Music Baby',
    label: s.label || 'Story Yako',
    text: s.text || '',
    image: s.image || '',
    video: s.video || '',
    time: s.time || 'Sasa hivi'
  }));
  renderUserStories();

  document.getElementById('btn-add-story')?.addEventListener('click', () => {
    openCreateStorySheet();
  });

  document.getElementById('close-create-story')?.addEventListener('click', () => {
    clearStoryMedia();
    closeAllSheets();
  });

  document.getElementById('story-publish-btn')?.addEventListener('click', () => {
    const textVal = (storyTextInput?.value || '').trim();
    if (!textVal && !storyImageData && !storyVideoData) {
      alert('Andika ujumbe au chagua Picha / Video ya Story yako kwanza!');
      storyTextInput?.focus();
      return;
    }

    const finalizeStory = (bakedImg) => {
      const shortLabel = storyVideoData
        ? 'Reel Story'
        : bakedImg
          ? 'Photo Story'
          : (textVal.length > 11 ? `${textVal.slice(0, 11)}…` : textVal);

      const newStory = {
        id: `story_${Date.now()}`,
        author: savedProfile.name || 'Trust Music Baby',
        label: shortLabel || 'Story Yako',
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

    if (storyImageData) {
      bakeFilterIntoImageDataUrl(storyImageData, storyMediaFilter, finalizeStory);
    } else {
      finalizeStory('');
    }
  });

  const otherUsersStories = [
    { id: 'other_amina_1', author: 'Amina', label: 'Amina', time: '2h ago', text: 'Vibe mpya leo! Mambo vipi crew ya SHAIMA BOOK? ✨', image: '', video: '', isOther: true },
    { id: 'other_amina_2', author: 'Amina', label: 'Amina', time: '1h ago', text: 'Tukutane weekend kwenye vibe kali 🔥', image: '', video: '', isOther: true },
    { id: 'other_juma_1', author: 'Juma', label: 'Juma', time: '3h ago', text: 'Kazi inaendelea vizuri sana leo 💪', image: '', video: '', isOther: true },
    { id: 'other_zainab_1', author: 'Zainab', label: 'Zainab', time: '45m ago', text: 'Asante kwa support yenu kwenye post yangu ya jana 💖', image: '', video: '', isOther: true },
    { id: 'other_kelvin_1', author: 'Kelvin', label: 'Kelvin', time: '4h ago', text: 'Muziki mpya muda si mrefu unashuka 🎵', image: '', video: '', isOther: true }
  ];

  function bindOtherStoryCards() {
    if (!storiesScroller) return;
    const cards = storiesScroller.querySelectorAll('.story-card:not(.add-card):not(.user-story-item)');

    cards.forEach(card => {
      const personName = (card.querySelector('span')?.textContent || '').trim();
      if (!personName) return;

      card.addEventListener('click', () => {
        const personStories = otherUsersStories.filter(
          item => item.author.toLowerCase() === personName.toLowerCase()
        );

        const queue = personStories.length
          ? personStories
          : [{
              id: `other_${personName.toLowerCase()}`,
              author: personName,
              label: personName,
              time: 'Hivi karibuni',
              text: `Status ya ${personName} kwenye SHAIMA BOOK ✨`,
              image: '',
              video: '',
              isOther: true
            }];

        openStoryViewer(queue[0], queue);
      });
    });
  }

  bindOtherStoryCards();

  // 13. KUUNDA NA KUONYESHA MACHAPISHO + FEED FILTER BAR (ALL / WATU WENGINE / REELS / PHOTOS / MY POSTS)
  const postInput = document.getElementById('post-text-input');
  const feedList = document.getElementById('feed-list');
  const discoverUserReels = document.getElementById('discover-user-reels');
  const viewedInSession = new Set();
  let activeFeedFilter = 'all';

  function applyFeedFilter() {
    if (!feedList) return;
    const meLower = (savedProfile.name || 'Trust Music Baby').trim().toLowerCase();

    feedList.querySelectorAll('.vibe-post[data-post-id]').forEach(card => {
      const pid = card.dataset.postId;
      const obj = savedPosts.find(p => p.id === pid);
      if (!obj) {
        card.style.display = activeFeedFilter === 'all' ? '' : 'none';
        return;
      }

      const isMine = (obj.author || '').trim().toLowerCase() === meLower;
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
      { id: 'others', label: '👥 Watu Wengine' },
      { id: 'reels', label: '🎬 Reels' },
      { id: 'photos', label: '🖼️ Photos' },
      { id: 'mine', label: '👤 My Posts' }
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
        bar.querySelectorAll('[data-feed-filter]').forEach(b => {
          b.classList.toggle('active', b.dataset.feedFilter === activeFeedFilter);
        });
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

    document.querySelectorAll(`.vibe-post[data-post-id="${postId}"] .view-num`).forEach(el => {
      el.textContent = postObj.views;
    });
    renderFbStyleProfile(activeFbProfileTab);
  }

  function buildCommentsHTML(comments = []) {
    return comments.map(c => `
      <div class="comment-bubble">
        <strong>${escapeHTML(c.author)}:</strong> ${escapeHTML(c.text)}
      </div>
    `).join('');
  }

  function renderPostCard(postObj) {
    if (!feedList) return;
    ensureFeedFilterBar();

    const initial = (postObj.author || 'T').charAt(0).toUpperCase();
    const likes = Number(postObj.likes || 0);
    const views = Number(postObj.views || 0);
    const likedClass = postObj.liked ? 'liked' : '';
    const heartIcon = postObj.liked ? '💖' : '❤️';
    const savedActive = isItemSaved(postObj.id);
    const commentsList = Array.isArray(postObj.comments) ? postObj.comments : [];
    const isOwnPost = (postObj.author || '').trim().toLowerCase() === (savedProfile.name || '').trim().toLowerCase();
    const cachedPoster = postObj.video ? (videoPosterCache.get(postObj.video) || '') : '';

    const textHTML = postObj.text
      ? `<p class="post-body" style="word-break:break-word;overflow-wrap:anywhere;">${escapeHTML(postObj.text)}</p>`
      : '';

    const imageHTML = postObj.image
      ? `
        <div class="post-image-wrap" style="max-width:100%;overflow:hidden;">
          <img src="${postObj.image}" alt="Picha ya chapisho" class="post-uploaded-img" data-full-src="${postObj.image}" style="width:100%;max-height:360px;object-fit:cover;border-radius:14px;margin-top:10px;display:block;">
          ${isOwnPost ? `<button type="button" class="btn-delete-post-photo">🗑️ Futa Picha</button>` : ''}
        </div>
      `
      : '';

    const videoHTML = postObj.video
      ? `
        <div class="post-image-wrap" style="position:relative;max-width:100%;overflow:hidden;border-radius:14px;margin-top:10px;background:#0d1017;">
          <span class="reel-badge-pill">🎬 SHAIMA REEL</span>
          <video src="${postObj.video}" ${cachedPoster ? `poster="${cachedPoster}"` : ''} controls playsinline preload="metadata" style="width:100%;max-height:380px;object-fit:contain;display:block;background:#000;"></video>
        </div>
      `
      : '';

    const article = document.createElement('article');
    article.className = 'vibe-post';
    article.dataset.postId = postObj.id;
    article.style.cssText = 'max-width:100%;box-sizing:border-box;overflow-x:hidden;';
    article.innerHTML = `
      <div class="post-head" style="min-width:0;">
        <div class="author-info" style="min-width:0;">
          <div class="mini-avatar" style="flex-shrink:0;">${escapeHTML(initial)}</div>
          <div style="min-width:0;">
            <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(postObj.author)} <span class="badge-check">✔</span></strong>
            <small>${escapeHTML(postObj.time)}</small>
          </div>
        </div>
        <button type="button" class="ghost-btn" style="flex-shrink:0;">•••</button>
      </div>

      ${textHTML}
      ${imageHTML}
      ${videoHTML}

      <div class="post-tags" style="flex-wrap:wrap;">
        <span>#ShaimaBook</span>
        <span>#MyVibe</span>
        <span class="post-views-badge">👁️ <span class="view-num">${views}</span> views</span>
      </div>

      <div class="post-actions-bar" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:100%;box-sizing:border-box;">
        <button type="button" class="post-act-btn btn-post-like ${likedClass}" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span class="like-emoji">${heartIcon}</span>
          <span>Like</span>
          <span class="like-num">${likes}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-comment-toggle" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>💬</span>
          <span>Comment</span>
          <span class="comment-num">${commentsList.length}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-save ${savedActive ? 'is-saved' : ''}" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>🔖</span>
          <span class="save-label">${savedActive ? 'Saved' : 'Save'}</span>
        </button>
        <button type="button" class="post-act-btn btn-post-share" style="min-width:0;padding:8px 4px;font-size:12px;justify-content:center;gap:4px;">
          <span>↗️</span>
          <span>Share</span>
        </button>
      </div>

      <div class="comments-panel">
        <div class="comments-items">
          ${buildCommentsHTML(commentsList)}
        </div>
        <form class="comment-input-row">
          <input type="text" class="comment-field" placeholder="Andika maoni yako..." required>
          <button type="submit" class="comment-send-btn">Tuma</button>
        </form>
      </div>
    `;

    feedList.prepend(article);
    hydrateVideoPosters(article);
    applyFeedFilter();

    if (postObj.video && discoverUserReels) {
      const reelCard = document.createElement('article');
      reelCard.className = 'vibe-post';
      reelCard.style.cssText = 'margin:12px 16px;max-width:calc(100% - 32px);box-sizing:border-box;overflow:hidden;';
      reelCard.innerHTML = `
        <div class="post-head">
          <div class="author-info">
            <div class="mini-avatar">${escapeHTML(initial)}</div>
            <div>
              <strong>${escapeHTML(postObj.author)} <span class="badge-check">✔</span></strong>
              <small>${escapeHTML(postObj.time)} • Reel</small>
            </div>
          </div>
        </div>
        ${textHTML}
        <video src="${postObj.video}" ${cachedPoster ? `poster="${cachedPoster}"` : ''} controls playsinline preload="metadata" style="width:100%;max-height:360px;object-fit:contain;display:block;border-radius:12px;margin-top:8px;background:#000;"></video>
      `;
      discoverUserReels.prepend(reelCard);
      hydrateVideoPosters(reelCard);
    }
  }

  savedPosts = (Array.isArray(savedPosts) ? savedPosts : []).map((p, idx) => ({
    id: p.id || `post_${Date.now()}_${idx}`,
    author: p.author || savedProfile.name || 'Trust Music Baby',
    text: p.text || '',
    image: p.image || '',
    video: p.video || '',
    time: p.time || 'Hivi karibuni',
    likes: Number(p.likes || 0),
    views: Number(p.views || 0),
    liked: Boolean(p.liked),
    isDefaultOther: Boolean(p.isDefaultOther),
    comments: Array.isArray(p.comments) ? p.comments : []
  }));

  // Hakikisha machapisho ya mfano ya watu wengine yapo endapo hakuna chapisho la mtu mwingine
  const hasOtherPosts = savedPosts.some(
    p => (p.author || '').trim().toLowerCase() !== (savedProfile.name || 'Trust Music Baby').trim().toLowerCase()
  );
  if (!hasOtherPosts) {
    savedPosts = [...defaultOtherPosts, ...savedPosts];
  }

  // Tunapanga ili wa mwisho kuongezwa aonekane juu (prepend hufanya reverse iwe ya mwisho kuwa juu)
  savedPosts.slice().reverse().forEach(p => renderPostCard(p));
  renderFbStyleProfile(activeFbProfileTab);

  feedList?.addEventListener('play', (e) => {
    const vid = e.target.closest('video');
    if (!vid) return;
    const postId = vid.closest('.vibe-post')?.dataset.postId;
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
        author: savedProfile.name || 'Trust Music Baby',
        text: cleanText,
        image: finalImg,
        video: rawVideo,
        time: 'Sasa hivi',
        likes: 0,
        views: 0,
        liked: false,
        isDefaultOther: false,
        comments: []
      };

      savedPosts.unshift(newPost);
      savePostsToStorage();
      renderPostCard(newPost);
      renderFbStyleProfile(activeFbProfileTab);
      renderDiscoverReelsPage();
      if (onDone) onDone(true);
    };

    if (rawImage) {
      bakeFilterIntoImageDataUrl(rawImage, filterCss, saveFinal);
    } else {
      saveFinal('');
    }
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

  // 14. MENU YA ALAMA YA PLUS (+) & CREATE POST
  document.getElementById('bottom-create-btn')?.addEventListener('click', () => {
    if (!createMenuModal) return;
    createMenuModal.hidden = !createMenuModal.hidden;
  });

  createMenuModal?.addEventListener('click', (e) => {
    if (e.target === createMenuModal) {
      createMenuModal.hidden = true;
    }
  });

  document.getElementById('menu-act-post')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    if (modalPostTextarea && postInput?.value) {
      modalPostTextarea.value = postInput.value;
    }
    setTimeout(() => modalPostTextarea?.focus(), 60);
  });

  document.getElementById('menu-act-story')?.addEventListener('click', () => {
    openCreateStorySheet();
  });

  document.getElementById('menu-act-reel')?.addEventListener('click', () => {
    mediaTargetMode = 'post';
    openSheet(sheetCreatePost);
    reelInput?.click();
  });

  document.getElementById('menu-act-live')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-home');
    openSheet(sheetCreatePost);
    if (modalPostTextarea) {
      modalPostTextarea.value = '🔴 LIVE SASA: #ShaimaLive ';
      modalPostTextarea.focus();
    }
  });

  document.getElementById('menu-act-note')?.addEventListener('click', () => {
    closeAllSheets();
    switchPage('page-home');
    openSheet(sheetCreatePost);
    if (modalPostTextarea) {
      modalPostTextarea.value = '💬 Note: ';
      modalPostTextarea.focus();
    }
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
      modalPostTextarea?.focus();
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

  // 15. LIKE, COMMENT, SAVE, SHARE, IMAGE VIEWER & VIDEO VIEWER
  function openVideoViewerById(postId) {
    const postObj = savedPosts.find(item => item.id === postId);
    const card = document.querySelector(`.vibe-post[data-post-id="${postId}"]`);
    const videoSrc = postObj?.video || card?.querySelector('video')?.getAttribute('src') || '';
    if (!videoSrc) return;
    registerPostView(postId);
    playVideoFullScreen(videoSrc, postObj || null);
  }

  document.getElementById('close-share-modal')?.addEventListener('click', () => {
    const modal = document.getElementById('share-modal');
    if (modal) {
      modal.hidden = true;
      modal.style.display = 'none';
    }
  });

  document.getElementById('share-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'share-modal') {
      e.currentTarget.hidden = true;
      e.currentTarget.style.display = 'none';
    }
  });

  document.getElementById('share-opt-copy-link')?.addEventListener('click', () => {
    const linkField = document.getElementById('share-link-field');
    if (linkField?.value) {
      copyTextFallback(linkField.value, 'Link imenakiliwa!');
    }
  });

  document.getElementById('share-opt-copy-text')?.addEventListener('click', () => {
    const linkField = document.getElementById('share-link-field');
    const textVal = linkField?.dataset.fullText || linkField?.value || '';
    if (textVal) {
      copyTextFallback(textVal, 'Maandishi ya chapisho yamenakiliwa!');
    }
  });

  document.addEventListener('click', (e) => {
    const openVidBtn = e.target.closest('.btn-open-video-viewer');
    if (openVidBtn) {
      const card = openVidBtn.closest('.vibe-post');
      const postId = card?.dataset.postId;
      if (postId) openVideoViewerById(postId);
      return;
    }

    const postLikeBtn = e.target.closest('.btn-post-like');
    if (postLikeBtn) {
      const card = postLikeBtn.closest('.vibe-post');
      const postId = card?.dataset.postId;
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
      const card = postSaveBtn.closest('.vibe-post');
      const postId = card?.dataset.postId;
      const postObj = savedPosts.find(item => item.id === postId);
      if (postObj) {
        toggleSaveItem(postObj);
        syncPostCardUI(postObj);
      }
      return;
    }

    const clickedPostImg = e.target.closest('.post-uploaded-img');
    if (clickedPostImg) {
      const viewerModal = document.getElementById('image-viewer-modal');
      const viewerImg = document.getElementById('viewer-full-image');
      const viewerCaption = document.getElementById('viewer-caption');
      const card = clickedPostImg.closest('.vibe-post');
      const postId = card?.dataset.postId;
      const author = card?.querySelector('.author-info strong')?.textContent?.trim() || 'SHAIMA BOOK';
      const bodyText = card?.querySelector('.post-body')?.textContent?.trim() || '';

      if (postId) registerPostView(postId);

      if (viewerImg) viewerImg.src = clickedPostImg.dataset.fullSrc || clickedPostImg.src;
      if (viewerCaption) viewerCaption.textContent = bodyText ? `${author}: ${bodyText}` : `Picha ya ${author}`;
      if (viewerModal) viewerModal.hidden = false;
      return;
    }

    if (e.target.closest('#btn-close-viewer') || e.target.closest('#close-image-viewer')) {
      const viewerModal = document.getElementById('image-viewer-modal');
      const viewerImg = document.getElementById('viewer-full-image');
      if (viewerModal) viewerModal.hidden = true;
      if (viewerImg) viewerImg.src = '';
      return;
    }

    const deletePhotoBtn = e.target.closest('.btn-delete-post-photo');
    if (deletePhotoBtn) {
      const sure = confirm('Unataka kufuta picha hii kwenye chapisho lako?');
      if (!sure) return;

      const card = deletePhotoBtn.closest('.vibe-post');
      const postId = card?.dataset.postId;
      const postObj = savedPosts.find(item => item.id === postId);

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
      const card = commentToggle.closest('.vibe-post');
      const panel = card?.querySelector('.comments-panel');
      if (panel) {
        panel.classList.toggle('open');
        if (panel.classList.contains('open')) {
          panel.querySelector('.comment-field')?.focus();
        }
      }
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

    const railLike = e.target.closest('.like-action');
    if (railLike) {
      const icon = railLike.querySelector('span');
      const isLiked = railLike.classList.toggle('is-liked');
      if (icon) icon.textContent = isLiked ? '💖' : '❤️';
    }

    const railSave = e.target.closest('.save-action');
    if (railSave) {
      const label = railSave.querySelector('small');
      const isSaved = railSave.classList.toggle('is-saved');
      if (label) label.textContent = isSaved ? 'Saved' : 'Save';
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
    const postId = card?.dataset.postId;
    const postObj = savedPosts.find(item => item.id === postId);

    const newComment = {
      author: savedProfile.name || 'Trust Music Baby',
      text: commentText
    };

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

  // 15B. KAMERA, FILTERS & RECORD YA MOJA KWA MOJA
  const camRecModal = document.getElementById('shaima-camera-record-modal');
  const camRecVideo = document.getElementById('cam-rec-video');
  const camRecTitle = document.getElementById('cam-rec-title');
  const camRecTimer = document.getElementById('cam-rec-timer');
  const camToggleRecordBtn = document.getElementById('cam-toggle-record-btn');
  const camSnapPhotoBtn = document.getElementById('cam-snap-photo-btn');
  const camFlipBtn = document.getElementById('cam-flip-btn');
  const camCloseBtn = document.getElementById('cam-close-btn');

  let activeCamStream = null;
  let activeCamFacing = 'user';
  let activeCamFilter = 'none';
  let mediaRecorderRef = null;
  let recordedChunksRef = [];
  let recordTimerInterval = null;
  let recordSeconds = 0;
  let filteredRecordCanvas = null;
  let filteredRecordAnimId = null;

  function stopFilteredRecordLoop() {
    if (filteredRecordAnimId) {
      cancelAnimationFrame(filteredRecordAnimId);
      filteredRecordAnimId = null;
    }
    filteredRecordCanvas = null;
  }

  function stopCameraAndRecording() {
    clearInterval(recordTimerInterval);
    recordTimerInterval = null;
    recordSeconds = 0;
    stopFilteredRecordLoop();

    if (camRecTimer) {
      camRecTimer.hidden = true;
      camRecTimer.textContent = '● REC 00s';
    }
    if (camToggleRecordBtn) camToggleRecordBtn.textContent = '⏺️ Anza Record';

    if (mediaRecorderRef && mediaRecorderRef.state !== 'inactive') {
      try { mediaRecorderRef.stop(); } catch (e) {}
    }
    mediaRecorderRef = null;
    recordedChunksRef = [];

    if (activeCamStream) {
      activeCamStream.getTracks().forEach(t => t.stop());
      activeCamStream = null;
    }
    if (camRecVideo) camRecVideo.srcObject = null;
  }

  function applyCameraFilterUI(filterCss) {
    activeCamFilter = filterCss || 'none';
    if (camRecVideo) {
      camRecVideo.style.filter = activeCamFilter;
    }
    document.querySelectorAll('#cam-filters-bar [data-cam-filter]').forEach(btn => {
      btn.classList.toggle('active', (btn.dataset.camFilter || 'none') === activeCamFilter);
    });
  }

  async function openCameraRecordModal(mode = 'camera', target = 'post') {
    mediaTargetMode = target;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !camRecModal || !camRecVideo) {
      alert('Kivinjari hiki hakiruhusu kamera ya moja kwa moja. Tumia Picha au Reel.');
      return;
    }

    stopCameraAndRecording();
    applyCameraFilterUI(activeCamFilter);

    if (camRecTitle) {
      camRecTitle.textContent = mode === 'record'
        ? `⏺️ Record Video (${target === 'story' ? 'Story' : 'Post'})`
        : `📷 Kamera (${target === 'story' ? 'Story' : 'Post'})`;
    }

    camRecModal.hidden = false;
    camRecModal.style.display = 'flex';

    try {
      activeCamStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: activeCamFacing, width: { ideal: 720 }, height: { ideal: 960 } },
        audio: mode === 'record'
      });
      camRecVideo.srcObject = activeCamStream;
      camRecVideo.style.filter = activeCamFilter;
      await camRecVideo.play();
    } catch (err) {
      alert('Imeshindikana kufungua kamera. Hakikisha umeruhusu Camera/Microphone kwenye kivinjari.');
      camRecModal.style.display = 'none';
      camRecModal.hidden = true;
    }
  }

  camCloseBtn?.addEventListener('click', () => {
    stopCameraAndRecording();
    if (camRecModal) {
      camRecModal.style.display = 'none';
      camRecModal.hidden = true;
    }
  });

  camFlipBtn?.addEventListener('click', () => {
    activeCamFacing = activeCamFacing === 'user' ? 'environment' : 'user';
    const currentMode = mediaRecorderRef && mediaRecorderRef.state === 'recording' ? 'record' : 'camera';
    openCameraRecordModal(currentMode, mediaTargetMode);
  });

  document.querySelectorAll('#cam-filters-bar [data-cam-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      applyCameraFilterUI(btn.dataset.camFilter || 'none');
    });
  });

  camSnapPhotoBtn?.addEventListener('click', () => {
    if (!camRecVideo || !camRecVideo.videoWidth) return;
    const canvas = document.createElement('canvas');
    const maxW = 720;
    let w = camRecVideo.videoWidth;
    let h = camRecVideo.videoHeight;
    if (w > maxW) {
      h = Math.round((h * maxW) / w);
      w = maxW;
    }
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.filter = activeCamFilter;
    ctx.drawImage(camRecVideo, 0, 0, w, h);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);

    if (mediaTargetMode === 'story') {
      storyVideoData = '';
      storyImageData = dataUrl;
      storyMediaFilter = 'none';
    } else {
      selectedVideoData = '';
      selectedImageData = dataUrl;
      selectedMediaFilter = 'none';
    }
    syncMediaPreviews();

    stopCameraAndRecording();
    camRecModal.style.display = 'none';
    camRecModal.hidden = true;
  });

  camToggleRecordBtn?.addEventListener('click', async () => {
    if (!mediaRecorderRef || mediaRecorderRef.state === 'inactive') {
      try {
        if (!activeCamStream || activeCamStream.getAudioTracks().length === 0) {
          if (activeCamStream) activeCamStream.getTracks().forEach(t => t.stop());
          activeCamStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: activeCamFacing, width: { ideal: 720 }, height: { ideal: 960 } },
            audio: true
          });
          if (camRecVideo) {
            camRecVideo.srcObject = activeCamStream;
            camRecVideo.style.filter = activeCamFilter;
            await camRecVideo.play();
          }
        }

        let streamForRecorder = activeCamStream;
        if (camRecVideo && camRecVideo.videoWidth && camRecVideo.videoHeight && typeof document.createElement('canvas').captureStream === 'function') {
          filteredRecordCanvas = document.createElement('canvas');
          filteredRecordCanvas.width = Math.min(camRecVideo.videoWidth, 640);
          filteredRecordCanvas.height = Math.round((filteredRecordCanvas.width * camRecVideo.videoHeight) / camRecVideo.videoWidth);
          const fCtx = filteredRecordCanvas.getContext('2d');

          const drawFilteredFrame = () => {
            if (!camRecVideo || camRecVideo.paused || camRecVideo.ended) {
              filteredRecordAnimId = requestAnimationFrame(drawFilteredFrame);
              return;
            }
            fCtx.save();
            fCtx.filter = activeCamFilter || 'none';
            fCtx.drawImage(camRecVideo, 0, 0, filteredRecordCanvas.width, filteredRecordCanvas.height);
            fCtx.restore();
            filteredRecordAnimId = requestAnimationFrame(drawFilteredFrame);
          };
          drawFilteredFrame();

          const canvasStream = filteredRecordCanvas.captureStream(24);
          const tracks = [...canvasStream.getVideoTracks(), ...activeCamStream.getAudioTracks()];
          streamForRecorder = new MediaStream(tracks);
        }

        recordedChunksRef = [];
        mediaRecorderRef = new MediaRecorder(streamForRecorder);
        mediaRecorderRef.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunksRef.push(ev.data);
        };
        mediaRecorderRef.onstop = () => {
          const blob = new Blob(recordedChunksRef, { type: mediaRecorderRef?.mimeType || 'video/webm' });
          const reader = new FileReader();
          reader.onload = (ev) => {
            const vidUrl = ev.target.result;
            if (mediaTargetMode === 'story') {
              storyImageData = '';
              storyVideoData = vidUrl;
              storyMediaFilter = 'none';
            } else {
              selectedImageData = '';
              selectedVideoData = vidUrl;
              selectedMediaFilter = 'none';
            }
            syncMediaPreviews();
            stopCameraAndRecording();
            if (camRecModal) {
              camRecModal.style.display = 'none';
              camRecModal.hidden = true;
            }
          };
          reader.readAsDataURL(blob);
        };

        mediaRecorderRef.start();
        recordSeconds = 0;
        if (camRecTimer) {
          camRecTimer.hidden = false;
          camRecTimer.textContent = '● REC 00s';
        }
        if (camToggleRecordBtn) camToggleRecordBtn.textContent = '⏹️ Maliza Record';

        recordTimerInterval = setInterval(() => {
          recordSeconds += 1;
          if (camRecTimer) {
            camRecTimer.textContent = `● REC ${String(recordSeconds).padStart(2, '0')}s`;
          }
        }, 1000);
      } catch (err) {
        alert('Imeshindikana kuanza kurekodi video kwenye kifaa hiki.');
      }
    } else if (mediaRecorderRef.state === 'recording') {
      mediaRecorderRef.stop();
    }
  });

  document.getElementById('btn-open-camera')?.addEventListener('click', () => openCameraRecordModal('camera', 'post'));
  document.getElementById('btn-open-record')?.addEventListener('click', () => openCameraRecordModal('record', 'post'));
  document.getElementById('modal-open-camera')?.addEventListener('click', () => openCameraRecordModal('camera', 'post'));
  document.getElementById('modal-open-record')?.addEventListener('click', () => openCameraRecordModal('record', 'post'));
  document.getElementById('story-open-camera')?.addEventListener('click', () => openCameraRecordModal('camera', 'story'));
  document.getElementById('story-open-record')?.addEventListener('click', () => openCameraRecordModal('record', 'story'));
});

// 16. SPLASH SCREEN YA MWANZO
window.addEventListener('load', () => {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  setTimeout(() => {
    splash.classList.add('splash-hide');
    setTimeout(() => {
      splash.style.display = 'none';
    }, 380);
  }, 2200);
});
