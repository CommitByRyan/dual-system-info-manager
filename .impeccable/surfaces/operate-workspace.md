# Surface: Operate Workspace

Scope: authenticated console plus sign-in and registration surfaces.
Mode: Operate.
Audience: administrators managing accounts and subscriptions, and normal users maintaining entries.
Job: read status, find the right record, create or update entries, push and open links.
Content: real usernames, entry counts, subscription counts, titles, URLs, timestamps, and errors from Supabase.
Constraints: keep standard web controls, preserve all current behavior, support mobile and desktop, do not add dependencies.

## Direction contract

THESIS: This is a working archive index, not a generic SaaS dashboard. The interface refuses the familiar card-grid template by making navigation, records, and status read like a catalog that can be acted on.

OWN-WORLD: Deep ink `#121413` for the navigation spine and auth cover; neutral paper `#D8DBD3` for content ground; oxidized terracotta `#C2653A` reserved for selection, primary action, and live status; slate sage `#6B746E` for secondary text and rules. Components use square archival corners, hairline rules, dense tabular numerals, and a single visible "index marker" on active or fresh items.

STORY: The user understands where they are from the ink index, sees what needs attention in the paper workspace, and completes the task with one primary action in the upper-right. Errors and empty states explain the next operation rather than merely reporting absence.

FIRST VIEWPORT: Desktop console shows a fixed deep-ink index rail, a warm paper work area, a compact identity block, the primary action at the upper-right of the page intro, and real counts across the top. Auth pages use a full-height ink dossier cover with oversized title and a paper form panel; on mobile the form comes first and the index collapses into a labeled horizontal rail.

FORM: Chosen from the grounded set index 4, an archive terminal. seed:d1315bc966f9d932.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
