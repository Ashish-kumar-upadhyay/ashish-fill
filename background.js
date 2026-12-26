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
	var emptyData = {
		ai: defaultAI,
		profile: emptyProfile,
		resumes: [],
		records: {
			custom: [],
			education: [],
			experience: []
		},
		onboarding: false,
		schema: 3,
		memory: [],
		history: [],
		stats: {
			formsFilled: 0,
			fieldsFilled: 0
		},
		settings: {
			rememberAnswers: true,
			showButton: true
		}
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
	/** The storage shape of a partial update: one storage key per changed part. */
	function toStorage(patch) {
		const out = {};
		for (const part of Object.keys(STORAGE_KEYS)) if (patch[part] !== void 0) out[STORAGE_KEYS[part]] = patch[part];
		if (patch.ai !== void 0) out[STORAGE_KEYS.schema] = 3;
		return out;
	}
	//#endregion
	//#region src/lib/document-vault.ts
	async function vault(action, id, bytes) {
		const db = await new Promise((resolve, reject) => {
			const request = indexedDB.open("ashish-fill-documents", 1);
			request.onupgradeneeded = () => request.result.createObjectStore("files");
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
		try {
			return await new Promise((resolve, reject) => {
				const tx = db.transaction("files", action === "get" ? "readonly" : "readwrite");
				const store = tx.objectStore("files");
				const request = action === "get" ? store.get(id) : action === "put" ? store.put(bytes ?? "", id) : store.delete(id);
				let result = "";
				request.onsuccess = () => {
					result = typeof request.result === "string" ? request.result : "";
				};
				tx.oncomplete = () => resolve(result);
				tx.onerror = () => reject(tx.error);
				tx.onabort = () => reject(tx.error);
			});
		} finally {
			db.close();
		}
	}
	//#endregion
	//#region src/extension/background.ts
	chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
	chrome.runtime.onInstalled.addListener((details) => {
		(async () => {
			const stored = await chrome.storage.local.get(Object.values(STORAGE_KEYS));
			await chrome.storage.local.set(toStorage(normalizeData(stored)));
			if (!stored[STORAGE_KEYS.settings]) await chrome.storage.local.set({ [STORAGE_KEYS.settings]: emptyData.settings });
			if (details.reason === "install") await chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html") });
		})();
	});
	chrome.runtime.onMessage.addListener((message, sender) => {
		if (message?.type !== "AF_OPEN_PANEL") return;
		const tabId = sender.tab?.id;
		if (tabId !== void 0) chrome.sidePanel.open({ tabId }).catch(() => {});
	});
	var DASHBOARD_ORIGINS = ["http://localhost:8080", "https://id-preview--e64aceec-a60c-49c8-b1cb-45d3336dc319.lovable.app"];
	var fromDashboard = (sender) => Boolean(sender.url && DASHBOARD_ORIGINS.includes(new URL(sender.url).origin));
	chrome.runtime.onMessage.addListener((message, sender) => {
		if (message?.type !== "AF_OPEN_GEMINI") return;
		if (!sender.url?.startsWith(chrome.runtime.getURL("")) && !fromDashboard(sender)) return;
		chrome.tabs.create({ url: chrome.runtime.getURL("dashboard.html#gemini") });
	});
	chrome.runtime.onMessage.addListener((message, sender, respond) => {
		if (message?.type !== "AF_DOCUMENT") return;
		const own = sender.url?.startsWith(chrome.runtime.getURL(""));
		const allowed = fromDashboard(sender);
		if (!own && !allowed) {
			respond({ ok: false });
			return;
		}
		if (![
			"get",
			"put",
			"delete"
		].includes(message.action) || typeof message.id !== "string" || message.bytes && (typeof message.bytes !== "string" || message.bytes.length > 7340032)) {
			respond({ ok: false });
			return;
		}
		vault(message.action, message.id, message.bytes).then((bytes) => respond({
			ok: true,
			bytes
		}), () => respond({ ok: false }));
		return true;
	});
	//#endregion
})();
