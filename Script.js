/* ===== Eventify – script.js ===== */
(() => {
  'use strict';

  /* ==========================================================
     CONFIG  –  PASTE YOUR GOOGLE APPS SCRIPT WEB APP URL BELOW
     ========================================================== */
  const CONFIG = {
    // >>>>>>>>>> PASTE YOUR WEB APP URL BETWEEN THE QUOTES (ends with /exec) <<<<<<<<<<
    APPS_SCRIPT_URL: 'PASTE_YOUR_WEB_APP_URL_HERE',
    REQUEST_TIMEOUT_MS: 30000
  };

  const KEYS = { theme: 'eventify-theme', token: 'eventify-admin-token', registered: 'eventify-registered' };

  /* ---------- Event data ---------- */
  const UNSPLASH = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;
  const EVENTS = [
    { id: 'ev1', title: 'TechNova Hackathon 2027', category: 'Technology', date: '2027-01-24', time: '09:00 AM – 06:00 PM', venue: 'Innovation Hall, Main Campus',
      description: 'A 9-hour build sprint. Form a team of up to four and ship a working prototype for a real campus problem.', image: UNSPLASH('photo-1540575467063-178a50c2df87') },
    { id: 'ev2', title: 'Rhythm & Roots Cultural Night', category: 'Cultural', date: '2027-02-06', time: '05:30 PM – 10:00 PM', venue: 'Open Air Auditorium',
      description: 'Live music, dance and theatre performances from student clubs across the region.', image: UNSPLASH('photo-1492684223066-81342ee5ff30') },
    { id: 'ev3', title: 'Career Launchpad Workshop', category: 'Career', date: '2027-02-13', time: '10:00 AM – 01:00 PM', venue: 'Seminar Hall B',
      description: 'Resume reviews, mock interviews and tips from recruiters on landing your first internship.', image: UNSPLASH('photo-1523580494863-6f3031224c94') },
    { id: 'ev4', title: 'Startup Pitch Summit', category: 'Business', date: '2027-02-27', time: '11:00 AM – 04:00 PM', venue: 'Conference Centre',
      description: 'Student founders pitch to a panel of mentors and investors. Audience members can vote for their favorite.', image: UNSPLASH('photo-1505373877841-8d25f7d46678') },
    { id: 'ev5', title: 'Inter-College Sports Meet', category: 'Sports', date: '2027-03-12', time: '08:00 AM – 05:00 PM', venue: 'University Sports Ground',
      description: 'Track, cricket, volleyball and more. Cheer for your college or sign up to compete.', image: UNSPLASH('photo-1461896836934-ffe607ba8211') },
    { id: 'ev6', title: 'Lens & Canvas Art Expo', category: 'Arts', date: '2027-03-20', time: '10:00 AM – 07:00 PM', venue: 'Fine Arts Gallery',
      description: 'A day of photography, painting and digital art exhibitions with live sketching sessions.', image: UNSPLASH('photo-1517457373958-b7bdd4587205') }
  ];
  const CATEGORY_ICON = { Technology: '💻', Cultural: '🎶', Career: '🎓', Business: '🚀', Sports: '🏅', Arts: '🎨' };

  /* ---------- Small helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };
  const session = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isConfigured = () => CONFIG.APPS_SCRIPT_URL.startsWith('https://script.google.com/') && CONFIG.APPS_SCRIPT_URL.endsWith('/exec');
  const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const fallbackImage = () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#FFE0CC"/><text x="400" y="280" font-size="120" text-anchor="middle">🎟️</text></svg>');

  function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.classList.toggle('loading', loading);
    btn.setAttribute('aria-busy', String(loading));
  }
  function showAlert(el, msg) { el.textContent = msg; el.hidden = !msg; }

  /* ---------- API ---------- */
  async function api(action, payload = {}) {
    if (!isConfigured()) {
      const e = new Error('The backend URL is not set. Paste your Apps Script Web App URL into js/script.js.');
      e.code = 'NOT_CONFIGURED';
      throw e;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), CONFIG.REQUEST_TIMEOUT_MS);
    try {
      // text/plain avoids a CORS preflight, which Apps Script does not support
      const res = await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, ...payload }),
        signal: ctrl.signal
      });
      if (!res.ok) throw Object.assign(new Error('Server error (' + res.status + '). Please try again.'), { code: 'HTTP' });
      const data = await res.json();
      if (!data.ok) throw Object.assign(new Error(data.message || 'Request failed.'), { code: data.code, field: data.field });
      return data;
    } catch (err) {
      if (err.code) throw err;
      if (err.name === 'AbortError') throw Object.assign(new Error('The request timed out. Please try again.'), { code: 'TIMEOUT' });
      throw Object.assign(new Error('Could not reach the server. Check your connection and the Web App deployment settings.'), { code: 'NETWORK' });
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = $('#themeToggle');
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');