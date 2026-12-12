/**
 * Cloudflare Email Worker — forwards incoming emails to your site.
 *
 * When an email arrives at an address you've routed to this worker
 * (e.g. netflix1@ranceldatahub.shop), Cloudflare runs this worker. It reads the
 * plain-text body and POSTs it to your site's /api/inbound-email route, which
 * matches it to the buyer whose turn it is.
 *
 * ---------------------------------------------------------------------------
 * SETUP (one time)
 * ---------------------------------------------------------------------------
 * 1. In Cloudflare: your domain → Email → Email Routing → enable it. Cloudflare
 *    adds the needed DNS records automatically.
 * 2. Email Routing → Email Workers → Create. Paste this file in. Deploy it.
 * 3. Email Routing → Routing rules. For each inbound address (netflix1@...,
 *    netflix2@...), add a custom address that routes to "Send to a Worker" and
 *    pick this worker.
 *    (Or set the Catch-all action to this worker to capture every address.)
 * 4. Worker → Settings → Variables, add:
 *       SITE_URL             = https://www.ranceldatahub.shop
 *       INBOUND_EMAIL_SECRET = (the same long random string set on your host)
 *    Mark INBOUND_EMAIL_SECRET as "Encrypt".
 *    Use the exact address your site is served from (with www if it uses www):
 *    a redirect from one to the other can drop the Authorization header.
 *
 * TROUBLESHOOTING: Worker → Logs (Real-time logs). Every email logs one line:
 *   "delivered ... -> 200 {matched:true}"  = working
 *   "-> 401"                               = secret doesn't match the site's
 *   "-> 503"                               = INBOUND_EMAIL_SECRET missing on the site
 *   "matched:false ... No account"         = address not set up in Admin → Code accounts
 *   "(redirected to ...)"                  = set SITE_URL to that final address
 *
 * No npm libraries, so it runs as-is.
 */

export default {
  // Opening the worker's URL in a browser (or the dashboard preview) lands
  // here. Email doesn't use this; it just confirms the worker is deployed.
  async fetch() {
    return new Response("Email worker is running. It handles incoming email, not web pages.", {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  },

  async email(message, env) {
    const to = (message.to || "").toLowerCase();
    try {
      const from = message.from || "";
      const subject = message.headers.get("subject") || "";

      // Read the raw message and pull out a text body.
      const raw = await streamToString(message.raw);
      const text = extractPlainText(raw);

      const siteUrl = String(env.SITE_URL || "").replace(/\/+$/, "");
      // Trim spaces, line breaks and stray quotes that sneak in when pasting.
      const secret = String(env.INBOUND_EMAIL_SECRET || "").trim().replace(/^["']+|["']+$/g, "");
      if (!siteUrl || !secret) {
        console.log("inbound email worker: SITE_URL or INBOUND_EMAIL_SECRET is not set");
        return;
      }

      const res = await fetch(`${siteUrl}/api/inbound-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${secret}`,
        },
        body: JSON.stringify({ to, from, subject, text }),
      });
      const reply = await res.text().catch(() => "");
      const via = res.redirected ? ` (redirected to ${res.url})` : "";
      const hint = res.status === 401 ? ` [worker secret: ${secret.length} chars, starts ${secret.slice(0, 4)}, ends ${secret.slice(-4)}]` : "";
      console.log(`delivered email for ${to} -> ${res.status}${via} ${reply.slice(0, 200)}${hint}`);
    } catch (err) {
      // Swallow errors so Cloudflare doesn't bounce the mail; the buyer's
      // retry covers any miss.
      console.log(`inbound email worker error for ${to}:`, err && err.stack ? err.stack : err);
    }
  },
};

async function streamToString(stream) {
  const reader = stream.getReader();
  const chunks = [];
  let done = false;
  while (!done) {
    const r = await reader.read();
    done = r.done;
    if (r.value) chunks.push(r.value);
  }
  const blob = new Blob(chunks);
  return await blob.text();
}

/**
 * Small MIME reader. Walks nested multipart sections (forwarded mail and many
 * senders wrap text/plain + text/html inside multipart/mixed), decodes base64
 * and quoted-printable, and returns the text/plain part if there is one, else
 * the HTML part with tags stripped.
 */
function extractPlainText(raw) {
  const found = { plain: "", html: "" };
  walkPart(raw.replace(/\r?\n/g, "\r\n"), found, 0);
  if (found.plain.trim()) return found.plain.trim();
  if (found.html.trim()) return stripHtml(found.html);
  const headerEnd = raw.indexOf("\r\n\r\n");
  return (headerEnd >= 0 ? raw.slice(headerEnd + 4) : raw).trim();
}

function walkPart(part, found, depth) {
  if (depth > 6) return;
  const headerEnd = part.indexOf("\r\n\r\n");
  const headers = headerEnd >= 0 ? part.slice(0, headerEnd) : "";
  const body = headerEnd >= 0 ? part.slice(headerEnd + 4) : part;
  const unfolded = headers.replace(/\r\n[ \t]+/g, " ");
  const ctype = (unfolded.match(/^content-type:\s*([^;\r\n]+)/im) || [])[1] || "text/plain";

  if (/^multipart\//i.test(ctype)) {
    const boundary = (unfolded.match(/boundary="?([^";\r\n]+)"?/i) || [])[1];
    if (!boundary) return;
    const pieces = body.split(`--${boundary}`);
    for (const piece of pieces.slice(1)) {
      if (piece.startsWith("--")) break; // closing boundary
      walkPart(piece.replace(/^\r\n/, ""), found, depth + 1);
    }
    return;
  }

  if (/^text\/plain/i.test(ctype) && !found.plain) {
    found.plain = decodeBody(body, unfolded);
  } else if (/^text\/html/i.test(ctype) && !found.html) {
    found.html = decodeBody(body, unfolded);
  }
}

function decodeBody(body, headers) {
  const enc = ((headers.match(/^content-transfer-encoding:\s*([^\s;]+)/im) || [])[1] || "").toLowerCase();
  if (enc === "base64") {
    try {
      const bin = atob(body.replace(/\s+/g, ""));
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return new TextDecoder("utf-8").decode(bytes);
    } catch {
      return body;
    }
  }
  if (enc === "quoted-printable") {
    const bin = body.replace(/=\r\n/g, "").replace(/=([A-Fa-f0-9]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
    if (/[^\x00-\xff]/.test(bin)) return bin; // already decoded text
    try {
      return new TextDecoder("utf-8").decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    } catch {
      return bin;
    }
  }
  return body;
}

function stripHtml(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    // Keep link targets (e.g. "Verify email" buttons) as plain URLs, so they
    // can be opened from Admin -> Inbox.
    .replace(/<a\b[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => ` ${label} ( ${href.replace(/&amp;/g, "&")} ) `)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}
