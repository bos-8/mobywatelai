# Licensing and third-party notices

Project-owned source code is licensed under GNU AGPL version 3 only, SPDX
identifier `AGPL-3.0-only`. The complete license is in `LICENSE` and is also
served at `/licenses/AGPL-3.0-only.txt`. The build provides its corresponding
application source at `/source/mobywatelai-source.tar.gz`.

This license selection does not replace third-party licenses or grant rights
to government marks, external brands, model weights or external services.
Existing copyright and attribution notices must be retained.

- The unchanged reference license for the original modulon-poc interface is
  retained in `app/public/licenses/modulon-poc.md`. It documents the upstream
  reference and does not replace this project's AGPL license.
- The six downloaded draw.io diagram icons retain their upstream terms in
  `app/public/architecture/drawio/NOTICE.txt` and `LICENSE.txt`. The pinned
  source revision, original paths and checksums are in `sources.json` there.
  These terms also apply to the copies embedded in the editable diagrams.
- npm dependencies and the Node.js container base retain their own licenses
  and copyright notices. Their licenses are not changed to AGPL by this file.
- The canonical AGPL text was obtained from the SPDX license-list-data
  repository, `text/AGPL-3.0-only.txt`, and is preserved verbatim.

The downloadable source contains the application, its bundled public assets,
package manifests, dependency lockfile, build configuration, Dockerfile and
the Harness tool definitions used by the build. Environment secrets, local
Terraform state, credentials, generated output and conversation state are
excluded. It does not include third-party hosted services or model weights.
