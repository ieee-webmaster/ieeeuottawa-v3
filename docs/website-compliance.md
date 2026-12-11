# IEEE uOttawa website compliance audit

11 December 2026 · University of Ottawa Student Branch · Ottawa Section, IEEE Canada (Region 7)

**Keep Vercel Web Analytics off.** The public site already needs an IEEE footer and cookie banner. Verify hosting agreements and permission to publish personal data now. This is a review for maintainers, not an approved policy or legal opinion.

## Evidence and limits

I sampled [English](https://ieeeuottawa.ca/en) and [French](https://ieeeuottawa.ca/fr) in fresh desktop Chromium contexts, plus `/en/events`, `/fr/documents`, `/en/committee/2026-2027`, `/fr/search` and `/en/about`. I checked rendered navigation, language, initial requests, cookies and local storage. I compared these with main at `6ddc0c2`. The deployed revision, private CMS content, agreements, logs and dashboard settings were not verified.

- All seven loaded from the branch domain and Vercel Blob. Each set the session cookie `NEXT_LOCALE` (Path=/, SameSite=Lax). Local storage started empty. No banner or analytics request appeared. No Vercel Analytics integration was found in the frontend or package manifest. This sample cannot exclude collection on other routes, interactions or at the server.
- [Theme](../src/providers/Theme/index.tsx) stores an explicit preference locally. [Google sign-in](../src/auth/google.ts) uses separate state and PKCE cookies. Inventory Payload sessions, previews, server logs and backups separately. [Search](../src/search/Component.tsx) puts free text in `?q=`. Review log redaction even with analytics disabled.
- The [frontend layout](../src/app/%28frontend%29/%5Blocale%5D/layout.tsx) shares the [footer](../src/Footer/Component.tsx) across locales. CMS links can change. [Forms](../src/blocks/Form/Component.tsx) can send fields to Payload without a built-in IEEE agreement step. Only search appeared as a form in this sample. No submissions or authenticated tests were performed.

## P0 · Apply IEEE requirements now

The branch acts for IEEE even on independent hosting. The [IEEE Privacy Policy](https://privacy.ieee.org/policies) (effective 28 April 2025) covers volunteers worldwide. [Global page requirements](https://brand-experience.ieee.org/guidelines/digital/style-guide/global-page-element-and-branding-requirements/) govern the following links, copy, banner and branding. Older [Region 3 advice](https://kb.ieee.org/r3/knowledge-base-2/how-do-i-set-up-a-website-for-an-ieee-group/) supports keeping external sites updated but does not set Region 7 rules.

### Footer

Home is present first. Office Hours leads to the McNaughton Centre. A phone number, street address and IEEE.org link do not supply the six missing administrative links. Keep the required row outside editable navigation, deduplicate Home and test both locales. Proposed labels follow.

| English | Français | Destination |
| --- | --- | --- |
| Home | Accueil | /en or /fr |
| Contact | Nous joindre | [Existing homepage team alias](mailto:communications@ieeeuottawa.ca) |
| Accessibility | Accessibilité | [IEEE statement](https://www.ieee.org/accessibility_statement.html) |
| Nondiscrimination Policy | Politique de non-discrimination | [IEEE policy](https://www.ieee.org/nondiscrimination) |
| IEEE Ethics Reporting | Signalement éthique à l’IEEE | [IEEE reporting line](https://secure.ethicspoint.com/domain/en/report_custom.asp?clientid=20410) |
| Terms & Disclosures | Conditions d’utilisation et avis | [IEEE terms](https://www.ieee.org/site_terms_conditions.html) |
| IEEE Privacy Policy | Politique de confidentialité de l’IEEE | [IEEE Privacy Center](https://privacy.ieee.org/policies) |

Verify destinations interactively before rollout. The three www.ieee.org paths in the guide returned HTTP 202 here. The guide's HTTP ethics alias redirected to the HTTPS endpoint above. Direct HTTPS on the alias failed certificate validation and the destination served a bot challenge. Confirm the direct URL with IEEE before adopting it. The Privacy Center rendered correctly. Sitemap/More Sites, Help and Feedback are unstarred in the guide.

Replace the branch-only copyright with the guide's current-year IEEE copyright and mandatory public-charity descriptor verbatim from its Footer section. Both locales lack the descriptor. Confirm the authorized French wording with IEEE. Link to central policies directly. Do not copy or independently translate them. A separate policy is permitted only if stricter and approved by the IEEE Privacy Officer. Route proposed supplemental notices through Experience Design and Privacy for review.

### Consent and existing data

1. **Webmaster** — Request the domain's banner through [IEEE Cookie Script Governance](https://brand-experience.ieee.org/guidelines/digital/other-guidelines/ieee-cookie-script-governance-program/) using the volunteer application. Inventory each script, cookie and storage key by purpose, provider, duration and trigger. Confirm categories for language, theme and authentication. Implement the approved configuration in both languages. IEEE requires the banner independently of the analytics decision. A banner alone does not record every required agreement.
2. **Branch officers** — Apply the [IEEE Data Access and Use Policy](https://privacy.ieee.org/policies?name=ieee-data-access-and-use-policy) (effective 14 November 2024). It restricts storage to IEEE systems or specified volunteer accounts and requires agreements for third-party processing. Verify whether [Postgres and Blob](../src/payload.config.ts), hosting, backups and form destinations qualify and are covered by IEEE agreements. Obtain a documented determination from IEEE Data Governance and the contracts owner before expanding collection. Limit access by role, revoke departing volunteers' access and return or delete data when no longer needed.
3. **Content owners** — [Committee pages](https://ieeeuottawa.ca/en/committee/2026-2027) identify students. The policy directs removal or masking of personal data in public presentations. Check authorization and applicable publication rules for names, headshots, archives and downloadable documents with IEEE Data Governance. Hold new identifiable uploads pending clarification and remediate unauthorized publications. Public availability does not prove permission.
4. **Form owners** — Before collecting personal data, explain the purpose, minimize fields, link to the IEEE policy and obtain agreement unless already recorded. Obtain applicable terms and separate optional communications agreement. Provide agreements to IEEE if not captured directly by its consent system. Enforce this at submission, record evidence and apply IEEE's validation rules before reuse. Confirm how IEEE handles automatic technical requests and visitor choices separately from identified forms.

## P1 · Header and access

- The shared [header](../src/Header/Component.client.tsx) lacks the enterprise bar and separate linked IEEE Master Brand. Keep the branch identifier linked home. Add IEEE.org, IEEE Xplore®, IEEE Standards, IEEE Spectrum and More Sites in order, with Join IEEE and Donate on the right. Follow the guide for responsive placement, italic Xplore, clear space and the black or white upper-right mark (minimum 100 × 33 px, alt “IEEE”, linked to IEEE.org). Verify approval of the local favicon and identifier, [site registration](https://brand-experience.ieee.org/guidelines/digital/site-registration-form/) and design review history. These records were unavailable.
- [IEEE accessibility rules](https://brand-experience.ieee.org/guidelines/digital/style-guide/usability-and-accessibility/) require Section 508 and WCAG 2.0 A as internal standards, with an active remediation plan for gaps. All sampled language attributes matched. Axe 4.11.4 reported zero violations under WCAG 2.0/2.1 A and AA tags on the seven initial states. The English homepage lacked a main landmark and skip link. Add both and test bypassing navigation. Automated checks cannot establish conformance.
- Assign a maintainer and dates for keyboard, focus, screen reader, zoom, contrast, motion, mobile menus, consent dialog and PDF checks in both languages. Target WCAG 2.2 AA as an engineering recommendation. [Ontario’s AODA web rule](https://www.ontario.ca/page/how-make-websites-accessible) generally requires WCAG 2.0 AA except live captions and prerecorded audio description for covered public content from 2012 onward. Confirm website control, designated public-sector status or at least 50 Ontario employees at the responsible business/nonprofit. Branch volunteer count and university affiliation alone cannot settle this.

## Before enabling analytics

1. **Resolve scope.** [Canada’s OPC](https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/r_o_p/02_05_d_19/) ties PIPEDA to commercial activities. Assess each flow, including any paid services or sponsor data sharing. Nonprofit status alone gives no blanket exemption. Where applicable, explain data, purposes, recipients, risks and withdrawal under [meaningful consent guidance](https://www.priv.gc.ca/en/privacy-topics/privacy-for-businesses/appropriate-handling-of-personal-information/collecting-personal-information-and-consent/consent/gl_omc_201805/). Document [cross-border safeguards](https://www.priv.gc.ca/en/privacy-topics/airports-and-borders/gl_dab_090127/). Confirm any university-controlled processing separately.
2. **Resolve territorial reach.** Assess EU establishment, targeting and behaviour monitoring under [EDPB guidance](https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_3_2018_territorial_scope_after_public_consultation_en_1.pdf). Mere availability in Europe is insufficient. Check local [ePrivacy device-access rules](https://www.edpb.europa.eu/documents/guideline/guidelines-22023-on-technical-scope-of-art-53-of-eprivacy-directive_en) and exemptions separately. Cookieless measurement does not settle consent. No universal statutory opt-in conclusion follows from this sample.
3. **Approve the actual flow.** [Vercel](https://vercel.com/docs/analytics/privacy-policy) hashes incoming request information and discards visitor sessions after 24 hours. That does not establish event retention. Page loads and client navigation can send times, URLs, route patterns, filtered parameters, approximate location, device, OS and browser details. [Event referrers](https://vercel.com/docs/analytics/using-web-analytics) may accompany initial pageviews and custom events when browser policy permits. Subsequent client-side pageviews omit that field. Confirm retention, processing countries, subprocessors, access, deletion and contract coverage with IEEE. Submit the script for governance classification and document Privacy's consent decision. No public Vercel-specific IEEE approval was verified.
4. **Recommended default** — Keep optional measurement unloaded until affirmative choice. Offer equally accessible rejection and withdrawal. Allow only public paths, strip queries and fragments before transmission, inspect referrers and exclude search, forms, admin, auth, previews and identifiable paths. Disable custom events. Test first load, rejection, acceptance, client navigation and withdrawal in both languages.
5. **Check headers as well as event bodies.** [Vercel can serve the script and intake on the site’s own origin](https://vercel.com/docs/analytics/quickstart). The [default browser policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy) can send the full path and query in the HTTP `Referer` header even when event data is sanitized. After opting in, visit search with a distinctive dummy query and navigate to an allowed page. Check script and intake requests for the marker in URLs, headers and bodies. Block rollout if filtering or revocation fails.

### Suggested optional category text for review

Use only after approval and verification of the described controls. Link to the central policy and provide verified retention, transfers, recipient and privacy-request details alongside the choices.

**EN** · With your permission, we use Vercel Web Analytics to see which pages people visit and improve the site. Vercel processes page visits, approximate location, referral and device information. You can change your choice at any time in Privacy settings.

**FR** · Avec votre accord, nous utilisons Vercel Web Analytics pour savoir quelles pages sont consultées et améliorer le site. Vercel traite des renseignements sur les pages consultées, la localisation approximative, la provenance des visites et l’appareil utilisé. Vous pouvez modifier votre choix en tout temps dans les paramètres de confidentialité.

**Controls** · Accept analytics / Accepter la mesure d’audience · Reject analytics / Refuser la mesure d’audience · Privacy settings / Paramètres de confidentialité
