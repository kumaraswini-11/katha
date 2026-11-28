# @katha/transactional

React Email templates for transactional mail — verification, password reset, and (at step 3) invitations and notifications. Follows the official React Email monorepo pattern: templates in `emails/`, preview with `pnpm dev` (the `email dev` server), consumed as a compiled package.

Templates are pure React components — transport-agnostic by design. Rendering (`@react-email/render`) and sending happen in the consuming service, behind its transport-agnostic sender interface.
