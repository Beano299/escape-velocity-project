# Community upload service — implementation plan

**Status: planned; public uploads are not enabled.**

The Escape Velocity Project website is currently a static GitHub Pages site. A real upload service requires a separate backend and private object storage. Do not expose an upload form until the backend, storage permissions, malware scanning and publication pipeline have been configured and tested.

## Intended contributor experience

1. A contributor submits a plug-in archive and metadata: title, author, supported game/versions, description, source URL, version and redistribution-rights declaration.
2. The backend issues a short-lived, size-limited upload URL. Files are uploaded to a private quarantine bucket, never directly to the public download bucket.
3. A processing worker validates the declared file type and size, safely inspects the archive without extracting paths outside a temporary sandbox, rejects nested archives or dangerous content according to policy, and calculates SHA-256.
4. A malware-scanning service checks the file. A clean scan is necessary but is not proof of safety, compatibility or copyright permission.
5. Automated metadata and structure checks decide whether a submission meets the publication rules. Uncertain results stay quarantined; the system must not guess compatibility or treat a checkbox as proof of legal rights.
6. Only eligible submissions are copied to public storage and added to the catalogue. Rejected or uncertain files remain private and are deleted after a defined retention period.
7. Visitors can report a listing. High-confidence security signals can automatically unpublish and quarantine a file; reports must be rate-limited to reduce abuse.

## Non-negotiable safeguards

- Never accept original commercial game installers, game data, or copyrighted material without explicit redistribution rights.
- Require an uploader rights declaration and retain its timestamp and submitted source information. This is evidence of the declaration, not independent proof of ownership.
- Allow only documented archive formats and impose strict file-size, entry-count, nesting-depth and decompressed-size limits.
- Prevent archive path traversal, symlinks, decompression bombs and content-type spoofing.
- Store uploads privately until all automated checks pass. Public files must be served from a separate bucket/domain with no write access from the website.
- Keep secrets and storage credentials server-side. Never put privileged keys in browser JavaScript or the public Git repository.
- Use rate limits, bot protection, abuse monitoring, audit logs and a retention policy.
- Publish checksums, file size, version, author, compatibility confidence and scan timestamp with every download.
- Provide a way to disable the entire upload/publishing pipeline quickly if abuse or a scanner outage occurs.

## Proposed components

- **Frontend:** current GitHub Pages site, with a future upload page calling the backend.
- **API and orchestration:** Cloudflare Worker or equivalent serverless API.
- **File storage:** private quarantine bucket and separate public download bucket (for example, Cloudflare R2).
- **Processing:** asynchronous queue/worker for archive inspection, checksum generation and malware scanning.
- **Catalogue:** managed database or durable metadata store; the static page can read a generated public catalogue endpoint.
- **Protection:** Turnstile or equivalent bot challenge, API rate limits and upload quotas.

## Publishing rule

A submission is published automatically only when every required automated check passes and the submission falls within the archive's permitted-content policy. Malware scanning alone must never trigger publication. Anything ambiguous is quarantined rather than silently approved.

## Before launch

Configure the hosting account, storage buckets, domains, scanner integration, quotas, retention period, privacy notice and abuse contact. Test malicious archives and failure cases, including scanner downtime, before enabling uploads. No credentials or live service settings belong in this repository.
