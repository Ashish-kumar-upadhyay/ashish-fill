# ashish fill 0.3.1 — actual Chrome testing report

Date: 26 Dec 2026. Tested in real Chromium with the real unpacked extension (not a simulation), using the profile extracted from `Ashish_kumar_upadhyay_Resume.pdf` and saved through the extension's own review step. Nothing was submitted on any form.

## How the test was run

1. The 0.3.0 ZIP was loaded as an unpacked extension, the resume was uploaded, reviewed and saved — the same saved profile shape you have.
2. The three reported problems were reproduced on 0.3.0.
3. The **same folder** was overwritten with 0.3.1 and Chrome was restarted with the same browser profile (no uninstall).
4. All ten Testing Lab forms were filled from the side panel and validated against the saved profile.
5. Google Gemini was configured, connection-tested live against Google, turned on through the permission prompt, and checked again after a Chrome restart.

Script: `scripts/test-real-profile.py` (plus the existing regression scripts).

## Bugs, causes and fixes

| # | Reported problem | Root cause | Fix | Result in Chrome |
|---|---|---|---|---|
| 1 | Technical Skills FAIL, words stuck together | Saved skills are 4 separate lines. A one-line box deletes line breaks, so the last word of a line joined the first word of the next (`RBACFrontend`, `EngineeringBackend`). | Multi-line saved details are written to one-line boxes with the lines kept apart (`; `). Multi-line boxes keep the line breaks. The Testing Lab now expects the same one-line form. | PASS in Professional and Job Application forms |
| 2 | JavaScript checkbox not ticked | A tick-box group was filled only when **every** saved skill was one of the form's options. | Every option the saved skills name is ticked (also inside `Languages: …` lines and brackets); other options stay unticked. Consent boxes are still never ticked. | JavaScript ticked, PASS |
| 3 | "Hybrid Mode · AI off" | (a) The Gemini address pointed at your own computer, where nothing runs. (b) The access token was erased on every Chrome restart. (c) The panel did not say why AI was off. | Hosted address is the default (old saved address is moved once); token is kept in the extension's own page storage; the panel shows the reason and an "Open Gemini settings" button. | "Hybrid Mode · Gemini ready" after restart |
| 4 | Gemini settings hard to find | Only inside Settings. | "Google Gemini" item with On/Off in the dashboard menu; direct link from the side panel and the web dashboard. | PASS |
| 5 | Test, then enable after permission | Two separate checkboxes, no guided step. | After a successful connection test, "Allow and turn on Gemini AI" asks for permission; declining leaves it off. | PASS |
| 6 | Unclear API errors | One generic message. | Specific reasons: wrong token, key rejected by Google, usage limit, model unavailable, service unreachable, server not configured. One short retry when Google is momentarily overloaded. | PASS (wrong token and unavailable model checked live) |
| 7 | Resume skills in two columns merged on one line (`CSS3 Authentication:`) | The PDF's column gutter was read as one space. | A wide gutter now starts a new skills line. Applies to resumes imported from now on; your already saved skills are not rewritten. | Verified on your PDF |

### Before / after — Technical Skills in a one-line box

0.3.0 (FAIL):

> Languages: JavaScript, TypeScript, HTML5, CSS3 Authentication: JWT, Firebase Authentication, RBACFrontend: React.js, Next.js, Tailwind CSS AI Integration: OpenAI API, Prompt EngineeringBackend: Node.js, Express.js, RESTful APIs Tools: Git, GitHub, Postman, Vercel, NetlifyDatabases: MongoDB, Mongoose, Firebase, Supabase Other: API Integration, CRUD, Responsive UI/UX

0.3.1 (PASS):

> Languages: JavaScript, TypeScript, HTML5, CSS3 Authentication: JWT, Firebase Authentication, RBAC; Frontend: React.js, Next.js, Tailwind CSS AI Integration: OpenAI API, Prompt Engineering; Backend: Node.js, Express.js, RESTful APIs Tools: Git, GitHub, Postman, Vercel, Netlify; Databases: MongoDB, Mongoose, Firebase, Supabase Other: API Integration, CRUD, Responsive UI/UX

Checkbox form: 0.3.0 ticked nothing (NOT FILLED); 0.3.1 ticked **JavaScript** (PASS).

## Checks that passed

- 0.3.0: real resume saved after review; saved skills hold 4 lines and include JavaScript
- 0.3.0 bugs reproduced: Technical Skills not PASS in forms 1 and 4, JavaScript checkbox unticked
- Update in the same folder kept extension ID, profile, records, resume list, resume file bytes, memory and history unchanged; version 0.3.1
- Technical Skills PASS in Professional and Job Application forms: one line, lines separated, no glued words
- JavaScript ticked from saved skills; options not in the saved skills and the consent box stayed unticked
- No form was submitted in any of the ten Testing Lab forms
- Google Gemini opens from the dashboard menu; Hybrid is default; old computer-only address moved to the hosted address
- Wrong access token shows a clear error and Gemini stays off
- Live connection test to Google passed via http://localhost:8080; Gemini turned on only after the permission prompt was accepted (declining left it off)
- Token is not in the storage that websites' content scripts or the dashboard bridge can read; saved profile data unchanged
- After a Chrome restart the side panel shows "Hybrid Mode · Gemini ready"; declining the per-request permission sent nothing to Gemini
- When AI is off the side panel says why and its button opens Google Gemini settings directly

## Ten Testing Lab forms on 0.3.1 with the saved resume profile

"NOT FILLED" below means the saved profile has no value for that detail (the resume does not state it), or the field is one the extension never fills by itself (file upload, unknown questions). No field was FAIL.

| Form | Field | Result |
|---|---|---|
| Personal Information Form | First Name | PASS |
| Personal Information Form | Middle Name | PASS |
| Personal Information Form | Last Name | PASS |
| Personal Information Form | Email Address | PASS |
| Personal Information Form | Phone Number | PASS |
| Professional Information Form | Current Job Title | PASS |
| Professional Information Form | Current Company | NOT FILLED |
| Professional Information Form | Technical Skills | PASS |
| Professional Information Form | Work Experience | PASS |
| Education Form | Education | PASS |
| Address Form | Street Address | NOT FILLED |
| Address Form | City | PASS |
| Address Form | State | PASS |
| Address Form | Country | NOT FILLED |
| Address Form | Postal Code | NOT FILLED |
| Job Application Form | Full Name | PASS |
| Job Application Form | Email Address | PASS |
| Job Application Form | Current Job Title | PASS |
| Job Application Form | Technical Skills | PASS |
| Job Application Form | Notice Period | NOT FILLED |
| Job Application Form | Expected Salary | NOT FILLED |
| Radio Button & Checkbox Form | Gender | NOT FILLED |
| Radio Button & Checkbox Form | Technical Skills | PASS |
| Dropdown & Date Picker Form | Country | NOT FILLED |
| Dropdown & Date Picker Form | Date of Birth | NOT FILLED |
| Dropdown & Date Picker Form | Unsupported colour widget | UNSUPPORTED |
| Resume Upload Form | Full Name | PASS |
| Resume Upload Form | Upload Resume | NOT FILLED |
| Unknown Questions Form | What motivates you? | NOT FILLED |
| Unknown Questions Form | Favourite colour? | NOT FILLED |
| Multi-Step Form | City | PASS |
| Multi-Step Form | Current Job Title | PASS |

## Other regression runs (real Chromium)

- Unit tests: 52 of 52 passed.
- `scripts/test-testing-lab.py`: ten forms with the lab's dummy profile, your PDF parsed with the bundled PDF.js — passed.
- `scripts/test-extension.py`: onboarding, choices, undo, memory, resumes, restart persistence, web dashboard — passed.
- `scripts/test-extension-update.py`: same-folder update keeps profile, resume and memory — passed.
- `scripts/test-gemini.py` (synthetic data only): live draft generated by Gemini for a real form question, form untouched until approval, edited approval filled one field, approved answer reused locally, live resume extraction stayed review-pending, unavailable model kept the local fill — passed.

## What was not tested, honestly

- **Your own Chrome profile.** It cannot be reached from here. The profile used was created from your resume PDF by the 0.3.0 extension, which gives the same saved format.
- **Gemini with your real personal details.** Live Gemini drafting was run with synthetic data only, because sending your details to Google needs your own permission in the extension.
- **The hosted address from inside Chrome.** Live Gemini calls in these runs went through the same service on the test machine. The hosted address serves the saved version of the app, so it was checked separately after saving (see the chat message for that result).
- Skill option names must match a saved skill (ignoring case, dots, spaces and hyphens — `NodeJS` = `Node.js`). `React` does not match `React.js`.
- A narrow column gutter in a PDF can still be read as one line.

## Updating

1. Unzip over the **same folder** you loaded before (replace files).
2. `chrome://extensions` → Reload on ashish fill. Do not remove the extension — profile, resume and memory stay.
3. Dashboard → **Google Gemini** → paste the extension access token → Save access token → Test Gemini connection → Allow and turn on Gemini AI.
4. Reload any form page that was already open.
