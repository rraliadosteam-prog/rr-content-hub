# Pesquería Oro del Mar client access and confirmation flow

Feature document for diagnosing why the client profile sees one idea and making the client decision path clear.
All implementation workers read through `## Log` before changing files.

## Specs

- S1 — “Revisa que, desde el perfil de cliente de Pesquería Oro del Mar, tengan acceso a las 16 ideas porque acaba de intentar la cliente y dice que solo le da acceso a una.”
- S2 — “Revisa eso y haz que, visualmente, el flujo para el cliente sea mucho más fácil para confirmar las ideas, etcétera.”
- S3 — The Pesquería client profiles must be able to see all 16 non-archived ideas in the project, not only the ideas currently in one workflow queue.
- S4 — The client-facing path must clearly show what needs a decision, open the exact idea being reviewed, and provide the permitted confirmation/request-changes actions without weakening RLS, project guards, role checks, or audit logging.
- S5 — Do not invent ideas, statuses, client decisions, permissions, or operational data. Preserve the existing owner/client role model and keep changes scoped to Pesquería behavior unless shared code is demonstrably the cause.
- S6 — User selected “Enviar las 15 al cliente”: the 15 imported `internal_review` ideas must be promoted to `pending_approval`, so all 16 ideas are available for client confirmation through the existing audited transition path.

## Tasks

- T1 — S1/S3 — reproduce the one-idea symptom and identify the visibility/action boundary — done — commit: 0feed9f.
- T2 — S3-S5 — correct client-visible scope and server-authorized decision actions — done — commit: 0feed9f.
- T3 — S2/S4 — simplify the client review flow and make the 16-item count/action state explicit — done — commit: 0feed9f.
- T4 — S1-S6 — focused tests, deploy, and production verification — blocked pending authorized admin mutation — commit: ea3b616.

## Log

- L1 — Revisa que, desde el perfil de cliente de Pesquería Oro del Mar, tengan acceso a las 16 ideas porque acaba de intentar la cliente y dice que solo le da acceso a una. Revisa eso y haz que, visualmente, el flujo para el cliente sea mucho más fácil para confirmar las ideas, etcétera.
- L2 — Initial exploration found `getIdeas(project.id)` returns all non-archived ideas, while `/aprobaciones` intentionally filters to `pending_approval`. The dashboard also labels all ideas but directs client decisions to the approvals queue. The reported “one idea” may therefore be a queue/action scope issue rather than project read access; reproduce before changing data or permissions.
- L3 — Reproduction from the code: the 15 imported MÁS MARCAS ideas are deliberately inserted with `internal_review`, while `/aprobaciones` shows only `pending_approval`; therefore the client can see the project bank but only one item is currently confirmable in the approval queue. Promoting those 15 ideas would be a workflow decision, not a visibility fix.
- L4 — User selected “Enviar las 15 al cliente”: promote the 15 imported ideas to `pending_approval`, then make the client approval queue visually explicit and easy to work through one idea at a time.
- L5 — RED test observed for the protected promotion route; GREEN focused API/UI tests pass 7/7. Full Vitest passes 762/762, verify/typecheck/build pass, and lint has only the pre-existing `material-panel.tsx:711` warning.
- L6 — Production deployment is READY at `https://rr-content-2j3kk04uf-rraliadosteam-2924s-projects.vercel.app` with alias `https://rr-content-hub-five.vercel.app`. Smoke checks show `/login` renders the profiles and protected admin/Pesquería approval routes redirect without a session. The admin promotion button has not been executed, so the database mutation remains pending an authorized administrator action.
