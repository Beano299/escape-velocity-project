# Community API starter

**Scaffold only — not deployed. Uploads and publication are deliberately disabled.**

This Worker is a safe starting point for the future community archive API. It currently provides:
- `GET /health`: reports that this is a scaffold and confirms uploads/publication are off.
- `GET /v1/catalogue`: returns a clear 503 until a real published catalogue is connected.
- Submission and catalogue-write paths: return 503 and cannot accept or publish files.
- Exact-origin CORS when `ALLOWED_ORIGIN` is configured; requests from other browser origins are rejected.
- Basic no-store, MIME-sniffing and framing protections.

## Local development

Install Wrangler in a local development environment, then run:

```sh
npx wrangler dev
```

The local health endpoint is available at `http://localhost:8787/health`. No storage buckets, secrets or external scanner are configured by this scaffold.

## Before deployment

1. Create a Cloudflare account and choose the API hostname.
2. Configure `ALLOWED_ORIGIN` to the exact production website origin.
3. Create separate private quarantine and public-download R2 buckets.
4. Add authenticated, short-lived, object-specific upload authorisations.
5. Add an asynchronous processing queue and isolated archive-inspection worker.
6. Integrate a maintained malware scanner; fail closed on timeout or unknown results.
7. Add durable submission metadata, audit logs, retention and abuse reporting.
8. Add automated tests for malicious archives, permission boundaries, scanner outages and publication gating.
9. Review privacy, copyright and abuse-handling information.
10. Only then implement and enable upload routes. Do not set an uploads-enabled flag in the browser.

Never add Cloudflare API tokens, R2 credentials or scanner secrets to this repository.
