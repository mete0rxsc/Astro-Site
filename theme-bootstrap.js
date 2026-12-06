const runtimeNode = document.querySelector("#mete0r-runtime-config");
			let earlyRuntimeConfig = {};
			try {
				earlyRuntimeConfig = JSON.parse(runtimeNode?.textContent || "{}");
			} catch (error) {
				earlyRuntimeConfig = {};
			}
			let savedTheme, savedAutoNight, savedManualTheme;
			try {
				savedTheme = localStorage.getItem("theme");
				savedAutoNight = localStorage.getItem("mete0r:auto-night:v1");
				savedManualTheme = localStorage.getItem("theme-manual");
				localStorage.removeItem("palette");
			} catch { /* Storage is optional. */ }
			const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
			const autoDark = earlyRuntimeConfig.ui?.autoDarkMode || {};
			const hour = new Date().getHours();
			const startHour = Number(autoDark.startHour ?? 23);
			const endHour = Number(autoDark.endHour ?? 4);
			const inAutoDarkHours = startHour > endHour ? hour >= startHour || hour < endHour : hour >= startHour && hour < endHour;
			const autoNightDefault = autoDark.enabled !== false && !savedTheme && savedManualTheme !== "true";
			const useAutomaticTheme = autoDark.enabled !== false && (savedAutoNight === "on" || (savedAutoNight !== "off" && autoNightDefault));
			const shouldAutoDark = useAutomaticTheme && inAutoDarkHours;
			document.documentElement.dataset.theme = useAutomaticTheme
				? (shouldAutoDark ? "dark" : "light")
				: (savedTheme === "dark" ? "dark" : savedTheme === "light" ? "light" : prefersDark ? "dark" : "light");
			if (shouldAutoDark) {
				try { sessionStorage.setItem("mete0r:auto-dark-toast", "true"); } catch { /* Storage is optional. */ }
			}
