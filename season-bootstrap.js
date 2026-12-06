(() => {
 const { key, legacy, style, snow } = document.currentScript.dataset;
	const seasonCalendar = "sr420o.4nvuc.4u2fo.4q8c0.4k70o.4nvuc.4u2e0.4q870.4k6u0.4nvh0.4u2rc.4q8c0.4k6qo.4nvkc.4u330.4q820";
	const southernTimeZones = "^(?:Australia/[^/]+|Antarctica/[^/]+|Africa/(?:Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Mbabane|Maseru)|Pacific/(?:Auckland|Chatham|Fiji|Tongatapu|Apia|Pago_Pago|Guadalcanal|Noumea|Port_Moresby|Tahiti|Easter)|Indian/(?:Mauritius|Reunion|Mayotte|Kerguelen)|America/(?:Argentina/[^/]+|Santiago|Punta_Arenas|Montevideo|Asuncion|Sao_Paulo|Maceio|Bahia|Belem|Fortaleza|Recife|Araguaina|Campo_Grande|Cuiaba|Eirunepe|Manaus|Noronha|Porto_Velho|Rio_Branco|La_Paz|Lima|Cordoba|Jujuy|Catamarca|Mendoza|Rio_Gallegos|Salta|San_Juan|San_Luis|Tucuman|Ushuaia))$";
	const root = document.documentElement;
	let savedSeason, savedMode, savedSeasonUntil, savedHemisphere;
	try {
		root.dataset.readingFont = localStorage.getItem("mete0r:reading-font:v1") || "display";
		root.toggleAttribute("data-music-player-hidden", localStorage.getItem("mete0r:music-player-visible:v1") === "hidden");
		savedSeason = localStorage.getItem("mete0r:season:v1");
		savedMode = localStorage.getItem("mete0r:season-mode:v1");
		savedSeasonUntil = localStorage.getItem("mete0r:season-until:v1");
		savedHemisphere = localStorage.getItem("mete0r:season-hemisphere:v1");
		const saved = localStorage.getItem(key);
		root.dataset.snow = localStorage.getItem(snow) ?? 50;
		if (saved === "default" || saved === "simple") root.dataset.appearance = saved;
		else if (saved === null && localStorage.getItem(legacy) === "enabled") {
			root.dataset.appearance = "simple";
			localStorage.setItem(key, "simple");
		}
	} catch { /* The document default works without storage. */ }
	if (root.dataset.appearance === "simple") {
		root.removeAttribute("data-season");
	} else {
		const seasons = ["spring", "summer", "autumn", "winter"];
		const packed = seasonCalendar.split(".").map((value) => Number.parseInt(value, 36));
		const boundaries = packed.reduce((result, value, index) => {
			result.push(index === 0 ? value : result[index - 1] + value);
			return result;
		}, []);
		const now = Date.now();
		// Published four-start instants; outside the table, approximate 00:00 UTC+8.
		const approximate = (year) => [Date.UTC(year, 1, 4, -8), Date.UTC(year, 4, 5, -8), Date.UTC(year, 7, 7, -8), Date.UTC(year, 10, 7, -8)];
		const firstYear = new Date(boundaries[0] * 1000).getUTCFullYear();
		const yearBoundaries = (year) => {
			const offset = (year - firstYear) * seasons.length;
			return offset >= 0 && offset < boundaries.length
				? boundaries.slice(offset, offset + seasons.length).map((time) => time * 1000)
				: approximate(year);
		};
		const year = new Date(now + 8 * 60 * 60 * 1000).getUTCFullYear();
		const nextBoundary = () => {
			return [...yearBoundaries(year), ...yearBoundaries(year + 1)].find((time) => time > now);
		};
		const northSeason = () => {
			let current = "winter";
			[...yearBoundaries(year - 1), ...yearBoundaries(year)].some((time, index) => {
				if (time > now) return true;
				current = seasons[index % seasons.length];
				return false;
			});
			return current;
		};
		const south = savedHemisphere === "south" || (savedHemisphere !== "north" && new RegExp(southernTimeZones).test(Intl.DateTimeFormat().resolvedOptions().timeZone));
		let season = northSeason();
		if (south) season = ({ spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" })[season];
		const storedExpiry = savedSeasonUntil === null ? Number.NaN : Number(savedSeasonUntil);
		if (savedMode === "manual" && seasons.includes(savedSeason)) {
			const expiry = Number.isFinite(storedExpiry) && storedExpiry > 0 ? storedExpiry : nextBoundary();
			if (expiry > now) {
				season = savedSeason;
				if (!(Number.isFinite(storedExpiry) && storedExpiry > 0)) {
					try { localStorage.setItem("mete0r:season-until:v1", String(expiry)); } catch { /* Storage is optional. */ }
				}
			} else {
				try {
					localStorage.removeItem("mete0r:season:v1");
					localStorage.removeItem("mete0r:season-until:v1");
					localStorage.setItem("mete0r:season-mode:v1", "auto");
				} catch { /* The calculated season remains active in memory. */ }
			}
		}
		root.dataset.season = season;
	}
	if (root.dataset.appearance !== "simple") return;
	const link = document.createElement("link");
	link.id = "simple-appearance-style";
	link.rel = "stylesheet";
	link.href = style;
	link.setAttribute("blocking", "render");
	link.addEventListener("error", () => {
		link.remove();
		root.dataset.appearance = "default";
		window.dispatchEvent(new CustomEvent("astroblog:appearance-change", { detail: { simple: false } }));
	}, { once: true });
	document.head.append(link);
})();
