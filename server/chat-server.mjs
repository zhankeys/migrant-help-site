// Сервер чата с консультантом.
//
// Посетитель пишет в окне чата на сайте → сообщение приходит консультанту в Telegram.
// Консультант отвечает ОТВЕТОМ (Reply) на это сообщение в Telegram → ответ появляется у посетителя на сайте.
// Можно отвечать текстом, фото и файлами (например, готовым заполненным бланком).
//
// Запуск (нужен Node.js 18 или новее, сторонние пакеты не нужны):
//   set TELEGRAM_BOT_TOKEN=123456:ABC...     (токен от @BotFather)
//   set TELEGRAM_CHAT_ID=123456789           (куда слать сообщения: ваш личный id или id группы)
//   set STATIC_DIR=..\dist                   (необязательно: сервер сам отдаёт сайт)
//   node server/chat-server.mjs
//
// Если TELEGRAM_CHAT_ID не задан, напишите боту /start — сервер напечатает ваш chat id.
// Подробнее: server/README.md

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const env = process.env;
const TOKEN = env.TELEGRAM_BOT_TOKEN || '';
let CHAT_ID = env.TELEGRAM_CHAT_ID || '';
const PORT = Number(env.PORT || 8787);
const HOST = env.HOST || '0.0.0.0';
const STATIC_DIR = env.STATIC_DIR ? path.resolve(env.STATIC_DIR) : '';
const DATA_FILE = path.resolve(env.DATA_FILE || path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), 'chat-data.json'));
const ALLOW_ORIGIN = env.ALLOW_ORIGIN || '';
const MAX_FILE = 10 * 1024 * 1024; // 10 МБ
const TG_BASE = env.TELEGRAM_API || 'https://api.telegram.org';
const TG = `${TG_BASE}/bot${TOKEN}`;

// ---------- хранилище ----------
// sessions: { [sid]: { short, name, contact, page, created, messages: [{id, from:'user'|'op'|'sys', text, file?, ts}] } }
// links: { [telegramMessageId]: sid }
let db = { sessions: {}, links: {}, offset: 0, seq: 1 };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) }; } catch {}
let saveTimer = null;
const save = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(DATA_FILE, JSON.stringify(db), () => {}), 300);
};

const shortOf = (sid) => sid.replace(/[^a-z0-9]/gi, '').slice(-5).toUpperCase();
function session(sid) {
  if (!db.sessions[sid]) {
    db.sessions[sid] = { short: shortOf(sid), name: '', contact: '', page: '', created: Date.now(), messages: [] };
  }
  return db.sessions[sid];
}
function push(sid, msg) {
  const s = session(sid);
  const m = { id: db.seq++, ts: Date.now(), ...msg };
  s.messages.push(m);
  if (s.messages.length > 500) s.messages.splice(0, s.messages.length - 500);
  save();
  return m;
}
let lastOpActivity = 0; // когда консультант последний раз что-то писал — для статуса «в сети»

// ---------- Telegram ----------
async function tg(method, body) {
  if (!TOKEN) throw new Error('TELEGRAM_BOT_TOKEN не задан');
  const isForm = body instanceof FormData;
  const res = await fetch(`${TG}/${method}`, {
    method: 'POST',
    headers: isForm ? undefined : { 'content-type': 'application/json' },
    body: isForm ? body : JSON.stringify(body),
  });
  const j = await res.json();
  if (!j.ok) throw new Error(`${method}: ${j.description}`);
  return j.result;
}

const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function header(s) {
  const who = [s.name && `<b>${esc(s.name)}</b>`, s.contact && esc(s.contact)].filter(Boolean).join(' · ');
  return `💬 <b>#${s.short}</b>${who ? ' ' + who : ''}`;
}

async function forwardToTelegram(sid, m, file) {
  if (!CHAT_ID) return;
  const s = session(sid);
  const first = s.messages.filter((x) => x.from === 'user').length === 1;
  let caption = header(s);
  if (first && s.page) caption += `\n📄 ${esc(s.page)}`;
  if (m.text) caption += `\n\n${esc(m.text)}`;
  caption += `\n\n<i>Ответьте на это сообщение (Reply), чтобы написать посетителю.</i>`;
  let sent;
  if (file) {
    const fd = new FormData();
    const isPhoto = /^image\/(jpeg|png|webp)$/.test(file.type) && file.buf.length < 9e6;
    fd.append('chat_id', CHAT_ID);
    fd.append('caption', caption.slice(0, 1000));
    fd.append('parse_mode', 'HTML');
    fd.append(isPhoto ? 'photo' : 'document', new Blob([file.buf], { type: file.type }), file.name);
    sent = await tg(isPhoto ? 'sendPhoto' : 'sendDocument', fd);
  } else {
    sent = await tg('sendMessage', { chat_id: CHAT_ID, text: caption, parse_mode: 'HTML' });
  }
  db.links[sent.message_id] = sid;
  save();
}

async function handleUpdate(u) {
  const msg = u.message;
  if (!msg) return;
  const chatId = String(msg.chat.id);
  if (!CHAT_ID) {
    console.log(`\n>>> Сообщение боту из чата ${chatId} (${msg.chat.title || msg.chat.first_name || ''}).`);
    console.log(`>>> Чтобы получать сюда сообщения с сайта, задайте TELEGRAM_CHAT_ID=${chatId} и перезапустите сервер.\n`);
    return;
  }
  if (chatId !== String(CHAT_ID)) return; // чужие люди пишут боту — игнорируем
  lastOpActivity = Date.now();

  // Ищем, какому посетителю отвечают: по Reply или по команде "/to ABCDE текст"
  let sid = msg.reply_to_message && db.links[msg.reply_to_message.message_id];
  let text = msg.text || msg.caption || '';
  const cmd = /^\/to\s+#?([A-Z0-9]{4,6})\s*([\s\S]*)$/i.exec(text);
  if (!sid && cmd) {
    sid = Object.keys(db.sessions).find((k) => db.sessions[k].short === cmd[1].toUpperCase());
    text = cmd[2];
  }
  if (!sid) {
    if (msg.text === '/start' || msg.text === '/help') {
      await tg('sendMessage', { chat_id: CHAT_ID, text: 'Бот чата с сайта работает. Чтобы ответить посетителю, нажмите «Ответить» на его сообщении. Или: /to КОД текст' });
    } else if (msg.text === '/list') {
      const list = Object.values(db.sessions).sort((a, b) => (b.messages.at(-1)?.ts || 0) - (a.messages.at(-1)?.ts || 0)).slice(0, 15)
        .map((s) => `#${s.short} ${s.name || 'без имени'} — ${(s.messages.at(-1)?.text || '').slice(0, 40)}`).join('\n');
      await tg('sendMessage', { chat_id: CHAT_ID, text: list || 'Диалогов пока нет' });
    } else {
      await tg('sendMessage', { chat_id: CHAT_ID, reply_to_message_id: msg.message_id, text: '⚠️ Не понял, кому отправить. Нажмите «Ответить» (Reply) на сообщении посетителя.' });
    }
    return;
  }

  let file;
  const doc = msg.document || (msg.photo && msg.photo.at(-1));
  if (doc) {
    file = { tgId: doc.file_id, name: msg.document?.file_name || 'photo.jpg', type: msg.document?.mime_type || 'image/jpeg', size: doc.file_size || 0 };
  }
  if (!text && !file) return;
  const m = push(sid, { from: 'op', text, file });
  db.links[msg.message_id] = sid;
  save();
  if (m) await tg('setMessageReaction', { chat_id: CHAT_ID, message_id: msg.message_id, reaction: [{ type: 'emoji', emoji: '👌' }] }).catch(() => {});
}

async function pollTelegram() {
  if (!TOKEN) { console.warn('TELEGRAM_BOT_TOKEN не задан: чат работает, но сообщения никуда не уходят.'); return; }
  for (;;) {
    try {
      const updates = await tg('getUpdates', { offset: db.offset, timeout: 50, allowed_updates: ['message'] });
      for (const u of updates) {
        db.offset = u.update_id + 1;
        await handleUpdate(u).catch((e) => console.error('update', e.message));
      }
      if (updates.length) save();
    } catch (e) {
      console.error('Telegram:', e.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

// ---------- HTTP ----------
const rate = new Map(); // ip -> [timestamps]
function limited(ip) {
  const now = Date.now();
  const arr = (rate.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  rate.set(ip, arr);
  return arr.length > 30;
}

function send(res, code, data, headers = {}) {
  const body = typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data);
  res.writeHead(code, {
    'content-type': typeof data === 'object' && !Buffer.isBuffer(data) ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    ...(ALLOW_ORIGIN ? { 'access-control-allow-origin': ALLOW_ORIGIN, 'access-control-allow-headers': 'content-type' } : {}),
    ...headers,
  });
  res.end(body);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const validSid = (sid) => typeof sid === 'string' && /^[a-zA-Z0-9_-]{12,64}$/.test(sid);
const publicMsg = (m) => ({ id: m.id, from: m.from, text: m.text || '', ts: m.ts, file: m.file ? { name: m.file.name, type: m.file.type } : undefined });
const isOnline = () => Date.now() - lastOpActivity < 30 * 60_000;

async function api(req, res, url) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (url.pathname === '/api/chat/status') return send(res, 200, { ok: true, online: isOnline(), connected: Boolean(TOKEN && CHAT_ID) });

  if (url.pathname === '/api/chat/messages' && req.method === 'GET') {
    const sid = url.searchParams.get('sid');
    if (!validSid(sid)) return send(res, 400, { error: 'sid' });
    const after = Number(url.searchParams.get('after') || 0);
    const s = db.sessions[sid];
    const msgs = s ? s.messages.filter((m) => m.id > after).map(publicMsg) : [];
    return send(res, 200, { messages: msgs, online: isOnline() });
  }

  if (url.pathname === '/api/chat/file' && req.method === 'GET') {
    const sid = url.searchParams.get('sid');
    const id = Number(url.searchParams.get('id'));
    const m = validSid(sid) && db.sessions[sid]?.messages.find((x) => x.id === id);
    if (!m || !m.file) return send(res, 404, { error: 'not found' });
    let buf;
    if (m.file.local) buf = fs.readFileSync(path.join(path.dirname(DATA_FILE), 'chat-files', m.file.local));
    else {
      const f = await tg('getFile', { file_id: m.file.tgId });
      buf = Buffer.from(await (await fetch(`${TG_BASE}/file/bot${TOKEN}/${f.file_path}`)).arrayBuffer());
    }
    return send(res, 200, buf, { 'content-type': m.file.type || 'application/octet-stream', 'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(m.file.name)}` });
  }

  if (url.pathname === '/api/chat/send' && req.method === 'POST') {
    if (limited(ip)) return send(res, 429, { error: 'Слишком много сообщений, подождите минуту' });
    let body;
    try { body = JSON.parse((await readBody(req, MAX_FILE * 1.4 + 20_000)).toString('utf8')); }
    catch { return send(res, 413, { error: 'Файл слишком большой (до 10 МБ)' }); }
    const { sid } = body;
    if (!validSid(sid)) return send(res, 400, { error: 'sid' });
    const s = session(sid);
    if (typeof body.name === 'string') s.name = body.name.slice(0, 80);
    if (typeof body.contact === 'string') s.contact = body.contact.slice(0, 80);
    if (typeof body.page === 'string' && !s.page) s.page = body.page.slice(0, 200);
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 4000) : '';

    let file;
    if (body.file && typeof body.file.data === 'string') {
      const buf = Buffer.from(body.file.data, 'base64');
      if (buf.length > MAX_FILE) return send(res, 413, { error: 'Файл слишком большой (до 10 МБ)' });
      const name = String(body.file.name || 'file').replace(/[\\/:*?"<>|]/g, '_').slice(0, 100);
      const type = String(body.file.type || 'application/octet-stream').slice(0, 100);
      const local = `${crypto.randomUUID()}${path.extname(name).slice(0, 8)}`;
      const dir = path.join(path.dirname(DATA_FILE), 'chat-files');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, local), buf);
      file = { name, type, buf, local };
    }
    if (!text && !file && body.contactOnly) {
      const m = push(sid, { from: 'sys', text: `Контакт: ${[s.name, s.contact].filter(Boolean).join(', ')}` });
      if (CHAT_ID) tg('sendMessage', { chat_id: CHAT_ID, text: `${header(s)}\n✅ Посетитель оставил контакт`, parse_mode: 'HTML' })
        .then((sent) => { db.links[sent.message_id] = sid; save(); }).catch((e) => console.error(e.message));
      return send(res, 200, { message: publicMsg(m) });
    }
    if (!text && !file) return send(res, 400, { error: 'Пустое сообщение' });

    const m = push(sid, { from: 'user', text, file: file && { name: file.name, type: file.type, local: file.local } });
    try { await forwardToTelegram(sid, m, file); }
    catch (e) { console.error('forward', e.message); return send(res, 502, { error: 'Не удалось доставить сообщение консультанту. Попробуйте ещё раз.', message: publicMsg(m) }); }
    return send(res, 200, { message: publicMsg(m) });
  }

  return send(res, 404, { error: 'not found' });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.json': 'application/json',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xls': 'application/vnd.ms-excel', '.rtf': 'application/rtf', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8' };

function serveStatic(req, res, url) {
  let p = decodeURIComponent(url.pathname);
  let file = path.join(STATIC_DIR, p);
  if (!file.startsWith(STATIC_DIR)) return send(res, 403, 'forbidden');
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html'); }
  catch { if (fs.existsSync(file + '.html')) file += '.html'; }
  fs.readFile(file, (err, buf) => {
    if (err) {
      const nf = path.join(STATIC_DIR, '404.html');
      return fs.existsSync(nf) ? send(res, 404, fs.readFileSync(nf), { 'content-type': MIME['.html'] }) : send(res, 404, 'Not found');
    }
    send(res, 200, buf, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': p.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'no-cache' });
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/chat/')) {
    return api(req, res, url).catch((e) => { console.error(e); send(res, 500, { error: 'Ошибка сервера' }); });
  }
  if (STATIC_DIR) return serveStatic(req, res, url);
  send(res, 404, 'not found');
}).listen(PORT, HOST, () => {
  console.log(`Чат-сервер: http://localhost:${PORT}  ${STATIC_DIR ? '(отдаёт сайт из ' + STATIC_DIR + ')' : ''}`);
  console.log(TOKEN ? (CHAT_ID ? `Сообщения уходят в Telegram-чат ${CHAT_ID}` : 'TELEGRAM_CHAT_ID не задан: напишите боту /start, чтобы узнать id') : 'Telegram не подключён (нет TELEGRAM_BOT_TOKEN)');
});

pollTelegram();
