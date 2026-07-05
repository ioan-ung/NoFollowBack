(() => {
  'use strict';

  // ---------- Theme ----------
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('nfb-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('nfb-theme', next);
  });

  // ---------- State ----------
  const state = {
    followers: null, // Set<string>
    following: null, // Set<string>
    activeTab: 'notback',
  };

  // ---------- Parsing ----------
  // Extracts a list of usernames from raw file text, regardless of whether
  // it's Instagram's JSON export, the older HTML export, or a plain text/CSV list.
  function extractUsernames(rawText) {
    const usernames = new Set();

    // 1) Try JSON first (Instagram's current export format).
    try {
      const data = JSON.parse(rawText);
      collectFromJson(data, usernames);
      if (usernames.size > 0) return usernames;
    } catch (e) {
      // not JSON, fall through
    }

    // 2) Look for instagram.com/<username> links (HTML export or stray links in text).
    const linkRegex = /instagram\.com\/([A-Za-z0-9._]+)/g;
    const ignoredPaths = new Set(['p', 'reel', 'reels', 'explore', 'accounts', 'direct', 'stories', 'tv', 'about', 'legal', 'privacy']);
    let match;
    while ((match = linkRegex.exec(rawText)) !== null) {
      const candidate = match[1].replace(/\/+$/, '');
      if (candidate && !ignoredPaths.has(candidate.toLowerCase())) {
        usernames.add(candidate.toLowerCase());
      }
    }
    if (usernames.size > 0) return usernames;

    // 3) Fall back to plain text: one username per line (or comma/whitespace separated).
    rawText
      .split(/[\r\n,;]+/)
      .map(s => s.trim().replace(/^@/, ''))
      .filter(Boolean)
      .forEach(u => usernames.add(u.toLowerCase()));

    return usernames;
  }

  function collectFromJson(data, usernames) {
    if (Array.isArray(data)) {
      data.forEach(entry => collectFromEntry(entry, usernames));
      return;
    }
    if (data && typeof data === 'object') {
      // Known wrapper keys used by Instagram's export.
      const knownKeys = ['relationships_following', 'relationships_followers', 'relationships_permanent_follow_requests'];
      for (const key of knownKeys) {
        if (Array.isArray(data[key])) {
          data[key].forEach(entry => collectFromEntry(entry, usernames));
        }
      }
      if (usernames.size > 0) return;
      // Unknown shape: scan for the first array of entries anywhere in the object.
      for (const val of Object.values(data)) {
        if (Array.isArray(val)) {
          val.forEach(entry => collectFromEntry(entry, usernames));
        }
      }
    }
  }

  function collectFromEntry(entry, usernames) {
    if (!entry || typeof entry !== 'object') return;
    if (Array.isArray(entry.string_list_data)) {
      entry.string_list_data.forEach(item => {
        if (item && item.value) usernames.add(String(item.value).toLowerCase());
      });
    } else if (entry.value) {
      usernames.add(String(entry.value).toLowerCase());
    } else if (entry.username) {
      usernames.add(String(entry.username).toLowerCase());
    }
  }

  // ---------- Upload handling ----------
  function setupDropZone(dropId, inputId, statusId, kind) {
    const drop = document.getElementById(dropId);
    const input = document.getElementById(inputId);
    const status = document.getElementById(statusId);

    const handleFile = (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const usernames = extractUsernames(reader.result);
        state[kind] = usernames;
        drop.classList.add('loaded');
        status.textContent = `${file.name} — ${usernames.size} accounts`;
        updateCompareButton();
      };
      reader.onerror = () => {
        status.textContent = 'Could not read that file.';
      };
      reader.readAsText(file);
    };

    drop.addEventListener('click', () => input.click());
    input.addEventListener('change', (e) => handleFile(e.target.files[0]));

    ['dragenter', 'dragover'].forEach(evt =>
      drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.add('dragover'); })
    );
    ['dragleave', 'drop'].forEach(evt =>
      drop.addEventListener(evt, (e) => { e.preventDefault(); drop.classList.remove('dragover'); })
    );
    drop.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
  }

  setupDropZone('dropFollowers', 'fileFollowers', 'statusFollowers', 'followers');
  setupDropZone('dropFollowing', 'fileFollowing', 'statusFollowing', 'following');

  function updateCompareButton() {
    document.getElementById('compareBtn').disabled = !(state.followers && state.following);
  }

  // ---------- Sample data ----------
  document.getElementById('sampleBtn').addEventListener('click', () => {
    const followers = ['alice', 'bob', 'zara_travels', 'mike.codes', 'nina_art', 'thefoodguy'];
    const following = ['alice', 'zara_travels', 'celebrity_account', 'random.startup', 'mike.codes', 'old_friend99'];
    state.followers = new Set(followers);
    state.following = new Set(following);

    const df = document.getElementById('dropFollowers');
    const dg = document.getElementById('dropFollowing');
    df.classList.add('loaded');
    dg.classList.add('loaded');
    document.getElementById('statusFollowers').textContent = `sample data — ${followers.length} accounts`;
    document.getElementById('statusFollowing').textContent = `sample data — ${following.length} accounts`;
    updateCompareButton();
    runCompare();
  });

  // ---------- Compare ----------
  document.getElementById('compareBtn').addEventListener('click', runCompare);

  let computed = { notback: [], fans: [], mutual: [] };

  function runCompare() {
    const followers = state.followers;
    const following = state.following;
    if (!followers || !following) return;

    computed.notback = [...following].filter(u => !followers.has(u)).sort();
    computed.fans = [...followers].filter(u => !following.has(u)).sort();
    computed.mutual = [...following].filter(u => followers.has(u)).sort();

    renderStats(followers.size, following.size);
    document.getElementById('results').hidden = false;
    renderList();
    document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderStats(followersCount, followingCount) {
    const stats = document.getElementById('stats');
    stats.innerHTML = `
      <div class="stat-card">
        <div class="stat-num">${followersCount}</div>
        <div class="stat-label">Followers</div>
      </div>
      <div class="stat-card">
        <div class="stat-num">${followingCount}</div>
        <div class="stat-label">Following</div>
      </div>
      <div class="stat-card bad">
        <div class="stat-num">${computed.notback.length}</div>
        <div class="stat-label">Don't follow back</div>
      </div>
      <div class="stat-card good">
        <div class="stat-num">${computed.mutual.length}</div>
        <div class="stat-label">Mutuals</div>
      </div>
    `;
  }

  // ---------- Tabs ----------
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      state.activeTab = tab.dataset.tab;
      renderList();
    });
  });

  document.getElementById('search').addEventListener('input', renderList);

  function currentList() {
    const list = computed[state.activeTab] || [];
    const q = document.getElementById('search').value.trim().toLowerCase();
    if (!q) return list;
    return list.filter(u => u.includes(q));
  }

  function renderList() {
    const list = currentList();
    const ul = document.getElementById('userList');
    const empty = document.getElementById('emptyState');

    if (list.length === 0) {
      ul.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    ul.innerHTML = list.map(username => {
      const initial = username.charAt(0).toUpperCase();
      return `
        <li class="user-item">
          <div class="avatar">${escapeHtml(initial)}</div>
          <div class="uname"><a href="https://instagram.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer">@${escapeHtml(username)}</a></div>
          <a class="open-link" href="https://instagram.com/${encodeURIComponent(username)}" target="_blank" rel="noopener noreferrer" title="Open profile">↗</a>
        </li>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // ---------- Copy / Export ----------
  document.getElementById('copyBtn').addEventListener('click', async () => {
    const text = currentList().map(u => `@${u}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      flashButton('copyBtn', 'Copied!');
    } catch (e) {
      flashButton('copyBtn', 'Copy failed');
    }
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    const text = currentList().map(u => `@${u}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.activeTab}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  });

  function flashButton(id, msg) {
    const btn = document.getElementById(id);
    const original = btn.textContent;
    btn.textContent = msg;
    setTimeout(() => { btn.textContent = original; }, 1200);
  }
})();
