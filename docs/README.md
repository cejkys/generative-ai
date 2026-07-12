# Content Templates

These files are source templates for content authors and Codex. They are intentionally stored outside `src/data` so the Vite MDX loader never renders them on the public website.

## New Upcoming Workshop

When asked to create a new upcoming workshop, start from:

- `docs/content-templates/upcoming-workshop.cs.mdx`
- `docs/content-templates/upcoming-workshop.en.mdx`

Copy the two files to `src/data/events/{slug}.cs.mdx` and `src/data/events/{slug}.en.mdx`, then replace every placeholder value. Keep the same frontmatter structure unless the UI schema changes.

Required conventions:

- Use lowercase ASCII `kebab-case` slugs and matching `id` values.
- Prefix annual or recurring workshop slugs with the year.
- Keep `status: upcoming` for events that should appear in the upcoming section.
- Keep `translations.cs` and `translations.en` pointing to the counterpart slug.
- Use `sortDate: "YYYY-MM-DD"` so the homepage can sort and display the date correctly.
- Keep `draft: false` only when the event is ready to publish.
- Use `speakerSlugs` only for speakers that exist in `src/data/speakers.*.mdx`.

The current structural reference is the workshop pair:

- `src/data/events/2026-ai-v-roce-2026.cs.mdx`
- `src/data/events/2026-ai-in-2026.en.mdx`

## English Course Unit HTML (Seminar/Lecture Tutorials)

When asked to create or update an English seminar/lecture unit for
`/course-material`, start from:

- `docs/content-templates/course-unit-style-guide.md` — the rules (design
  tokens, the nestable tabs pattern, the copy-snippet component, sandboxed
  iframe constraints, a11y checklist).
- `docs/content-templates/course-unit-template.html` — a working, self-contained
  boilerplate implementing all of it.

Unlike the workshop templates above, the output does **not** get copied into
this repo. Copy the template, edit it, and commit it as `en-2026/seminar_N.html`
or `en-2026/lecture_N.html` in the relevant external repo
(`https://github.com/pesout/generativni-ai-czu` for seminars,
`https://github.com/Alzpeta/AIBR_Prednasky` for lectures) — the portal picks
new units up automatically on the next deploy via `scripts/sync-course-repos.sh`
and `GET /api/members/course-units/*` (see `CLAUDE.md`).
