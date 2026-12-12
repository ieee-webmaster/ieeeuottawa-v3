# Building a page in Payload

In **Pages**, select the content language, add a title and slug, and save a draft. On an empty layout, **Start from a layout** inserts ordinary editable sections. Choose Student group, Program or Recruitment. For a group page, choose a team and optionally a committee year for its roster. For a program or recruitment page, enter sessions or roles. Provide a contact, registration or application link to include a button. Without one, the starter leaves that section out. A blank Low Impact hero takes the current page title as its initial heading.

Open **Edit visually** with the embedded Live Preview. The editor needs permission to save the page and a preview on the same origin as the admin. The preview in a separate window is for viewing.

## Working in the preview

- Click a section or choose it in **Page outline**. Drag outline rows or use the up and down arrows. The hero stays first.
- Click visible editable text. Enter or click away to apply, or press Escape to cancel. In rich text, select words within one run and use the formatting buttons or Ctrl/Cmd + B, I or U.
- Click a supported image to replace it from Media. Use **Open fields** for uploads, alt text, blank fields, links, list items, full rich text, form choices and relationships. Edit records such as team members and events in their own collections.
- **Design** changes the page palette, headlines and available section settings. Use **Insert section** to search by task or name and add after the selection. With no selection, new blocks go at the end. Duplicate keeps the existing content. Removing a section requires confirmation.
- Changes use Payload's draft form. Allow the autosave and preview to refresh after structural changes. Exit visual editing to test links and interactions. Use the preview width controls to check the phone layout.
- Check both languages. Page colours, headline style, hero composition and hero image are shared. The content layout is localized, so sections can differ between English and French. Review each language before publishing.

## Starting points

| Page | Try these settings |
| --- | --- |
| Student group | Affinity Group hero with a logo, Mosaic for programs, Events Feed filtered by team, Committee Team Members, then a CTA Band |
| Networking evening | Vintage palette, editorial serif, magazine cover with a photo, spotlight testimonial and cinematic gallery |
| Study sessions | Blueprint palette, heavy poster headings and a Timeline with Printed schedule. Enter the time under Date, course under Title and room under Description. |
| Technical workshop | Circuit or Spectrum palette, technical mono, overlapping Split Section, Steps and a registration link |

Events Feed includes co-hosted events. An empty team selection shows all public events. Upcoming and past split at the event start time. Dates are shown in Ottawa time. Use Archive for posts.

The design choices do not grant permissions or restrict access. Before inviting a group, check its account against that group's page, other groups' pages and untagged content.

## Local verification

Apply the site migrations to a disposable Postgres database with `pnpm exec payload migrate`. With local media storage configured, `pnpm seed:blocks` **replaces the page at `blocks-demo`** with sample content. Visit `/en/blocks-demo`, open the page in the admin and try a draft edit. Verify the anonymous page stays unchanged. The migration rollback drops the new section data and reverts cinematic galleries to grid. Back up before rolling back.
