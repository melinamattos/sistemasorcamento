<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

<!-- AGENT-MEMORY:BEGIN -->
- App data lives in one `app_data` table (collection, id, jsonb) diffed from the ported UI's array updates in `src/components/serconfer/backend.tsx`; why: keeps the original single-file UI nearly verbatim.
- Write permissions per collection are enforced by RLS with `has_role`; companies/commissions are admin-only; user management goes through admin-checked server fns in `src/lib/users.functions.ts`.
- Usernames/passwords map to auth email/password via `credentials.ts`; why: auth needs email + 6+ char passwords. Public signup is disabled.
- Commission visibility uses immutable account IDs in a restrictive SELECT policy and the shared quote rules module; why: hiding a section alone does not protect financial data or survive username changes.
- Quote commercial fields are normalized by quoteRules with legacy delivery fallback; why: separate deadlines and numeric payment entry must not erase existing proposals.
- Report PDFs are generated in the browser with lazy-loaded jsPDF tables from the current data; why: downloads must match what is on screen without capturing navigation or browser chrome.
- The quote document is exported through the browser print dialog with the page isolated to `#print-area`; why: the on-screen proposal layout must be preserved and the platform badge must not print.
- Shared quoteRules computes negotiated totals, revision history, period summaries and completed event ordering; why: dashboard, documents and reports must use the same financial and date rules.
- The reports leaf route gates its content using the trusted signed-in account ID, with the database restricting commission reads; why: direct navigation must not bypass the menu restriction.
- AgendaServices separates completed events from active events and records completion timestamps; why: read-only completion status and dashboard ordering must reflect actual agenda activity.
<!-- AGENT-MEMORY:END -->
