/**
 * Escape Velocity Project community API — safe starter.
 *
 * This intentionally exposes no upload or publication capability.
 * Enable those routes only after private storage, authenticated upload
 * authorisation, archive inspection and malware scanning are deployed.
 */

export interface Env {
  ALLOWED_ORIGIN?: string;
  SERVICE_STAGE?: string;
}

const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
};

function response(body: unknown, status: number, origin?: string): Response {
  const headers = new Headers(jsonHeaders);
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("vary", "Origin");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function allowedOrigin(request: Request, env: Env): string | undefined {
  const origin = request.headers.get("Origin");
  if (!origin || !env.ALLOWED_ORIGIN || origin !== env.ALLOWED_ORIGIN) return;
  return origin;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = allowedOrigin(request, env);

    if (request.method === "OPTIONS") {
      if (!origin) return response({ error: "origin_not_allowed" }, 403);
      const headers = new Headers();
      headers.set("access-control-allow-origin", origin);
      headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
      headers.set("access-control-allow-headers", "content-type");
      headers.set("access-control-max-age", "600");
      headers.set("vary", "Origin");
      return new Response(null, { status: 204, headers });
    }

    if (request.headers.has("Origin") && !origin) {
      return response({ error: "origin_not_allowed" }, 403);
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return response({
        service: "escape-velocity-project-community-api",
        status: "scaffold_only",
        uploads_enabled: false,
        publication_enabled: false,
      }, 200, origin);
    }

    if (request.method === "GET" && url.pathname === "/v1/catalogue") {
      return response({
        error: "catalogue_not_configured",
        message: "The public catalogue API is not connected yet.",
      }, 503, origin);
    }

    if (url.pathname.startsWith("/v1/submissions") ||
        url.pathname.startsWith("/v1/catalogue/")) {
      return response({
        error: "uploads_disabled",
        message: "Community submissions are not enabled on this service.",
      }, 503, origin);
    }

    return response({ error: "not_found" }, 404, origin);
  },
};
