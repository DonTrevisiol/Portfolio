// i18n.js
// Traducciones: carga data/<idioma>.json y las aplica a toda la página.
// Si a un idioma le falta un texto, se usa el del idioma por defecto (español).
//
//   data-i18n="clave"             -> cambia el texto del elemento
//   data-i18n-placeholder="clave" -> cambia el placeholder
//   data-i18n-title="clave"       -> cambia el title (tooltip)
//   data-i18n-aria="clave"        -> cambia el aria-label
//   data-i18n-alt="clave"         -> cambia el alt de una imagen

(function () {
	const S = window.SITE;
	const root = document.body.dataset.root || "";
	const cache = {};

	const i18n = (window.i18n = {
		lang: S.defaultLang,
		texts: {},
		ready: false,
		t(key) {
			return this.texts[key] !== undefined ? this.texts[key] : key;
		},
		setLanguage
	});

	function storage(action, value) {
		try {
			return action === "get" ? localStorage.getItem("language") : localStorage.setItem("language", value);
		} catch (e) {
			return null; // el navegador no permite guardar datos
		}
	}

	function isValid(code) {
		return S.langs.some(l => l.code === code && l.enabled !== false);
	}

	function detectLanguage() {
		const saved = storage("get");
		if (isValid(saved)) return saved;
		const browser = (navigator.language || "").slice(0, 2).toLowerCase();
		return isValid(browser) ? browser : S.defaultLang;
	}

	async function load(code) {
		if (!cache[code]) {
			const response = await fetch(`${root}data/${code}.json`);
			if (!response.ok) throw new Error(`No se pudo cargar data/${code}.json`);
			cache[code] = await response.json();
		}
		return cache[code];
	}

	function applyTexts(texts) {
		const apply = (attr, set) => {
			document.querySelectorAll(`[${attr}]`).forEach(el => {
				const value = texts[el.getAttribute(attr)];
				if (value !== undefined) set(el, value);
			});
		};
		apply("data-i18n", (el, v) => { el.textContent = v; });
		apply("data-i18n-placeholder", (el, v) => { el.placeholder = v; });
		apply("data-i18n-title", (el, v) => { el.title = v; });
		apply("data-i18n-aria", (el, v) => { el.setAttribute("aria-label", v); });
		apply("data-i18n-alt", (el, v) => { el.alt = v; });
	}

	function updateSwitcher(code) {
		const cfg = S.langs.find(l => l.code === code) || S.langs[0];

		const btn = document.getElementById("current-lang");
		if (btn) {
			btn.querySelector("img").src = `${root}assets/img/flags/${cfg.flag}.svg`;
			btn.querySelector(".lang-name").textContent = cfg.name;
		}

		document.querySelectorAll(".lang-option").forEach(option => {
			option.setAttribute("aria-current", String(option.dataset.lang === code));
		});

		const cv = document.getElementById("download-cv");
		if (cv) cv.href = `${root}assets/pdf/${cfg.cv}`;
	}

	async function setLanguage(code) {
		if (!isValid(code)) code = S.defaultLang;

		try {
			const base = await load(S.defaultLang);
			let texts = base;
			if (code !== S.defaultLang) {
				try {
					texts = { ...base, ...(await load(code)) };
				} catch (err) {
					console.warn(err.message, "- se usa el idioma por defecto");
					code = S.defaultLang;
				}
			}

			i18n.lang = code;
			i18n.texts = texts;
			i18n.ready = true;

			const cfg = S.langs.find(l => l.code === code);
			document.documentElement.lang = cfg.htmlLang || code;
			document.documentElement.dir = cfg.dir || "ltr";
			applyTexts(texts);
			updateSwitcher(code);
			storage("set", code);

			document.dispatchEvent(new CustomEvent("i18n:change", { detail: { lang: code, texts } }));
		} catch (err) {
			console.error("Traducciones no disponibles:", err);
		} finally {
			// Pase lo que pase, la página debe mostrarse
			document.documentElement.classList.add("lang-ready");
		}
	}

	setLanguage(detectLanguage());
})();
