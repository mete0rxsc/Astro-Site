(() => {
 const { key, legacy, style, snow, seasonPreview } = document.currentScript.dataset;
	const seasonCalendar = "stezpo.4rqgc.4tfdo.4mexc.4ksjo.4rqbc.4tfkc.4mez0.4ks6c.4rqoo.4tg10.4meqo.4ks6c.4rqn0.4tfno.4mego.4ksjo.4rqoo.4tfzc.4mek0.4ksbc.4rqd0.4tg9c.4meu0.4ks1c.4rq80.4tgco.4meqo.4krt0.4rqqc.4tgjc.4mez0.4krrc.4rqd0.4tfzc.4mffo.4krzo.4rpt0.4tg7o.4mffo.4kruo.4rpzo.4tgq0.4mfao";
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
		const approximate = (year) => [Date.UTC(year, 2, 20), Date.UTC(year, 5, 21), Date.UTC(year, 8, 22), Date.UTC(year, 11, 21)];
		const nextBoundary = () => {
			const exact = boundaries.find((time) => time * 1000 > now);
			if (exact !== undefined) return exact * 1000;
			const year = new Date(now).getUTCFullYear();
			return [...approximate(year), ...approximate(year + 1)].find((time) => time > now);
		};
		const northSeason = () => {
			const seconds = now / 1000;
			if (seconds < boundaries[0] || seconds > boundaries.at(-1)) {
				const month = new Date(now).getUTCMonth();
				return month >= 2 && month <= 4 ? "spring" : month >= 5 && month <= 7 ? "summer" : month >= 8 && month <= 10 ? "autumn" : "winter";
			}
			let current = "winter";
			boundaries.some((time, index) => {
				if (time > seconds) return true;
				current = seasons[index % seasons.length];
				return false;
			});
			return current;
		};
		const south = savedHemisphere === "south" || (savedHemisphere !== "north" && new RegExp(southernTimeZones).test(Intl.DateTimeFormat().resolvedOptions().timeZone));
		let season = seasonPreview === "enabled" ? northSeason() : "winter";
		if (seasonPreview === "enabled" && south) season = ({ spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" })[season];
		const storedExpiry = savedSeasonUntil === null ? Number.NaN : Number(savedSeasonUntil);
		if (seasonPreview === "enabled" && savedMode === "manual" && seasons.includes(savedSeason)) {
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
