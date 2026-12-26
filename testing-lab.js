(function() {
	//#region src/lib/autofill-core.ts
	var STORAGE_KEYS = {
		profile: "af_profile",
		memory: "af_memory",
		history: "af_history",
		stats: "af_stats",
		settings: "af_settings",
		resumes: "af_resumes",
		records: "af_records",
		onboarding: "af_onboarding",
		schema: "af_schema",
		ai: "af_ai"
	};
	var PROFILE_FIELDS = [
		{
			key: "fullName",
			label: "Full name",
			placeholder: "Enter your full name"
		},
		{
			key: "email",
			label: "Email address",
			placeholder: "you@example.com"
		},
		{
			key: "phone",
			label: "Phone number",
			placeholder: "+00 00000 00000"
		},
		{
			key: "city",
			label: "City",
			placeholder: "Your city"
		},
		{
			key: "jobTitle",
			label: "Current job title",
			placeholder: "Your job title"
		},
		{
			key: "website",
			label: "Portfolio website",
			placeholder: "https://yourportfolio.com"
		},
		{
			key: "company",
			label: "Current company",
			placeholder: "Where you work"
		},
		{
			key: "address",
			label: "Street address",
			placeholder: "House, street, area"
		},
		{
			key: "state",
			label: "State / Province",
			placeholder: "Your state"
		},
		{
			key: "postalCode",
			label: "Postal code",
			placeholder: "PIN / ZIP code"
		},
		{
			key: "country",
			label: "Country",
			placeholder: "Your country"
		},
		{
			key: "linkedin",
			label: "LinkedIn profile",
			placeholder: "https://linkedin.com/in/…"
		},
		{
			key: "github",
			label: "GitHub profile",
			placeholder: "https://github.com/…"
		},
		...[
			["firstName", "First name"],
			["middleName", "Middle name"],
			["lastName", "Last name"],
			["dateOfBirth", "Date of birth"],
			["gender", "Gender"],
			["preferredLocation", "Preferred location"],
			["relocation", "Relocation"],
			["currentSalary", "Current salary"],
			["expectedSalary", "Expected salary"],
			["noticePeriod", "Notice period"],
			["skills", "Technical skills"],
			["education", "Education"],
			["experience", "Work experience"],
			["projects", "Projects"],
			["certifications", "Certifications"]
		].map(([key, label]) => ({
			key,
			label,
			placeholder: label
		}))
	];
	var emptyProfile = {
		fullName: "",
		firstName: "",
		middleName: "",
		lastName: "",
		dateOfBirth: "",
		gender: "",
		preferredLocation: "",
		relocation: "",
		currentSalary: "",
		expectedSalary: "",
		noticePeriod: "",
		skills: "",
		education: "",
		experience: "",
		projects: "",
		certifications: "",
		email: "",
		phone: "",
		address: "",
		city: "",
		state: "",
		postalCode: "",
		country: "",
		jobTitle: "",
		company: "",
		linkedin: "",
		github: "",
		website: ""
	};
	/** Addresses the extension may send Gemini requests to. The hosted ones are stable across renames. */
	var GEMINI_ENDPOINTS = [
		{
			origin: "https://project--e64aceec-a60c-49c8-b1cb-45d3336dc319-dev.lovable.app",
			label: "Lovable hosted preview (recommended)"
		},
		{
			origin: "https://project--e64aceec-a60c-49c8-b1cb-45d3336dc319.lovable.app",
			label: "Published app (after publishing)"
		},
		{
			origin: "http://localhost:8080",
			label: "Local development"
		}
	];
	var defaultAI = {
		mode: "hybrid",
		enabled: false,
		model: "gemini-2.5-flash",
		paidAccount: false,
		endpoint: GEMINI_ENDPOINTS[0].origin
	};
	var isRecord = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
	var text = (value) => typeof value === "string" ? value : "";
	var count = (value) => typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
	/** Turns whatever is in storage into well-formed data, so a bad value never breaks a screen. */
	function normalizeData(raw) {
		const storedProfile = raw[STORAGE_KEYS.profile];
		const profile = { ...emptyProfile };
		if (isRecord(storedProfile)) for (const { key } of PROFILE_FIELDS) profile[key] = text(storedProfile[key]);
		const storedMemory = raw[STORAGE_KEYS.memory];
		const memory = Array.isArray(storedMemory) ? storedMemory.filter(isRecord).flatMap((item) => {
			const key = text(item["key"]);
			const answer = text(item["answer"]);
			if (!key || !answer) return [];
			return [{
				id: text(item["id"]) || key,
				key,
				question: text(item["question"]) || key,
				answer,
				usedCount: count(item["usedCount"]),
				savedAt: count(item["savedAt"])
			}];
		}) : [];
		const storedHistory = raw[STORAGE_KEYS.history];
		const history = Array.isArray(storedHistory) ? storedHistory.filter(isRecord).flatMap((item) => {
			const host = text(item["host"]);
			if (!host) return [];
			return [{
				id: text(item["id"]) || `${host}-${count(item["at"])}`,
				host,
				title: text(item["title"]),
				filled: count(item["filled"]),
				needInput: count(item["needInput"]),
				at: count(item["at"])
			}];
		}) : [];
		const storedStats = raw[STORAGE_KEYS.stats];
		const stats = isRecord(storedStats) ? {
			formsFilled: count(storedStats["formsFilled"]),
			fieldsFilled: count(storedStats["fieldsFilled"])
		} : {
			formsFilled: 0,
			fieldsFilled: 0
		};
		const storedSettings = raw[STORAGE_KEYS.settings];
		const settings = isRecord(storedSettings) ? {
			rememberAnswers: storedSettings["rememberAnswers"] !== false,
			showButton: storedSettings["showButton"] !== false
		} : {
			rememberAnswers: true,
			showButton: true
		};
		const list = (v) => Array.isArray(v) ? v.filter(isRecord) : [];
		const resumes = list(raw[STORAGE_KEYS.resumes]).filter((r) => text(r["id"]) && text(r["name"])).map((r) => ({
			id: text(r["id"]),
			name: text(r["name"]),
			type: text(r["type"]),
			size: count(r["size"]),
			text: text(r["text"]),
			savedAt: count(r["savedAt"]),
			isDefault: r["isDefault"] === true,
			...count(r["reviewedAt"]) ? { reviewedAt: count(r["reviewedAt"]) } : {}
		}));
		const rec = isRecord(raw[STORAGE_KEYS.records]) ? raw[STORAGE_KEYS.records] : {};
		const records = {
			custom: list(rec["custom"]).map((r) => ({
				id: text(r["id"]),
				question: text(r["question"]),
				answer: text(r["answer"])
			})),
			education: list(rec["education"]).map((r) => ({
				id: text(r["id"]),
				institution: text(r["institution"]),
				qualification: text(r["qualification"]),
				dates: text(r["dates"])
			})),
			experience: list(rec["experience"]).map((r) => ({
				id: text(r["id"]),
				company: text(r["company"]),
				role: text(r["role"]),
				dates: text(r["dates"])
			}))
		};
		const storedAI = raw[STORAGE_KEYS.ai];
		const ai = isRecord(storedAI) ? storedAI : {};
		const savedEndpoint = text(ai["endpoint"]);
		const endpoint = count(raw[STORAGE_KEYS.schema]) >= 3 && GEMINI_ENDPOINTS.some((item) => item.origin === savedEndpoint) ? savedEndpoint : defaultAI.endpoint;
		return {
			ai: {
				mode: ai["mode"] === "local" || ai["mode"] === "gemini" ? ai["mode"] : "hybrid",
				enabled: ai["enabled"] === true,
				model: text(ai["model"]) || defaultAI.model,
				paidAccount: ai["paidAccount"] === true,
				endpoint
			},
			profile,
			memory,
			history,
			stats,
			settings,
			resumes,
			records,
			onboarding: raw[STORAGE_KEYS.onboarding] === true || raw[STORAGE_KEYS.onboarding] === void 0 && Object.values(profile).some(Boolean),
			schema: 3
		};
	}
	/** The dropdown option that means the same as a saved value, or "" when none does. */
	function normalizeChoice(value) {
		return value.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
	}
	/**
	* A saved multi-line value as it fits a one-line box. Browsers delete line breaks from a text
	* input, which glues the last word of a line to the first word of the next.
	*/
	function singleLine(value) {
		if (!/[\r\n]/.test(value)) return value;
		const lines = value.split(/\r?\n/).map((line) => line.replace(/^(?:[•●▪◦*·–-]\s+)+/, "").replace(/\s+/g, " ").trim()).filter(Boolean);
		const separator = lines.some((line) => /[,:]/.test(line)) ? "; " : ", ";
		return lines.reduce((out, line) => !out ? line : /[,;:]$/.test(out) ? `${out} ${line}` : out + separator + line, "");
	}
	/**
	* The options of a tick-box group that a saved list mentions, e.g. the listed skills among
	* "Languages: JavaScript (ES6+), Python". Options the saved list does not name stay unticked.
	*/
	function matchChoices(options, value) {
		const mentioned = /* @__PURE__ */ new Set();
		const add = (piece) => {
			const exact = normalizeChoice(piece);
			if (!exact) return;
			mentioned.add(exact);
			mentioned.add(exact.replace(/[.\s-]/g, ""));
		};
		for (const source of [value, value.replace(/[()[\]]/g, ",")]) for (const piece of source.split(/[;,\n|•●▪◦·]+/)) {
			const item = piece.replace(/^[^:]{1,40}:\s*/, "");
			add(piece);
			add(item);
			for (const part of item.split(/\s*\/\s*|\s+&\s+|\s+and\s+/i)) add(part);
		}
		return options.filter((option) => {
			const exact = normalizeChoice(option);
			return !!exact && (mentioned.has(exact) || mentioned.has(exact.replace(/[.\s-]/g, "")));
		});
	}
	//#endregion
	//#region src/lib/testing-core.ts
	var testProfile = {
		...emptyProfile,
		fullName: "Test User Example",
		firstName: "Test",
		middleName: "User",
		lastName: "Example",
		email: "test@example.invalid",
		phone: "+919876543210",
		dateOfBirth: "1995-01-01",
		gender: "Male",
		jobTitle: "Software Engineer",
		company: "Test Company",
		skills: "JavaScript; Python",
		education: "BSc Computer Science",
		experience: "2 years",
		address: "10 Test Street",
		city: "Indore",
		state: "Madhya Pradesh",
		country: "India",
		postalCode: "452001",
		noticePeriod: "30 days",
		website: "https://example.invalid",
		expectedSalary: "70000"
	};
	var testForms = [
		{
			name: "Personal Information Form",
			fields: [
				{
					key: "firstName",
					label: "First Name"
				},
				{
					key: "middleName",
					label: "Middle Name"
				},
				{
					key: "lastName",
					label: "Last Name"
				},
				{
					key: "email",
					label: "Email Address",
					type: "email"
				},
				{
					key: "phone",
					label: "Phone Number",
					type: "tel"
				}
			]
		},
		{
			name: "Professional Information Form",
			fields: [
				{
					key: "jobTitle",
					label: "Current Job Title"
				},
				{
					key: "company",
					label: "Current Company"
				},
				{
					key: "skills",
					label: "Technical Skills"
				},
				{
					key: "experience",
					label: "Work Experience"
				}
			]
		},
		{
			name: "Education Form",
			fields: [{
				key: "education",
				label: "Education"
			}]
		},
		{
			name: "Address Form",
			fields: [
				{
					key: "address",
					label: "Street Address"
				},
				{
					key: "city",
					label: "City"
				},
				{
					key: "state",
					label: "State"
				},
				{
					key: "country",
					label: "Country"
				},
				{
					key: "postalCode",
					label: "Postal Code"
				}
			]
		},
		{
			name: "Job Application Form",
			fields: [
				{
					key: "fullName",
					label: "Full Name"
				},
				{
					key: "email",
					label: "Email Address",
					type: "email"
				},
				{
					key: "jobTitle",
					label: "Current Job Title"
				},
				{
					key: "skills",
					label: "Technical Skills"
				},
				{
					key: "noticePeriod",
					label: "Notice Period"
				},
				{
					key: "expectedSalary",
					label: "Expected Salary"
				}
			]
		},
		{
			name: "Radio Button & Checkbox Form",
			fields: [{
				key: "gender",
				label: "Gender",
				type: "radio",
				options: [
					"Male",
					"Female",
					"Other"
				]
			}, {
				key: "skills",
				label: "Technical Skills",
				type: "checkbox",
				options: [
					"JavaScript",
					"Python",
					"Rust"
				]
			}]
		},
		{
			name: "Dropdown & Date Picker Form",
			fields: [
				{
					key: "country",
					label: "Country",
					type: "select",
					options: [
						"India",
						"Nepal",
						"United States"
					]
				},
				{
					key: "dateOfBirth",
					label: "Date of Birth",
					type: "date"
				},
				{
					key: "unsupported",
					label: "Unsupported colour widget",
					type: "color"
				}
			]
		},
		{
			name: "Resume Upload Form",
			fields: [{
				key: "fullName",
				label: "Full Name"
			}, {
				key: "resume",
				label: "Upload Resume",
				type: "file"
			}]
		},
		{
			name: "Unknown Questions Form",
			fields: [{
				key: "unknown",
				label: "What motivates you?"
			}, {
				key: "unknown",
				label: "Favourite colour?"
			}]
		},
		{
			name: "Multi-Step Form",
			fields: [
				{
					key: "fullName",
					label: "Full Name"
				},
				{
					key: "email",
					label: "Email Address",
					type: "email"
				},
				{
					key: "city",
					label: "City"
				},
				{
					key: "jobTitle",
					label: "Current Job Title"
				}
			]
		}
	];
	/** What a saved value should look like in this kind of field: named options, or one line. */
	function expectedForField(field, saved) {
		if (saved === void 0) return void 0;
		if (field.options && field.type === "checkbox") return matchChoices(field.options, saved).join("; ");
		return field.options ? saved : singleLine(saved);
	}
	function validateTestValue(actual, expected, supported = true) {
		if (!supported) return "UNSUPPORTED";
		if (!actual.trim()) return "NOT FILLED";
		if (expected === void 0) return "FAIL";
		const normalize = (v) => v.trim().toLowerCase().replace(/\s+/g, " ").split(/\s*;\s*/).sort().join(";");
		if (/^\+?[\d ()-]{10,}$/.test(actual) && /^\+?[\d ()-]{10,}$/.test(expected)) {
			const a = actual.replace(/\D/g, ""), e = expected.replace(/\D/g, "");
			if (a === e || a.length === 10 && e === "91" + a || e.length === 10 && a === "91" + e) return "PASS";
		}
		return normalize(actual) === normalize(expected) ? "PASS" : "FAIL";
	}
	//#endregion
	//#region src/lib/autofill-store.ts
	var PAGE_SOURCE = "ashish-fill-dashboard";
	var keys = Object.values(STORAGE_KEYS);
	function hasChromeStorage() {
		return typeof chrome !== "undefined" && Boolean(chrome.storage?.local);
	}
	var nextRequest = 0;
	function bridgeRequest(action, payload, timeout = 1500) {
		return new Promise((resolve, reject) => {
			const id = `${Date.now()}-${nextRequest++}`;
			const timer = window.setTimeout(() => {
				window.removeEventListener("message", onMessage);
				reject(/* @__PURE__ */ new Error("The extension did not answer"));
			}, timeout);
			function onMessage(event) {
				if (event.source !== window || event.origin !== window.location.origin) return;
				const data = event.data;
				if (!data || data.source !== "ashish-fill-extension" || data.id !== id) return;
				window.clearTimeout(timer);
				window.removeEventListener("message", onMessage);
				resolve(data.result ?? {});
			}
			window.addEventListener("message", onMessage);
			window.postMessage({
				source: PAGE_SOURCE,
				id,
				action,
				payload
			}, window.location.origin);
		});
	}
	async function detectMode() {
		if (hasChromeStorage()) return "extension";
		for (const timeout of [
			250,
			500,
			900
		]) try {
			await bridgeRequest("ping", void 0, timeout);
			return "bridge";
		} catch {}
		return "disconnected";
	}
	async function readData(mode) {
		if (mode === "extension") return normalizeData(await chrome.storage.local.get(keys));
		if (mode === "bridge") return normalizeData(await bridgeRequest("get"));
		return normalizeData({});
	}
	//#endregion
	//#region src/extension/testing-lab.ts
	var element = (id) => document.getElementById(id);
	var index = Math.min(testForms.length - 1, Math.max(0, Number(new URLSearchParams(location.search).get("form")) || 0));
	var definition = testForms[index];
	var expectations = {};
	var step = 0;
	var errors = [];
	var form = element("test-form");
	form.addEventListener("submit", (e) => e.preventDefault());
	element("form-title").textContent = definition.name;
	var nav = element("test-nav");
	testForms.forEach((item, i) => {
		const a = document.createElement("a");
		a.href = `?form=${i}`;
		a.textContent = item.name;
		nav.append(a);
	});
	function render() {
		form.replaceChildren();
		definition.fields.forEach((field, i) => {
			const container = document.createElement("fieldset");
			container.dataset["fieldIndex"] = String(i);
			if (index === 9) container.hidden = (i < 2 ? 0 : 1) !== step;
			if (field.options && (field.type === "radio" || field.type === "checkbox")) {
				const legend = document.createElement("legend");
				legend.textContent = field.label;
				container.append(legend);
				field.options.forEach((option) => {
					const label = document.createElement("label");
					const input = document.createElement("input");
					input.type = field.type;
					input.name = field.key;
					input.value = option;
					label.append(input, ` ${option}`);
					container.append(label);
				});
			} else {
				const label = document.createElement("label");
				label.textContent = field.label;
				const input = field.type === "select" ? document.createElement("select") : document.createElement("input");
				input.name = field.key;
				input.id = `field-${i}`;
				if (input instanceof HTMLInputElement) {
					input.type = field.type ?? "text";
					if (field.type === "file") input.accept = ".pdf,.docx";
				} else {
					const blank = document.createElement("option");
					blank.value = "";
					blank.textContent = "Choose…";
					input.append(blank);
					field.options?.forEach((option) => {
						const o = document.createElement("option");
						o.value = option;
						o.textContent = option;
						input.append(o);
					});
				}
				label.htmlFor = input.id;
				container.append(label, input);
			}
			form.append(container);
		});
		if (index === 5) {
			const label = document.createElement("label");
			const input = document.createElement("input");
			input.type = "checkbox";
			input.name = "consent";
			label.append(input, " I agree to terms and privacy policy");
			form.append(label);
		}
		if (index === 9) {
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = "Next Step";
			button.onclick = () => {
				step = 1;
				form.querySelectorAll("fieldset").forEach((f, i) => f.hidden = i < 2);
				button.remove();
			};
			form.append(button);
		}
	}
	render();
	function setExpected(values, message) {
		expectations = values;
		element("expected").value = JSON.stringify(values, null, 2);
		element("expectation-status").textContent = message;
	}
	element("fixture").onclick = () => setExpected(testProfile, "Dummy expectations selected. Save the dummy test profile from the dashboard to test the actual extension.");
	element("saved").onclick = () => {
		(async () => {
			const mode = await detectMode();
			if (mode === "disconnected") {
				element("expectation-status").textContent = "Extension not connected. Open this form on the allowed dashboard origin or paste expectations JSON.";
				return;
			}
			const data = await readData(mode);
			const values = { ...data.profile };
			for (const m of data.memory) values[m.question] = m.answer;
			setExpected(values, "Saved profile used as expectations only. No field was filled.");
		})().catch(() => {
			element("expectation-status").textContent = "Could not read the saved profile.";
		});
	};
	element("apply").onclick = () => {
		try {
			const raw = JSON.parse(element("expected").value);
			if (!raw || typeof raw !== "object" || Array.isArray(raw) || Object.values(raw).some((v) => typeof v !== "string")) throw new Error();
			setExpected(raw, "Expectations applied. Validation compares actual input values.");
		} catch {
			element("expectation-status").textContent = "Use a JSON object containing string values.";
		}
	};
	element("open").onclick = () => window.open(location.href, "_blank", "noopener");
	element("reset").onclick = () => {
		form.reset();
		step = 0;
		render();
		element("results").replaceChildren();
		element("error-list").hidden = true;
		element("validation-status").textContent = "Form reset. Not validated yet.";
		errors = [];
	};
	element("validate").onclick = () => {
		errors = [];
		const table = document.createElement("table");
		const head = table.createTHead().insertRow();
		for (const title of [
			"Field",
			"Expected",
			"Actual",
			"Result"
		]) {
			const th = document.createElement("th");
			th.textContent = title;
			head.append(th);
		}
		const body = table.createTBody();
		definition.fields.forEach((field, i) => {
			const scope = form.querySelector(`[data-field-index="${i}"]`);
			if (scope.hidden || scope.closest("[hidden]")) return;
			const inputs = [...scope.querySelectorAll("input,select")];
			const actual = field.type === "file" ? inputs[0].files?.[0]?.name ?? "" : field.type === "radio" || field.type === "checkbox" ? inputs.filter((n) => n.checked).map((n) => n.value).join("; ") : inputs[0]?.value ?? "";
			const expected = field.key === "resume" ? element("filename").value || void 0 : expectedForField(field, expectations[field.key === "unknown" ? field.label : field.key]);
			const status = validateTestValue(actual, expected, field.key !== "unsupported");
			const reason = status === "FAIL" && expected === void 0 ? "No expected answer configured" : status;
			const row = body.insertRow();
			row.className = status.replace(/ /g, "-");
			for (const value of [
				field.label,
				expected ?? "Not configured",
				actual || "Empty",
				reason === status ? status : `${status} — ${reason}`
			]) row.insertCell().textContent = value;
			if (status !== "PASS") errors.push(`${field.label}: ${reason}`);
		});
		if (index === 5 && form.querySelector("[name=\"consent\"]")?.checked) errors.push("Consent is checked: verify it was selected manually, never by autofill.");
		element("results").replaceChildren(table);
		element("validation-status").textContent = `Validated ${body.rows.length} visible fields from actual inputs. ${errors.length} issues to review.`;
		element("error-list").textContent = errors.join("\n") || "No validation errors.";
	};
	element("errors").onclick = () => {
		element("error-list").hidden = false;
		element("error-list").textContent = errors.join("\n") || "No errors recorded. Validate first if you have not run validation.";
	};
	//#endregion
})();
