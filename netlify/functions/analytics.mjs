/**
 * Collecteur d'audience first-party — TIYAB Insight
 * ---------------------------------------------------
 * POST /api/analytics  : reçoit la télémétrie anonyme envoyée par app.js
 * GET  /api/analytics  : renvoie les statistiques agrégées (protégé par AUDIENCE_TOKEN)
 * GET  /api/analytics?format=csv&days=30 : export CSV
 *
 * Données stockées : Netlify Blobs (aucun cookie, aucune IP, aucun identifiant
 * personnel). Une session est identifiée par un identifiant aléatoire généré
 * côté navigateur, réécrit à chaque envoi (pas de doublon).
 *
 * Variable d'environnement requise (Netlify) : AUDIENCE_TOKEN
 */

import { getStore } from "@netlify/blobs";

const STORE_NAME = "tiyab-audience";
const PREFIX = "sessions/";
const MAX_BODY = 16 * 1024; // 16 Ko : largement suffisant pour une session
const MAX_DAYS = 365;
const MAX_SESSIONS = 20000;

/* Ouvre le stockage. En cas d'absence de configuration, on lève une erreur
   identifiable pour renvoyer un message clair au lieu d'un 502 opaque. */
function openStore() {
  try {
    return getStore(STORE_NAME);
  } catch (err) {
    const e = new Error(
      "Le stockage Netlify Blobs n'est pas disponible. Vérifiez que le fichier package.json est bien présent à la racine du dépôt, puis relancez un déploiement.",
    );
    e.code = "BLOBS_UNAVAILABLE";
    e.cause = err;
    throw e;
  }
}

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

const txt = (body, status = 200, type = "text/plain; charset=utf-8") =>
  new Response(body, { status, headers: { "content-type": type, "cache-control": "no-store" } });

/* Comparaison à temps constant (évite de deviner le jeton caractère par caractère). */
function sameSecret(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function str(value, max = 200) {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
}

function num(value, max = 1e9) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
}

function hostOf(value) {
  const raw = str(value, 300);
  if (!raw || raw === "direct") return "direct";
  try {
    return new URL(raw).hostname.replace(/^www\./, "");
  } catch {
    return raw.replace(/^www\./, "").slice(0, 120) || "direct";
  }
}

function dayFrom(ms) {
  const d = new Date(num(ms, 4102444800000) || Date.now());
  return d.toISOString().slice(0, 10);
}

/* ------------------------------ COLLECTE ------------------------------ */

async function collect(req, context) {
  // Refuse les envois provenant d'un autre site (le navigateur envoie Origin sur un POST).
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get("host")) return json({ error: "origine refusée" }, 403);
    } catch {
      return json({ error: "origine invalide" }, 403);
    }
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ error: "charge utile trop volumineuse" }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "JSON invalide" }, 400);
  }
  if (!body || typeof body !== "object") return json({ error: "JSON invalide" }, 400);

  const sessionId = (str(body.sessionId, 40) || "anon").replace(/[^A-Za-z0-9_-]/g, "");
  const day = dayFrom(body.startedAt);

  const events = Array.isArray(body.events)
    ? body.events.slice(0, 60).map((e) => ({
        name: str(e && e.name, 40),
        detail: str(e && e.detail, 120),
        t: num(e && e.t, 86400),
      }))
    : [];

  const record = {
    sessionId,
    startedAt: num(body.startedAt, 4102444800000) || Date.now(),
    receivedAt: Date.now(),
    page: str(body.page, 120) || "/",
    entryHash: str(body.entryHash, 80),
    lang: str(body.lang, 12),
    viewport: str(body.viewport, 20),
    screen: str(body.screen, 20),
    utm: str(body.utm, 120) || "direct",
    utmMedium: str(body.utmMedium, 120),
    utmCampaign: str(body.utmCampaign, 120),
    referrer: hostOf(body.referrer),
    deviceType: str(body.deviceType, 20),
    network: str(body.network, 20),
    loadMs: num(body.loadMs, 120000),
    returning: body.returning === true,
    visitsCount: num(body.visitsCount, 100000),
    durationSec: num(body.durationSec, 86400),
    maxScrollPct: num(body.maxScrollPct, 100),
    interactions: num(body.interactions, 100000),
    calcTargetPrice: num(body.calcTargetPrice, 1e9),
    promoCode: str(body.promoCode, 40),
    bounced: body.bounced === true,
    formAbandoned: body.formAbandoned === true,
    formSubmitted: body.formSubmitted === true,
    events,
    // Contexte fourni par la plateforme (jamais l'IP, jamais les coordonnées précises)
    country: str(context && context.geo && context.geo.country && context.geo.country.name, 80),
    countryCode: str(context && context.geo && context.geo.country && context.geo.country.code, 4),
  };

  const store = openStore();
  await store.setJSON(`${PREFIX}${day}/${sessionId}.json`, record);

  return json({ ok: true });
}

/* ------------------------------ LECTURE ------------------------------ */

function readToken(req, url) {
  const header = req.headers.get("x-audience-token") || req.headers.get("authorization") || "";
  const bearer = header.replace(/^Bearer\s+/i, "");
  return bearer || url.searchParams.get("t") || "";
}

function emptyReport() {
  return {
    sessions: 0,
    returning: 0,
    bounces: 0,
    forms: 0,
    formAbandons: 0,
    duration: 0,
    scroll: 0,
    interactions: 0,
    counters: {
      pages: new Map(),
      referrers: new Map(),
      sources: new Map(),
      mediums: new Map(),
      campaigns: new Map(),
      countries: new Map(),
      devices: new Map(),
      networks: new Map(),
      promos: new Map(),
      events: new Map(),
      searches: new Map(),
    },
  };
}

function bump(map, key, by = 1) {
  const label = key || "(non renseigné)";
  map.set(label, (map.get(label) || 0) + by);
}

function top(map, limit = 10) {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

async function listKeys(store, sinceDay, limit) {
  const keys = [];
  const iterator = store.list({ prefix: PREFIX, paginate: true });
  for await (const blob of iterator) {
    const day = blob.key.slice(PREFIX.length, PREFIX.length + 10);
    if (day >= sinceDay) keys.push(blob.key);
    if (keys.length >= limit) break;
  }
  return keys;
}

async function fetchAll(store, keys) {
  const out = [];
  for (let i = 0; i < keys.length; i += 40) {
    const chunk = keys.slice(i, i + 40);
    const rows = await Promise.all(
      chunk.map((key) => store.get(key, { type: "json" }).catch(() => null)),
    );
    for (const row of rows) if (row && typeof row === "object") out.push(row);
  }
  return out;
}

function csvCell(value) {
  const s = String(value == null ? "" : value).replace(/"/g, '""');
  return /[",;\n]/.test(s) ? `"${s}"` : s;
}

async function report(req, url) {
  const expected = process.env.AUDIENCE_TOKEN || "";
  if (!expected) {
    return json(
      {
        error: "configuration",
        message:
          "La variable AUDIENCE_TOKEN n'est pas définie. Ajoutez-la dans Netlify (Keys and secrets → Environment variables) puis redéployez.",
      },
      503,
    );
  }
  if (!sameSecret(readToken(req, url), expected)) return json({ error: "non autorisé" }, 401);

  const days = Math.min(MAX_DAYS, Math.max(1, parseInt(url.searchParams.get("days") || "30", 10) || 30));
  const now = Date.now();
  const since = new Date(now - days * 86400000);
  const sinceDay = since.toISOString().slice(0, 10);

  const store = openStore();
  const keys = await listKeys(store, sinceDay, MAX_SESSIONS);
  const rows = await fetchAll(store, keys);

  const acc = emptyReport();
  const recent = [];

  for (const row of rows) {
    acc.sessions += 1;
    if (row.returning) acc.returning += 1;
    if (row.bounced) acc.bounces += 1;
    if (row.formSubmitted) acc.forms += 1;
    if (row.formAbandoned) acc.formAbandons += 1;
    acc.duration += num(row.durationSec, 86400);
    acc.scroll += num(row.maxScrollPct, 100);
    acc.interactions += num(row.interactions, 100000);

    bump(acc.counters.pages, str(row.page, 120) || "/");
    bump(acc.counters.referrers, str(row.referrer, 120) || "direct");
    bump(acc.counters.sources, str(row.utm, 120) || "direct");
    bump(acc.counters.mediums, str(row.utmMedium, 120));
    bump(acc.counters.campaigns, str(row.utmCampaign, 120));
    bump(acc.counters.countries, str(row.country, 80));
    bump(acc.counters.devices, str(row.deviceType, 20));
    bump(acc.counters.networks, str(row.network, 20));
    if (str(row.promoCode, 40)) bump(acc.counters.promos, str(row.promoCode, 40));
    for (const ev of Array.isArray(row.events) ? row.events : []) {
      const name = str(ev.name, 40);
      if (!name) continue;
      bump(acc.counters.events, name);
      if (name === "search" || name === "quick_search" || name === "global_search" || name === "search_empty") {
        bump(acc.counters.searches, str(ev.detail, 80));
      }
    }

    recent.push({
      t: num(row.startedAt, 4102444800000),
      page: str(row.page, 120) || "/",
      source: str(row.utm, 120) || "direct",
      medium: str(row.utmMedium, 120),
      campaign: str(row.utmCampaign, 120),
      referrer: str(row.referrer, 120) || "direct",
      device: str(row.deviceType, 20),
      network: str(row.network, 20),
      country: str(row.country, 80),
      duration: num(row.durationSec, 86400),
      scroll: num(row.maxScrollPct, 100),
      interactions: num(row.interactions, 100000),
      promo: str(row.promoCode, 40),
      formSubmitted: row.formSubmitted === true,
      formAbandoned: row.formAbandoned === true,
      bounced: row.bounced === true,
      events: (Array.isArray(row.events) ? row.events : []).map((e) => str(e.name, 40)).filter(Boolean),
    });
  }

  recent.sort((a, b) => b.t - a.t);

  if ((url.searchParams.get("format") || "").toLowerCase() === "csv") {
    const header = [
      "date_iso",
      "page",
      "source",
      "support",
      "campagne",
      "referent",
      "appareil",
      "reseau",
      "pays",
      "duree_s",
      "scroll_pct",
      "interactions",
      "code_promo",
      "devis_envoye",
      "formulaire_abandonne",
      "rebond",
      "evenements",
    ];
    const lines = [header.join(";")];
    for (const r of recent) {
      lines.push(
        [
          new Date(r.t).toISOString(),
          r.page,
          r.source,
          r.medium,
          r.campaign,
          r.referrer,
          r.device,
          r.network,
          r.country,
          r.duration,
          r.scroll,
          r.interactions,
          r.promo,
          r.formSubmitted ? "oui" : "non",
          r.formAbandoned ? "oui" : "non",
          r.bounced ? "oui" : "non",
          r.events.join(" | "),
        ]
          .map(csvCell)
          .join(";"),
      );
    }
    return new Response("\uFEFF" + lines.join("\r\n"), {
      status: 200,
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="audience-tiyab-${days}j.csv"`,
        "cache-control": "no-store",
      },
    });
  }

  const n = acc.sessions || 1;
  return json({
    ok: true,
    range: { days, from: since.toISOString(), to: new Date(now).toISOString() },
    totals: {
      sessions: acc.sessions,
      returning: acc.returning,
      bounces: acc.bounces,
      forms: acc.forms,
      formAbandons: acc.formAbandons,
      avgDuration: Math.round(acc.duration / n),
      avgScroll: Math.round(acc.scroll / n),
      avgInteractions: Math.round((acc.interactions / n) * 10) / 10,
      bounceRate: Math.round((acc.bounces / n) * 1000) / 10,
      conversionRate: Math.round((acc.forms / n) * 1000) / 10,
    },
    top: {
      pages: top(acc.counters.pages, 8),
      referrers: top(acc.counters.referrers, 8),
      sources: top(acc.counters.sources, 8),
      mediums: top(acc.counters.mediums, 8),
      campaigns: top(acc.counters.campaigns, 8),
      countries: top(acc.counters.countries, 8),
      devices: top(acc.counters.devices, 6),
      networks: top(acc.counters.networks, 6),
      promos: top(acc.counters.promos, 8),
      events: top(acc.counters.events, 12),
      searches: top(acc.counters.searches, 10),
    },
    recent: recent.slice(0, 60),
  });
}

export default async (req, context) => {
  try {
    if (req.method === "POST") return await collect(req, context);
    if (req.method === "GET" || req.method === "HEAD") return await report(req, new URL(req.url));
    return json({ error: "méthode non autorisée" }, 405);
  } catch (err) {
    console.error("analytics function error", err);
    if (err && err.code === "BLOBS_UNAVAILABLE") {
      return json({ error: "stockage", message: err.message }, 503);
    }
    return json({ error: "erreur serveur", message: String((err && err.message) || err).slice(0, 200) }, 500);
  }
};
