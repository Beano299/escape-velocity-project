# Plug-in download publishing

## Downloads do not depend on community uploads

The public plug-in catalogue can offer downloads without deploying the planned upload service or creating a Cloudflare account.

## Initial publishing options

1. **GitHub Releases (recommended for the first phase):** create a release in the Escape Velocity Project repository and attach authorised plug-in archives. The catalogue can link directly to the release asset or release page.
2. **Author-hosted downloads:** link to the original author's approved download page when redistribution or mirroring is not permitted.
3. **Dedicated object storage (later):** consider a storage provider such as Cloudflare R2 if the catalogue grows and direct hosting becomes useful. This is optional, not a launch requirement.

## Publication checks

Before adding a download link:

- Confirm the exact game and plug-in version compatibility.
- Confirm the source and author.
- Confirm that hosting or linking is permitted; a contributor's declaration alone is not proof of ownership.
- Do not host original commercial game installers, game data, or other files without explicit rights.
- For files hosted by this project, inspect archives for path traversal, unsafe links, excessive expansion and suspicious contents; calculate and publish a SHA-256 checksum.
- Keep the source page and licence/permission notes with the catalogue entry.

If permission to mirror a file is unclear, link to the author's official download page only where that page is known and appropriate, or leave the download unpublished.

## Upload service is separate

The planned self-service upload backend is not required for maintainers to publish a verified download through GitHub Releases. Public community uploads remain disabled until the separate backend, quarantine, scanning and publication controls are deployed and tested.

## Current status

- GitHub Releases can be used for authorised downloads.
- No plug-in release assets are currently published in this repository.
- The catalogue must not imply that uploads need to be enabled before downloads can be offered.
- No Cloudflare account or deployment is required for this initial approach.
