/* =====================================================================
   EpicScholar Messages
   Data layer (CONFIG + API) is the ONLY part that talks to storage.
   To go full-stack: set CONFIG.USE_BACKEND = true and implement the
   endpoints listed in API below. The UI never needs to change.
   ===================================================================== */
const CONFIG = { USE_BACKEND: false, BASE_URL: '/api', TOKEN: () => localStorage.getItem('token'), ME: { id: 'me', name: 'You' } };

/* ---------- DUMMY DATA — delete this block when a backend is ready ---------- */
const DUMMY_CONTACTS = [
  { id: 'c1', name: 'Ana Malbasa', bio: 'Personal blog · coffee & code', online: true, unread: 2, avatar: null, last: 'Wow! where did you snap that?', ts: Date.now() - 3e5 },
  { id: 'c2', name: 'Paul Osmand', bio: 'Photographer. Chasing light.', online: true, unread: 1, avatar: null, last: 'hahah, nice!', ts: Date.now() - 36e5 },
  { id: 'c3', name: 'Edward Davis', bio: 'Dog dad. Weekend hiker.', online: false, unread: 0, avatar: null, last: 'Are we still going for a coffee?', ts: Date.now() - 864e5 },
  { id: 'c4', name: 'Naomi Riste', bio: 'Design student', online: false, unread: 0, avatar: null, last: 'What did your boss say?', ts: Date.now() - 2 * 864e5 },
  { id: 'c5', name: 'Jonathan Blake', bio: 'Always on the move', online: true, unread: 0, avatar: null, last: 'Sent you some media', ts: Date.now() - 5 * 864e5 },
  { id: 'g1', name: 'Study Squad 📚', isGroup: true, members: ['c1', 'c2', 'c5'], bio: 'Exam prep · Physics & Calculus', online: false, unread: 3, avatar: null, last: 'Ana: Count me in!', ts: Date.now() - 1e5 }
];
const DUMMY_MESSAGES = {
  c1: [{ from: 'c1', type: 'text', text: 'Cool! Don’t forget to bring your ice skaters 😄', ts: Date.now() - 6e5 },
  { from: 'me', type: 'text', text: 'It’s all good! It will go back quick.', ts: Date.now() - 5e5, status: 'read' },
  { from: 'c1', type: 'text', text: 'Wow! where did you snap that? Looks really nice!', ts: Date.now() - 3e5 }],
  c2: [{ from: 'c2', type: 'text', text: 'hahah, nice!', ts: Date.now() - 36e5 }],
  c3: [{ from: 'c3', type: 'text', text: 'Are we still going for a coffee?', ts: Date.now() - 864e5 }]
};
const demoImg = (a, b, t) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><text x="320" y="225" font-size="44" text-anchor="middle" fill="#fff" font-family="sans-serif">${t}</text></svg>`);
DUMMY_MESSAGES.c1.splice(1, 0, { from: 'c1', type: 'image', url: demoImg('#0072ff', '#00c6ff', 'Lecture notes'), name: 'notes.svg', size: 20000, text: 'Today’s *lecture notes*', ts: Date.now() - 55e4 }, { from: 'me', type: 'image', url: demoImg('#ff416c', '#ff9a44', 'Mind map'), name: 'map.svg', size: 20000, ts: Date.now() - 52e4, status: 'read' });
DUMMY_MESSAGES.g1 = [{ from: 'c1', type: 'text', text: 'Who’s up for a *physics* revision tonight? 📚', ts: Date.now() - 9e5 },
{ from: 'c2', type: 'text', text: 'Count me in! Chapter 4 is `scary`', ts: Date.now() - 6e5, reactions: { '👍': ['me', 'c1'] } },
{ from: 'c5', type: 'text', text: 'Notes: https://example.com/physics-notes', ts: Date.now() - 3e5 }];
const stImg = (a, b, t) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="540" height="960" fill="url(#g)"/><text x="270" y="490" font-size="46" text-anchor="middle" fill="#fff" font-family="sans-serif">${t}</text></svg>`);
const DUMMY_STATUSES = {
  me: [],
  c1: [{ id: 's1', kind: 'image', url: stImg('#0072ff', '#00c6ff', 'Library vibes 📚'), caption: 'Late night study session', ts: Date.now() - 3 * 36e5 }, { id: 's2', kind: 'image', url: stImg('#f7971e', '#ffd200', 'Coffee ☕'), caption: 'Fuel for the exam week', ts: Date.now() - 2 * 36e5 }],
  c2: [{ id: 's3', kind: 'image', url: stImg('#ff416c', '#ff9a44', 'Golden hour 🌇'), caption: '', ts: Date.now() - 5 * 36e5 }],
  c5: [{ id: 's4', kind: 'image', url: stImg('#11998e', '#38ef7d', 'Hike day 🥾'), caption: 'Weekend reset', ts: Date.now() - 9 * 36e5, viewed: true }]
};
DUMMY_MESSAGES.g1.push({ from: 'c1', type: 'poll', question: 'When should we revise?', multi: false, ts: Date.now() - 2e5, options: [{ id: 'o1', text: 'Tonight 8 PM', votes: ['c1', 'c2'] }, { id: 'o2', text: 'Tomorrow morning', votes: ['c5'] }, { id: 'o3', text: 'Weekend', votes: [] }] });
const DUMMY_REPLIES = ['Haha, love it 😄', 'Sounds good!', 'Got it 👍', 'Tell me more!', 'Give me a minute ⏳', 'That’s awesome ✨', 'Let’s do it!'];
/* ---------- /DUMMY DATA ---------- */

/* ---------- API adapter ----------
   GET  /contacts                 -> [{id,name,bio,avatar,online,unread,last,ts}]
   GET  /contacts/:id/messages    -> [{id,from,type,text,url,name,size,duration,ts,status}]
   POST /contacts/:id/messages    -> saved message   (type: text|image|video|file|voice)
   POST /upload (multipart)       -> {url,name,size}
   POST /contacts                 -> new contact     POST /contacts/:id/read
   Realtime: on socket event call  App.receive(contactId, message)               */
const db = { contacts: [], messages: {}, statuses: {} };
const uid = () => Math.random().toString(36).slice(2, 10);
async function http(method, path, body, isForm) {
  const r = await fetch(CONFIG.BASE_URL + path, { method, headers: { Authorization: 'Bearer ' + (CONFIG.TOKEN() || ''), ...(isForm ? {} : { 'Content-Type': 'application/json' }) }, body: isForm ? body : body && JSON.stringify(body) });
  if (!r.ok) throw new Error('Request failed'); return r.json();
}
const API = {
  async getContacts() {
    if (CONFIG.USE_BACKEND) return http('GET', '/contacts');
    if (!db.contacts.length) { db.contacts = structuredClone(DUMMY_CONTACTS); db.messages = structuredClone(DUMMY_MESSAGES); db.statuses = structuredClone(DUMMY_STATUSES); Object.values(db.messages).flat().forEach(m => m.id ||= uid()); }
    return db.contacts;
  },
  async getMessages(id) {
    if (CONFIG.USE_BACKEND) return http('GET', `/contacts/${id}/messages`);
    return (db.messages[id] ||= []);
  },
  async uploadFile(file) { // local mode: blob URL. Backend mode: multipart upload.
    if (CONFIG.USE_BACKEND) { const f = new FormData(); f.append('file', file); return http('POST', '/upload', f, true); }
    return { url: URL.createObjectURL(file), name: file.name, size: file.size };
  },
  async sendMessage(id, msg) {
    if (CONFIG.USE_BACKEND) return http('POST', `/contacts/${id}/messages`, msg);
    msg.id = uid(); (db.messages[id] ||= []).push(msg);
    const c = db.contacts.find(x => x.id === id); if (c) { c.ts = msg.ts; c.last = preview(msg); }
    return msg;
  },
  async createContact(name) {
    if (CONFIG.USE_BACKEND) return http('POST', '/contacts', { name });
    const c = { id: uid(), name, bio: 'New contact', online: true, unread: 0, avatar: null, last: 'Say hello 👋', ts: Date.now() }; db.contacts.unshift(c); return c;
  },
  async markRead(id) { if (CONFIG.USE_BACKEND) return http('POST', `/contacts/${id}/read`); const c = db.contacts.find(x => x.id === id); if (c) c.unread = 0; }
  , async react(id, mid, emoji) { // POST /contacts/:id/messages/:mid/reactions {emoji} -> message
    if (CONFIG.USE_BACKEND) return http('POST', `/contacts/${id}/messages/${mid}/reactions`, { emoji });
    const m = db.messages[id].find(x => x.id === mid), r = (m.reactions ||= {}), u = (r[emoji] ||= []), i = u.indexOf('me');
    i > -1 ? u.splice(i, 1) : u.push('me'); if (!u.length) delete r[emoji]; return m;
  },
  async deleteMessage(id, mid, scope = 'me') { // DELETE /contacts/:id/messages/:mid?scope=me|everyone
    if (CONFIG.USE_BACKEND) return http('DELETE', `/contacts/${id}/messages/${mid}?scope=${scope}`);
    if (scope === 'me') db.messages[id] = db.messages[id].filter(x => x.id !== mid);
    else Object.assign(db.messages[id].find(x => x.id === mid), { deleted: true, text: '', reactions: null, starred: false });
  },
  async star(id, mid) { // POST /contacts/:id/messages/:mid/star (toggle) -> message
    if (CONFIG.USE_BACKEND) return http('POST', `/contacts/${id}/messages/${mid}/star`);
    const m = db.messages[id].find(x => x.id === mid); m.starred = !m.starred; return m;
  },
  async unreact(id, mid) { // DELETE /contacts/:id/messages/:mid/reactions (removes my reaction) -> message
    if (CONFIG.USE_BACKEND) return http('DELETE', `/contacts/${id}/messages/${mid}/reactions`);
    const m = db.messages[id].find(x => x.id === mid), r = (m.reactions ||= {});
    for (const e in r) { r[e] = r[e].filter(u => u !== 'me'); if (!r[e].length) delete r[e]; } return m;
  },
  async report(id, mid, reason) { if (CONFIG.USE_BACKEND) return http('POST', '/reports', { chatId: id, messageId: mid, reason }); return true; }, // POST /reports
  async getStarred() { // GET /starred -> [{chatId, m}]
    if (CONFIG.USE_BACKEND) return http('GET', '/starred');
    return Object.entries(db.messages).flatMap(([chatId, l]) => l.filter(m => m.starred && !m.deleted).map(m => ({ chatId, m })));
  },
  async vote(id, mid, oid) { // POST /contacts/:id/messages/:mid/votes {optionId} (toggle) -> message
    if (CONFIG.USE_BACKEND) return http('POST', `/contacts/${id}/messages/${mid}/votes`, { optionId: oid });
    const m = db.messages[id].find(x => x.id === mid), o = m.options.find(x => x.id === oid), i = o.votes.indexOf('me');
    if (i > -1) o.votes.splice(i, 1); else { if (!m.multi) m.options.forEach(x => x.votes = x.votes.filter(v => v !== 'me')); o.votes.push('me'); } return m;
  },
  async getStatuses() { // GET /statuses -> { me:[...], [contactId]:[{id,kind,url,caption,duration,ts,viewed,reaction}] } (only last 24h)
    const raw = CONFIG.USE_BACKEND ? await http('GET', '/statuses') : db.statuses, out = {}, cut = Date.now() - 864e5;
    for (const k in raw) out[k] = (raw[k] || []).filter(x => x.ts > cut); if (!CONFIG.USE_BACKEND) db.statuses = out; return out;
  },
  async postStatus(item) { // POST /statuses {kind,url,caption,duration} -> status
    if (CONFIG.USE_BACKEND) return http('POST', '/statuses', item);
    const st = { id: uid(), ...item, ts: Date.now(), viewers: [] }; (db.statuses.me ||= []).push(st);
    setTimeout(() => db.contacts.filter(c => !c.isGroup && c.online).forEach((c, i) => setTimeout(() => st.viewers.push({ id: c.id, ts: Date.now(), reaction: Math.random() < .6 ? (Math.random() < .5 ? '👍' : '❤️') : null }), i * 1500)), 1500);
    return st;
  },
  async viewStatus(cid, sid) { if (CONFIG.USE_BACKEND) return http('POST', `/statuses/${sid}/view`); const s = (db.statuses[cid] || []).find(x => x.id === sid); if (s) s.viewed = true; }, // POST /statuses/:sid/view
  async reactStatus(cid, sid, emoji) { // POST /statuses/:sid/reactions {emoji|null}
    if (CONFIG.USE_BACKEND) return http('POST', `/statuses/${sid}/reactions`, { emoji });
    const s = (db.statuses[cid] || []).find(x => x.id === sid); if (s) s.reaction = emoji; return s;
  },
  async deleteStatus(sid) { // DELETE /statuses/:sid
    if (CONFIG.USE_BACKEND) return http('DELETE', `/statuses/${sid}`);
    db.statuses.me = (db.statuses.me || []).filter(x => x.id !== sid);
  },
  async createGroup(name, members) { // POST /groups {name,members}
    if (CONFIG.USE_BACKEND) return http('POST', '/groups', { name, members });
    const g = { id: uid(), name, isGroup: true, members, bio: 'Study group', online: false, unread: 0, avatar: null, last: 'Group created 🎉', ts: Date.now() };
    db.contacts.unshift(g); db.messages[g.id] = []; return g;
  }
};

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anim = (e, k, o) => RM ? null : e.animate(k, o); // Web-Animations helper that respects reduced-motion
const buzz = (n = 8) => { try { navigator.vibrate?.(n); } catch { } };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
const fmtTime = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fmtSize = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const dayLabel = t => { const d = new Date(t), n = new Date(); const diff = Math.round((new Date(n.toDateString()) - new Date(d.toDateString())) / 864e5); return diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : d.toLocaleDateString([], { day: 'numeric', month: 'short' }); };
const listTime = t => Date.now() - t < 864e5 ? fmtTime(t) : dayLabel(t);
const preview = m => ({ text: m.text, image: '📷 Photo', video: '🎬 Video', file: '📄 ' + (m.name || 'Document'), voice: '🎤 Voice note', sticker: '🏷️ Sticker', poll: '📊 ' + (m.question || 'Poll'), album: (m.items || []).every(i => i.type === 'image') ? `📷 ${(m.items || []).length} photos` : `🖼️ ${(m.items || []).length} items` }[m.type]);
function toast(msg) { const t = $('#feedback-message'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
const nameOf = id => id === 'me' ? 'You' : (db.contacts.find(x => x.id === id) || { name: 'Someone' }).name;
function avatarEl(c) { const a = el('div', 'avatar' + (c.online && !c.isGroup ? ' online' : ''), c.avatar ? '' : c.isGroup ? '<i class="fas fa-users"></i>' : initials(c.name)); if (c.avatar) a.style.backgroundImage = `url(${c.avatar})`; return a; }

/* ---------- State ---------- */
const S = { active: null, sort: 'latest', q: '', rec: null, staged: [], sel: null, reply: null };
const App = {};

/* ---------- Contact list ---------- */
let listIntro = true; // entry animation plays once per page load
function renderList() {
  const box = $('#contactList'), intro = listIntro, old = {}; box.querySelectorAll('.contact').forEach(r => old[r.dataset.id] = r.getBoundingClientRect().top); box.innerHTML = '';
  let list = db.contacts.filter(c => c.name.toLowerCase().includes(S.q.toLowerCase()));
  list.sort(S.sort === 'latest' ? (a, b) => b.ts - a.ts : (a, b) => b.unread - a.unread || b.ts - a.ts);
  if (!list.length) box.append(el('div', 'no-results', 'No conversations found'));
  list.forEach((c, i) => {
    const row = el('div', 'contact' + (S.active === c.id ? ' active' : '') + (listIntro ? ' enter' : '')); if (listIntro) row.style.animationDelay = i * 45 + 'ms';
    row.dataset.id = c.id; const a = avatarEl(c); a.className += ''; row.append(a);
    const body = el('div', 'c-body'); const top = el('div', 'c-top'), bot = el('div', 'c-bot');
    const n = el('span', 'c-name'); n.textContent = c.name; const t = el('span', 'c-time'); t.textContent = listTime(c.ts);
    const l = el('span', 'c-last'); l.textContent = c.last || ''; top.append(n, t); bot.append(l);
    if (c.unread) bot.append(el('span', 'badge', c.unread)); body.append(top, bot); row.append(body);
    row.onclick = () => openChat(c.id); box.append(row);
  });
  if (!intro) box.querySelectorAll('.contact').forEach(r => { const o = old[r.dataset.id]; if (o == null) return anim(r, [{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }); const dy = o - r.getBoundingClientRect().top; if (Math.abs(dy) > 1) anim(r, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
  listIntro = false;
}

/* ---------- Messages ---------- */
const REACTS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];
function fmt(t) { // safe formatting: links, *bold*, _italic_, `code`
  const esc = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.split(/(https?:\/\/[^\s]+)/g).map((p, i) => i % 2 ? `<a href="${p}" target="_blank" rel="noopener">${p}</a>` : p.replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g, '$1<i>$2</i>')).join('');
}
function statusIcon(m) { return m.from === 'me' ? `<i class="fas fa-check${m.status === 'sent' ? '' : '-double'} ${m.status === 'read' ? 'read' : ''}"></i>` : ''; }
function buildMsg(m, prev) {
  const me = m.from === 'me', media = !m.deleted && (m.type === 'image' || m.type === 'video' || m.type === 'album'), c = db.contacts.find(x => x.id === S.active);
  const cont = prev && prev.from === m.from && dayLabel(prev.ts) === dayLabel(m.ts) && m.ts - prev.ts < 3e5;
  const b = el('div', `msg ${me ? 'me' : 'them'}${media ? ' has-media' : ''}${!m.deleted && m.type === 'sticker' ? ' sticker-msg' : ''}${!m.deleted && m.type === 'poll' ? ' poll-msg' : ''}${m.type === 'text' || m.deleted ? ' text-msg' : ''}${cont ? ' cont' : ''}${m.deleted ? ' deleted' : ''}${S.sel?.has(m.id) ? ' selected' : ''}`); b.dataset.id = m.id;
  if (c && c.isGroup && !me && !cont) { const s = el('div', 'sender'); s.textContent = nameOf(m.from); b.append(s); }
  if (m.deleted) b.append(el('span', 'txt', '🚫 This message was deleted'));
  else {
    if (m.forwarded) b.append(el('div', 'fwd', '<i class="fas fa-share"></i> Forwarded'));
    if (m.replyTo) b.append(quoteEl(m.replyTo));
    if (m.type === 'text') { const s = el('span', 'txt'); s.innerHTML = fmt(m.text); b.append(s); }
    else if (m.type === 'image') { const i = el('img'); i.src = m.url; i.alt = m.name || 'image'; i.onclick = e => { if (!S.sel) { e.stopPropagation(); openViewer(m.id); } }; b.append(i); }
    else if (m.type === 'video') { const v = el('video'); v.src = m.url; v.controls = true; b.append(v); }
    else if (m.type === 'album') { // several photos/videos in ONE bubble: up to 3 boxes, the last one shows "+N" for the rest
      const n = m.items.length, a = el('div', 'album n' + Math.min(n, 3));
      m.items.slice(0, 3).forEach((x, i) => {
        const t = el('div', 'al');
        if (x.type === 'video') { const v = el('video'); v.src = x.url + '#t=0.1'; v.muted = true; v.preload = 'metadata'; v.playsInline = true; t.append(v, el('i', 'fas fa-play vplay')); }
        else { const im = el('img'); im.src = x.url; im.alt = x.name || 'image'; im.draggable = false; t.append(im); }
        if (i === 2 && n > 3) t.append(el('div', 'more', '+' + (n - 3)));
        t.onclick = e => { if (!S.sel) { e.stopPropagation(); openViewer(m.id + ':' + i); } }; a.append(t);
      }); b.append(a);
    }
    else if (m.type === 'file') { const f = el('div', 'file', `<div class="file-ico"><i class="fas fa-file-lines"></i></div><div class="file-info"><b></b><small>${fmtSize(m.size)}</small></div><a class="dl-btn" title="Download" download><i class="fas fa-download"></i></a>`); f.querySelector('b').textContent = m.name; const a = f.querySelector('a'); a.href = m.url; a.download = m.name; a.onclick = e => e.stopPropagation(); b.append(f); }
    else if (m.type === 'voice') b.append(voiceEl(m));
    else if (m.type === 'sticker') { const i = el('img', 'stk'); i.src = m.url; i.alt = 'sticker'; i.draggable = false; b.append(i); }
    else if (m.type === 'poll') b.append(pollEl(m));
    if (m.type !== 'text' && m.text) { const cp = el('div', 'cap'); cp.innerHTML = fmt(m.text); b.append(cp); }
    const rs = Object.entries(m.reactions || {});
    if (rs.length) { const r = el('div', 'reacts'); rs.forEach(([e, u]) => { const ch = el('button', 'chip' + (u.includes('me') ? ' mine' : '')); ch.textContent = e + (u.length > 1 ? ' ' + u.length : ''); ch.onclick = ev => { ev.stopPropagation(); reactDlg(m); }; r.append(ch); }); b.append(r); }
  }
  b.append(el('div', 'meta', `<span>${fmtTime(m.ts)}</span>${m.starred ? '<i class="fas fa-star star"></i>' : ''}${statusIcon(m)}`));
  const mb = el('button', 'mact', '<i class="fas fa-chevron-down"></i>'); mb.onclick = ev => { ev.stopPropagation(); openMenu(m, mb); }; b.append(mb);
  b.oncontextmenu = ev => { ev.preventDefault(); openMenu(m, b, ev); };
  b.onclick = () => { if (S.sel) toggleSel(m, b); };
  if (!m.deleted) b.append(el('span', 'swipe-ico', '<i class="fas fa-reply"></i>'));
  const noTap = 'a,button,video,.voice,.file,.poll,.quote,img';
  b.ondblclick = ev => { // desktop double-click → reply (touch double-tap is handled below)
    if (Date.now() - (b._dt || 0) < 700 || S.sel || m.deleted || ev.target.closest(noTap)) return;
    getSelection()?.removeAllRanges(); startReply(m);
  };
  let lp, fired = false, x0 = 0, y0 = 0, swipe = null, lastTap = 0, lastX = 0, lastY = 0;
  const settle = go => { b.style.transition = 'transform .22s cubic-bezier(.2,.8,.2,1)'; b.style.transform = ''; b.style.removeProperty('--sw'); setTimeout(() => b.style.transition = '', 260); if (go) startReply(m); };
  b.addEventListener('touchstart', ev => { // long-press = menu · swipe right = reply · double-tap = reply
    if (S.sel || m.deleted) return; const t = ev.touches[0]; x0 = t.clientX; y0 = t.clientY; swipe = null; clearTimeout(lp);
    lp = setTimeout(() => { fired = true; buzz(12); openMenu(m, b, { clientX: x0, clientY: y0, preventDefault() { } }); setTimeout(() => fired = false, 700); }, 480);
  }, { passive: true });
  b.addEventListener('touchmove', ev => {
    if (S.sel || m.deleted) return; const t = ev.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (swipe === null && Math.hypot(dx, dy) > 8) { clearTimeout(lp); swipe = x0 > 28 && dx > 0 && dx > Math.abs(dy) * 1.4; } // x0>28 keeps the edge "back" swipe working
    if (!swipe) return; b.style.transition = 'none'; b.style.transform = `translateX(${Math.min(dx, 110) * .6}px)`; b.style.setProperty('--sw', Math.min(1, dx / 64));
    if (dx >= 64 && !b._armed) { b._armed = true; buzz(10); } else if (dx < 64) b._armed = false;
  }, { passive: true });
  b.addEventListener('touchend', ev => {
    clearTimeout(lp); const t = ev.changedTouches[0];
    if (swipe) { const go = t.clientX - x0 >= 64; swipe = null; b._armed = false; b._dt = Date.now(); return settle(go); }
    if (fired || S.sel || m.deleted || Math.hypot(t.clientX - x0, t.clientY - y0) > 10 || ev.target.closest(noTap)) return;
    const now = Date.now();
    if (now - lastTap < 320 && Math.hypot(t.clientX - lastX, t.clientY - lastY) < 30) { lastTap = 0; b._dt = now; getSelection()?.removeAllRanges(); startReply(m); } else { lastTap = now; lastX = t.clientX; lastY = t.clientY; }
  }, { passive: true });
  b.addEventListener('touchcancel', () => { clearTimeout(lp); if (swipe) { swipe = null; settle(false); } }, { passive: true });
  b.addEventListener('click', ev => { if (fired) { ev.stopPropagation(); ev.preventDefault(); fired = false; } }, true);
  return b;
}
function openMenu(m, anchor, ev) {
  closePopups(); const menu = $('#msgMenu'); menu.innerHTML = '';
  const item = (ic, label, fn, cls) => { const b = el('button', cls || '', `<i class="fas fa-${ic}"></i> ${label}`); b.onclick = () => { closePopups(); fn(); }; menu.append(b); };
  if (!m.deleted) {
    const rx = el('div', 'rx'); REACTS.forEach(e => { const b = el('button'); b.textContent = e; b.onclick = () => { closePopups(); react(m, e); }; rx.append(b); }); menu.append(rx);
    item('reply', 'Reply', () => startReply(m)); item('copy', 'Copy', () => copyMsgs([m])); item('share', 'Forward', () => forwardDlg([m])); item('star', m.starred ? 'Unstar' : 'Star', () => starMsgs([m]));
    item('square-check', 'Select', () => enterSelect(m)); if (m.from !== 'me') item('flag', 'Report', () => reportDlg(m));
  }
  item('trash', 'Delete', () => deleteDlg([m]), 'danger');
  const sheet = innerWidth < 768; menu.classList.toggle('sheet', sheet); document.body.classList.toggle('menu-open', sheet);
  if (sheet) { const bd = $('#menuBackdrop'); bd.style.pointerEvents = 'none'; setTimeout(() => bd.style.pointerEvents = '', 450); menu.style.left = menu.style.top = ''; menu.classList.add('show'); return; }
  menu.classList.add('show'); const r = anchor.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(ev ? ev.clientX : r.right - w, innerWidth - w - 8)) + 'px'; menu.style.top = Math.max(8, Math.min(ev ? ev.clientY : r.bottom + 6, innerHeight - h - 8)) + 'px';
}
function replaceMsg(m, inPlace) { const l = db.messages[S.active] || [], i = l.findIndex(x => x.id === m.id), old = document.querySelector(`.msg[data-id="${m.id}"]`); if (i > -1 && old) { l[i] = Object.assign(l[i], m); if (inPlace && l[i].type === 'poll' && old.querySelector('.poll')) return pollUpdate(old.querySelector('.poll'), l[i]); old.replaceWith(buildMsg(l[i], l[i - 1])); } }
async function react(m, e) { try { replaceMsg(await API.react(S.active, m.id, e)); } catch { toast('Could not react'); } }

/* ---- generic dialog ---- */
function dlg(title, body, btns = [], cls = '') {
  $('#dlgTitle').textContent = title; const b = $('#dlgBody'); b.innerHTML = ''; b.append(body); const a = $('#dlgActions'); a.innerHTML = ''; a.className = 'g-actions ' + cls;
  btns.forEach(x => { const bt = el('button', x.cls === 'danger' ? 'ghost-btn danger-btn' : x.cls === 'primary' ? 'pill-btn' : 'ghost-btn'); bt.textContent = x.label; bt.onclick = () => { if (x.fn?.() === false) return; closeDlg(); }; a.append(bt); });
  $('#dlg').classList.add('show');
}
const closeDlg = () => { $('#dlg').classList.remove('show'); if (ST.dlg) { ST.dlg = false; stSync(); } };
$('#dlg').onclick = e => { if (e.target.id === 'dlg') closeDlg(); };

/* ---- copy / star / select ---- */
function copyMsgs(list) {
  const t = list.filter(m => !m.deleted).map(m => m.text || m.name || preview(m)).join('\n');
  const done = () => toast('Copied 📋');
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, () => toast('Copy failed')); else { const a = el('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); done(); }
  exitSelect();
}
async function starMsgs(list) {
  list = list.filter(m => !m.deleted); const on = !list.every(m => m.starred);
  try { for (const m of list) if (!!m.starred !== on) replaceMsg(await API.star(S.active, m.id)); toast(on ? 'Starred ⭐' : 'Removed from starred'); } catch { toast('Could not star'); }
}
function enterSelect(m) { S.sel = new Set([m.id]); document.body.classList.add('selecting'); $('#selBar').hidden = false; document.querySelector(`.msg[data-id="${m.id}"]`)?.classList.add('selected'); updateSel(); }
function toggleSel(m, b) { S.sel.has(m.id) ? S.sel.delete(m.id) : S.sel.add(m.id); b.classList.toggle('selected', S.sel.has(m.id)); S.sel.size ? updateSel() : exitSelect(); }
function updateSel() { $('#selCount').textContent = `${S.sel.size} selected`; }
function exitSelect() { if (!S.sel) return; S.sel = null; document.body.classList.remove('selecting'); $('#selBar').hidden = true; document.querySelectorAll('.msg.selected').forEach(x => x.classList.remove('selected')); }
const selList = () => (db.messages[S.active] || []).filter(m => S.sel?.has(m.id));
$('#selX').onclick = exitSelect; $('#selCopy').onclick = () => copyMsgs(selList()); $('#selStar').onclick = () => starMsgs(selList()); $('#selFwd').onclick = () => forwardDlg(selList()); $('#selDel').onclick = () => deleteDlg(selList());

/* ---- delete (for me / for everyone) ---- */
function deleteDlg(list) {
  const p = el('p', 'dlg-text'); p.textContent = list.length > 1 ? `Delete ${list.length} messages?` : 'Delete this message?';
  const btns = [{ label: 'Delete for me', fn: () => removeMsgs(list, 'me') }, { label: 'Cancel' }];
  if (list.every(m => m.from === 'me' && !m.deleted)) btns.push({ label: 'Delete for everyone', cls: 'danger', fn: () => removeMsgs(list, 'everyone') });
  dlg('Delete', p, btns, 'stack');
}
async function removeMsgs(list, scope) {
  const id = S.active;
  try { for (const m of list) await API.deleteMessage(id, m.id, scope); } catch { return toast('Could not delete'); }
  const l = db.messages[id] || []; exitSelect();
  list.forEach(m => { if (scope === 'me') { const i = l.findIndex(x => x.id === m.id); if (i > -1) l.splice(i, 1); document.querySelector(`.msg[data-id="${m.id}"]`)?.classList.add('removing'); } else { Object.assign(m, { deleted: true, text: '', reactions: null, starred: false }); replaceMsg(m); } });
  setTimeout(() => { if (scope === 'me') renderChat(); const c = db.contacts.find(x => x.id === id), last = l[l.length - 1]; c.last = last ? (last.deleted ? '🚫 Message deleted' : preview(last)) : 'No messages yet'; renderList(); renderInfo(c); }, 300);
}

/* ---- forward / report ---- */
function forwardDlg(list) {
  list = list.filter(m => !m.deleted); if (!list.length) return; const body = el('div', 'list');
  db.contacts.forEach(c => { const r = el('label', 'pick', `<input type="checkbox" value="${c.id}"><span></span>`); r.querySelector('span').textContent = c.name; body.append(r); });
  dlg('Forward to…', body, [{ label: 'Cancel' }, { label: 'Send', cls: 'primary', fn: () => { const ids = [...body.querySelectorAll('input:checked')].map(i => i.value); if (!ids.length) { toast('Pick a chat'); return false; } doForward(list, ids); } }]);
}
async function doForward(list, ids) {
  for (const tid of ids) for (const m of [...list].sort((a, b) => a.ts - b.ts)) {
    const { type, text, url, name, size, duration, question, multi, items } = m, n = await API.sendMessage(tid, { from: 'me', ts: Date.now(), status: 'sent', forwarded: true, type, text, url, name, size, duration, question, multi, items: items && items.map(x => ({ ...x })), options: m.options && m.options.map(o => ({ id: uid(), text: o.text, votes: [] })) });
    const l = (db.messages[tid] ||= []); if (!l.includes(n)) l.push(n); const c = db.contacts.find(x => x.id === tid); c.ts = n.ts; c.last = preview(n); if (tid === S.active) appendMessage(n, l[l.length - 2]);
  }
  exitSelect(); renderList(); scrollDown(); toast(`Forwarded to ${ids.length} chat${ids.length > 1 ? 's' : ''} ↪️`);
}
function reportDlg(m) {
  const body = el('div', 'list');['Spam', 'Harassment or bullying', 'Inappropriate content', 'Misinformation', 'Something else'].forEach((r, i) => { const l = el('label', 'pick', `<input type="radio" name="rep" value="${r}" ${i ? '' : 'checked'}><span>${r}</span>`); body.append(l); });
  dlg('Report message', body, [{ label: 'Cancel' }, { label: 'Report', cls: 'danger', fn: async () => { await API.report(S.active, m.id, body.querySelector('input:checked').value); toast('Reported. Thanks for keeping the community safe 🛡️'); } }]);
}

/* ---- reactions box (only delete) & starred ---- */
function reactDlg(m) {
  const body = el('div', 'list');
  Object.entries(m.reactions || {}).forEach(([e, us]) => us.forEach(u => {
    const r = el('div', 'rrow'), c = db.contacts.find(x => x.id === u) || { name: 'You' }; r.append(avatarEl({ ...c, online: false, isGroup: false }));
    const n = el('span', 'rn'); n.textContent = nameOf(u); const em = el('span', 're'); em.textContent = e; r.append(n, em);
    if (u === 'me') { const d = el('button', 'mini-del', 'Delete'); d.onclick = async () => { closeDlg(); try { replaceMsg(await API.unreact(S.active, m.id)); } catch { toast('Could not remove'); } }; r.append(d); }
    body.append(r);
  }));
  dlg('Reactions', body, [{ label: 'Close' }]);
}
async function starredDlg() {
  const items = (await API.getStarred()).sort((a, b) => b.m.ts - a.m.ts), body = el('div', 'list');
  if (!items.length) body.append(el('div', 'no-results', 'No starred messages yet.<br>Open a message’s menu and choose Star.'));
  items.forEach(({ chatId, m }) => {
    const r = el('div', 'srow'); const tu = m.type === 'image' ? m.url : m.type === 'album' && m.items[0]?.type === 'image' ? m.items[0].url : null; if (tu) { const i = el('img'); i.src = tu; r.append(i); }
    const t = el('div', 'st', '<small></small><b></b><div class="sb"></div>'); t.querySelector('small').textContent = fmtTime(m.ts) + ' · ' + dayLabel(m.ts);
    t.querySelector('b').textContent = m.from === chatId || m.from === 'me' && false ? nameOf(chatId) : (m.from === 'me' ? 'You' : nameOf(m.from)) + ' → ' + nameOf(chatId); t.querySelector('.sb').textContent = m.text || preview(m); r.append(t);
    r.onclick = () => { closeDlg(); jumpTo(chatId, m.id); }; body.append(r);
  });
  dlg(`Starred messages${items.length ? ' · ' + items.length : ''}`, body, [{ label: 'Close' }]);
}
async function jumpTo(chatId, mid) { await openChat(chatId); const e = document.querySelector(`.msg[data-id="${mid}"]`); e?.scrollIntoView({ block: 'center', behavior: 'smooth' }); e?.classList.add('flash'); setTimeout(() => e?.classList.remove('flash'), 1900); }
$('#starBtn').onclick = starredDlg;

/* ---- WhatsApp-style media viewer (with pinch / wheel / double-tap zoom + pan) ---- */
const V = { list: [], i: 0 };
const Z = { s: 1, x: 0, y: 0, wrap: null, img: null, ptrs: new Map(), pinch: 0, pinched: false, moved: false, sx: 0, sy: 0, t0: 0, lastTap: 0, tx: 0, ty: 0 }, ZMAX = 5;
function mediaList(msgs) { // every photo/video in the chat; an album contributes one entry per item (id = "msgId:index")
  const out = []; msgs.forEach(m => { if (m.deleted) return; if (m.type === 'image' || m.type === 'video') out.push(m); else if (m.type === 'album') m.items.forEach((x, i) => out.push({ id: m.id + ':' + i, type: x.type, url: x.url, name: x.name, from: m.from, ts: m.ts, text: i === 0 ? m.text : '' })); }); return out;
}
function openViewer(mid) {
  V.list = mediaList(db.messages[S.active] || []); const t = $('#vThumbs'); t.innerHTML = '';
  V.list.forEach((m, i) => { const th = el('button', 'thumb'); if (m.type === 'image') th.style.backgroundImage = `url("${m.url}")`; else th.innerHTML = '<i class="fas fa-play"></i>'; th.onclick = () => showV(i, i > V.i ? 1 : -1); t.append(th); });
  $('#viewer').classList.add('show'); showV(Math.max(0, V.list.findIndex(m => m.id === mid)), 1);
}
function showV(i, dir = 1) {
  if (i < 0 || i >= V.list.length) return; V.i = i; const m = V.list[i], st = $('#vStage'); st.innerHTML = '';
  const wrap = el('div', 'v-zoom'), e = el(m.type === 'video' ? 'video' : 'img', 'v-media'); e.src = m.url; e.style.setProperty('--dir', dir);
  if (m.type === 'video') { e.controls = true; e.autoplay = true; } else { e.draggable = false; wrap.classList.add('zoomable'); wrap.onpointerdown = zDown; }
  wrap.append(e); st.append(wrap); Z.wrap = wrap; Z.img = m.type === 'image' ? e : null; zoomReset(false);
  $('#viewer').classList.toggle('is-video', m.type === 'video');
  $('#vWho').textContent = nameOf(m.from); $('#vWhen').textContent = dayLabel(m.ts) + ' · ' + fmtTime(m.ts); $('#vCount').textContent = `${i + 1} / ${V.list.length}`; $('#vCap').textContent = m.text || '';
  $('#vPrev').disabled = i === 0; $('#vNext').disabled = i === V.list.length - 1;
  [...$('#vThumbs').children].forEach((t, j) => t.classList.toggle('on', j === i)); $('#vThumbs').children[i]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}
const closeViewer = () => { $('#viewer').classList.remove('show', 'zoomed'); $('#vStage').innerHTML = ''; Z.img = Z.wrap = null; Z.ptrs.clear(); };
$('#vClose').onclick = closeViewer; $('#vPrev').onclick = () => showV(V.i - 1, -1); $('#vNext').onclick = () => showV(V.i + 1, 1);
$('#viewer').onclick = e => { if (e.target.id === 'viewer' || e.target.id === 'vStage') closeViewer(); };

/* zoom engine */
function zClamp() {
  if (!Z.img) return; const st = $('#vStage'), mx = Math.max(0, (Z.img.offsetWidth * Z.s - st.clientWidth) / 2), my = Math.max(0, (Z.img.offsetHeight * Z.s - st.clientHeight) / 2);
  Z.x = Math.max(-mx, Math.min(mx, Z.x)); Z.y = Math.max(-my, Math.min(my, Z.y));
}
function zApply(anim) {
  if (!Z.wrap) return; Z.wrap.style.transition = anim ? 'transform .28s cubic-bezier(.2,.8,.2,1)' : 'none';
  Z.wrap.style.transform = `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
  $('#viewer').classList.toggle('zoomed', Z.s > 1.02); $('#vZoomLbl').textContent = Z.s > 1.02 ? Math.round(Z.s * 100) + '%' : '';
}
function zoomReset(anim) { Z.s = 1; Z.x = Z.y = 0; Z.ptrs.clear(); Z.pinch = 0; zApply(anim); }
function zoomAt(ns, cx, cy, anim) { // zoom keeping the point under (cx,cy) fixed
  if (!Z.img) return; const r = $('#vStage').getBoundingClientRect(), px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
  ns = Math.max(1, Math.min(ZMAX, ns)); const k = ns / Z.s; Z.x = px - (px - Z.x) * k; Z.y = py - (py - Z.y) * k; Z.s = ns;
  if (ns <= 1.001) { Z.s = 1; Z.x = Z.y = 0; } zClamp(); zApply(anim);
}
function zoomBtn(f) { const r = $('#vStage').getBoundingClientRect(); zoomAt(Z.s * f, r.left + r.width / 2, r.top + r.height / 2, true); }
$('#vZin').onclick = () => zoomBtn(1.5); $('#vZout').onclick = () => zoomBtn(1 / 1.5);
$('#vStage').addEventListener('wheel', e => { if (!Z.img) return; e.preventDefault(); zoomAt(Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY, false); }, { passive: false });
const zDist = () => { const [a, b] = [...Z.ptrs.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
function zDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (!Z.ptrs.size) { Z.pinched = false; Z.moved = false; Z.sx = e.clientX; Z.sy = e.clientY; Z.t0 = Date.now(); }
  Z.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (Z.ptrs.size === 2) { Z.pinch = zDist(); Z.pinched = Z.moved = true; }
}
window.addEventListener('pointermove', e => {
  const p = Z.ptrs.get(e.pointerId); if (!p || !Z.img) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (Z.ptrs.size === 2) { const d = zDist(), [a, b] = [...Z.ptrs.values()]; if (Z.pinch) zoomAt(Z.s * d / Z.pinch, (a.x + b.x) / 2, (a.y + b.y) / 2, false); Z.pinch = d; }
  else { if (Math.hypot(e.clientX - Z.sx, e.clientY - Z.sy) > 6) Z.moved = true; if (Z.s > 1.02) { Z.x += dx; Z.y += dy; zClamp(); zApply(false); } }
});
function zUp(e) {
  if (!Z.ptrs.has(e.pointerId)) return; Z.ptrs.delete(e.pointerId); Z.pinch = 0; if (Z.ptrs.size) return;
  if (Z.s < 1.02) zoomReset(true); else { zClamp(); zApply(true); }
  const dt = Date.now() - Z.t0, dx = e.clientX - Z.sx, dy = e.clientY - Z.sy;
  if (!Z.moved && dt < 350) { // tap → double-tap toggles zoom
    const now = Date.now(); if (now - Z.lastTap < 320 && Math.hypot(e.clientX - Z.tx, e.clientY - Z.ty) < 30) { Z.lastTap = 0; zoomAt(Z.s > 1.05 ? 1 : 2.5, e.clientX, e.clientY, true); } else { Z.lastTap = now; Z.tx = e.clientX; Z.ty = e.clientY; }
  } else if (!Z.pinched && Z.s <= 1.02 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) showV(V.i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); // swipe between media (only when not zoomed)
}
window.addEventListener('pointerup', zUp); window.addEventListener('pointercancel', zUp);
function voiceEl(m) {
  const w = el('div', 'voice'), btn = el('button', 'play', '<i class="fas fa-play"></i>'), wave = el('div', 'wave'), d = el('span', 'vdur', fmtDur(m.duration || 0));
  let seed = [...(m.id || 'x')].reduce((a, c) => a + c.charCodeAt(0), 7);
  for (let i = 0; i < 28; i++) { seed = (seed * 9301 + 49297) % 233280; const h = 20 + (seed / 233280) * 80; const bar = el('i'); bar.style.height = h + '%'; wave.append(bar); }
  const audio = new Audio(m.url), bars = [...wave.children];
  audio.ontimeupdate = () => { const p = audio.currentTime / (audio.duration || m.duration || 1); bars.forEach((x, i) => x.classList.toggle('on', i / bars.length < p)); d.textContent = fmtDur(audio.currentTime); };
  audio.onended = () => { btn.innerHTML = '<i class="fas fa-play"></i>'; bars.forEach(x => x.classList.remove('on')); d.textContent = fmtDur(m.duration || 0); };
  btn.onclick = () => { if (audio.paused) { document.querySelectorAll('audio').forEach(a => a.pause()); audio.play(); btn.innerHTML = '<i class="fas fa-pause"></i>'; } else { audio.pause(); btn.innerHTML = '<i class="fas fa-play"></i>'; } };
  w.append(btn, wave, d); return w;
}
function scrollDown(smooth = true) { const m = $('#messages'); m.scrollTo({ top: m.scrollHeight, behavior: smooth ? 'smooth' : 'auto' }); }
function appendMessage(m, prev) { // live messages only — animated
  const box = $('#messages'); if (!prev || dayLabel(prev.ts) !== dayLabel(m.ts)) box.append(el('div', 'day', dayLabel(m.ts)));
  box.querySelector('.typing')?.remove(); const b = buildMsg(m, prev); b.classList.add('new'); box.append(b);
  if (m.type === 'poll') b.querySelectorAll('.poll-q,.poll-hint,.poll-opt,.poll-foot').forEach((o, i) => anim(o, [{ opacity: 0, transform: 'translateY(10px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120 + i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
function renderChat() { // opening a chat renders instantly, no entry animation
  const box = $('#messages'), l = db.messages[S.active] || []; box.innerHTML = '';
  l.forEach((m, i) => { if (!l[i - 1] || dayLabel(l[i - 1].ts) !== dayLabel(m.ts)) box.append(el('div', 'day', dayLabel(m.ts))); box.append(buildMsg(m, l[i - 1])); }); scrollDown(false);
}
async function openChat(id) {
  cancelRec(); exitSelect(); clearStaged(); clearReply(); csClose(); S.active = id; const c = db.contacts.find(x => x.id === id); document.body.classList.add('in-chat'); $('#app').classList.add('has-chat'); if (innerWidth < 1280) setInfo(false);
  $('#emptyState').hidden = true; $('#chatView').hidden = false; closePopups();
  $('#chatAvatar').replaceWith(Object.assign(avatarEl(c), { id: 'chatAvatar' })); $('#chatName').textContent = c.name; setStatus(c);
  db.messages[id] = await API.getMessages(id); renderChat(); clearUnseen(); const cv = $('#chatView'); cv.classList.remove('swap'); void cv.offsetWidth; cv.classList.add('swap');
  await API.markRead(id); renderList(); renderInfo(c); $('#msgInput').focus();
}
function setStatus(c) { const s = $('#chatStatus'); s.textContent = c.isGroup ? `${c.members.length + 1} members` : c.online ? 'Online' : 'Offline'; s.classList.toggle('on', !c.isGroup && c.online); }
function renderInfo(c) {
  const msgs = db.messages[c.id] || [], media = msgs.reduce((n, m) => n + (m.type === 'image' || m.type === 'video' ? 1 : m.type === 'album' ? m.items.length : 0), 0), files = msgs.filter(m => m.type === 'file').length;
  const i = $('#infoInner'); i.innerHTML = ''; i.append(avatarEl(c));
  const h = el('h3'); h.textContent = c.name; const p = el('p'); p.textContent = c.bio || '';
  const st = el('div', 'stats', `<div><b>${msgs.length}</b><small>Messages</small></div><div><b>${media}</b><small>Media</small></div><div><b>${files}</b><small>Files</small></div>`); i.append(h, p, st);
  if (c.isGroup) { const l = el('div', 'members');['me', ...c.members].forEach(id => { const mc = db.contacts.find(x => x.id === id) || { name: 'You', id: 'me' }, r = el('div'); r.append(avatarEl({ ...mc, online: false })); const n = el('span'); n.textContent = id === 'me' ? 'You' : mc.name; r.append(n); l.append(r); }); i.append(l); }
  else { const b = el('button', 'pill-btn', 'View Profile'); b.onclick = () => toast('Profile page — connect your route 🚀'); i.append(b); }
}

/* ---------- Sending ---------- */
async function send(partial) {
  if (!S.active) return toast('Open a chat first 💬');
  if (S.reply && !partial.replyTo) { partial = { ...partial, replyTo: S.reply }; clearReply(); }
  return sendIn(S.active, partial);
}
async function sendIn(id, partial, noSim) { // send to ANY chat (used by status replies too)
  buzz(6); const m = await API.sendMessage(id, { from: 'me', ts: Date.now(), status: 'sent', ...partial });
  const msgs = (db.messages[id] ||= []); if (!msgs.includes(m)) msgs.push(m);
  const ct = db.contacts.find(x => x.id === id); ct.ts = m.ts; ct.last = preview(m);
  if (S.active === id) { appendMessage(m, msgs[msgs.length - 2]); scrollDown(); } renderList();
  setTimeout(() => { m.status = 'delivered'; refreshTicks(m); }, 700);
  if (m.type === 'poll') simVotes(id, m);
  if (!noSim) simulateReply(id, m);
  return m;
}
function simVotes(id, m) { // DUMMY: remove with backend
  const c = db.contacts.find(x => x.id === id), pool = (c.isGroup ? c.members.map(i => db.contacts.find(x => x.id === i)) : [c]).filter(x => x && x.online);
  pool.forEach((p, i) => setTimeout(() => { const o = m.options[Math.floor(Math.random() * m.options.length)]; if (!o.votes.includes(p.id)) o.votes.push(p.id); if (S.active === id) replaceMsg(m, true); }, 3500 + i * 1800));
}
function refreshTicks(m) { const t = document.querySelector(`.msg[data-id="${m.id}"] .meta`); if (t) t.lastElementChild.outerHTML = statusIcon(m); }
function simulateReply(id, sent) { // DUMMY: remove with backend — real replies arrive via App.receive()
  const c = db.contacts.find(x => x.id === id); let who = id;
  if (c.isGroup) { const on = c.members.map(i => db.contacts.find(x => x.id === i)).filter(x => x && x.online); if (!on.length) return; who = on[Math.floor(Math.random() * on.length)].id; } else if (!c.online) return;
  const first = nameOf(who).split(' ')[0];
  setTimeout(() => { sent.status = 'read'; refreshTicks(sent); if (S.active === id) { $('#chatStatus').textContent = c.isGroup ? first + ' is typing…' : 'typing…'; $('#messages').append(el('div', 'typing', '<i></i><i></i><i></i>')); scrollDown(); } }, 1000);
  setTimeout(() => {
    const txt = sent.type === 'poll' ? 'Voted! 🗳️' : sent.type === 'sticker' ? '😂😂' : sent.type === 'image' || sent.type === 'album' ? 'Nice shot! 📸' : sent.type === 'voice' ? '🎧 Heard it, thanks!' : sent.type === 'file' ? 'Got the file 👍' : DUMMY_REPLIES[Math.floor(Math.random() * DUMMY_REPLIES.length)];
    App.receive(id, { from: who, type: 'text', text: txt, ts: Date.now() });
  }, 2600);
}
App.receive = async function (id, m) { // call this from your WebSocket/SSE handler
  m.id ||= uid(); const c = db.contacts.find(x => x.id === id); if (!c) return;
  (db.messages[id] ||= []).push(m); c.ts = m.ts; c.last = (c.isGroup ? nameOf(m.from).split(' ')[0] + ': ' : '') + preview(m);
  if (S.active === id) { const nb = nearBottom(), msgs = db.messages[id] || []; appendMessage(m, msgs[msgs.length - 2]); setStatus(c); if (nb) scrollDown(); else bumpUnseen(); API.markRead(id); } else { c.unread++; toast(`${c.name}: ${preview(m)}`); }
  renderList();
};
function stageFiles(files) { // files are staged in the tray, NOT sent until you press send
  if (!S.active) return toast('Open a chat first 💬');
  for (const f of files) { if (f.size > 25e6) { toast(`${f.name} is over 25 MB`); continue; } S.staged.push({ file: f, url: URL.createObjectURL(f), kind: f.type.startsWith('image/') ? 'image' : f.type.startsWith('video/') ? 'video' : 'file' }); }
  renderTray(); toggleSend(); input.focus();
}
function renderTray() {
  const t = $('#tray'); t.innerHTML = ''; t.hidden = !S.staged.length;
  S.staged.forEach((s, i) => {
    const d = el('div', 'tile'); if (s.kind === 'image') d.style.backgroundImage = `url("${s.url}")`;
    else if (s.kind === 'video') { const v = el('video'); v.src = s.url; v.muted = true; d.append(v, el('i', 'fas fa-play tplay')); }
    else { d.append(el('i', 'fas fa-file-lines tfile')); const n = el('span', 'tname'); n.textContent = s.file.name; d.append(n); }
    const x = el('button', 'x', '<i class="fas fa-xmark"></i>'); x.onclick = () => { URL.revokeObjectURL(s.url); S.staged.splice(i, 1); renderTray(); toggleSend(); }; d.append(x); t.append(d);
  });
}
function clearStaged() { S.staged.forEach(s => URL.revokeObjectURL(s.url)); S.staged = []; renderTray(); toggleSend(); }
async function submit() { // text + staged media go out together; the text becomes the first item's caption
  const t = input.value.trim(); if (!t && !S.staged.length) return; const items = S.staged.splice(0);
  input.value = ''; autoGrow(); renderTray(); toggleSend();
  if (!items.length) return send({ type: 'text', text: t });
  const media = items.filter(i => i.kind !== 'file');
  if (media.length > 1) { // 2+ photos/videos → ONE album message (caption goes on the album); documents are sent separately after it
    const ups = await Promise.all(media.map(i => API.uploadFile(i.file)));
    await send({ type: 'album', items: ups.map((u, k) => ({ type: media[k].kind, url: u.url, name: u.name, size: u.size })), ...(t ? { text: t } : {}) });
    for (const it of items.filter(i => i.kind === 'file')) { const up = await API.uploadFile(it.file); await send({ type: 'file', url: up.url, name: up.name, size: up.size }); }
    return;
  }
  for (const [i, it] of items.entries()) { const up = await API.uploadFile(it.file); await send({ type: it.kind, url: up.url, name: up.name, size: up.size, ...(i === 0 && t ? { text: t } : {}) }); }
}


/* ---------- In-app camera: live preview, keep shooting, then Done → photos land in the tray (several = one album) ---------- */
const CAM = { stream: null, facing: 'environment', shots: [], busy: false };
const camStop = () => { CAM.stream?.getTracks().forEach(t => t.stop()); CAM.stream = null; $('#camVideo').srcObject = null; };
async function camStart() {
  camStop();
  try { CAM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: CAM.facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }); } catch { return false; }
  const v = $('#camVideo'), fm = CAM.stream.getVideoTracks()[0]?.getSettings?.().facingMode; v.classList.toggle('mirror', fm ? fm === 'user' : true); // selfie / webcam preview is mirrored, the saved photo is not
  v.srcObject = CAM.stream; v.play().catch(() => { });
  navigator.mediaDevices.enumerateDevices().then(d => $('#camFlip').hidden = d.filter(x => x.kind === 'videoinput').length < 2).catch(() => { });
  return true;
}
async function openCamera() {
  if (!S.active) return toast('Open a chat first 💬');
  if (!navigator.mediaDevices?.getUserMedia) return $('#camInput').click(); // old browser / non-https page → the phone's own camera app
  CAM.shots.forEach(s => URL.revokeObjectURL(s.url)); CAM.shots = []; camRender(); $('#camModal').hidden = false;
  if (!(await camStart())) { $('#camModal').hidden = true; toast('Camera blocked — allow camera access for this site 📷'); }
}
function camRender() {
  const s = $('#camStrip'); s.innerHTML = ''; s.hidden = !CAM.shots.length;
  CAM.shots.forEach((sh, i) => { const t = el('div', 'cam-th'); t.style.backgroundImage = `url("${sh.url}")`; const x = el('button', 'x', '<i class="fas fa-xmark"></i>'); x.onclick = () => { URL.revokeObjectURL(sh.url); CAM.shots.splice(i, 1); camRender(); }; t.append(x); s.append(t); });
  s.scrollLeft = s.scrollWidth; $('#camDone').hidden = !CAM.shots.length; $('#camCount').textContent = CAM.shots.length;
}
function camShoot() {
  const v = $('#camVideo'); if (!v.videoWidth || CAM.busy) return; if (CAM.shots.length >= 10) return toast('Up to 10 photos at a time');
  CAM.busy = true; const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
  const f = $('#camFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); buzz(15);
  c.toBlob(b => { CAM.busy = false; if (!b) return toast('Could not capture'); CAM.shots.push({ file: new File([b], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' }), url: URL.createObjectURL(b) }); camRender(); }, 'image/jpeg', .92);
}
function camClose() { camStop(); $('#camModal').hidden = true; }
function camCancel() { CAM.shots.forEach(s => URL.revokeObjectURL(s.url)); CAM.shots = []; camClose(); }
function camDone() { const files = CAM.shots.map(s => s.file); CAM.shots.forEach(s => URL.revokeObjectURL(s.url)); CAM.shots = []; camClose(); stageFiles(files); }
$('#camShutter').onclick = camShoot; $('#camClose').onclick = camCancel; $('#camDone').onclick = camDone;
$('#camFlip').onclick = async () => { CAM.facing = CAM.facing === 'user' ? 'environment' : 'user'; if (!(await camStart())) { CAM.facing = CAM.facing === 'user' ? 'environment' : 'user'; await camStart(); toast('Couldn’t switch camera'); } };

/* ---------- Composer ---------- */
const sendBtn = $('#sendBtn'), input = $('#msgInput');
function autoGrow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }
function toggleSend() { sendBtn.innerHTML = input.value.trim() || S.staged.length ? '<i class="fas fa-paper-plane"></i>' : '<i class="fas fa-microphone"></i>'; }
input.addEventListener('input', () => { autoGrow(); toggleSend(); });
input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } });
sendBtn.onclick = () => input.value.trim() || S.staged.length ? submit() : startRec();
const closePopups = () => { document.querySelectorAll('.popup').forEach(p => p.classList.remove('show')); document.body.classList.remove('menu-open'); };
$('#attachBtn').onclick = e => { e.stopPropagation(); const s = !$('#attachMenu').classList.contains('show'); closePopups(); $('#attachMenu').classList.toggle('show', s); };
$('#emojiBtn').onclick = e => { e.stopPropagation(); const s = !$('#emojiMenu').classList.contains('show'); closePopups(); if (s) buildPicker(); $('#emojiMenu').classList.toggle('show', s); };
document.addEventListener('click', e => { if (!e.target.closest('.popup')) closePopups(); });
/* ---------- Emoji (all supported) + Stickers picker ---------- */
const EMO = [
  ['😀', 'Smileys', [[0x1F600, 0x1F644], [0x1F910, 0x1F915], [0x1F917, 0x1F917], [0x1F920, 0x1F925], [0x1F927, 0x1F92F], [0x1F970, 0x1F97A], [0x1F9D0, 0x1F9D0], [0x1F4A9, 0x1F4A9], [0x1F47B, 0x1F47F], [0x1F480, 0x1F480], [0x1F63A, 0x1F640]]],
  ['👋', 'People & Gestures', [[0x1F440, 0x1F487], [0x1F645, 0x1F64F], [0x1F90C, 0x1F90F], [0x1F918, 0x1F91F], [0x1F926, 0x1F926], [0x1F930, 0x1F93A], [0x1F9B0, 0x1F9BF], [0x1F9D1, 0x1F9DF], [0x1F4AA, 0x1F4AA], [0x1F574, 0x1F57A], [0x1F590, 0x1F596]]],
  ['🐶', 'Animals & Nature', [[0x1F400, 0x1F43F], [0x1F980, 0x1F9AF], [0x1F648, 0x1F64A], [0x1F330, 0x1F335], [0x1F337, 0x1F344], [0x1F490, 0x1F490], [0x1F300, 0x1F321], [0x1F324, 0x1F32C], [0x2600, 0x2604], [0x26C4, 0x26C5], [0x2744, 0x2744]]],
  ['🍔', 'Food & Drink', [[0x1F345, 0x1F37F], [0x1F32D, 0x1F32F], [0x1F950, 0x1F96F], [0x1F9C0, 0x1F9CB]]],
  ['⚽', 'Activities', [[0x1F383, 0x1F3D3], [0x1F3F8, 0x1F3F9], [0x1F93C, 0x1F94F], [0x26BD, 0x26BE], [0x1F9E7, 0x1F9E9]]],
  ['🚀', 'Travel & Places', [[0x1F680, 0x1F6C5], [0x1F3D4, 0x1F3DF], [0x1F3E0, 0x1F3F0], [0x1F5FA, 0x1F5FF], [0x1F6D0, 0x1F6D2], [0x1F6E0, 0x1F6EC], [0x1F6F0, 0x1F6FC], [0x26F2, 0x26FA], [0x2708, 0x2708]]],
  ['💡', 'Objects', [[0x1F4A1, 0x1F4A1], [0x1F4B0, 0x1F4FD], [0x1F4FF, 0x1F4FF], [0x1F50A, 0x1F52D], [0x1F56F, 0x1F573], [0x1F5A5, 0x1F5A8], [0x1F9E0, 0x1F9E6], [0x1F9EA, 0x1F9FF], [0x231A, 0x231B], [0x23F0, 0x23F3], [0x260E, 0x260E], [0x2709, 0x2709], [0x270F, 0x2712], [0x2702, 0x2702]]],
  ['❤️', 'Symbols', [[0x1F493, 0x1F49F], [0x1F90D, 0x1F90E], [0x2764, 0x2764], [0x1F4AF, 0x1F4AF], [0x1F4A2, 0x1F4A8], [0x1F4AA, 0x1F4AA], [0x1F4AB, 0x1F4AE], [0x1F500, 0x1F53D], [0x1F7E0, 0x1F7EB], [0x2705, 0x2705], [0x274C, 0x274C], [0x2753, 0x2755], [0x2757, 0x2757], [0x2B50, 0x2B50], [0x2728, 0x2728], [0x26A1, 0x26A1], [0x2B55, 0x2B55], [0x2795, 0x2797], [0x267B, 0x267B], [0x26A0, 0x26A0], [0x2B1B, 0x2B1C], [0x25B6, 0x25B6], [0x23E9, 0x23EC], [0x2716, 0x2716]]],
  ['🏁', 'Flags', [[0x1F3C1, 0x1F3C1], [0x1F6A9, 0x1F6A9], [0x1F38C, 0x1F38C], [0x1F3F3, 0x1F3F4]], 'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WS YE YT ZA ZM ZW']
];
const STK_BG = [['#0072ff', '#00c6ff'], ['#ff416c', '#ff9a44'], ['#7f00ff', '#e100ff'], ['#11998e', '#38ef7d'], ['#f7971e', '#ffd200'], ['#ee0979', '#ff6a00'], ['#2193b0', '#6dd5ed'], ['#434343', '#7b8794']];
const STK_PACKS = [
  ['Study', [['📚', 'Study time'], ['🧠', 'Big brain'], ['✅', 'Done!'], ['😴', 'Need sleep'], ['☕', 'Coffee break'], ['💯', 'Nailed it'], ['📝', 'Notes?'], ['⏰', 'Deadline!']]],
  ['Reactions', [['🤣', 'LOL'], ['👏', 'Bravo'], ['🙌', 'Yay!'], ['🤔', 'Hmm...'], ['😍', 'Love it'], ['🥳', 'Party'], ['😎', 'Cool'], ['🙏', 'Thanks']]],
  ['Fun', [['🔥', 'On fire'], ['😭', 'Help!'], ['🚀', 'Let’s go'], ['🦄', 'Magic'], ['🐱', 'Meow'], ['🐶', 'Woof'], ['🎮', 'GG'], ['💪', 'Strong']]]
];
const stickerUrl = (emo, label, i) => { const [a, b] = STK_BG[i % STK_BG.length]; return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="8" y="8" width="224" height="224" rx="52" fill="url(#g)" stroke="#fff" stroke-width="8"/><text x="120" y="108" font-size="104" text-anchor="middle" dominant-baseline="central">${emo}</text><text x="120" y="200" font-size="28" font-weight="800" text-anchor="middle" fill="#fff" font-family="sans-serif">${label}</text></svg>`); };
const cpChr = cp => String.fromCodePoint(cp) + (cp < 0x1F000 ? '\uFE0F' : '');
function supportedEmoji() { // draws each glyph on a canvas; drops ones this device can't render in colour (tofu boxes, blanks, plain-text glyphs)
  try {
    const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '28px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif'; x.textBaseline = 'top';
    const draw = t => { x.clearRect(0, 0, 40, 40); x.fillText(t, 4, 4); return x.getImageData(0, 0, 40, 40).data; };
    const same = (a, b) => { for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) return false; return true; };
    const colour = d => { for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && (d[i] > 20 || d[i + 1] > 20 || d[i + 2] > 20)) return true; return false; };
    const tofu = draw(String.fromCodePoint(0x1FFFE)), blank = draw(' ');
    return t => { const d = draw(t); return !same(d, blank) && !same(d, tofu) && colour(d); };
  } catch { return () => true; }
}
function buildPicker() {
  const menu = $('#emojiMenu'); if (menu.dataset.ready) return; menu.dataset.ready = 1; menu.onclick = e => e.stopPropagation();
  menu.innerHTML = '<div class="pk-tabs"><button class="on" data-t="e">😀 Emoji</button><button data-t="s">🏷️ Stickers</button></div><div class="pk-cats" id="pkCats"></div><div class="pk-pane" id="pkEmoji"></div><div class="pk-pane" id="pkStk" hidden></div>';
  const ok = supportedEmoji(), seen = new Set(), pane = $('#pkEmoji'), cats = $('#pkCats'), secs = [];
  const insert = e => { input.setRangeText(e, input.selectionStart, input.selectionEnd, 'end'); input.focus(); autoGrow(); toggleSend(); };
  EMO.forEach(([ico, name, ranges, flags]) => {
    const list = []; ranges.forEach(([a, b]) => { for (let cp = a; cp <= b; cp++) { const t = cpChr(cp); if (!seen.has(t) && ok(t)) { seen.add(t); list.push(t); } } });
    if (flags) flags.split(' ').forEach(cc => { const t = [...cc].map(ch => String.fromCodePoint(0x1F1E6 + ch.charCodeAt(0) - 65)).join(''); if (ok(t)) list.push(t); });
    if (!list.length) return;
    const h = el('div', 'pk-h'); h.textContent = name; const g = el('div', 'pk-grid');
    list.forEach(t => { const b = el('button'); b.textContent = t; b.onclick = () => insert(t); g.append(b); });
    pane.append(h, g); const cb = el('button'); cb.textContent = ico; cb.title = name; cb.onclick = () => pane.scrollTo({ top: h.offsetTop - 2 }); cats.append(cb); secs.push([h, cb]);
  });
  pane.addEventListener('scroll', () => { let cur = 0; secs.forEach(([h], i) => { if (h.offsetTop - 12 <= pane.scrollTop) cur = i; }); secs.forEach(([, b], i) => b.classList.toggle('on', i === cur)); }); secs[0]?.[1].classList.add('on');
  const sp = $('#pkStk'); let n = 0; STK_PACKS.forEach(([name, items]) => {
    const h = el('div', 'pk-h'); h.textContent = name; const g = el('div', 'pk-grid pk-stk');
    items.forEach(([e, l]) => { const url = stickerUrl(e, l, n++), b = el('button'); b.title = l; const im = el('img'); im.src = url; im.alt = l; b.append(im); b.onclick = () => { closePopups(); send({ type: 'sticker', url, name: l + '.svg' }); }; g.append(b); });
    sp.append(h, g);
  });
  menu.querySelectorAll('.pk-tabs button').forEach(t => t.onclick = () => { const s = t.dataset.t === 's'; menu.querySelectorAll('.pk-tabs button').forEach(x => x.classList.toggle('on', x === t)); pane.hidden = s; sp.hidden = !s; cats.hidden = s; });
}

document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { closePopups(); if (b.dataset.pick === 'poll') return pollNewDlg(); if (b.dataset.pick === 'cam') return openCamera(); $({ media: '#mediaInput', doc: '#docInput', cam: '#camInput' }[b.dataset.pick]).click(); });
['#mediaInput', '#docInput', '#camInput'].forEach(s => $(s).addEventListener('change', e => { stageFiles([...e.target.files]); e.target.value = ''; }));
// drag & drop files anywhere in chat
const pane = $('#chatPane'); pane.addEventListener('dragover', e => e.preventDefault()); pane.addEventListener('drop', e => { e.preventDefault(); if (S.active) stageFiles([...e.dataTransfer.files]); });
document.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.length && S.active) stageFiles(f); });

/* ---------- Voice notes ---------- */
async function startRec() {
  if (!S.active) return toast('Open a chat first 💬');
  if (S.rec) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('Voice notes need a secure (https/localhost) browser 🎤');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(stream), chunks = [], t0 = Date.now();
    mr.ondataavailable = e => chunks.push(e.data);
    S.rec = { mr, stream, chunks, t0, cancel: false, timer: setInterval(() => $('#recTime').textContent = fmtDur((Date.now() - t0) / 1000), 250) };
    mr.onstop = async () => {
      clearInterval(S.rec.timer); stream.getTracks().forEach(t => t.stop()); const { cancel, chunks: ch } = S.rec, dur = (Date.now() - t0) / 1000; S.rec = null;
      $('#recBar').hidden = true; $('#composer').hidden = false; if (cancel || dur < 0.6) return;
      const blob = new Blob(ch, { type: mr.mimeType || 'audio/webm' }), file = new File([blob], `voice-${Date.now()}.webm`, { type: blob.type }), up = await API.uploadFile(file);
      send({ type: 'voice', url: up.url, duration: dur, name: file.name, size: file.size });
    };
    mr.start(); $('#recTime').textContent = '0:00'; $('#composer').hidden = true; $('#recBar').hidden = false;
  } catch (err) { toast(err.name === 'NotFoundError' ? 'No microphone found 🎤' : 'Microphone blocked — allow it in site settings (best on localhost/https) 🎤'); }
}
function cancelRec() { if (S.rec) { S.rec.cancel = true; S.rec.mr.stop(); } }
$('#recCancel').onclick = cancelRec;
$('#recSend').onclick = () => S.rec?.mr.stop();

/* ---------- Header controls ---------- */
$('#contactSearch').addEventListener('input', e => { S.q = e.target.value; renderList(); });
$('#sortBtn').onclick = e => { S.sort = S.sort === 'latest' ? 'unread' : 'latest'; e.currentTarget.innerHTML = (S.sort === 'latest' ? 'Latest First' : 'Unread First') + ' <i class="fas fa-chevron-down"></i>'; renderList(); };
$('#newChatBtn').onclick = e => { e.stopPropagation(); const s = !$('#newMenu').classList.contains('show'); closePopups(); $('#newMenu').classList.toggle('show', s); };
document.querySelectorAll('[data-new]').forEach(b => b.onclick = async () => {
  closePopups(); if (b.dataset.new === 'group') return openGroupModal();
  const n = prompt('Contact name?'); if (!n?.trim()) return; const c = await API.createContact(n.trim()); db.contacts = await API.getContacts();
  if (!db.contacts.some(x => x.id === c.id)) db.contacts.unshift(c); renderList(); openChat(c.id); toast('Chat created ✨');
});
function openGroupModal() {
  const l = $('#groupMembers'); l.innerHTML = '';
  db.contacts.filter(c => !c.isGroup).forEach(c => { const r = el('label', 'pick', `<input type="checkbox" value="${c.id}"><span></span>`); r.querySelector('span').textContent = c.name; l.append(r); });
  $('#groupName').value = ''; $('#groupModal').classList.add('show'); $('#groupName').focus();
}
$('#startGroup').onclick = openGroupModal; $('#groupCancel').onclick = () => $('#groupModal').classList.remove('show');
$('#groupModal').onclick = e => { if (e.target.id === 'groupModal') e.target.classList.remove('show'); };
$('#groupCreate').onclick = async () => {
  const name = $('#groupName').value.trim(), m = [...document.querySelectorAll('#groupMembers input:checked')].map(i => i.value);
  if (!name) return toast('Give your group a name ✏️'); if (!m.length) return toast('Pick at least one member 👥');
  const g = await API.createGroup(name, m); db.contacts = await API.getContacts(); if (!db.contacts.some(x => x.id === g.id)) db.contacts.unshift(g);
  $('#groupModal').classList.remove('show'); renderList(); openChat(g.id); toast('Group created 🎉');
};
$('#backBtn').onclick = () => { cancelRec(); document.body.classList.remove('in-chat'); S.active = null; renderList(); };
function setInfo(open) { $('#infoPane').classList.toggle('closed', !open); document.body.classList.toggle('info-open', open && innerWidth < 1280); }
$('#infoBtn').onclick = () => setInfo($('#infoPane').classList.contains('closed'));
$('#infoClose').onclick = () => setInfo(false); $('#infoBackdrop').onclick = () => setInfo(false);
(function () { const p = $('#infoPane'); let sx = 0, sy = 0; p.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true }); p.addEventListener('touchend', e => { const t = e.changedTouches[0]; if (innerWidth < 1280 && t.clientX - sx > 70 && Math.abs(t.clientY - sy) < 50) setInfo(false); }, { passive: true }); })();
document.addEventListener('keydown', e => {
  if ($('#musicModal').classList.contains('show')) { if (e.key === 'Escape') musClose(); return; }
  if (!$('#camModal').hidden) { if (e.key === 'Escape') camCancel(); else if (e.key === ' ') { e.preventDefault(); camShoot(); } return; }
  if ($('#story').classList.contains('show')) { if ($('#dlg').classList.contains('show')) { if (e.key === 'Escape') closeDlg(); return; } if (e.key === 'Escape') closeStory(); if (e.target.tagName !== 'INPUT') { if (e.key === 'ArrowLeft') stPrev(); if (e.key === 'ArrowRight') stNext(); } return; }
  if ($('#viewer').classList.contains('show')) { if (e.key === '+' || e.key === '=') zoomBtn(1.5); if (e.key === '-') zoomBtn(1 / 1.5); if (e.key === '0') zoomReset(true); if (e.key === 'Escape') closeViewer(); if (e.key === 'ArrowLeft') showV(V.i - 1, -1); if (e.key === 'ArrowRight') showV(V.i + 1, 1); return; }
  if (e.key === 'Escape') { if ($('#dlg').classList.contains('show')) closeDlg(); else if (S.sel) exitSelect(); else if (S.reply) clearReply(); else if (!$('#chatSearch').hidden) csClose(); closePopups(); }
});

/* ---------- Reply-to (swipe right · double-tap · menu) + quote bubble ---------- */
const msgRef = m => ({ kind: 'msg', id: m.id, from: m.from, type: m.type, text: m.type === 'poll' ? '' : (m.text || ''), question: m.question, name: m.name, url: m.type === 'image' || m.type === 'sticker' ? m.url : m.type === 'album' && m.items[0]?.type === 'image' ? m.items[0].url : null, items: m.items && m.items.map(x => ({ type: x.type })) });
function startReply(m) {
  if (!m || m.deleted || S.sel || !S.active) return;
  S.reply = msgRef(m); renderReplyBar(); buzz(10); input.focus();
}
function clearReply() { if (!S.reply) return; S.reply = null; renderReplyBar(); }
function renderReplyBar() {
  const b = $('#replyBar'); b.innerHTML = ''; b.hidden = !S.reply; if (!S.reply) return;
  const x = el('button', 'round-btn ghost sm', '<i class="fas fa-xmark"></i>'); x.title = 'Cancel reply'; x.onclick = clearReply;
  b.append(quoteEl(S.reply, true), x); anim(b, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' });
}
function quoteEl(r, bar) { // r.kind === 'msg' → reply to a chat message · otherwise a status reply
  const isMsg = r.kind === 'msg', q = el('div', 'quote' + (isMsg && !bar ? ' jump' : ''));
  if (r.url) { const t = el('span', 'q-thumb'); t.style.backgroundImage = `url("${r.url}")`; q.append(t); } else if (r.type === 'video') q.append(el('span', 'q-thumb vid', '<i class="fas fa-play"></i>'));
  const t = el('div', 'q-text', '<b></b><span></span>');
  t.querySelector('b').textContent = isMsg ? nameOf(r.from) : 'Status';
  t.querySelector('span').textContent = isMsg ? (r.type === 'text' ? r.text : (preview(r) || 'Message') + (r.text ? ' · ' + r.text : '')) : (r.text || (r.type === 'video' ? '🎬 Video' : '📷 Photo'));
  q.append(t);
  if (isMsg && !bar) q.onclick = ev => { // tap the quote → jump to the original message
    if (S.sel) return; ev.stopPropagation(); const e = document.querySelector(`.msg[data-id="${r.id}"]`); if (!e) return toast('Original message isn’t available');
    e.scrollIntoView({ block: 'center', behavior: 'smooth' }); e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 1900);
  };
  return q;
}

/* ---------- Polls ---------- */
function pollEl(m) {
  const w = el('div', 'poll'), q = el('div', 'poll-q'); q.textContent = m.question; w.append(q, el('div', 'poll-hint', `<i class="fas fa-chart-simple"></i> ${m.multi ? 'Select one or more' : 'Select one'}`));
  m.options.forEach(o => {
    const b = el('button', 'poll-opt'); b.style.setProperty('--p', '0%'); b.innerHTML = `<span class="ck"><i class="fas fa-check"></i></span><span class="ot"></span><span class="oc"></span>`; b.querySelector('.ot').textContent = o.text;
    b.onclick = e => { if (S.sel) return; e.stopPropagation(); ripple(b, e); votePoll(m, o); }; w.append(b);
  });
  const f = el('button', 'poll-foot'); f.onclick = e => { if (S.sel) return; e.stopPropagation(); pollVotesDlg(m); }; w.append(f);
  pollUpdate(w, m, true); return w;
}
function ripple(b, e) { if (RM) return; const r = b.getBoundingClientRect(), s = el('span', 'rip'); s.style.left = (e.clientX ? e.clientX - r.left : 24) + 'px'; s.style.top = (e.clientX ? e.clientY - r.top : r.height / 2) + 'px'; b.append(s); setTimeout(() => s.remove(), 700); }
function tickNum(e, to) { // count up/down smoothly
  const from = +e.textContent || 0; if (from === to) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
  if (RM) { e.textContent = to || ''; return; } const t0 = performance.now(); (function f(n) { const k = Math.min(1, (n - t0) / 380); e.textContent = k < 1 ? Math.round(from + (to - from) * k) || '' : to || ''; if (k < 1) requestAnimationFrame(f); })(t0);
}
function pollUpdate(w, m, first) { // updates bars / counts / ticks in place, so the bubble never flickers
  const voters = new Set(m.options.flatMap(o => o.votes)).size, max = Math.max(0, ...m.options.map(o => o.votes.length)), btns = w.querySelectorAll('.poll-opt');
  const apply = () => m.options.forEach((o, i) => { const b = btns[i]; if (b) b.style.setProperty('--p', (voters ? o.votes.length / voters * 100 : 0) + '%'); });
  m.options.forEach((o, i) => {
    const b = btns[i]; if (!b) return; const mine = o.votes.includes('me'), was = b.classList.contains('mine'), oc = b.querySelector('.oc');
    b.classList.toggle('mine', mine); b.classList.toggle('lead', max > 0 && o.votes.length === max);
    if (first) oc.textContent = o.votes.length || ''; else tickNum(oc, o.votes.length);
    if (!first && mine !== was) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
  });
  first ? requestAnimationFrame(() => requestAnimationFrame(apply)) : apply();
  const f = w.querySelector('.poll-foot'), t = voters ? `${voters} vote${voters > 1 ? 's' : ''} · View votes` : 'No votes yet'; if (f.textContent !== t) { f.textContent = t; if (!first) anim(f, [{ opacity: .3, transform: 'translateY(4px)' }, { opacity: .85, transform: 'none' }], { duration: 300 }); }
}
async function votePoll(m, o) { try { buzz(8); replaceMsg(await API.vote(S.active, m.id, o.id), true); } catch { toast('Could not vote'); } }
function pollVotesDlg(m) {
  const body = el('div', 'list');
  m.options.forEach(o => {
    const h = el('div', 'pv-h'); h.textContent = `${o.text} · ${o.votes.length}`; body.append(h);
    if (!o.votes.length) body.append(el('div', 'pv-none', 'No votes'));
    o.votes.forEach(u => { const r = el('div', 'rrow'), c = db.contacts.find(x => x.id === u) || { name: 'You' }; r.append(avatarEl({ ...c, online: false, isGroup: false })); const n = el('span', 'rn'); n.textContent = nameOf(u); r.append(n); body.append(r); });
  });
  dlg('Poll votes', body, [{ label: 'Close' }]);
}
function pollNewDlg() {
  if (!S.active) return toast('Open a chat first 💬');
  const body = el('div', 'poll-form'), q = el('input', 'pf-in'), opts = el('div', 'pf-opts'); q.placeholder = 'Ask a question'; q.maxLength = 120;
  const renum = () => [...opts.children].forEach((r, i) => { r.querySelector('input').placeholder = 'Option ' + (i + 1); r.classList.toggle('solo', opts.children.length <= 2); });
  const addOpt = focus => {
    if (opts.children.length >= 8) { toast('Max 8 options'); return; }
    const r = el('div', 'pf-row'), i = el('input', 'pf-in'), x = el('button', 'pf-x', '<i class="fas fa-xmark"></i>'); i.maxLength = 60; x.type = 'button'; x.title = 'Remove';
    x.onclick = () => { if (opts.children.length <= 2) return; r.classList.add('out'); setTimeout(() => { r.remove(); renum(); }, 220); };
    i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); (r.nextElementSibling?.querySelector('input') || addOpt(true))?.focus(); } };
    r.append(i, x); opts.append(r); renum(); if (focus) setTimeout(() => i.focus(), 30); return i;
  };
  q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); opts.querySelector('input')?.focus(); } };
  addOpt(); addOpt();
  const add = el('button', 'ghost-btn pf-add', '<i class="fas fa-plus"></i> Add option'); add.onclick = () => addOpt(true);
  const mult = el('label', 'pick', '<input type="checkbox"><span>Allow multiple answers</span>');
  body.append(q, opts, add, mult);
  dlg('Create poll', body, [{ label: 'Cancel' }, {
    label: 'Send', cls: 'primary', fn: () => {
      const question = q.value.trim(), os = [...opts.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean);
      if (!question) { toast('Add a question ✏️'); anim(q, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); q.focus(); return false; }
      if (new Set(os.map(x => x.toLowerCase())).size < 2) { toast('Add at least 2 different options'); return false; }
      send({ type: 'poll', question, multi: mult.querySelector('input').checked, options: [...new Set(os)].map(t => ({ id: uid(), text: t, votes: [] })) });
    }
  }]);
  setTimeout(() => q.focus(), 80);
}

/* ---------- Search inside a chat ---------- */
const CS = { hits: [], i: -1 };
function csClear() { document.querySelectorAll('#messages mark.hit').forEach(m => { const p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); }); CS.hits = []; CS.i = -1; }
function csOpen() { if (!S.active) return; $('#chatSearch').hidden = false; $('#csInput').focus(); $('#csInput').select(); }
function csClose() { if ($('#chatSearch').hidden) return; csClear(); $('#csInput').value = ''; $('#csCount').textContent = ''; $('#chatSearch').hidden = true; }
function csRun() {
  csClear(); const q = $('#csInput').value.trim(), cnt = $('#csCount'); if (!q) { cnt.textContent = ''; return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  document.querySelectorAll('#messages .msg:not(.deleted) :is(.txt,.cap,.poll-q,.poll-opt .ot,.file-info b,.q-text span)').forEach(node => {
    const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), arr = []; while (tw.nextNode()) arr.push(tw.currentNode);
    arr.forEach(t => {
      const txt = t.nodeValue; re.lastIndex = 0; if (!re.test(txt)) return; re.lastIndex = 0;
      const f = document.createDocumentFragment(); let last = 0, m; while ((m = re.exec(txt))) { if (m.index > last) f.append(txt.slice(last, m.index)); const mk = el('mark', 'hit'); mk.textContent = m[0]; f.append(mk); last = m.index + m[0].length; }
      if (last < txt.length) f.append(txt.slice(last)); t.replaceWith(f);
    });
  });
  CS.hits = [...document.querySelectorAll('#messages mark.hit')]; CS.i = CS.hits.length; csGo(-1);
}
function csGo(d) {
  const cnt = $('#csCount'); CS.hits = CS.hits.filter(h => h.isConnected); const n = CS.hits.length;
  if (!n) { cnt.textContent = $('#csInput').value.trim() ? 'No results' : ''; return; }
  CS.i = ((CS.i + d) % n + n) % n; CS.hits.forEach((h, i) => h.classList.toggle('cur', i === CS.i)); cnt.textContent = `${CS.i + 1} of ${n}`;
  CS.hits[CS.i].scrollIntoView({ block: 'center', behavior: 'smooth' });
}
let csT; $('#csInput').addEventListener('input', () => { clearTimeout(csT); csT = setTimeout(csRun, 150); });
$('#csInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); csGo(e.shiftKey ? -1 : 1); } });
$('#csPrev').onclick = () => csGo(-1); $('#csNext').onclick = () => csGo(1); $('#csClose').onclick = csClose;
$('#chatSearchBtn').onclick = () => $('#chatSearch').hidden ? csOpen() : csClose();

/* =====================================================================
   STATUS  (photos + videos · 3 uploads/day · videos ≤ 45 s auto-split into 15 s cards · optional song · expires after 24 h)
   ===================================================================== */
// maxVideoSec = longest video accepted · cardSec = length of each status card · total = UPLOADS per day (a 45 s video = 1 upload = 3 cards)
const ST_LIMIT = { total: 3, mixed: true, maxVideoSec: 45, cardSec: 15, photoMs: 5000 }; // set mixed:false to force all-photos OR all-videos
const ME = { id: 'me', name: 'You', avatar: null, online: false };
const ST = { groups: [], gi: 0, si: 0, raf: 0, elapsed: 0, dur: ST_LIMIT.photoMs, last: 0, vid: null, hold: false, focus: false, dlg: false, paused: false };
const stTime = t => dayLabel(t) + ', ' + fmtTime(t);
const stCounts = () => { const seen = new Set(); let p = 0, v = 0; (db.statuses.me || []).forEach(x => { const k = x.gid || x.id; if (seen.has(k)) return; seen.add(k); x.kind === 'image' ? p++ : v++; }); return { p, v, t: p + v }; };
function ringSvg(list, grey) {
  const n = list.length, r = 29, c = 2 * Math.PI * r, gap = n > 1 ? 6 : 0, seg = c / n - gap; let o = '';
  list.forEach((s, i) => o += `<circle cx="33" cy="33" r="${r}" fill="none" stroke-width="3" stroke-linecap="round" stroke="${grey && s.viewed ? 'var(--ring-seen)' : 'url(#ringGrad)'}" stroke-dasharray="${seg} ${c - seg}" stroke-dashoffset="${-i * c / n}" transform="rotate(-90 33 33)"/>`);
  return `<svg viewBox="0 0 66 66" class="ring">${o}</svg>`;
}
function statusItem(c, list, mine) {
  const b = el('button', 'st-item' + (mine ? ' mine' : '')), w = el('div', 'st-ring'); if (list.length) w.innerHTML = ringSvg(list, !mine);
  const av = avatarEl({ ...c, online: false, isGroup: false }); av.classList.add('st-av'); w.append(av);
  if (mine) { const p = el('span', 'st-plus', '<i class="fas fa-plus"></i>'); p.title = 'Add status'; p.onclick = e => { e.stopPropagation(); openStatusCompose(); }; w.append(p); }
  const n = el('span', 'st-name'); n.textContent = mine ? 'My status' : c.name.split(' ')[0]; b.append(w, n); return b;
}
function renderStatus() {
  const row = $('#statusRow'); row.innerHTML = ''; const mine = db.statuses.me || [];
  const me = statusItem(ME, mine, true); me.onclick = () => mine.length ? openStory([{ id: 'me', c: ME, list: mine }], 0, me.querySelector('.st-ring')) : openStatusCompose(); row.append(me); const intro = !renderStatus.done; renderStatus.done = true; if (intro) me.classList.add('in');
  const others = db.contacts.filter(c => (db.statuses[c.id] || []).length).map(c => ({ id: c.id, c, list: db.statuses[c.id] }));
  const seen = g => g.list.every(s => s.viewed), last = g => Math.max(...g.list.map(s => s.ts));
  others.sort((a, b) => seen(a) - seen(b) || last(b) - last(a));
  others.forEach((g, i) => { const it = statusItem(g.c, g.list, false); it.onclick = () => openStory(others, i, it.querySelector('.st-ring')); if (intro) { it.classList.add('in'); it.style.animationDelay = (i + 1) * 70 + 'ms'; } row.append(it); });
}

/* ---- viewer ---- */
function openStory(groups, gi, origin) {
  ST.groups = groups; ST.gi = gi; ST.busy = ST.closing = false; const g = groups[gi], u = g.list.findIndex(s => !s.viewed); ST.si = g.id !== 'me' && u > -1 ? u : 0;
  const story = $('#story'), box = $('#stBox'); box.style.transformOrigin = '';
  if (origin) { const r = origin.getBoundingClientRect(), b = box.getBoundingClientRect(); box.style.transformOrigin = `${box.offsetWidth / 2 + (r.left + r.width / 2 - (b.left + b.width / 2))}px ${box.offsetHeight / 2 + (r.top + r.height / 2 - (b.top + b.height / 2))}px`; }
  story.classList.add('show'); showStory(); anim(box, [{ transform: 'scale(.1)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.9,.25,1)' });
}
function stClear(keep) { // keep=true leaves the song playing (next card uses the same track)
  cancelAnimationFrame(ST.raf); if (ST.vid) { ST.vid.pause(); ST.vid.removeAttribute('src'); ST.vid.load(); } ST.vid = null;
  if (!keep && ST.aud) { ST.aud.onloadedmetadata = null; ST.aud.pause(); ST.aud.removeAttribute('src'); ST.aud.load(); ST.aud = null; ST.audReady = false; ST.audUrl = ''; }
}
function showStory() {
  const g = ST.groups[ST.gi], s = g?.list[ST.si]; stClear(!!(s && s.music && ST.aud && ST.audUrl === s.music.url)); if (!s) return closeStory();
  const bars = $('#stBars'); bars.innerHTML = ''; g.list.forEach((_, i) => bars.append(el('div', 'st-bar', `<i style="transform:scaleX(${i < ST.si ? 1 : 0})"></i>`)));
  $('#stAv').replaceWith(Object.assign(avatarEl({ ...g.c, online: false, isGroup: false }), { id: 'stAv' })); $('#stName').textContent = g.id === 'me' ? 'My status' : g.c.name; $('#stTime').textContent = stTime(s.ts);
  $('#stCap').textContent = s.caption || ''; $('#stCap').hidden = !s.caption;
  const m = $('#stMedia'); m.innerHTML = ''; ST.elapsed = 0; ST.off = 0; ST.dur = s.music ? s.music.len * 1000 : ST_LIMIT.photoMs; // photo + song = the clip length (15 s), photo alone = 5 s
  if (s.kind === 'video') { // a card plays only its own slice of the uploaded video
    const a = s.start || 0, len = s.duration || ST_LIMIT.cardSec; ST.off = a * 1000; ST.dur = len * 1000;
    const v = el('video'); v.src = s.url; v.playsInline = true; v.muted = !!s.music; // a chosen song replaces the video's own sound
    v.onloadedmetadata = () => { if (a) v.currentTime = a; ST.dur = Math.max(1000, Math.min(len, (v.duration || a + len) - a) * 1000); }; v.onended = stNext; m.append(v); ST.vid = v;
    v.play().catch(() => { v.muted = true; v.play().catch(() => { }); });
  } else { const i = el('img'); i.src = s.url; i.draggable = false; m.append(i); }
  const mu = $('#stMusic'); mu.hidden = !s.music; if (s.music) mu.textContent = '🎵 ' + s.music.title + (s.music.artist ? ' · ' + s.music.artist : '');
  if (s.music) {
    let au = ST.aud;
    if (au && ST.audUrl === s.music.url) { if (Math.abs(au.currentTime - s.music.start) > .6) au.currentTime = s.music.start; ST.audReady = true; } // same song on the next card: just keep playing
    else { au = new Audio(); au.preload = 'auto'; ST.aud = au; ST.audUrl = s.music.url; ST.audReady = false; au.onloadedmetadata = () => { if (ST.aud !== au) return; try { au.currentTime = s.music.start; } catch { } ST.audReady = true; stSync(); }; au.src = s.music.url; }
  }
  stFooter(g, s); ST.hold = ST.focus = false; stSync(); ST.last = performance.now(); ST.raf = requestAnimationFrame(stTick);
  if (g.id !== 'me' && !s.viewed) { s.viewed = true; API.viewStatus(g.id, s.id); }
  stNavs();
}
function stTick(now) {
  const dt = Math.min(now - ST.last, 100); ST.last = now;
  if (!ST.paused) { if (ST.vid) { ST.elapsed = ST.vid.currentTime * 1000 - ST.off; if (ST.vid.readyState > 0 && ST.elapsed >= ST.dur - 30) return stNext(); } else { ST.elapsed += dt; if (ST.elapsed >= ST.dur) return stNext(); } }
  const f = Math.max(0, Math.min(1, ST.elapsed / ST.dur)), bar = $('#stBars').children[ST.si]?.firstChild; if (bar) bar.style.transform = `scaleX(${f})`;
  ST.raf = requestAnimationFrame(stTick);
}
function stSync() {
  ST.paused = ST.hold || ST.focus || ST.dlg; $('#story').classList.toggle('paused', ST.paused);
  if (ST.vid) { ST.paused ? ST.vid.pause() : ST.vid.play().catch(() => { }); }
  if (ST.aud && ST.audReady) { ST.paused ? ST.aud.pause() : ST.aud.play().catch(() => { }); }
  ST.last = performance.now();
}
function stNavs() { // side buttons jump between PEOPLE and preview who is next
  [['#stPrev', ST.gi - 1], ['#stNext', ST.gi + 1]].forEach(([sel, i]) => {
    const b = $(sel), t = ST.groups[i]; b.innerHTML = ''; b.disabled = !t; if (!t) return;
    const a = avatarEl({ ...t.c, online: false, isGroup: false }); a.classList.add('mini'); b.append(a, el('i', `fas fa-chevron-${i < ST.gi ? 'left' : 'right'} chev`)); b.title = (i < ST.gi ? 'Previous: ' : 'Next: ') + (t.id === 'me' ? 'My status' : t.c.name);
  });
}
function stGo(gi, si, d, fromX = 0) { // switch person with a direction-aware 3D slide
  if (ST.busy) return; ST.busy = true; setTimeout(() => ST.busy = false, 460);
  const box = $('#stBox'), r = box.getBoundingClientRect(), ghost = box.cloneNode(true); ghost.removeAttribute('id'); ghost.removeAttribute('style'); ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); ghost.querySelectorAll('video').forEach(v => v.pause()); ghost.querySelectorAll('input,.burst').forEach(n => n.remove()); ghost.classList.add('ghost');
  Object.assign(ghost.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); $('#story').append(ghost);
  ST.gi = gi; ST.si = si; showStory(); const e = 'cubic-bezier(.2,.8,.2,1)', w = Math.min(160, r.width * .4);
  const a = anim(ghost, [{ transform: `perspective(1100px) translateX(${fromX}px) rotateY(0)`, opacity: 1 }, { transform: `perspective(1100px) translateX(${-d * w}px) rotateY(${d * 38}deg) scale(.88)`, opacity: 0 }], { duration: 440, easing: e, fill: 'forwards' });
  anim(box, [{ transform: `perspective(1100px) translateX(${d * w}px) rotateY(${-d * 38}deg) scale(.88)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: e });
  a ? a.onfinish = () => ghost.remove() : ghost.remove();
}
function stPerson(d, fromX) { const n = ST.gi + d; if (n < 0 || n >= ST.groups.length) return false; stGo(n, d > 0 ? Math.max(0, ST.groups[n].list.findIndex(s => !s.viewed)) : 0, d, fromX); return true; }
function stNext() { const g = ST.groups[ST.gi]; if (ST.si < g.list.length - 1) { ST.si++; showStory(); } else if (!stPerson(1)) closeStory(); }
function stPrev() { if (ST.si > 0) { ST.si--; showStory(); } else if (!stPerson(-1)) showStory(); }
function closeStory(drag) {
  const s = $('#story'); if (!s.classList.contains('show') || ST.closing) return; ST.closing = true; stClear(); const b = $('#stBox');
  const fin = () => { s.classList.remove('show', 'paused'); $('#stMedia').innerHTML = ''; s.querySelectorAll('.ghost').forEach(x => x.remove()); ST.dlg = false; ST.closing = false; b.style.transform = b.style.transformOrigin = b.style.transition = ''; s.style.removeProperty('--bg-a'); renderStatus(); };
  const from = drag === true ? (b.style.transform || 'none') : 'none'; s.classList.remove('show');
  const a = anim(b, [{ transform: from, opacity: 1 }, { transform: drag === true ? 'translateY(70vh) scale(.7)' : 'scale(.1)', opacity: 0 }], { duration: drag === true ? 260 : 320, easing: 'cubic-bezier(.4,0,.2,1)' });
  a ? a.onfinish = fin : fin();
}
const statusRef = s => ({ kind: 'status', type: s.kind, url: s.kind === 'image' ? s.url : null, text: s.caption || '' });
function stFooter(g, s) {
  const f = $('#stFoot'); f.innerHTML = '';
  if (g.id === 'me') {
    const eye = el('button', 'st-eye', `<i class="fas fa-eye"></i> <span>${(s.viewers || []).length}</span>`); eye.onclick = () => stViewersDlg(s);
    const del = el('button', 'st-del', '<i class="fas fa-trash"></i>'); del.title = 'Delete status'; del.onclick = () => { ST.dlg = true; stSync(); dlg('Delete status', Object.assign(el('p', 'dlg-text'), { textContent: 'Delete this status update?' }), [{ label: 'Cancel' }, { label: 'Delete', cls: 'danger', fn: async () => { await API.deleteStatus(s.id); db.statuses.me = db.statuses.me.filter(x => x.id !== s.id); ST.groups[ST.gi].list = db.statuses.me; if (!db.statuses.me.length) return closeStory(); ST.si = Math.min(ST.si, db.statuses.me.length - 1); showStory(); toast('Status deleted'); } }]); };
    f.append(eye, el('span', 'st-sp'), del); return;
  }
  const inp = el('input', 'st-reply'); inp.placeholder = `Reply to ${g.c.name.split(' ')[0]}...`; inp.autocomplete = 'off'; inp.onfocus = () => { ST.focus = true; stSync(); }; inp.onblur = () => { ST.focus = false; stSync(); };
  const mk = (emo, title) => { const b = el('button', 'st-react' + (s.reaction === emo ? ' on' : '')); b.textContent = emo; b.title = title; b.onclick = () => stReact(g, s, emo); b.dataset.e = emo; return b; };
  const sendB = el('button', 'st-send', '<i class="fas fa-paper-plane"></i>'); sendB.title = 'Send reply';
  const go = async () => { const t = inp.value.trim(); if (!t) return; inp.value = ''; inp.blur(); await sendIn(g.id, { type: 'text', text: t, replyTo: statusRef(s) }); toast(`Reply sent to ${g.c.name.split(' ')[0]} ↩️`); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } }; sendB.onclick = go;
  f.append(inp, mk('👍', 'Like'), mk('❤️', 'Love'), sendB);
}
async function stReact(g, s, emo) {
  const on = s.reaction !== emo; s.reaction = on ? emo : null;
  try { await API.reactStatus(g.id, s.id, s.reaction); } catch { s.reaction = on ? null : emo; return toast('Could not react'); }
  $('#stFoot').querySelectorAll('.st-react').forEach(b => b.classList.toggle('on', b.dataset.e === s.reaction));
  if (on) { buzz(14); stBurst(emo); sendIn(g.id, { type: 'text', text: emo, replyTo: statusRef(s) }, true); }
}
function stBurst(emo) { const box = $('#stBox'); for (let i = 0; i < 7; i++) { const e = el('span', 'burst'); e.textContent = emo; e.style.left = 55 + Math.random() * 35 + '%'; e.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px'); e.style.animationDelay = i * 70 + 'ms'; e.style.fontSize = 22 + Math.random() * 18 + 'px'; box.append(e); setTimeout(() => e.remove(), 1700); } }
function stViewersDlg(s) {
  const body = el('div', 'list'), v = (s.viewers || []);
  if (!v.length) body.append(el('div', 'no-results', 'No views yet'));
  v.forEach(x => { const r = el('div', 'rrow'), c = db.contacts.find(k => k.id === x.id) || { name: 'Someone' }; r.append(avatarEl({ ...c, online: false, isGroup: false })); const n = el('span', 'rn'); n.textContent = c.name; r.append(n); if (x.reaction) { const e = el('span', 're'); e.textContent = x.reaction; r.append(e); } body.append(r); });
  ST.dlg = true; stSync(); dlg(`Viewed by ${v.length}`, body, [{ label: 'Close' }]);
}
// gestures: hold = pause · tap = prev/next item · drag sideways = switch person · drag down = close
(function () {
  const m = $('#stMedia'), story = $('#story'); let d = null;
  m.addEventListener('pointerdown', e => { if (ST.busy || ST.closing) return; d = { x: e.clientX, y: e.clientY, t: Date.now(), mode: null, id: e.pointerId, dx: 0, dy: 0 }; ST.hold = true; stSync(); document.activeElement?.blur?.(); try { m.setPointerCapture(e.pointerId); } catch { } });
  m.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; d.dx = e.clientX - d.x; d.dy = e.clientY - d.y; if (!d.mode && Math.hypot(d.dx, d.dy) > 10) d.mode = Math.abs(d.dx) > Math.abs(d.dy) ? 'h' : 'v'; const b = $('#stBox');
    if (d.mode === 'h') { const edge = (d.dx > 0 && ST.gi === 0) || (d.dx < 0 && ST.gi === ST.groups.length - 1), k = edge ? .22 : .75; b.style.transition = 'none'; b.style.transform = `perspective(1100px) translateX(${d.dx * k}px) rotateY(${-d.dx * k / 12}deg)`; }
    else if (d.mode === 'v' && d.dy > 0) { b.style.transition = 'none'; b.style.transform = `translateY(${d.dy}px) scale(${Math.max(.82, 1 - d.dy / 1100)})`; story.style.setProperty('--bg-a', Math.max(.15, .96 - d.dy / 450)); }
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return; const { mode, dx, dy, t } = d; d = null; ST.hold = false; stSync(); const b = $('#stBox'); b.style.transition = '';
    if (mode === 'h' && Math.abs(dx) > 70 && (dx < 0 ? ST.gi < ST.groups.length - 1 : ST.gi > 0)) { b.style.transform = ''; stPerson(dx < 0 ? 1 : -1, dx * .75); return; }
    if (mode === 'v' && dy > 110) return closeStory(true);
    if (mode) { b.style.transform = ''; story.style.removeProperty('--bg-a'); return; }
    if (e.type === 'pointerup' && Date.now() - t < 280) { const r = m.getBoundingClientRect(); e.clientX - r.left < r.width * .33 ? stPrev() : stNext(); }
  };
  m.addEventListener('pointerup', end); m.addEventListener('pointercancel', end);
})();
$('#stClose').onclick = () => closeStory(); $('#stPrev').onclick = () => stPerson(-1); $('#stNext').onclick = () => stPerson(1);
$('#story').onclick = e => { if (e.target.id === 'story') closeStory(); };

/* ---- compose (photos + videos · videos auto-split into 15 s cards · optional song) ---- */
const SC = { items: [], render: null }; // each item = ONE upload: { file, kind, url, duration, cards:[{start,end,caption}], music }
const musicWin = it => it.kind === 'image' ? ST_LIMIT.cardSec : it.duration; // how many seconds of song the upload needs (photo = standard 15 s)
const scRevoke = it => { URL.revokeObjectURL(it.url); if (it.music?.file) URL.revokeObjectURL(it.music.url); };
const scReset = () => { SC.items.forEach(scRevoke); SC.items = []; SC.render = null; };
function splitCards(d) { // 45 s → 3 cards of 15 s · 20 s → 15 s + 5 s · a leftover under 1 s is dropped
  const out = [], c = ST_LIMIT.cardSec; for (let s = 0; s < d - 1; s += c) out.push({ start: s, end: Math.min(s + c, d), caption: '' });
  return out.length ? out : [{ start: 0, end: d, caption: '' }];
}
function openStatusCompose() {
  const k = stCounts(); if (k.t >= ST_LIMIT.total) return toast(`Limit reached: ${ST_LIMIT.total} uploads per day 📸`);
  scReset();
  const body = el('div', 'sc-body'), info = el('div', 'sc-info'), row = el('div', 'sc-add'), grid = el('div', 'sc-grid'), rules = el('div', 'sc-rules', `Up to ${ST_LIMIT.total} uploads per day · videos up to ${ST_LIMIT.maxVideoSec}s are split into ${ST_LIMIT.cardSec}s cards · tap “Add song” to pick music · visible for 24 hours`);
  const bp = el('button', 'ghost-btn', '<i class="fas fa-image"></i> Photos'), bv = el('button', 'ghost-btn', '<i class="fas fa-video"></i> Videos');
  bp.onclick = () => $('#stPhotoIn').click(); bv.onclick = () => $('#stVideoIn').click(); row.append(bp, bv);
  SC.render = () => {
    const c = scCounts(); info.innerHTML = `<span class="${c.t >= ST_LIMIT.total ? 'full' : ''}">${c.t}/${ST_LIMIT.total} added</span><span>📷 ${c.p} · 🎬 ${c.v}</span>`; bp.disabled = c.t >= ST_LIMIT.total || (!ST_LIMIT.mixed && c.v > 0); bv.disabled = c.t >= ST_LIMIT.total || (!ST_LIMIT.mixed && c.p > 0); grid.innerHTML = '';
    SC.items.forEach(it => it.cards.forEach((cd, i) => {
      const t = el('div', 'sc-tile'), th = el('div', 'sc-thumb');
      if (it.kind === 'image') th.style.backgroundImage = `url("${it.url}")`;
      else { const v = el('video'); v.src = it.url + '#t=' + (cd.start + .1).toFixed(1); v.muted = true; v.preload = 'metadata'; v.playsInline = true; th.append(v, el('span', 'sc-dur', `<i class="fas fa-play"></i> ${fmtDur(cd.start)}–${fmtDur(cd.end)}`)); }
      if (it.cards.length > 1) th.append(el('span', 'sc-part', `${i + 1}/${it.cards.length}`));
      const x = el('button', 'x', '<i class="fas fa-xmark"></i>'); x.title = it.cards.length > 1 ? 'Remove video (all parts)' : 'Remove'; x.onclick = () => { scRevoke(it); SC.items.splice(SC.items.indexOf(it), 1); SC.render(); }; th.append(x);
      const cap = el('input', 'sc-cap'); cap.placeholder = 'Add a caption...'; cap.maxLength = 120; cap.value = cd.caption; cap.oninput = () => cd.caption = cap.value;
      const mb = el('button', 'sc-musbtn' + (it.music ? ' on' : ''), '<i class="fas fa-music"></i><span></span>'); mb.type = 'button'; mb.querySelector('span').textContent = it.music ? it.music.title : 'Add song'; mb.onclick = () => openMusicPicker(it);
      t.append(th, cap, mb); grid.append(t);
    }));
  };
  body.append(info, row, grid, rules); SC.render();
  dlg('New status', body, [{ label: 'Cancel', fn: () => { scReset(); } }, { label: 'Post', cls: 'primary', fn: () => { if (!SC.items.length) { toast('Add a photo or video first 📸'); return false; } const items = SC.items.splice(0); SC.render = null; postStatuses(items); } }]);
}
function scCounts() { const k = stCounts(); const p = k.p + SC.items.filter(i => i.kind === 'image').length, v = k.v + SC.items.filter(i => i.kind === 'video').length; return { p, v, t: p + v }; }
const probeVideo = f => new Promise(res => { const u = URL.createObjectURL(f), v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => res({ u, d: v.duration }); v.onerror = () => res({ u, d: NaN }); v.src = u; });
const probeAudio = u => new Promise(res => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(NaN); a.src = u; });
async function addStatusFiles(files, kind) {
  if (!SC.render) return; let split = 0;
  for (const f of files) {
    const c = scCounts();
    if (c.t >= ST_LIMIT.total) { toast(`Max ${ST_LIMIT.total} uploads per day 📸`); break; }
    if (kind === 'image') {
      if (!f.type.startsWith('image/')) { toast(`${f.name} isn’t a photo`); continue; }
      if (!ST_LIMIT.mixed && c.v > 0) { toast('Pick either photos or videos for one status'); break; }
      if (f.size > 25e6) { toast(`${f.name} is over 25 MB`); continue; }
      SC.items.push({ file: f, kind, url: URL.createObjectURL(f), cards: [{ caption: '' }], music: null });
    } else {
      if (!f.type.startsWith('video/')) { toast(`${f.name} isn’t a video`); continue; }
      if (!ST_LIMIT.mixed && c.p > 0) { toast('Pick either photos or videos for one status'); break; }
      if (f.size > 150e6) { toast(`${f.name} is over 150 MB`); continue; }
      const { u, d } = await probeVideo(f);
      if (!isFinite(d)) { URL.revokeObjectURL(u); toast(`Couldn’t read ${f.name}`); continue; }
      if (d > ST_LIMIT.maxVideoSec + .05) { URL.revokeObjectURL(u); toast(`“${f.name}” is ${Math.ceil(d)}s — videos can be ${ST_LIMIT.maxVideoSec}s max ✂️`); continue; }
      const cards = splitCards(d); if (cards.length > 1) split = cards.length;
      SC.items.push({ file: f, kind, url: u, duration: d, cards, music: null });
    }
  }
  SC.render?.(); if (split) toast(`Split into ${split} cards of ${ST_LIMIT.cardSec}s ✂️`);
}
$('#stPhotoIn').addEventListener('change', e => { addStatusFiles([...e.target.files], 'image'); e.target.value = ''; });
$('#stVideoIn').addEventListener('change', e => { addStatusFiles([...e.target.files], 'video'); e.target.value = ''; });
function cardMusic(it, cd, url) { // the slice of the chosen clip that belongs to one card
  const m = it.music; if (!m) return null; const rel = it.kind === 'video' ? cd.start : 0, want = it.kind === 'video' ? cd.end - cd.start : ST_LIMIT.cardSec, avail = m.win - rel;
  if (avail < .5) return null; return { title: m.title, artist: m.artist, art: m.art, url: url || m.url, start: m.start + rel, len: Math.min(want, avail) };
}
async function postStatuses(items) {
  try {
    for (const it of items) {
      const up = await API.uploadFile(it.file), mu = it.music?.file ? (await API.uploadFile(it.music.file)).url : null, gid = uid(); // the video / song is uploaded ONCE, every card points at it
      for (const [i, cd] of it.cards.entries()) {
        const st = await API.postStatus({ kind: it.kind, url: up.url, caption: (cd.caption || '').trim(), gid, part: i + 1, parts: it.cards.length, ...(it.kind === 'video' ? { start: cd.start, end: cd.end, duration: cd.end - cd.start } : {}), music: cardMusic(it, cd, mu) });
        if (CONFIG.USE_BACKEND) (db.statuses.me ||= []).push(st);
      }
    }
  } catch { return toast('Could not post status'); }
  renderStatus(); toast(items.some(i => i.cards.length > 1) ? 'Status posted in cards ✨' : 'Status posted ✨');
}

/* ---- status music ----
   Songs come from the Audius public API: free, no key, no sign-up, full-length tracks (so any 15 s window can be picked).
   Fallback: iTunes Search (30 s previews). Or the user can upload their own audio file.
   To use your own backend instead, replace MUSIC.search() — it only has to return [{id,title,artist,art,songDur,url}]. */
const MUSIC = {
  app: 'EpicScholar',
  proxy: '', // optional: your own backend, e.g. '/api/music?u=' → every request becomes proxy + encodeURIComponent(url). Leave '' to call Apple/Audius straight from the browser.
  hosts: ['https://discoveryprovider.audius.co', 'https://api.audius.co'],
  regions: [['in', 'India'], ['us', 'United States'], ['gb', 'United Kingdom'], ['kr', 'Korea (K-Pop)'], ['jp', 'Japan'], ['es', 'Spain'], ['mx', 'Mexico'], ['br', 'Brazil'], ['fr', 'France'], ['de', 'Germany'], ['it', 'Italy'], ['tr', 'Türkiye'], ['id', 'Indonesia'], ['th', 'Thailand'], ['sa', 'Saudi Arabia (Arabic)'], ['ae', 'UAE'], ['pk', 'Pakistan'], ['bd', 'Bangladesh'], ['lk', 'Sri Lanka'], ['ng', 'Nigeria'], ['za', 'South Africa'], ['ru', 'Russia'], ['au', 'Australia'], ['ca', 'Canada']],
  langs: [['Tamil', 'tamil'], ['Hindi', 'hindi'], ['Telugu', 'telugu'], ['Malayalam', 'malayalam'], ['Kannada', 'kannada'], ['Punjabi', 'punjabi'], ['Bengali', 'bengali'], ['K-Pop', 'k-pop'], ['Spanish', 'reggaeton latino'], ['Arabic', 'arabic']],
  ui: { tab: 'hot', cc: ((navigator.language || '').split('-')[1] || 'in').toLowerCase(), lang: '', q: '' },
  terms: { in: 'hindi', kr: 'k-pop', jp: 'j-pop', es: 'latino', mx: 'regional mexicano', br: 'sertanejo', fr: 'chanson française', de: 'deutsch pop', it: 'italiano', tr: 'türkçe pop', id: 'indonesia pop', th: 'thai pop', sa: 'arabic', ae: 'arabic', pk: 'urdu', bd: 'bangla', lk: 'sinhala', ng: 'afrobeats', za: 'amapiano', ru: 'русский поп' }, // what "Trending → All" searches for in each country
  jsonp(url) { // Apple's search/lookup send no CORS headers but DO support JSONP, which works from file:// and any origin
    return new Promise((res, rej) => {
      const cb = 'jp' + uid(), s = document.createElement('script'), clean = () => { clearTimeout(t); delete window[cb]; s.remove(); }, t = setTimeout(() => { clean(); rej(new Error('timeout')); }, 10000);
      window[cb] = d => { clean(); res(d); }; s.onerror = () => { clean(); rej(new Error('jsonp')); }; s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb; document.head.append(s);
    });
  },
  async json(url) {
    if (this.proxy) { const r = await fetch(this.proxy + encodeURIComponent(url)); if (!r.ok) throw new Error(r.status); return r.json(); }
    if (url.startsWith('https://itunes.apple.com/')) return this.jsonp(url);
    const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json();
  },
  toTrack: x => ({ id: 'it' + x.trackId, title: x.trackName, artist: x.artistName, art: (x.artworkUrl100 || x.artworkUrl60 || '').replace('100x100', '200x200'), songDur: 30, url: x.previewUrl }), // Apple only gives 30 s previews
  async chart(cc) { // Apple Music "most played" chart of a country → each song's 30 s preview
    const f = await this.json(`https://rss.applemarketingtools.com/api/v2/${cc}/music/most-played/50/songs.json`), ids = (f.feed?.results || []).map(r => r.id); if (!ids.length) return [];
    const l = await this.json(`https://itunes.apple.com/lookup?id=${ids.join(',')}&country=${cc}`), by = {}; (l.results || []).forEach(x => by[x.trackId] = x);
    return ids.map(i => by[i]).filter(x => x?.previewUrl).map(this.toTrack);
  },
  async find(term, cc, newest) { // iTunes Search (any language) — newest=true sorts by release date, newest first
    const j = await this.json(`https://itunes.apple.com/search?media=music&entity=song&limit=100&country=${cc}&term=${encodeURIComponent(term)}`), now = new Date().toISOString();
    let l = (j.results || []).filter(x => x.previewUrl && (x.releaseDate || '') <= now); if (newest) l.sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''));
    return l.slice(0, 50).map(this.toTrack);
  },
  async audius(q) { // full-length independent music (any 15 s / 45 s window works)
    let d, err; const path = q ? `/v1/tracks/search?limit=25&query=${encodeURIComponent(q)}` : '/v1/tracks/trending?limit=25';
    for (const h of this.hosts) { try { const r = await fetch(`${h}${path}&app_name=${this.app}`); if (r.ok) { d = (await r.json()).data || []; break; } } catch (e) { err = e; } } if (!d) throw err || new Error('offline');
    return d.filter(t => t.duration > 0 && !t.is_delete && t.is_streamable !== false).map(t => ({ id: 'au' + t.id, title: t.title, artist: t.user?.name || '', art: t.artwork?.['150x150'] || '', songDur: t.duration, url: `${this.hosts[0]}/v1/tracks/${t.id}/stream?app_name=${this.app}` }));
  },
  async search({ tab = 'hot', q = '', cc = 'us', lang = '' }) { // never throws — returns [] on failure
    try {
      if (tab === 'indie') return await this.audius(q);
      if (tab === 'find') return q ? await this.find(q, cc, false) : [];
      if (lang) return await this.find(lang + ' songs', cc, true);
      if (this.proxy) { try { const c = await this.chart(cc); if (c.length) return c; } catch { } } // the official chart feed has no CORS/JSONP, so it needs your proxy
      return await this.find(this.terms[cc] || 'new songs', cc, true);
    } catch { return []; }
  }
};
const MP = { au: null, pick: null };
function mpStop() { if (MP.au) { MP.au.onplay = MP.au.onpause = MP.au.ontimeupdate = MP.au.onerror = null; MP.au.pause(); MP.au.removeAttribute('src'); MP.au.load(); MP.au = null; } }
function musClose() { mpStop(); MP.pick = null; $('#musicModal').classList.remove('show'); }
$('#musicModal').onclick = e => { if (e.target.id === 'musicModal') musClose(); };
$('#stAudioIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || !MP.pick) return;
  if (!f.type.startsWith('audio/')) return toast(`${f.name} isn’t an audio file`); if (f.size > 40e6) return toast('Audio file is over 40 MB');
  const url = URL.createObjectURL(f), d = await probeAudio(url); if (!isFinite(d) || d < 1) { URL.revokeObjectURL(url); return toast('Couldn’t read that audio file'); }
  MP.pick?.({ id: 'f' + uid(), title: f.name.replace(/\.[^.]+$/, ''), artist: 'Your audio', art: '', songDur: d, url, file: f });
});
function openMusicPicker(it) {
  const win = musicWin(it), what = it.kind === 'image' ? 'photo' : 'video', body = $('#musBody'), acts = $('#musActions'), title = $('#musTitle');
  const actions = list => { acts.innerHTML = ''; acts.className = 'g-actions'; list.forEach(x => { const b = el('button', x.cls === 'primary' ? 'pill-btn' : x.cls === 'danger' ? 'ghost-btn danger-btn' : 'ghost-btn'); b.textContent = x.label; b.onclick = x.fn; acts.append(b); }); };
  const art = (s, c) => { const a = el('span', c || 'mus-art'); if (s.art) a.style.backgroundImage = `url("${s.art}")`; else a.innerHTML = '<i class="fas fa-music"></i>'; return a; };
  const remove = () => { if (it.music?.file) URL.revokeObjectURL(it.music.url); it.music = null; musClose(); SC.render?.(); toast('Song removed'); };
  function browse() {
    mpStop(); title.textContent = 'Add a song'; body.innerHTML = ''; const U = MUSIC.ui;
    if (!MUSIC.regions.some(r => r[0] === U.cc)) U.cc = 'us';
    const tabs = el('div', 'mus-tabs');[['hot', '🔥 Trending'], ['find', '🔎 Search'], ['indie', '🎧 Full-length']].forEach(([k, l]) => { const b = el('button', U.tab === k ? 'on' : ''); b.type = 'button'; b.textContent = l; b.onclick = () => { U.tab = k; U.q = ''; browse(); }; tabs.append(b); });
    const hint = el('div', 'mus-hint'); hint.textContent = (U.tab === 'indie' ? 'Full-length independent tracks — any part of the song can be chosen. ' : 'These are 30-second previews, so you can choose up to 30s of each song. ') + (it.kind === 'image' ? `This photo needs a ${win}s clip.` : `This video needs ${fmtDur(win)}${it.cards.length > 1 ? ` (${it.cards.length} cards)` : ''}.`);
    body.append(tabs, hint);
    const run = (() => {
      let tk = 0; const list = el('div', 'mus-list');
      const go = async () => {
        const my = ++tk; list.innerHTML = '<div class="no-results">Loading songs…</div>'; const r = await MUSIC.search({ tab: U.tab, q: U.q, cc: U.cc, lang: U.lang }); if (my !== tk) return; list.innerHTML = '';
        if (!r.length) list.append(el('div', 'no-results', U.tab === 'find' && !U.q ? 'Type a song, artist or movie name.' : 'No songs found.<br>Try another search, region or use your own audio.'));
        r.forEach(s => { const row = el('button', 'mus-row'), t = el('span', 'mus-t', '<b></b><small></small>'), d = el('span', 'mus-d'); t.querySelector('b').textContent = s.title; t.querySelector('small').textContent = s.artist; d.textContent = fmtDur(s.songDur); row.type = 'button'; row.append(art(s), t, d); row.onclick = () => clip(s, 0); list.append(row); });
      };
      go.list = list; return go;
    })();
    if (U.tab !== 'indie') { const sel = el('select', 'mus-cc'); MUSIC.regions.forEach(([c, n]) => { const o = el('option'); o.value = c; o.textContent = n; o.selected = c === U.cc; sel.append(o); }); sel.onchange = () => { U.cc = sel.value; run(); }; body.append(sel); }
    if (U.tab === 'hot') { const chips = el('div', 'mus-chips');[['All', ''], ...MUSIC.langs].forEach(([l, v]) => { const c = el('button', U.lang === v ? 'on' : ''); c.type = 'button'; c.textContent = l; c.onclick = () => { U.lang = v; chips.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === c)); run(); }; chips.append(c); }); body.append(chips); }
    else { const sw = el('div', 'search-wrap', '<i class="fas fa-search"></i>'), inp = el('input'); inp.type = 'search'; inp.placeholder = U.tab === 'find' ? 'Search any song, artist or movie...' : 'Search independent artists...'; inp.autocomplete = 'off'; inp.value = U.q; sw.style.margin = '0'; sw.append(inp); let tm; inp.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { U.q = inp.value.trim(); run(); }, 400); }; body.append(sw); }
    const up = el('button', 'ghost-btn mus-up', '<i class="fas fa-file-audio"></i> Use my own audio file'); up.onclick = () => $('#stAudioIn').click();
    body.append(up, run.list); run();
    actions([...(it.music ? [{ label: 'Remove song', cls: 'danger', fn: remove }] : []), { label: 'Cancel', fn: musClose }]);
  }
  function clip(song, start) { // timeline: drag the highlighted window to choose which part of the song plays
    mpStop(); title.textContent = 'Choose the clip'; body.innerHTML = '';
    const w = Math.min(win, song.songDur), maxS = Math.max(0, song.songDur - w); start = Math.max(0, Math.min(start, maxS));
    const head = el('div', 'mus-sel', '<span class="mus-t"><b></b><small></small></span>'); head.prepend(art(song)); head.querySelector('b').textContent = song.title; head.querySelector('small').textContent = song.artist;
    const note = el('div', 'mus-hint'); note.textContent = w < win ? `This song is only ${fmtDur(song.songDur)}, so it covers the first ${fmtDur(w)} of your ${fmtDur(win)} ${what}.` : `Drag the highlighted window along the song to choose the ${fmtDur(w)} that plays.`;
    const mt = el('div', 'mt'), N = 64, bars = [], sel = el('div', 'mt-sel'), ph = el('div', 'mt-ph'); let seed = [...song.id].reduce((a, c) => a + c.charCodeAt(0), 11);
    for (let i = 0; i < N; i++) { seed = (seed * 9301 + 49297) % 233280; const b = el('i'); b.style.height = 22 + seed / 233280 * 70 + '%'; mt.append(b); bars.push(b); } mt.append(sel, ph);
    const range = el('div', 'mt-range'), ends = el('div', 'mt-ends', `<span>0:00</span><span>${fmtDur(song.songDur)}</span>`);
    const layout = () => { sel.style.left = start / song.songDur * 100 + '%'; sel.style.width = w / song.songDur * 100 + '%'; range.textContent = `${fmtDur(start)} – ${fmtDur(start + w)}`; bars.forEach((b, i) => { const t = (i + .5) / N * song.songDur; b.classList.toggle('on', t >= start && t <= start + w); }); };
    const play = () => {
      const a = MP.au ||= Object.assign(new Audio(), { preload: 'auto' });
      if (!a.src) { a.src = song.url; a.onerror = () => { toast('Couldn’t play this song'); mpStop(); pb.innerHTML = '<i class="fas fa-play"></i>'; }; a.onplay = () => pb.innerHTML = '<i class="fas fa-pause"></i>'; a.onpause = () => pb.innerHTML = '<i class="fas fa-play"></i>'; a.ontimeupdate = () => { ph.style.left = a.currentTime / song.songDur * 100 + '%'; if (a.currentTime >= start + w - .05) a.currentTime = start; }; }
      const go = () => { a.currentTime = start; ph.style.display = 'block'; a.play().catch(() => toast('Couldn’t play this song')); }; a.readyState > 0 ? go() : a.addEventListener('loadedmetadata', go, { once: true });
    };
    const setStart = s => { start = Math.round(Math.max(0, Math.min(maxS, s)) * 10) / 10; layout(); if (MP.au && !MP.au.paused) MP.au.currentTime = start; };
    let drag = false, off = w / 2; const at = e => { const r = mt.getBoundingClientRect(); return (e.clientX - r.left) / r.width * song.songDur; };
    if (maxS > 0) {
      mt.onpointerdown = e => { drag = true; try { mt.setPointerCapture(e.pointerId); } catch { } const t = at(e); off = t >= start && t <= start + w ? t - start : w / 2; setStart(t - off); };
      mt.onpointermove = e => { if (drag) setStart(at(e) - off); }; mt.onpointerup = mt.onpointercancel = () => drag = false;
    } else mt.style.cursor = 'default';
    const nudge = d => el('button', 'ghost-btn mt-n', d < 0 ? '<i class="fas fa-backward-step"></i> 1s' : '1s <i class="fas fa-forward-step"></i>'); const m1 = nudge(-1), p1 = nudge(1), pb = el('button', 'round-btn grad mt-play', '<i class="fas fa-play"></i>');
    m1.onclick = () => setStart(start - 1); p1.onclick = () => setStart(start + 1); pb.onclick = () => MP.au && !MP.au.paused ? MP.au.pause() : play(); m1.disabled = p1.disabled = !maxS;
    body.append(head, note, mt, ends, range, el('div', 'mt-ctl')); body.lastChild.append(m1, pb, p1); layout();
    actions([{ label: 'Back', fn: browse }, ...(it.music ? [{ label: 'Remove', cls: 'danger', fn: remove }] : []), { label: 'Use this clip', cls: 'primary', fn: () => { if (it.music?.file && it.music.url !== song.url) URL.revokeObjectURL(it.music.url); it.music = { ...song, start, win: w }; musClose(); SC.render?.(); toast('Song added 🎵'); } }]);
  }
  MP.pick = s => clip(s, 0); $('#musicModal').classList.add('show'); it.music ? clip(it.music, it.music.start) : browse();
}

/* ---------- Fluidity extras ---------- */
let unseen = 0;
const nearBottom = () => { const m = $('#messages'); return m.scrollHeight - m.scrollTop - m.clientHeight < 140; };
function bumpUnseen() { unseen++; const b = $('#tbBadge'); b.textContent = unseen; b.hidden = false; $('#toBottom').classList.add('show'); }
function clearUnseen() { unseen = 0; $('#tbBadge').hidden = true; $('#toBottom').classList.remove('show'); }
$('#messages').addEventListener('scroll', () => { const nb = nearBottom(); $('#toBottom').classList.toggle('show', !nb); if (nb && unseen) clearUnseen(); }, { passive: true });
$('#toBottom').onclick = () => { scrollDown(); clearUnseen(); };
function heartPop(x, y) { const h = el('span', 'heart-pop', '❤️'); h.style.left = x + 'px'; h.style.top = y + 'px'; document.body.append(h); setTimeout(() => h.remove(), 850); buzz(10); }
// status strip: drag-to-scroll with a mouse
(function () {
  const r = $('#statusRow'); let down = false, moved = false, sx = 0, sl = 0;
  r.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = r.scrollLeft; });
  window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; r.scrollLeft = sl - dx; });
  window.addEventListener('pointerup', () => down = false);
  r.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
})();
// phones: swipe from the left edge to go back to the list
(function () {
  const p = $('#chatPane'); let sx = 0, sy = 0, ok = false;
  p.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; ok = innerWidth < 768 && sx < 28; }, { passive: true });
  p.addEventListener('touchend', e => { if (!ok) return; const t = e.changedTouches[0]; if (t.clientX - sx > 80 && Math.abs(t.clientY - sy) < 60) $('#backBtn').click(); ok = false; }, { passive: true });
})();
// keep the composer above the on-screen keyboard
if (window.visualViewport) {
  const vv = visualViewport, set = () => { const r = document.documentElement.style; r.setProperty('--vh', vv.height + 'px'); r.setProperty('--vt', vv.offsetTop + 'px'); };
  vv.addEventListener('resize', () => { set(); if (document.activeElement === input) scrollDown(false); }); vv.addEventListener('scroll', set); set();
}

/* ---------- Theme + mobile drawer (same behaviour as original shell) ---------- */
(function () {
  const root = document.documentElement, dark = () => root.getAttribute('data-theme') !== 'light';
  function sync() { const d = dark(), sw = $('#themeToggle'); sw.setAttribute('aria-checked', d); sw.querySelector('.tt-icon').textContent = d ? '🌙' : '☀️'; sw.querySelector('.tt-label').textContent = d ? 'Dark mode' : 'Light mode'; $('#mobileThemeBtn').textContent = d ? '☀️' : '🌙'; }
  function toggle() { const n = dark() ? 'light' : 'dark'; root.setAttribute('data-theme', n); try { localStorage.setItem('theme', n); } catch (_) { } sync(); }
  $('#themeToggle').onclick = toggle; $('#mobileThemeBtn').onclick = toggle; sync();
})();

/* ---------- Boot ---------- */
(async function init() {
  db.contacts = await API.getContacts(); renderList(); db.statuses = await API.getStatuses(); renderStatus();
  if (innerWidth >= 1280) $('#infoPane').classList.remove('closed'); else $('#infoPane').classList.add('closed');
})();