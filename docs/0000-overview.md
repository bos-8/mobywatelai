---
brief: 'Documentation router for the mObywatel.ai concept and its planned AWS implementation.'
tags: [overview, documentation, project]
---

# Project documentation

This repository contains a Next.js application bootstrap in `app/`, documentation, safe environment templates and infrastructure placeholders. Pages and the root layout use `src/app/[locale]/` with `/pl`, `/en` and `/de` prefixes; `/` redirects to `/pl`. The public navbar and footer follow `modulon-poc`, with compact centered language dropdowns, theme and contrast preferences. The sign-in button has been removed. The bootstrap also provides an unprefixed health API and HTTPS DEV launcher. Private env copies and local TLS files are excluded from Git. Harness integration, Terraform, Docker and AWS deployment remain pending. Detailed project documentation is maintained in Polish.

The homepage includes a responsive phone preview and a right-hand panel. On desktop, the panel defaults to half the viewport, resizes with a handle, and pushes the navbar, main content and footer together. The preview has a local clock, a fixed red DEMO label and a touch-style mouse cursor. Administrative actions and AI replies remain unimplemented; the backlog distinguishes completed UI from pending integration and acceptance checks.

The panel includes a searchable person picker with 19 generated compact portraits and rich hover, keyboard and touch previews. Explicit selection updates the phone's name, portrait and assigned cards; every persona has a mock digital ID. Document cards have no chevrons. The app scans camera/image QR codes referencing fixed document or emergency fixtures and provides an app-level lock screen. Secure domain sessions, verified medical roles and server-mediated QR exchange remain pending. The project chapter links detailed QR/Bielik requirements as well as portrait prompts.

The selected fictional persona and phone screen now have URLs, including document details and QR subviews. Standard Next.js routing uses a shared phone layout; deep links, reload, browser history and locale switching restore the view. Details include fixture-based validity, label/value rows and quick actions. The [architecture chapter](0200-architecture.pl.md) links the current routing contract and validation evidence; unconnected domain actions remain mock notices.

The agreed target is Next.js for web and server, hosted on Amazon Lightsail behind a Lightsail load balancer in Frankfurt (`eu-central-1`). The AI integration uses Amazon Bedrock AgentCore and Qwen3 32B (`qwen.qwen3-32b-v1:0`) from Amazon Bedrock.

`app/` owns Next.js. `infra/` separates a shared Terraform-managed Harness layer from Lightsail container delivery. DEV runs on localhost, QA tests a local Docker build, and PROD runs the container on AWS. All three use the same Harness API, with separate sessions.

The root pnpm workspace follows the `modulon-poc` command convention: `pnpm dev`, `check`, `build` and `start` delegate to the app, with component aliases such as `dev:web`. Dependency versions are managed in one root lockfile.

## Documentation routes

| Route | Contents |
| --- | --- |
| [Project](0100-project.pl.md) | Agreed assumptions, scope, reference prototype/design-pack reviews and proposed feature ideas |
| [Architecture](0200-architecture.pl.md) | Target components, repository and Next.js source layout, UI/i18n conventions, DEV/QA/PROD, env contracts, TLS and deployment acceptance |
| [Backlog](9999-backlog.pl.md) | Priorities, dependencies, acceptance criteria and actual completion status |

## Status and evidence

- The QR update passed type checks, lint, production build, fixture policy checks and Edge DEV/production smoke checks. Camera processing used a controlled video stream; physical phone-camera acceptance, verified medical roles, domain sessions and cloud integration remain pending.
- DEV HTTPS was verified with the local certificate and correct hostname. System hostname mapping and container QA remain to be configured.
- The downloaded reference project is a separate sibling directory, `../mobywatel-ai`, not application source in this repository.
- Offline checks of that reference project passed as described in the project chapter.
- AWS service availability was checked in official documentation; account access, quotas, paid inference and deployment were not tested.
- Proposed details are explicitly distinguished from user-approved decisions.

Start with the [repository README](../README.md) for a short Polish introduction.
