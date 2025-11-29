// app.js - Clean consolidated implementation
document.addEventListener('DOMContentLoaded', () => {
  const demoUser = { username: 'guest', email: 'guest@example.com', isPremium: false };
  const currentUser = JSON.parse(sessionStorage.getItem('currentUser')) || demoUser;

  const videoFeed = document.querySelector('.video-feed-container');
  const uploadBtns = document.querySelectorAll('.upload-btn');
  const uploadInputMain = document.getElementById('upload-input');
  const uploadInputProfile = document.getElementById('upload-input-profile');
  const uploadInputs = [];
  if (uploadInputMain) uploadInputs.push(uploadInputMain);
  if (uploadInputProfile) uploadInputs.push(uploadInputProfile);

  const commentsModal = document.getElementById('comments-modal');
  const commentsList = document.getElementById('comments-list');
  const commentInput = document.getElementById('comment-input');
  const postCommentBtn = document.getElementById('post-comment');
  const commentsClose = document.querySelector('.comments-close');
  const notificationsModal = document.getElementById('notifications-modal');
  const notificationsList = document.getElementById('notifications-list');
  const notificationsClose = document.querySelector('.notifications-close');
  const clearNotificationsBtn = document.getElementById('clear-notifications');
  const premiumBtn = document.getElementById('premium-btn');
  const premiumModal = document.getElementById('premium-modal');
  const premiumClose = document.querySelector('.close-btn');
  const premiumVerifyBtn = document.getElementById('verify-payment-btn');

  let videos = JSON.parse(localStorage.getItem('videos')) || [
    { id: 1, src: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', username: '@bunny', caption: 'Big Buck Bunny', likes: 1200, commentsCount: 4, commentsList: [{ user: '@fan1', text: 'Nice!' }], shares: 14, isPremiumOnly: false },
    { id: 2, src: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4', username: '@dreamer', caption: 'Elephants Dream', likes: 900, commentsCount: 7, commentsList: [], shares: 3, isPremiumOnly: true }
  ];
  function saveVideos() { localStorage.setItem('videos', JSON.stringify(videos)); }
  function formatCount(n) { if (n === undefined || n === null) return 0; if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'; if (n >= 1000) return (n / 1000).toFixed(1) + 'K'; return n; }
  function pushNotification(owner, text) { const list = JSON.parse(localStorage.getItem('notifications') || '[]'); list.push({ id: Date.now(), owner, text, time: new Date().toISOString(), read: false }); localStorage.setItem('notifications', JSON.stringify(list)); }

  function createCard(video) {
    const wrapper = document.createElement('div'); wrapper.className = 'video-container'; wrapper.dataset.id = video.id;
    const overlay = document.createElement('div'); overlay.className = 'video-overlay'; const uname = document.createElement('div'); uname.className = 'username'; uname.textContent = video.username; overlay.appendChild(uname); const caption = document.createElement('div'); caption.className = 'caption'; caption.textContent = video.caption; overlay.appendChild(caption);
    const sidebar = document.createElement('div'); sidebar.className = 'video-sidebar'; const actions = document.createElement('div'); actions.className = 'video-actions'; const likeBtn = document.createElement('button'); likeBtn.className = 'like-btn'; likeBtn.innerHTML = `❤️<span>${formatCount(video.likes)}</span>`; const commentBtn = document.createElement('button'); commentBtn.className = 'comment-btn'; commentBtn.innerHTML = `💬<span>${formatCount(video.commentsCount)}</span>`; const shareBtn = document.createElement('button'); shareBtn.className = 'share-btn'; shareBtn.innerText = '🔗'; actions.appendChild(likeBtn); actions.appendChild(commentBtn); actions.appendChild(shareBtn); const avatar = document.createElement('img'); avatar.className = 'profile-pic'; avatar.src = `https://i.pravatar.cc/150?u=${video.username}`; sidebar.appendChild(actions); sidebar.appendChild(avatar);

    let media;
    if (video.type && video.type.startsWith('image')) { media = document.createElement('img'); media.className = 'post-image'; media.src = video.src; media.alt = video.caption || ''; }
    else { media = document.createElement('video'); media.src = video.src; media.loop = true; media.playsInline = true; media.muted = true; }

    likeBtn.addEventListener('click', () => { const v = videos.find(x => x.id === video.id); if (!v) return; v.likes = (v.likes || 0) + 1; saveVideos(); if (likeBtn.querySelector('span')) likeBtn.querySelector('span').textContent = formatCount(v.likes); pushNotification(v.username.replace('@',''), `${currentUser.username} liked your video`); });
    commentBtn.addEventListener('click', () => openComments(video.id));
    shareBtn.addEventListener('click', () => { const u = `${location.origin}${location.pathname}?video=${video.id}`; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(()=>alert('Copied')); else prompt('Copy this link', u); });
    avatar.addEventListener('click', () => { const user = video.username.startsWith('@') ? video.username.substring(1) : video.username; window.location.href = `profile.html?user=${encodeURIComponent(user)}`; });

    if (media.tagName === 'VIDEO') { const btn = document.createElement('button'); btn.classList.add('play-pause-btn'); btn.innerText = '►'; btn.addEventListener('click', (e) => { e.stopPropagation(); if (media.paused) { media.play(); btn.innerText = '❚❚'; } else { media.pause(); btn.innerText = '►'; } }); media.addEventListener('click', () => { if (media.paused) { media.play(); btn.innerText = '❚❚'; } else { media.pause(); btn.innerText = '►'; } }); wrapper.appendChild(media); wrapper.appendChild(btn); } else wrapper.appendChild(media);

    if (video.isPremiumOnly && !currentUser.isPremium) { const lock = document.createElement('div'); lock.classList.add('lock-overlay'); lock.innerHTML = '<div>🔒 Premium</div>'; const buy = document.createElement('button'); buy.classList.add('buy-premium-btn'); buy.textContent = 'Get Premium'; buy.addEventListener('click', () => { if (premiumBtn) premiumBtn.click(); }); lock.appendChild(buy); wrapper.appendChild(lock); }
    wrapper.appendChild(overlay); wrapper.appendChild(sidebar); return wrapper;
  }

  let visibleVideo = null; const observer = new IntersectionObserver(entries => { entries.forEach(entry => { const v = entry.target.querySelector('video'); if (!v) return; if (entry.isIntersecting) { v.play().catch(()=>{}); visibleVideo = v; } else { v.pause(); if (visibleVideo === v) visibleVideo = null; } }); }, { threshold: 0.6 });
  function attachObservers() { document.querySelectorAll('.video-container').forEach(n => observer.observe(n)); }
  function render() { if (!videoFeed) return; videoFeed.innerHTML = ''; videos.forEach(v => videoFeed.appendChild(createCard(v))); attachObservers(); }

  uploadBtns.forEach(b => b.addEventListener('click', () => { if (uploadInputs.length) uploadInputs[0].click(); }));
  uploadInputs.forEach(i => i.addEventListener('change', (e) => { const f = e.target.files[0]; if (!f) return; const id = videos.length + 1; const obj = { id, src: URL.createObjectURL(f), username: `@${currentUser.username}`, caption: 'New upload', likes: 0, commentsCount: 0, commentsList: [], shares: 0 }; if (f.type && f.type.startsWith('image')) obj.type = f.type; videos.push(obj); saveVideos(); render(); }));

  let currentComment = null;
  function openComments(id) { const v = videos.find(x => x.id === id); if (!v || !commentsModal) return; currentComment = v; commentsList.innerHTML = ''; (v.commentsList || []).forEach(c => { const d = document.createElement('div'); d.textContent = `${c.user}: ${c.text}`; commentsList.appendChild(d); }); commentsModal.style.display = 'flex'; }
  if (postCommentBtn) postCommentBtn.addEventListener('click', () => { if (!currentComment || !commentInput) return; const t = (commentInput.value||'').trim(); if (!t) return; currentComment.commentsList = currentComment.commentsList || []; currentComment.commentsList.push({ user: `@${currentUser.username}`, text: t }); currentComment.commentsCount = (currentComment.commentsCount||0) + 1; saveVideos(); openComments(currentComment.id); commentInput.value = ''; });
  if (commentsClose) commentsClose.addEventListener('click', () => { if (commentsModal) commentsModal.style.display = 'none'; currentComment = null; });

  const inboxBtn = document.getElementById('inbox-btn'); if (inboxBtn) { inboxBtn.addEventListener('click', () => { const all = JSON.parse(localStorage.getItem('notifications') || '[]'); notificationsList.innerHTML = ''; all.filter(n => n.owner === currentUser.username).forEach(n => { const li = document.createElement('li'); li.textContent = `${n.text} (${new Date(n.time).toLocaleString()})`; notificationsList.appendChild(li); }); if (notificationsModal) notificationsModal.style.display = 'flex'; }); }
  if (notificationsClose) notificationsClose.addEventListener('click', () => { if (notificationsModal) notificationsModal.style.display = 'none'; });
  if (clearNotificationsBtn) clearNotificationsBtn.addEventListener('click', () => { localStorage.setItem('notifications', JSON.stringify([])); if (notificationsList) notificationsList.innerHTML = ''; });

  if (premiumBtn && premiumModal && premiumClose && premiumVerifyBtn) {
    premiumBtn.addEventListener('click', () => premiumModal.style.display = 'flex');
    premiumClose.addEventListener('click', () => premiumModal.style.display = 'none');
    premiumVerifyBtn.addEventListener('click', () => { const tx = document.getElementById('transaction-id').value; if (tx === '100') { const users = JSON.parse(localStorage.getItem('tiktok_users') || '[]'); const idx = users.findIndex(u => u.email === currentUser.email); if (idx !== -1) { users[idx].isPremium = true; localStorage.setItem('tiktok_users', JSON.stringify(users)); sessionStorage.setItem('currentUser', JSON.stringify(users[idx])); alert('You are now Premium'); location.reload(); } } else alert('Invalid transaction'); });
  }

  const homeBtn = document.getElementById('home-btn'); if (homeBtn) homeBtn.addEventListener('click', () => { if (videoFeed) videoFeed.scrollTo({ top: 0, behavior: 'smooth' }); else window.location.href = 'index.html'; });
  const discoverBtn = document.getElementById('discover-btn'); if (discoverBtn) discoverBtn.addEventListener('click', () => alert('Discover: coming soon'));
  const meBtn = document.getElementById('me-btn'); if (meBtn) meBtn.addEventListener('click', () => { window.location.href = `profile.html?user=${encodeURIComponent(currentUser.username)}`; });
  document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (visibleVideo) { if (visibleVideo.paused) visibleVideo.play(); else visibleVideo.pause(); } } if (e.key === 'm') { if (visibleVideo) visibleVideo.muted = !visibleVideo.muted; } });

  render();
});
