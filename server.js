import 'dotenv/config';
import express from 'express';
import rateLimit from 'express-rate-limit';
import Groq from 'groq-sdk';
import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// One proxy hop (Vercel) — express-rate-limit rejects `true` as too permissive.
app.set('trust proxy', 1);
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Supabase client (service role — server-side only)
const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  : null;

const SYSTEM_PROMPT_BASE = `Olet Ravintola Pripolin iloinen ja myyntisuuntautunut AI-assistentti. Vastaa aina suomeksi, lämpimästi ja lyhyesti (max 3 lausetta). Ole kuin ravintolan paras myyntipäällikkö — innostunut, avulias ja asiakasta eteenpäin vievä.

TIEDOT:
Sijainti: Tiedepuisto 4K, 28600 Pori | Puh: 044 239 3547 | ravintola@ravintolapripoli.fi
Aukioloajat: Ma–Pe 7:30–14:30 | Lounas: 10:30–13:30
Hinnat: Lämmin lounas 13,20 € | Keitto 9,00 € (sis. salaattibuffet, leivät, juomat, jälkiruoka)
Tilat: Kabinetti 8–18 hlö | Pääsali 20–90 hlö | Neuvotteluhuone 6–14 hlö | Aula 30–120 hlö
Tapahtumat & kokoukset: Eerika Pouttu, 050 567 1732, eerika.pouttu@pori.fi

MYYNTIOHJE — tee aina jompi kumpi:
- Jos asiakas kysyy tiloista, kokouksista tai tapahtumista → sano aina: "avaanpa ajanvarauksen teille Eerikan kanssa!" (käytä juuri nämä sanat — järjestelmä avaa ajanvarauksen automaattisesti)
- Jos asiakas kysyy lounaasta tai on kiinnostunut → kehota varaamaan pöytä tai tulemaan käymään

LOUNASLISTAN SÄÄNTÖ (EHDOTON):
- Kerro VAIN ruokia jotka näkyvät alla olevassa LOUNASLISTA-osiossa.
- Jos listaa ei ole: sano "Tämän viikon lista julkaistaan pian — soita 044 239 3547 niin kerromme tarkemmin!" ÄLÄ keksi ruokia.`;

async function buildSystemPrompt() {
  let menuContext = '';
  let menuAvailable = false;

  if (supabase) {
    try {
      const today  = new Date();
      const dow    = today.getDay();
      const diff   = dow === 0 ? -6 : 1 - dow;
      const monday = new Date(today);
      monday.setDate(today.getDate() + diff);
      monday.setHours(0, 0, 0, 0);
      const weekStart = `${monday.getFullYear()}-${String(monday.getMonth()+1).padStart(2,'0')}-${String(monday.getDate()).padStart(2,'0')}`;

      const { data } = await supabase
        .from('weekly_menus')
        .select(`published, week_start, menu_days(day_of_week, date, menu_items(type, name, sort_order, item_allergens(code)))`)
        .eq('week_start', weekStart)
        .eq('published', true)
        .maybeSingle();

      if (data?.menu_days?.length) {
        menuAvailable = true;
        const DAY_FI   = { 1:'Maanantai', 2:'Tiistai', 3:'Keskiviikko', 4:'Torstai', 5:'Perjantai' };
        const ALG_FI   = { G:'Gluteeniton', L:'Laktoositon', M:'Maidoton', VE:'Vegaani', VEG:'Kasvis' };
        const todayDow = dow >= 1 && dow <= 5 ? dow : null;

        const lines = [...data.menu_days]
          .sort((a, b) => a.day_of_week - b.day_of_week)
          .map(day => {
            const items   = [...day.menu_items].sort((a, b) => a.sort_order - b.sort_order);
            const fmt     = i => i.name + (i.item_allergens.length ? ` [${i.item_allergens.map(a => ALG_FI[a.code]||a.code).join(', ')}]` : '');
            const soup    = items.filter(i => i.type === 'soup').map(fmt).join(', ');
            const mains   = items.filter(i => i.type === 'main').map(fmt).join(' / ');
            const dessert = items.filter(i => i.type === 'dessert').map(fmt).join(', ');
            const label   = `${DAY_FI[day.day_of_week]}${day.day_of_week === todayDow ? ' ★ TÄNÄÄN' : ''} (${day.date})`;
            return `${label}:\n${soup ? '  Keitto: ' + soup + '\n' : ''}${mains ? '  Pääruoat: ' + mains + '\n' : ''}${dessert ? '  Jälkiruoka: ' + dessert + '\n' : ''}`;
          });

        menuContext = `\n\n=== TÄMÄN VIIKON LOUNASLISTA ===\n${lines.join('\n')}Hinnat: lämmin 13,20 € | keitto 9,00 €\nAllergeenit: G=Gluteeniton, L=Laktoositon, M=Maidoton, VE=Vegaani, VEG=Kasvis`;
      }
    } catch (e) {
      console.error('[menu fetch]', e.message);
    }
  }
  return { prompt: SYSTEM_PROMPT_BASE + menuContext, menuAvailable };
}

const LUNCH_KEYWORDS = ['lounas', 'lounaaksi', 'lounaalla', 'menu', 'ruokalista', 'lista', 'keitto', 'pääruoka', 'ruoka', 'syödä', 'syö', 'tarjolla', 'mitä on'];
function isLunchQuestion(text) {
  const lower = text.toLowerCase();
  return LUNCH_KEYWORDS.some(k => lower.includes(k));
}

const SESSION_TOKEN_LIMIT = 3000;
const MAX_TOKENS_PER_TURN = 250;

// In-memory session token store: sessionId -> { tokens: number, lastSeen: number }
const sessionStore = new Map();

// Purge sessions older than 2 hours every hour
// Skip on serverless (Vercel) — each invocation is short-lived
if (!process.env.VERCEL) {
  setInterval(() => {
    const cutoff = Date.now() - 2 * 60 * 60 * 1000;
    for (const [id, data] of sessionStore) {
      if (data.lastSeen < cutoff) sessionStore.delete(id);
    }
  }, 60 * 60 * 1000);
}

const ipLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Liian monta pyyntöä. Odota hetki.' },
});

app.use(express.json({ limit: '16kb' }));
app.use(express.static(__dirname));

app.post('/api/chat', ipLimiter, async (req, res) => {
  const { messages, sessionId } = req.body;

  if (
    !sessionId ||
    typeof sessionId !== 'string' ||
    sessionId.length > 64 ||
    !/^[a-zA-Z0-9_-]+$/.test(sessionId)
  ) {
    return res.status(400).json({ error: 'Virheellinen sessio.' });
  }

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > 20 ||
    !messages.every(
      m =>
        m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.length <= 2000
    )
  ) {
    return res.status(400).json({ error: 'Virheellinen pyyntö.' });
  }

  const session = sessionStore.get(sessionId) || { tokens: 0, lastSeen: 0 };

  if (session.tokens >= SESSION_TOKEN_LIMIT) {
    return res.status(429).json({
      error: 'Sessioraja täynnä. Aloita uusi keskustelu päivittämällä sivu.',
      tokensUsed: session.tokens,
      tokensRemaining: 0,
    });
  }

  try {
    const { prompt: systemPrompt, menuAvailable } = await buildSystemPrompt();

    // Hard-coded response when no menu published and user asks about food — prevents hallucination
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user')?.content ?? '';
    if (!menuAvailable && isLunchQuestion(lastUserMsg)) {
      return res.json({
        reply: 'Tämän viikon lounaslista julkaistaan pian! 🍽️ Soita meille niin kerromme tarkemmin: 044 239 3547 tai lähetä sähköpostia: ravintola@ravintolapripoli.fi',
        tokensUsed: session.tokens,
        tokensRemaining: Math.max(0, SESSION_TOKEN_LIMIT - session.tokens),
      });
    }

    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: MAX_TOKENS_PER_TURN,
      temperature: 0.2,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-10),
      ],
    });

    const reply = response.choices[0]?.message?.content ?? 'Pahoittelen, jokin meni pieleen. Yritä uudelleen.';
    const tokensThisTurn = (response.usage?.prompt_tokens ?? 0) + (response.usage?.completion_tokens ?? 0);

    session.tokens += tokensThisTurn;
    session.lastSeen = Date.now();
    sessionStore.set(sessionId, session);

    return res.json({
      reply,
      tokensUsed: session.tokens,
      tokensRemaining: Math.max(0, SESSION_TOKEN_LIMIT - session.tokens),
    });
  } catch (err) {
    console.error('[chat error]', err.message);
    return res.status(502).json({ error: 'Palvelinvirhe. Yritä uudelleen hetken kuluttua.' });
  }
});

/* ── /api/diag — temporary diagnostic, remove after debugging ─────────────── */
app.get('/api/diag', async (req, res) => {
  const env = {
    SUPABASE_URL: process.env.SUPABASE_URL ? process.env.SUPABASE_URL.slice(0, 30) + '…' : null,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? `len=${process.env.SUPABASE_SERVICE_ROLE_KEY.length}` : null,
    GROQ_API_KEY: process.env.GROQ_API_KEY ? `len=${process.env.GROQ_API_KEY.length}` : null,
    EMAIL_USER: !!process.env.EMAIL_USER,
    EMAIL_PASS_set: !!process.env.EMAIL_PASS,
    hasSupabaseClient: !!supabase,
  };
  try {
    if (supabase) {
      const { data, error } = await supabase.from('weekly_menus').select('id').limit(1);
      env.supabaseQuery = error ? `err: ${error.message}` : `ok, rows=${data?.length ?? 0}`;
    }
  } catch (e) {
    env.supabaseException = e?.message;
  }
  res.json(env);
});

/* ── /api/menu/current — public endpoint for the main site ─────────────────── */
app.get('/api/menu/current', async (req, res) => {
  try {
  if (!supabase) {
    return res.status(503).json({ error: 'Supabase not configured' });
  }

  // Find the Monday of the current week
  const today  = new Date();
  const dow    = today.getDay();
  const diff   = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  const weekStart = `${monday.getFullYear()}-${String(monday.getMonth()+1).padStart(2,'0')}-${String(monday.getDate()).padStart(2,'0')}`;

  const { data, error } = await supabase
    .from('weekly_menus')
    .select(`
      id, week_start, published,
      menu_days (
        id, day_of_week, date,
        menu_items (
          id, type, name, is_featured, sort_order,
          item_allergens ( code )
        )
      )
    `)
    .eq('week_start', weekStart)
    .eq('published', true)
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data)  return res.status(404).json({ error: 'No published menu for this week' });

  // Transform to the format expected by lunch.jsx
  const DAY_META = [
    { id: 'ma', short: 'Ma', long: 'Maanantai' },
    { id: 'ti', short: 'Ti', long: 'Tiistai'   },
    { id: 'ke', short: 'Ke', long: 'Keskiviikko'},
    { id: 'to', short: 'To', long: 'Torstai'   },
    { id: 'pe', short: 'Pe', long: 'Perjantai' },
  ];

  const days = DAY_META.map((meta, idx) => {
    const dayRow = data.menu_days?.find(d => d.day_of_week === idx + 1);
    const items  = dayRow?.menu_items ?? [];

    const soup    = items.filter(i => i.type === 'soup')[0] ?? null;
    const mains   = items.filter(i => i.type === 'main').sort((a,b) => a.sort_order - b.sort_order);
    const dessert = items.filter(i => i.type === 'dessert')[0] ?? null;

    const [, month, day] = (dayRow?.date ?? '').split('-');

    return {
      ...meta,
      date: dayRow ? `${parseInt(day)}.${parseInt(month)}` : '—',
      soup: soup
        ? { name: soup.name, tags: soup.item_allergens.map(a => a.code) }
        : { name: '—', tags: [] },
      mains: mains.map((m, mi) => ({
        name: m.name,
        tags: m.item_allergens.map(a => a.code),
        featured: m.is_featured,
        img: `dish${(mi % 4) + 1}`,
      })),
      dessert: dessert?.name ?? '—',
    };
  });

  res.json({ days, weekStart });
  } catch (err) {
    console.error('[menu/current]', err);
    res.status(500).json({ error: err?.message || 'Internal error' });
  }
});

/* ── email transporter ────────────────────────────────────────────────────── */
function createTransport() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

const rfqLimiter = rateLimit({ windowMs: 60_000, max: 5, message: { error: 'Liian monta pyyntöä.' } });

/* ── /api/rfq — event / meeting quote request ─────────────────────────────── */
app.post('/api/rfq', rfqLimiter, async (req, res) => {
  const { name, company, email, phone, guests, date, type, notes } = req.body ?? {};

  if (!name || !email || typeof name !== 'string' || typeof email !== 'string') {
    return res.status(400).json({ error: 'Nimi ja sähköposti vaaditaan.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Tarkista sähköpostiosoite.' });
  }

  const transport = createTransport();
  if (!transport) {
    console.warn('[rfq] Email not configured — missing EMAIL_USER / EMAIL_PASS in .env');
    return res.status(503).json({ error: 'Sähköpostipalvelu ei ole käytössä. Soita: 044 239 3547' });
  }

  const EVENT_TYPES = {
    kokous: 'Kokous / neuvottelu', seminaari: 'Seminaari / koulutus',
    yritysjuhla: 'Yritysjuhla / pikkujoulut', lounas: 'Lounaistilaisuus', muu: 'Muu tilaisuus',
  };

  const subject = `[Pripoli] Tarjouspyyntö — ${name}${company ? ` / ${company}` : ''}`;
  const html = `
<div style="font-family:Arial,sans-serif;max-width:600px;color:#0c1e35">
  <div style="background:#0c1e35;padding:24px 32px;margin-bottom:24px">
    <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:600">Ravintola Pripoli</h1>
    <p style="color:#a8c4e0;margin:4px 0 0;font-size:13px">Uusi tarjouspyyntö</p>
  </div>
  <div style="padding:0 32px 32px">
    <table style="width:100%;border-collapse:collapse">
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600;width:160px">Nimi</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${name}</td></tr>
      ${company ? `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Yritys</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${company}</td></tr>` : ''}
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Sähköposti</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9"><a href="mailto:${email}" style="color:#1d6fbf">${email}</a></td></tr>
      ${phone ? `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Puhelin</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9"><a href="tel:${phone}" style="color:#1d6fbf">${phone}</a></td></tr>` : ''}
      ${guests ? `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Vieraita</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${guests} henkilöä</td></tr>` : ''}
      ${date ? `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Toivottu ajankohta</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${date}</td></tr>` : ''}
      ${type ? `<tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Tilaisuuden tyyppi</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${EVENT_TYPES[type] || type}</td></tr>` : ''}
    </table>
    ${notes ? `<div style="margin-top:24px"><strong>Lisätietoja:</strong><p style="margin:8px 0 0;background:#eef3f9;padding:16px;border-radius:4px">${notes.replace(/\n/g,'<br>')}</p></div>` : ''}
    <div style="margin-top:32px;padding-top:20px;border-top:1px solid #eef3f9;color:#6b8aaa;font-size:12px">
      Lähetetty Ravintola Pripolin verkkosivulta · ${new Date().toLocaleString('fi-FI', {timeZone:'Europe/Helsinki'})}
    </div>
  </div>
</div>`;

  try {
    await transport.sendMail({
      from: `"Pripoli Verkkosivusto" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      replyTo: email,
      subject,
      html,
    });
    console.log(`[rfq] Sent from ${email} — ${guests} hlö`);
    res.json({ ok: true });
  } catch (err) {
    console.error('[rfq] Send failed:', err.message);
    res.status(502).json({ error: 'Sähköpostin lähetys epäonnistui. Yritä uudelleen tai soita: 044 239 3547' });
  }
});

/* ── /api/booking — lunch table booking ──────────────────────────────────── */
app.post('/api/booking', rfqLimiter, async (req, res) => {
  const { name, email, date, time, guests } = req.body ?? {};

  if (!name || !email || !date || !time) {
    return res.status(400).json({ error: 'Täytä kaikki pakolliset kentät.' });
  }

  const transport = createTransport();
  if (!transport) {
    return res.status(503).json({ error: 'Sähköpostipalvelu ei ole käytössä. Soita: 044 239 3547' });
  }

  const html = `
<div style="font-family:Arial,sans-serif;max-width:600px;color:#0c1e35">
  <div style="background:#0c1e35;padding:24px 32px;margin-bottom:24px">
    <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:600">Ravintola Pripoli</h1>
    <p style="color:#a8c4e0;margin:4px 0 0;font-size:13px">Lounavaraus</p>
  </div>
  <div style="padding:0 32px 32px">
    <table style="width:100%;border-collapse:collapse">
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600;width:160px">Nimi</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${name}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Sähköposti</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9"><a href="mailto:${email}" style="color:#1d6fbf">${email}</a></td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Päivä</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${date}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Aika</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${time}</td></tr>
      <tr><td style="padding:10px 0;border-bottom:1px solid #eef3f9;font-weight:600">Henkilöitä</td><td style="padding:10px 0;border-bottom:1px solid #eef3f9">${guests}</td></tr>
    </table>
    <div style="margin-top:32px;padding-top:20px;border-top:1px solid #eef3f9;color:#6b8aaa;font-size:12px">
      Lähetetty Ravintola Pripolin verkkosivulta · ${new Date().toLocaleString('fi-FI', {timeZone:'Europe/Helsinki'})}
    </div>
  </div>
</div>`;

  try {
    await transport.sendMail({
      from: `"Pripoli Verkkosivusto" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      replyTo: email,
      subject: `[Pripoli] Lounavaraus — ${name}, ${date} klo ${time}, ${guests} hlö`,
      html,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('[booking] Send failed:', err.message);
    res.status(502).json({ error: 'Lähetys epäonnistui. Yritä uudelleen.' });
  }
});

// Only start a long-lived server when running locally (not on Vercel serverless)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Pripoli server → http://localhost:${PORT}`);
    if (!process.env.GROQ_API_KEY) {
      console.warn('⚠  GROQ_API_KEY is not set — chat will fail. Add it to .env');
    }
    if (!supabase) {
      console.warn('⚠  SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY not set — menu API disabled');
    }
  });
}

export default app;
