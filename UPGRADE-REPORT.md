# ashish fill — Gemini upgrade 0.3.0

## Scope

The existing dashboard, branding, colors, typography and animation theme were preserved. This is a real Manifest V3 extension with an optional Google Gemini integration, not a simulated form filler. No OpenAI service was added. Profiles, learned answers, resume metadata and onboarding remain in Chrome local storage; document bytes remain in extension-origin IndexedDB.

## Fixed behavior and causes

- Phone formatting previously ignored lowercase ISO country codes and website digit patterns. Formatting now selects a valid international or national representation that fits the website pattern and maximum length, never truncating a number. Unsupported/invalid numbers remain for review.
- PDF text previously added a space after every text item, which could split one word into fragments. Extraction now uses glyph positions and line boundaries to join contiguous fragments while preserving real word gaps. The supplied PDF was tested locally with the bundled PDF.js worker: name, complete skills, portfolio, two education records, two experience records and project descriptions passed. Missing personal facts remain empty.
- Radio, checkbox, dropdown and searchable-option matching share case-insensitive whitespace normalization without deleting meaningful punctuation: C++ cannot match C#. Existing answers and legal-consent choices are preserved. Partial unsupported multiselect matches still need review.
- Multi-step observation previously only changed the floating button and did not fill the next step. After a user starts autofill, newly visible saved-data fields are filled automatically. A fill-in-progress guard prevents concurrent fills; existing values are never overwritten. The user alone clicks Next. Undo or a native form reset stops continuation.
- Resume file uploads now update the successful-field counter only after the browser accepts the file. Re-uploading an occupied file control remains blocked. Resume metadata records profile-review completion separately from file storage; old resumes without this metadata honestly show review pending.
- Oversized local and manually approved answers remain for review rather than being counted as successful. Unknown-field answers are learned only after successful application and approval.
- Testing Lab comparison ignores case, whitespace and checkbox order and recognizes equivalent Indian national/international phone formats. Hidden-step fields are excluded. Result tables have fixed columns and wrapping. Reset stops continuation before rebuilding the inputs.
- Gemini settings initially waited for asynchronous Chrome writes before updating controlled checkboxes. They now show the requested state immediately and persist it; a focused unit test covers this behavior.

## Gemini implementation

Three selectable modes: Local, Gemini AI, and Hybrid. Hybrid is the default; AI starts disabled until the user enables it. All modes preserve saved-data autofill. Hybrid resolves saved profile and exact approved answers first, then requests a batch of missing-answer drafts with permission. A dedicated Draft missing answers with Gemini control also supports unknown-only forms.

The key is GEMINI_API_KEY in Lovable Cloud Secrets, never in browser code. This TanStack stack uses the authenticated `/api/gemini` server route instead of legacy Edge Functions. Every call verifies GEMINI_EXTENSION_TOKEN. The extension holds that separate access token in trusted Chrome session storage, not in the webpage bridge. Re-enter it after restarting Chrome. No account/sign-in system was added for the local extension.

Connection testing discovers Google Gemini models without sending personal data. The verified initial model is gemini-2.5-flash; the model field offers discovered Google models. Requests use Google's documented REST API and structured JSON responses. There are no mocked inference responses or automatic inference retries.

Personal-data requests require active-billing confirmation and a per-request permission dialog. Google's unpaid-service terms prohibit submitting personal information: https://ai.google.dev/gemini-api/terms. Suspicious secret-bearing context lines and banking-number patterns are redacted; password, OTP, banking, file-upload and consent fields are excluded from AI questions. Do not place secrets in resumes or job descriptions.

Answer drafts must include an evidence quote found in the supplied context and fit the available options and character limit. Duplicate/missing IDs and invalid drafts are discarded. Nothing is filled until the user edits/reviews and approves each answer. Drafts cannot carry over to a different tab/form. Exact learned questions reuse locally; Gemini may consider differently worded learned questions, but these drafts still need review. Grounded evidence is a safeguard, not a guarantee that every generated claim is correct.

Resume AI parsing creates a structured profile draft. It never replaces the saved profile without Confirm & Save Profile. Repeated education/experience record splitting remains local; Gemini extracts full profile descriptions. A failed AI parse offers local extraction. A failed answer request preserves local fills and manual entry.

## Actual verification

- Typechecking: platform build entries reported build OK after changes.
- Unit tests: 44 tests in six files passed.
- Chromium extension regression: all nine groups passed, covering onboarding/storage, real inputs and choices, dynamic fields, manual/consent protection, approved answers and undo, PDF/DOCX import, IndexedDB persistence, explicit file upload, default/replacement/deletion, rejected website values, browser restart and the web-dashboard bridge.
- Ten Testing Lab forms: all ten were exercised with the real extension and explicit synthetic expectations. Supported provided values passed. The deliberate unsupported color widget remained UNSUPPORTED. Missing resume bytes or unknown answers remained NOT FILLED until explicitly supplied. Unknown-answer approval and subsequent validation passed. Next Step filled automatically without another Autofill click. Reset and hidden-field behavior were checked.
- Actual user PDF: local PDF.js extraction passed the expectations above. The real personal PDF was NOT sent to Google during these tests.
- Live Google connection: authenticated model discovery succeeded; gemini-2.5-flash was available. Unauthenticated requests returned 401; personal-data requests without permission returned 403.
- Real Gemini browser tests used synthetic test data only: default Hybrid and settings persistence, live model discovery, no request after declined permission, live drafted answer left the form untouched until approval, edited approval, empty unsupported personal preference, local learned-answer reuse, real structured DOCX parsing still awaiting profile review, and unavailable-model failure preserving local fills all passed.
- Compact side panel: 400px viewport checked without horizontal overflow; review controls and the original teal design remained usable.
- Same-folder development reload passed: same extension ID, profile/resumes/memory/onboarding and IndexedDB bytes preserved after rebuild, runtime reload and browser restart.
- The final ZIP is inspected for Manifest V3 version 0.3.0, required scripts/pages and the upgrade report; the dashboard download is checked separately.

## Changed files

| Area | Files |
| --- | --- |
| Shared rules/storage | src/lib/autofill-core.ts |
| PDF extraction | src/lib/pdf-text.ts (new), src/lib/resume-files.ts |
| Gemini contracts and safeguards | src/lib/gemini-core.ts (new) |
| Gemini extension client | src/lib/gemini-client.ts (new) |
| Google server integration | src/lib/gemini.server.ts (new), src/routes/api/gemini.ts (new) |
| Settings and reviewed imports | src/components/GeminiSettings.tsx (new), src/components/Dashboard.tsx, src/components/ResumeManager.tsx |
| Real website filling and review | src/extension/content.ts, src/extension/sidepanel.tsx |
| Testing Lab | src/lib/testing-core.ts, src/extension/testing-lab.ts, public/testing-lab.html, regenerated public/testing-lab.js |
| Chrome package | extension/manifest.json, scripts/build-extension.mjs, refreshed public/ashish-fill-extension.zip |
| Unit coverage | src/test/gemini-upgrade.test.ts (new), src/test/gemini-settings.test.tsx (new) |
| Browser checks | scripts/test-extension.py, scripts/test-testing-lab.py, scripts/test-gemini.py (new), scripts/test-gemini-api.py (new) |
| Documentation/tracking | extension/README.md, extension/UPGRADE-REPORT.md (new), DEVELOPMENT.md, AGENTS.md, roadmap.md |
| Platform-generated setup | Cloud public configuration, Cloud integration helpers/auth attacher, generated route tree; managed by Lovable, not hand-edited |

## Installation and operation

1. Keep the exact same existing unpacked folder and extension installation. Do not uninstall.
2. From source: `bun install`, then `bun run build:extension --out-dir /absolute/path/to/existing/unpacked-folder`. Or copy the extracted upgraded ZIP contents into that SAME folder.
3. In chrome://extensions, use Reload on the existing extension card, reopen its dashboard, and refresh website tabs.
4. For verified Gemini access, run the existing web app on localhost:8080 and select Local development in extension Settings. Save the extension access token, test connection, choose an available Gemini model, enable AI and confirm an active billed Google API project. Never enter the Google API key in the extension.
5. Local autofill works independently of Gemini. When AI is enabled, inspect every draft and its evidence before Save & fill or Confirm & Save Profile.

## Remaining issues and boundaries

- The hosted Lovable preview rejects extension preflight connections (HTTP 401). Hosted standalone Gemini use is NOT verified and needs publishing, the exact published address added to the narrow allowlist, and a rebuild. Localhost Gemini was verified end to end. The default endpoint is localhost to avoid suggesting the gated preview works. For the hosted version, publishing is required before the exact published origin can be added; the existing dashboard bridge remains narrowly allowlisted.
- The extension ZIP does not contain or run the server. Hosted access is pending; local Gemini requires the source web app running with GEMINI_API_KEY and GEMINI_EXTENSION_TOKEN securely provided to that server process. Cloud Secrets do not travel in downloaded source.
- Chrome session-token storage intentionally does not persist across browser restarts; profile/resume/learning storage does.
- Scanned/image-only PDFs, corrupted word encodings and ambiguous unlabelled facts still require manual correction. Geometry-based reconstruction is not OCR and cannot reliably recover every damaged source.
- Cross-origin iframes and proprietary non-native widgets are not universally supported. Website validation can reject a valid saved fact; such fields remain errors/review items rather than false successes.
- Gemini drafts can be wrong despite schema and evidence checks. No guarantees of universal form compatibility or generated factual correctness are made. The user always reviews, clicks Next, approves uploads/consent themselves, and submits.
- No actual user Chrome profile, external job-application submission, published deployment, or real-person Gemini resume request was tested.
