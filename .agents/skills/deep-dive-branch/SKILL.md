---
name: deep-dive-branch
description: >-
  Create a concise deep-dive sub-page branched off a VitePress lesson in this repo
  with extracted visuals/interactive Vue components, an inline branch link + return
  anchor, Sidebar registration, and build verification. Use when the user calls
  /deep-dive-branch or asks to branch off a confusing concept ("mở nhánh giải thích",
  "tạo mục phụ", "rẽ nhánh khái niệm", "đào sâu khái niệm") from an HTML, Markdown,
  URL, or note source.
---

# Deep-Dive Branch Workflow

Use this workflow to extract complex foundational explanations into standalone sub-pages under `docs/<courseId>/deep-dive/<slug>.md` without bloating main lessons. Proceed directly through creation and build verification; only ask the user if the explanation source is missing/unreadable or the target lesson/section anchor is ambiguous.

## Inputs to Identify

1. **Source material:** HTML file (may contain embedded base64 images and `<script>` demos), Markdown/notes, or web URL.
2. **Parent lesson & section:** Target Markdown file (e.g., `docs/beginner/ch1/01-critical-rendering-path.md`), anchor ID (e.g., `crp-paint-composite`), and display title/section.
3. **Target slug:** Concise kebab-case filename for `docs/<courseId>/deep-dive/<slug>.md` (default `courseId`: `beginner`).

## Procedure

### 1. Convert Assets & Interactive Demos
- **Embedded base64 or local/web images:** Decode/save to `docs/public/images/concepts/<slug>-<name>.{webp,png,jpg,svg}` (under 5 MB for PWA Workbox cache). Reference them in Markdown via `<ConceptFigure src="/images/concepts/..." alt="..." caption="..." />`.
- **Interactive `<script>` demos / sliders / toggles:** Port into an SSR-safe Vue 3 `<script setup lang="ts">` component under `docs/.vitepress/theme/components/` and register it globally in `docs/.vitepress/theme/index.ts`.
  - Support both VitePress Dark Mode (`:global(.dark) ...`) and Light Mode.
  - Keep grids mobile-safe using `minmax(min(100%, 280px), 1fr)`.
  - Guard any browser APIs (`window`, `document`) inside `onMounted` or handlers.

### 2. Write the Deep-Dive Sub-page
Create `docs/<courseId>/deep-dive/<slug>.md` with this exact frontmatter (omit `lessonId` so checkpoint lesson progress stays unaffected):

```yaml
---
title: "<Short Sidebar & Page Title>"
description: "<1-sentence SEO summary>"
deepDive: true
parentTitle: "<Bài X.Y: Full Title>"
parentPath: "/<courseId>/chX/<lesson-file-without-md>"
parentAnchor: "<anchor-id>"
parentSection: "<Target step or section label>"
readingTime: "<N> phút"
prev: false
next: false
---
```

Note: `DeepDiveBar.vue` (mounted in `docs/.vitepress/theme/Layout.vue`) automatically renders the top and bottom `← Quay lại <parentTitle>` bars pointing to `<parentPath>#<parentAnchor>`.

Follow `guides/VITEPRESS_COURSE_STYLE_GUIDE.md` authoring safety rules:
- Wrap every literal HTML tag in prose (`<div>`, `<img>`, `<head>`, etc.) inside backticks so the Vue SFC compiler does not treat them as unclosed HTML elements.
- Use clean Unicode math symbols (`≤`, `≥`, `→`, `≈`) instead of raw `$...$` LaTeX.
- Keep `:::` / `::::` container fences balanced.

### 3. Link Inline from the Parent Lesson
Edit the parent lesson Markdown cleanly without interrupting flow:
- Place `<span id="<parentAnchor>" class="deep-dive-anchor"></span>` **inline** at the start of the target section/step (inside the list item line if inside `1. 2. 3.` — never on a standalone blank-separated line, or Markdown will break list numbering).
- Append an unobtrusive italic inline Markdown link at the end of the target step/paragraph:
  `*(Lần đầu chưa hình dung rõ ...? [Xem giải thích trực quan về ... →](/<courseId>/deep-dive/<slug>))*`

### 4. Register in Sidebar
In `docs/.vitepress/config.mts`, add the entry to the collapsed `'Đào sâu khái niệm'` group at the bottom of `themeConfig.sidebar['/<courseId>/']`:

```ts
{
  text: '<Short Sidebar Title>',
  link: '/<courseId>/deep-dive/<slug>',
}
```

### 5. Verify Build
Run VitePress build to verify zero dead links, valid assets, and clean Vue compilation:

```powershell
npm run docs:build
```

Report modified/created files and build result concisely. Do not run `git commit` or `git push` unless the user explicitly asks to deploy.
