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
	[...[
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
	}))];
	[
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
	][0].origin;
	var EXTENSION_SOURCE = "ashish-fill-extension";
	Object.values(STORAGE_KEYS);
	//#endregion
	//#region src/extension/bridge.ts
	var keys = Object.values(STORAGE_KEYS);
	var post = (message) => window.postMessage({
		source: EXTENSION_SOURCE,
		...message
	}, window.location.origin);
	window.addEventListener("message", (event) => {
		if (event.source !== window || event.origin !== window.location.origin) return;
		const data = event.data;
		if (!data || data.source !== "ashish-fill-dashboard" || !data.id) return;
		const id = data.id;
		(async () => {
			try {
				if (data.action === "ping") post({
					id,
					result: { ok: true }
				});
				else if (data.action === "get") post({
					id,
					result: await chrome.storage.local.get(keys)
				});
				else if (data.action === "openGemini") {
					await chrome.runtime.sendMessage({ type: "AF_OPEN_GEMINI" });
					post({
						id,
						result: { ok: true }
					});
				} else if (data.action === "document") {
					const result = await chrome.runtime.sendMessage({
						type: "AF_DOCUMENT",
						...data.payload
					});
					post({
						id,
						result
					});
				} else if (data.action === "set") {
					const allowed = {};
					for (const key of keys) if (data.payload && key in data.payload) allowed[key] = data.payload[key];
					await chrome.storage.local.set(allowed);
					post({
						id,
						result: { ok: true }
					});
				}
			} catch {}
		})();
	});
	try {
		chrome.storage.onChanged.addListener((_changes, area) => {
			if (area === "local") post({ event: "changed" });
		});
		post({ event: "ready" });
	} catch {}
	//#endregion
})();
