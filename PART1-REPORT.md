# ashish fill — Part 1 report

Version 0.2.1. Existing branding, dashboard colors and animations retained; extension was not rebuilt from scratch.

## Fixed / improved

- First/middle/last name are distinct when a middle-name control is present; separate explicit profile name parts are supported. Legacy first/last-only forms retain their previous full-name splitting behavior.
- Phone numbers use country-aware parsing and required maximum length without truncating digits.
- Address/city/state/country/PIN, current/preferred location and current/expected salary have separate matching rules.
- Labels use associated label, ARIA labels/labelledby, nearby question text, placeholder and name/ID. Dropdown option text no longer contaminates the question label.
- Hidden/disabled/read-only inputs are excluded, grouped choices count once, and identical co-located render copies are deduplicated. Different forms are not collapsed.
- Actual write results and browser validity decide success; errors are shown instead of fake success. Background-tab writes no longer wait indefinitely for animation frames.
- Undo covers typed values, select/choice state, approved unknown answers and uploaded files. User changes made after filling are retained.

## Added

- First-install welcome with Upload Resume / Enter Details Manually; saved completion survives restart.
- Local PDF/DOCX extraction, text preview, multiple resumes, default choice, replace/delete.
- Review/edit candidates, missing-value hints, Confirm & Save Profile and explicit overwrite confirmation.
- Categorized profile, custom questions, multiple education and experience records.
- Shared Chrome metadata and extension-origin IndexedDB document storage, versioned migration.
- Side panel detected/successful/missing/review/error counts, selected profile/resume, rescan and review controls.
- Explicitly confirmed resume attachment to supported real file inputs; never automatic.
- Ad-free local test form, including dynamic and protected controls.

## Previously verified Part 1 baseline (0.2.0)

Real headless Chromium loaded the compiled unpacked extension, not a simulated Chrome API.
The browser test saved real Chrome data and exercised native page inputs and the actual bundled side panel.

- Welcome → manual profile → save → reload: completed welcome did not repeat.
- Initial form pass: 23 successful fields; name parts, national phone, address, date, salary/location separation,
  gender radio, multiple skills, native multi-select, dependent state and searchable combobox were checked by their DOM values.
- Dynamic Notice Period was detected; one floating button, not duplicate buttons.
- ARIA unknown question was approved, stored and reused on the next fill.
- Prefilled company, hidden/disabled inputs, password, OTP and legal consent remained untouched.
- Undo restored text and grouped choices; uploaded file undo cleared the attachment.
- Actual DOCX and PDF files were read; extracted email/name/skills were checked. New resume did not change the profile before confirmation.
- Declined overwrite retained the prior profile; approved overwrite saved reviewed values.
- Multiple resumes, default selection, replacement and deletion were exercised.
- IndexedDB contained real document bytes. Actual browser close/reopen preserved profile/resume and onboarding completion.
- Explicitly approved resume attachment reached a genuine HTML file input.
- An HTML salary maximum rejected the attempted value: the panel displayed one validation error and excluded that write from success.
- Localhost web dashboard read the same profile through the extension bridge.
- Local submission counter stayed at zero during filling/upload.
- Unit tests cover matching, credential protection, migration, conservative extraction and partially unmatched options.

## Important limitations / untested paths

See README for the full scope. Google Forms itself, production React/Angular/Vue websites and every custom
widget were not tested. Div-only widgets, iframe fields, closed shadow DOM, OCR, original-layout resume preview,
slow dependent-option loading, remote-server validation and arbitrary country/site phone formats remain limitations.
Resume parsing is conservative: explicit values and recognizable sections are extracted; ambiguous information
stays blank for review. Recognized experience/education entries are now structured automatically; ambiguous details stay blank for review.
Native Chrome panel opening is preserved from Phase 1; this revision's automated flow exercised its bundled
panel in a tab using the real target-tab message channel rather than automating Chrome's side-panel chrome.

## Installation / self-test

Unzip → chrome://extensions → Developer mode → Load unpacked → choose unzipped folder.
On update, reload the existing extension card (do not uninstall). Reload open websites.
Serve testing-form.html on localhost as described in README, save dummy details, fill, review, undo and
check that Submissions remains 0. Source build: bun install; bun run build:extension.

## Remaining publishing dependency

Published website address is not yet available. Add that exact address to the bridge allowlist after publication
and rebuild. The bundled extension dashboard works independently of publishing.

Part 2 was not started. No paid AI or advanced self-learning was added.

## 0.2.1 actual checks and remaining limits

- 32 unit tests passed: local parsing, exact validators, missing/unsupported results, past jobs not treated as current.
- The supplied user PDF was read by bundled PDF.js inside the actual unpacked Chromium extension. Title, complete technical skill categories, bare portfolio URL, LinkedIn/GitHub paths, Indore/Madhya Pradesh, two education records, two experience records and both full project descriptions were checked. Salary, DOB and other absent facts stayed empty.
- All ten HTTP lab forms were filled/checked with actual extension messages and real DOM values. Supported fields validated PASS; empty resume/unknown answers and unsupported colour controls did not fake success. Unknown answers were subsequently approved in the side panel and validated. Multi-step rescan/fill and reset were exercised.
- Development watcher rebuilt the same folder; runtime reload closed the dashboard. Reopening in the headless environment needed a browser restart. Same extension ID, profile, resume metadata, memory, onboarding and IndexedDB bytes survived. Manual Reload remains the fallback.
- Prior Part 1 baseline regression was repeated through onboarding, protected inputs/consent, undo, real PDF/DOCX review, resume attachment, replace/default/delete and browser restart.
- Local web Testing Lab was also exercised as an installed-extension page.

Not a guarantee for every resume layout: scanned PDFs, ambiguous unlabelled facts, unusual multi-column order and proprietary form widgets remain limits. The supplied PDF produced 16 nonempty profile fields out of 28 (57% rounded); this denominator includes facts not in the resume. It is not extraction accuracy. Structured records are counted separately. No user profile facts were embedded in the shipped source or fixture data.

Part 2 remains deferred. Publishing still needs the exact published dashboard origin allowlisted.
