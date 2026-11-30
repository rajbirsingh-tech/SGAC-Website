/**
 * Cloudflare Worker: CORS API for SGAC registration submissions.
 *
 * Browser (static UI) → this worker → backend form endpoint
 */

const FORM_ENDPOINT =
  "https://docs.google.com/forms/d/e/1FAIpQLSdoOrejYXJN1WWrGNqADy2Lg5ZR2HHHST_agKARNsoTngr-fw/formResponse";

/**
 * Allowed browser origins. Add your production static site origin before go-live.
 */
const ALLOWED_ORIGINS = new Set([
  // Local static UI (while production site is elsewhere / later)
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:8000",
  "http://127.0.0.1:8000",
  "https://sikhya.net",
  "https://www.sikhya.net",
]);

/** Only these field keys are accepted and forwarded. */
const ALLOWED_FIELD_KEYS = new Set([
  // Children Details (Names & Dates of Birth)
  "entry.2070797751",
  // Parent / Guardian Details (Name & Phone Number)
  "entry.575243580",
  // Email Address
  "entry.742721541",
  // Subjects / Courses (+ other)
  "entry.1102492945",
  "entry.1102492945.other_option_response",
  // Medical Condition / Allergies
  "entry.800582228",
  // Additional Comments
  "entry.1191681511",
]);

const HONEYPOT_FIELD = "website";

export default {
  async fetch(request) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return corsPreflight(origin);
    }

    const url = new URL(request.url);

    if (url.pathname === "/" || url.pathname === "/health") {
      return json({ ok: true, service: "sgac-form-proxy" }, 200, origin);
    }

    if (url.pathname !== "/submit") {
      return json({ ok: false, error: "Not found" }, 404, origin);
    }

    if (request.method !== "POST") {
      return json({ ok: false, error: "Method not allowed" }, 405, origin);
    }

    if (!isOriginAllowed(origin)) {
      return json({ ok: false, error: "Origin not allowed" }, 403, origin);
    }

    let formData;
    try {
      formData = await request.formData();
    } catch {
      return json({ ok: false, error: "Invalid form body" }, 400, origin);
    }

    // Honeypot: bots that fill hidden fields get a fake OK (no upstream call)
    const honey = String(formData.get(HONEYPOT_FIELD) || "").trim();
    if (honey) {
      return json({ ok: true, skipped: true }, 200, origin);
    }

    // Preserve multi-value fields (checkboxes / grid) via append
    const forward = new URLSearchParams();
    for (const [key, value] of formData.entries()) {
      if (key === HONEYPOT_FIELD) continue;
      if (!ALLOWED_FIELD_KEYS.has(key)) continue;
      if (typeof value !== "string") continue;
      const trimmed = value.trim();
      if (trimmed === "" && key !== "entry.1191681511") continue;
      forward.append(key, trimmed === "" ? value : trimmed);
    }

    if (![...forward.keys()].length) {
      return json({ ok: false, error: "No valid fields" }, 400, origin);
    }

    let upstream;
    try {
      upstream = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent":
            request.headers.get("User-Agent") || "SGAC-FormProxy/1.0",
        },
        body: forward.toString(),
        redirect: "follow",
      });
    } catch {
      return json(
        { ok: false, error: "Could not save your response. Please try again." },
        502,
        origin,
      );
    }

    const accepted = upstream.ok || upstream.status === 302;

    if (!accepted) {
      return json(
        {
          ok: false,
          error: "Could not save your response. Please try again.",
        },
        502,
        origin,
      );
    }

    return json({ ok: true }, 200, origin);
  },
};

function isOriginAllowed(origin) {
  if (!origin) return false;
  return ALLOWED_ORIGINS.has(origin);
}

function corsHeaders(origin) {
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "null";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function corsPreflight(origin) {
  if (!isOriginAllowed(origin)) {
    return new Response(null, { status: 403 });
  }
  return new Response(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(origin),
    },
  });
}
