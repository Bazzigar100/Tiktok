document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const urlParams = new URLSearchParams(window.location.search);
    const viewingUserParam = urlParams.get('user');
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }

    // If a user is specified in the URL, view that user's profile; otherwise view the logged-in user's profile
    let viewingUser = currentUser;
    if (viewingUserParam && viewingUserParam !== currentUser.username) {
        // try to find user in localStorage by username
        const users = JSON.parse(localStorage.getItem('tiktok_users')) || [];
        const found = users.find(u => u.username === viewingUserParam);
        if (found) viewingUser = found;
        else {
            document.getElementById('profile-username').textContent = `@${viewingUserParam}`;
            document.getElementById('profile-avatar').src = `https://i.pravatar.cc/150?u=${viewingUserParam}`;
        }
    }

    document.getElementById('profile-username').textContent = `@${viewingUser.username}`;
    document.getElementById('profile-avatar').src = `https://i.pravatar.cc/150?u=${viewingUser.email || viewingUser.username}`;

    const gallery = document.getElementById('video-gallery');
    const videos = JSON.parse(localStorage.getItem('videos')) || [];
    const myContent = videos.filter(v => v.username === `@${viewingUser.username}`);

    if (myContent.length === 0) {
        gallery.innerHTML = '<p>No uploads yet — upload from the home screen to see them here.</p>';
    } else {
        myContent.forEach(item => {
            const wrapper = document.createElement('div');
            wrapper.classList.add('video-gallery-item');
            if (item.type && item.type.startsWith('image')) {
                const img = document.createElement('img');
                img.src = item.src;
                img.classList.add('post-image');
                img.addEventListener('click', () => {
                    // toggle fullscreen view for images
                    if (!document.fullscreenElement) {
                        img.requestFullscreen().catch(() => {});
                    } else {
                        document.exitFullscreen().catch(() => {});
                    }
                });
                wrapper.appendChild(img);
                gallery.appendChild(wrapper);
            } else {
                const vid = document.createElement('video');
                vid.src = item.src;
                vid.muted = true;
                vid.loop = true;
                vid.controls = true;
                vid.addEventListener('click', () => {
                    // open in a new page or toggle fullscreen for now
                    if (!document.fullscreenElement) {
                        vid.requestFullscreen().catch(() => {});
                    } else {
                        document.exitFullscreen().catch(() => {});
                    }
                });
                wrapper.appendChild(vid);
                gallery.appendChild(wrapper);
            }
        });
    }

    document.getElementById('back-btn').addEventListener('click', () => {
        window.location.href = 'index.html';
    });

    const followBtn = document.getElementById('follow-btn');
    // If viewing own profile, show edit profile option
    if (viewingUser.username === currentUser.username) {
        followBtn.textContent = 'Edit Profile';
        followBtn.addEventListener('click', () => {
            alert('Edit Profile: coming soon.');
        });
    } else {
        // Manage a very simple follower list in localStorage
        const followerKey = `followers_${viewingUser.username}`;
        const followers = JSON.parse(localStorage.getItem(followerKey)) || [];
        const isFollowing = followers.includes(currentUser.username);
        followBtn.textContent = isFollowing ? 'Following' : 'Follow';
        followBtn.addEventListener('click', () => {
            let updated = JSON.parse(localStorage.getItem(followerKey)) || [];
            if (updated.includes(currentUser.username)) {
                updated = updated.filter(u => u !== currentUser.username);
                followBtn.textContent = 'Follow';
            } else {
                updated.push(currentUser.username);
                followBtn.textContent = 'Following';
            }
            localStorage.setItem(followerKey, JSON.stringify(updated));
        });
    }
});
