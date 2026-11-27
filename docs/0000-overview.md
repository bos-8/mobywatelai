---
brief: 'Documentation router for the mObywatel.ai concept and its planned AWS implementation.'
tags: [overview, documentation, project]
---

# Project documentation

This repository contains documentation and empty directory placeholders for a planned implementation. Next.js source, Terraform configuration and deployment scripts have not been created here. Detailed project documentation is maintained in Polish.

The agreed target is Next.js for web and server, hosted on Amazon Lightsail behind a Lightsail load balancer in Frankfurt (`eu-central-1`). The AI integration uses Amazon Bedrock AgentCore and Qwen3 32B (`qwen.qwen3-32b-v1:0`) from Amazon Bedrock.

`app/` owns Next.js. `infra/` separates a shared Terraform-managed Harness layer from Lightsail container delivery. DEV runs on localhost, QA tests a local Docker build, and PROD runs the container on AWS. All three use the same Harness API, with separate sessions.

## Documentation routes

| Route | Contents |
| --- | --- |
| [Project](0100-project.pl.md) | Agreed assumptions, scope, open decisions and reference prototype findings |
| [Architecture](0200-architecture.pl.md) | Target components, repository layout, DEV/QA/PROD, request flow and deployment acceptance |
| [Backlog](9999-backlog.pl.md) | Priorities, dependencies, acceptance criteria and actual completion status |

## Status and evidence

- Project assumptions, repository layout and environments are documented; application and infrastructure implementation are pending.
- The downloaded reference project is a separate sibling directory, `../mobywatel-ai`, not application source in this repository.
- Offline checks of that reference project passed as described in the project chapter.
- AWS service availability was checked in official documentation; account access, quotas, paid inference and deployment were not tested.
- Proposed details are explicitly distinguished from user-approved decisions.

Start with the [repository README](../README.md) for a short Polish introduction.
