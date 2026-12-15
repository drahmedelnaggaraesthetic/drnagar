// clinic-intake · Cloudflare Worker
// POST /intake  -> validates, stores the consultation request in KV, returns the server reference.
// GET  /intake/list?key=... -> last 100 references (for the clinic dashboard), needs ADMIN_KEY.
//
// Bindings (Worker settings):
//   KV namespace  INTAKE
//   Variable      CLINIC_EMAIL   optional · notification address, leave unset to disable email
//   Variable      EMAIL_API_KEY  optional · provider key used only when CLINIC_EMAIL is set
//   Secret        ADMIN_KEY      required for /intake/list
//   Variable      ALLOW_ORIGIN   optional · defaults to https://drelnajar.online

import { connect } from 'cloudflare:sockets';

const json = (obj, status, cors) =>
  new Response(JSON.stringify(obj), { status, headers: { ...cors, 'content-type': 'application/json; charset=utf-8' } });

const reference = () => {
  const yy = String(new Date().getUTCFullYear()).slice(2);
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 9000;
  return `ELN-${yy}-${1000 + n}`;
};


// ---- Gmail SMTP transport (app password) -------------------------------------
const b64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
};
const encHeader = (str) => '=?UTF-8?B?' + b64(str) + '?=';

async function sendViaSmtp(env, to, subject, text) {
  let dbg = { stage: 'connect', code: 0, reply: '' };
  const port = Number(env.SMTP_PORT || 465);
  const socket = connect({ hostname: env.SMTP_HOST || 'smtp.gmail.com', port, secureTransport: port === 465 ? 'on' : 'starttls' });
  let writer = socket.writable.getWriter();
  let reader = socket.readable.getReader();
  const dec = new TextDecoder();
  let buf = '';
  const send = async (line) => { await writer.write(new TextEncoder().encode(line + '\r\n')); };
  let lastReply = '';
  const reply = async () => {
    for (let guard = 0; guard < 40; guard++) {
      const lines = buf.split('\r\n').filter(Boolean);
      if (lines.length) {
        const last = lines[lines.length - 1];
        if (/^\d{3} /.test(last)) {
          const code = Number(last.slice(0, 3));
          lastReply = lines.slice(-2).join(' | ').slice(0, 160);
          buf = '';
          return code;
        }
      }
      const { value, done } = await reader.read();
      if (done) { lastReply = lastReply || 'closed'; break; }
      buf += dec.decode(value, { stream: true });
    }
    return 0;
  };
  try {
    dbg.stage = 'greeting'; if (await reply() !== 220) { dbg.code = 1; return dbg; }
    dbg.stage = 'ehlo'; await send('EHLO clinic-intake'); if (await reply() !== 250) { dbg.code = 2; return dbg; }
    if (port !== 465) {
      dbg.stage = 'starttls'; await send('STARTTLS');
      if (await reply() !== 220) { dbg.code = 10; return dbg; }
      try { writer.releaseLock(); } catch (e) {}
      try { reader.releaseLock(); } catch (e) {}
      await new Promise((r) => setTimeout(r, 250));
      writer = socket.writable.getWriter();
      reader = socket.readable.getReader();
      buf = '';
      dbg.stage = 'ehlo2'; await send('EHLO clinic-intake');
      if (await reply() !== 250) { dbg.code = 11; return dbg; }
    }
    dbg.stage = 'auth-login'; await send('AUTH LOGIN'); if (await reply() !== 334) { dbg.code = 3; return dbg; }
    dbg.stage = 'auth-user'; await send(b64(env.SMTP_USER)); if (await reply() !== 334) { dbg.code = 4; return dbg; }
    dbg.stage = 'auth-pass'; await send(b64(env.SMTP_PASS)); if (await reply() !== 235) { dbg.code = 5; return dbg; }
    dbg.stage = 'mail-from'; await send('MAIL FROM:<' + env.SMTP_USER + '>'); if (await reply() !== 250) { dbg.code = 6; return dbg; }
    dbg.stage = 'rcpt'; await send('RCPT TO:<' + to + '>'); if (await reply() !== 250) { dbg.code = 7; return dbg; }
    dbg.stage = 'data'; await send('DATA'); if (await reply() !== 354) { dbg.code = 8; return dbg; }
    const headers = [
      'From: ' + (env.MAIL_FROM_NAME || 'Dr. Ahmed Elnagar Clinic') + ' <' + env.SMTP_USER + '>',
      'To: <' + to + '>',
      'Subject: ' + encHeader(subject),
      'Date: ' + new Date().toUTCString(),
      'Message-ID: <' + crypto.randomUUID() + '@drelnajar.online>',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
    ].join('\r\n');
    const body = b64(text).replace(/(.{76})/g, '$1\r\n');
    dbg.stage = 'body';
    await writer.write(new TextEncoder().encode(headers + '\r\n\r\n' + body + '\r\n.\r\n'));
    if (await reply() !== 250) { dbg.code = 9; return dbg; }
    dbg.stage = 'quit'; dbg.code = 0; await send('QUIT');
    dbg.stage = 'ok';
    return dbg;
  } catch (e) {
    dbg.stage = dbg.stage + ':err ' + String(e && e.message || e).slice(0, 120);
    dbg.code = -1;
    return dbg;
  } finally {
    dbg.reply = lastReply;
    try { writer.releaseLock(); } catch (e) {}
    try { reader.releaseLock(); } catch (e) {}
    try { await socket.close(); } catch (e) {}
  }
}

export default {
  async fetch(request, env) {
    const origin = env.ALLOW_ORIGIN || 'https://drelnajar.online';
    const cors = {
      'access-control-allow-origin': origin,
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, GET, OPTIONS',
      'cache-control': 'no-store',
    };
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    // Health check: a bare GET on the intake path is not an error, it just means
    // "this endpoint is up and accepts POST". Keeps monitors and reviewers from
    // reading a 404 here as a broken form.
    if (request.method === 'GET' && url.pathname === '/intake') {
      return json({ ok: true, service: 'clinic-intake', accepts: 'POST' }, 200, cors);
    }

    if (request.method === 'GET' && url.pathname === '/intake/list') {
      if (!env.ADMIN_KEY || url.searchParams.get('key') !== env.ADMIN_KEY) return json({ ok: false }, 401, cors);
      const list = await env.INTAKE.list({ prefix: 'req:', limit: 100 });
      const rows = [];
      for (const k of list.keys) {
        const v = await env.INTAKE.get(k.name, 'json');
        if (v) rows.push({ ref: v.ref, name: v.name, phone: v.phone, at: v.received_at, track: v.track || '' });
      }
      rows.sort((a, b) => String(b.at).localeCompare(String(a.at)));
      return json({ ok: true, count: rows.length, rows }, 200, cors);
    }

    if (request.method !== 'POST' || url.pathname !== '/intake') return json({ ok: false, error: 'not_found' }, 404, cors);

    let body;
    try { body = await request.json(); } catch { return json({ ok: false, error: 'bad_json' }, 400, cors); }
    if (body && (body.company || body.website)) return json({ ok: false, error: 'rejected' }, 422, cors); // honeypot

    const name = String(body.name || '').trim().slice(0, 120);
    const phone = String(body.phone || '').trim().slice(0, 32);
    const digits = phone.replace(/\D/g, '');
    if (name.length < 2 || digits.length < 7 || digits.length > 15) return json({ ok: false, error: 'invalid_identity' }, 422, cors);

    const ref = reference();
    const record = {
      ref,
      received_at: new Date().toISOString(),
      name,
      phone,
      city: String(body.city || '').slice(0, 80),
      age: body.age || null,
      gender: body.gender || null,
      height: body.height || null,
      weight: body.weight || null,
      track: String(body.track || '').slice(0, 120),
      platform: String(body.platform || '').slice(0, 80),
      slot: String(body.slot || '').slice(0, 160),
      timezone: String(body.tz || '').slice(0, 80),
      procedures: Array.isArray(body.procedures) ? body.procedures.slice(0, 12) : [],
      flags: Array.isArray(body.flags) ? body.flags.slice(0, 12) : [],
      questions: Array.isArray(body.questions) ? body.questions.slice(0, 12) : [],
      notes: String(body.notes || '').slice(0, 4000),
      lang: body.lang === 'en' ? 'en' : 'ar',
      page: String(body.page || '').slice(0, 200),
      country: (request.cf && request.cf.country) || null,
    };

    // Optional archive: only when a KV namespace is bound. Email is the record of truth.
    if (env.INTAKE && typeof env.INTAKE.put === 'function') {
      try { await env.INTAKE.put('req:' + ref, JSON.stringify(record)); } catch (e) {}
    }

    const smtpReady = !!(env.SMTP_USER && env.SMTP_PASS && env.CLINIC_EMAIL);
    const resendReady = !!(env.CLINIC_EMAIL && env.EMAIL_API_KEY);
    const mailReady = smtpReady || resendReady;
    // No mail transport = no delivery promise: tell the client so it can fall back to WhatsApp.
    if (!mailReady) return json({ ok: false, error: 'mail_not_configured', ref }, 503, cors);
    const mailText = [
      `الرقم المرجعي: ${ref}`,
      `الاسم: ${name}`,
      `الموبايل: ${phone}`,
      `المدينة: ${record.city}`,
      `نوع الاستشارة: ${record.track} · ${record.platform}`,
      `الموعد المقترح: ${record.slot} (${record.timezone})`,
      `الإجراءات: ${record.procedures.join(', ')}`,
      `الفرز الطبي: ${record.flags.join(', ')}`,
      `الأسئلة: ${record.questions.join(' | ')}`,
      `ملاحظات: ${record.notes}`,
      `الصفحة: ${record.page}`,
      '',
      'الرد المطلوب: خلال ٢٤ ساعة من الاستلام.',
    ].join('\n');
    const mailSubject = `طلب استشارة · ${ref} · ${name}`;
    if (smtpReady) {
      let res = null;
      try { res = await sendViaSmtp(env, env.CLINIC_EMAIL, mailSubject, mailText); } catch (e) { res = { stage: 'throw', code: -1, reply: String(e).slice(0, 120) }; }
      if (!res || res.stage !== 'ok') return json({ ok: false, error: 'mail_failed', ref, transport: 'smtp', smtp: res }, 502, cors);
      return json({ ok: true, ref, transport: 'smtp' }, 200, cors);
    }
    if (resendReady) {
      let sent = null;
      try {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { authorization: 'Bearer ' + env.EMAIL_API_KEY, 'content-type': 'application/json' },
          body: JSON.stringify({
            from: env.MAIL_FROM || 'onboarding@resend.dev',
            to: [env.CLINIC_EMAIL],
            subject: `طلب استشارة · ${ref} · ${name}`,
            text: [
              `الرقم المرجعي: ${ref}`,
              `الاسم: ${name}`,
              `الموبايل: ${phone}`,
              `المدينة: ${record.city}`,
              `نوع الاستشارة: ${record.track} · ${record.platform}`,
              `الموعد المقترح: ${record.slot} (${record.timezone})`,
              `الإجراءات: ${record.procedures.join(', ')}`,
              `الفرز الطبي: ${record.flags.join(', ')}`,
              `الأسئلة: ${record.questions.join(' | ')}`,
              `ملاحظات: ${record.notes}`,
              `الصفحة: ${record.page}`,
              '',
              'الرد المطلوب: خلال ٢٤ ساعة من الاستلام.',
            ].join('\n'),
          }),
        });
        sent = r.ok;
      } catch (e) { sent = false; }
      if (!sent) return json({ ok: false, error: 'mail_failed', ref }, 502, cors);
    }

    return json({ ok: true, ref }, 200, cors);
  },
};
