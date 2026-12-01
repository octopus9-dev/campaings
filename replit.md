# Campaigners

On-demand campaign creation: “Your campaign. Your timeline.”

## Product scope

This first version is a frontend MVP for product presentations, not a production campaign service. Prioritize the complete navigation and request experience over backend complexity. Do not add complex APIs, databases, automation or payment gateways without a new request.

Accounts, membership activations, package purchases, and campaign requests are explicitly browser-local demonstrations. Passwords must never be persisted. Demo activity must not be presented as secure authentication, real payments, or work sent to a campaign team.

Membership and annual campaign packs are distinct offerings. All monetary prices are editable placeholders, not final prices.

## Repository

The user confirmed `octopus9-dev/campaings` (the repository's actual spelling) as the source repository. Preserve its original README and existing work. The name in the original brief, `campaigns`, was not accessible.

## Run

- `artifacts/campaigners: web` is the managed frontend workflow.
- `pnpm --filter @workspace/campaigners run typecheck` checks the frontend.
- Frontend source lives in `artifacts/campaigners`.
- The app is served at `/`; every main navigation item has its own URL.
- Keep the provided pnpm workspace structure and use existing dependencies where possible.

## Design

The user requested a premium creative-agency and modern SaaS feel, responsive layouts, sophisticated typography, generous whitespace, elegant transitions, and no excessive gradients or childish illustrations.
