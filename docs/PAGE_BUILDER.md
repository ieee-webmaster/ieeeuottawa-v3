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
| Student group | Low Impact hero with a split introduction or coloured band, team Events Feed in poster view, Committee Team Members, and a contact link. Use Affinity Group when you have a logo and a lead image. |
| Study sessions | Schedule with the course code as the session title, the local time, and a room. Add the term and time zone in the introduction. |
| Recruitment | Card Grid with the role, commitment and responsibilities. Use one application button when all roles share a form. |
| Workshop | Timeline in Compact agenda for one evening, Quick Links for the slides and code, and Gallery for photos. |

### Schedules

Paste spreadsheet rows into the Program starter or open a Schedule block and choose **Paste sessions from a spreadsheet**. Copy cells without column headings, in this order — day, time, session or course, optional room, optional facilitator. Leave an empty room cell when providing only a facilitator. Invalid row numbers refer to the original selection. Adding rows appends to the schedule and preserves existing entries.

Use the same day label to group sessions. Days and sessions follow the spreadsheet order. Four or more sessions enable search, and multiple days add a day filter. You can use both in visual editing before clicking a session to correct it. Use the fields to change a day label or supply a missing room.

### Events

Events Feed includes co-hosted events. An empty team selection shows all public events. **Upcoming, otherwise recent events** switches to the same team's past events when there are no upcoming ones. Leave the heading blank to automatically label the period in each language. The cutoff uses the event timestamp. Calendar dates use UTC, matching the Events listing. Poster view fits the entire artwork. Use Archive for posts.

The design choices do not grant permissions or restrict access. Before inviting a group, check its account against that group's page, other groups' pages and untagged content.

## Local verification

Apply the site migrations to a disposable Postgres database with `pnpm exec payload migrate`. With local media storage configured, `pnpm seed:blocks` **replaces the page at `blocks-demo`** with sample content. Visit `/en/blocks-demo`, open the page in the admin and try a draft edit. Verify the anonymous page stays unchanged. The migration rollback drops the new section data and resets cinematic galleries, automatic feeds and poster grids to their older defaults. Back up before rolling back.
