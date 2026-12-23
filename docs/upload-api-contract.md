# Community upload API contract

**Status: design only. No live API exists and uploads remain disabled.**

This contract defines the boundary between the GitHub Pages site and a future upload service. It is deliberately not an upload implementation: do not add a public upload form or advertise uploads as available until the backend and all required security services are deployed and tested.

## API rules

- All API responses use JSON and include an appropriate HTTP status.
- HTTPS only. Reject unexpected origins; do not use wildcard CORS with credentials.
- Apply bot checks, per-IP and per-account rate limits, request-size limits and abuse monitoring before issuing upload permissions.
- Never accept a client-supplied storage key, publication state, scan result, checksum or compatibility verdict as authoritative.
- Keep storage and scanner credentials in server-side secrets. Never return them to the browser.
- Treat scanner timeouts, unavailable dependencies, malformed responses and unknown file types as failures. Fail closed: quarantine or reject, never publish.

## Proposed endpoints

### `POST /v1/submissions`

Creates a pending submission after validating metadata and a rights declaration.

Required fields:
- `title`, `author`, `version`, `description`
- `game` and declared compatible versions
- `source_url` (where the contributor obtained the file)
- `redistribution_rights` (explicit declaration)

The API assigns an opaque submission ID and a server-generated quarantine object key. It must not accept original commercial game installers or game data. A declaration is recorded as a declaration, not treated as proof of ownership.

### `POST /v1/submissions/{id}/upload-authorisation`

Issues a short-lived, single-purpose upload authorisation only after bot, quota, metadata and policy checks pass. The authorisation is restricted to the one server-generated quarantine object and a strict maximum size and content type. It must not grant read, list, delete or public-write access.

### `POST /v1/submissions/{id}/complete`

Confirms that upload transfer has finished. The server independently checks object existence, actual size and stored metadata, then queues inspection. A client saying that upload succeeded is not sufficient.

### `GET /v1/submissions/{id}`

Returns only the submitter-safe status of that submission. It must not expose private object keys, scanner internals, secrets or other contributors' data.

### `GET /v1/catalogue`

Returns published entries only. Quarantined, rejected, pending and withdrawn submissions must never appear.

### `POST /v1/catalogue/{id}/report`

Accepts a rate-limited report with a reason code and optional supporting details. Reports are signals for automated triage, not proof. High-confidence security signals may trigger immediate unpublishing and quarantine.

## Submission state machine

```text
PENDING_METADATA
  -> AWAITING_UPLOAD
  -> UPLOADED_QUARANTINE
  -> INSPECTING
  -> SCANNING
  -> POLICY_CHECK
  -> PUBLISHED

Any stage -> REJECTED
Any uncertain result or dependency failure -> QUARANTINED
PUBLISHED -> WITHDRAWN or QUARANTINED
```

Only the server-side processing pipeline may change a submission state. The public catalogue reads only records in `PUBLISHED`.

## Required processing gates

Before publication, the processing worker must:

1. Verify the object is in the private quarantine bucket and enforce compressed-size limits.
2. Inspect archive structure with entry-count, nesting-depth and total decompressed-size limits.
3. Reject absolute paths, traversal components, symlinks, device files and other unsupported entries.
4. Verify the declared format against file signatures; do not trust the filename or browser MIME type.
5. Calculate SHA-256 from the stored bytes.
6. Scan with a maintained malware-scanning service. A clean result is necessary but not a guarantee of safety.
7. Apply content policy and metadata checks. Compatibility claims must be labelled as unverified unless independently tested.
8. Publish by copying to a separate public bucket only after every gate passes; then write the catalogue record.
9. Record timestamps, scanner version/result, policy version and an audit event.

No publication if any gate is missing, timed out, ambiguous or failed. Scanner outages must pause publication.

## Storage and operational requirements

- Private quarantine and public download storage must be separate.
- The public website must have read-only access to published catalogue data and no storage write credentials.
- Upload permissions must be short-lived and object-specific.
- Define maximum upload size, retention period, rate limits and storage quotas before launch.
- Delete rejected and expired quarantine objects according to a documented retention policy.
- Provide an emergency switch that disables new submissions and publication without affecting existing published downloads.
- Publish checksums, file size, version, author, source and scan timestamp with each approved download.
- Keep logs free of uploaded file contents, secrets and unnecessary personal data.

## Acceptance tests before enabling uploads

- Oversized uploads, spoofed MIME types and mismatched file signatures are rejected.
- Archive traversal, absolute paths, symlinks, nested archives and decompression bombs are rejected safely.
- Duplicate submissions and repeated completion calls do not create duplicate public entries.
- Expired or reused upload authorisations fail.
- A scanner timeout, scanner outage or unknown scanner response never publishes a file.
- A client cannot set a scan result, checksum, compatibility status or publication state.
- Quarantined and rejected entries never appear in the public catalogue.
- Rate limits, bot checks, CORS restrictions and emergency shutdown are verified.
- Rights declaration and source metadata are retained with an audit timestamp.
