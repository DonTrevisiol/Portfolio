// nav.js
// Construye la barra de navegación (la misma en todas las páginas) y controla sus menús.

(function () {
	const S = window.SITE;
	const nav = document.getElementById("navbar");
	if (!S || !nav) return;

	const root = document.body.dataset.root || ""; // "" en index.html, "../" en roles/*.html
	const defaultLang = S.langs.find(l => l.code === S.defaultLang) || S.langs[0];

	const roleLinks = S.roles.map(r => `
		<a href="${root}roles/${r.slug}.html" data-slug="${r.slug}">
			<span class="role-icon" aria-hidden="true">${r.icon}</span>
			<span data-i18n="${r.key}">${r.label}</span>
		</a>`).join("");

	const langOptions = S.langs.map(l => `
		<button type="button" class="lang-option" data-lang="${l.code}"${l.enabled === false ? ' disabled aria-disabled="true"' : ""}>
			<img class="flag" src="${root}assets/img/flags/${l.flag}.svg" alt="" width="26" height="18">
			<span>${l.name}</span>
		</button>`).join("");

	nav.innerHTML = `
		<div class="nav-left">
			<a href="${root}index.html" class="nav-home" aria-label="Volver al inicio" data-i18n-aria="homeLabel">
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M3 10.5 12 3l9 7.5"/>
					<path d="M5 9.5V21h5v-6h4v6h5V9.5"/>
				</svg>
			</a>
			<button type="button" id="roles-toggle" class="roles-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="roles-menu">
				<span class="nav-name" data-i18n="navbar">Valentín Trevisiol Montiel</span>
				<span class="roles-caret" aria-hidden="true">▾</span>
			</button>
		</div>

		<div class="nav-right">
			<div class="lang-selector">
				<button type="button" id="current-lang" class="lang-btn" aria-haspopup="true" aria-expanded="false" aria-controls="lang-menu" aria-label="Idioma" data-i18n-aria="langLabel">
					<img class="flag" src="${root}assets/img/flags/${defaultLang.flag}.svg" alt="" width="26" height="18">
					<span class="lang-name">${defaultLang.name}</span>
				</button>
				<div class="lang-menu" id="lang-menu">${langOptions}</div>
			</div>
			<button type="button" id="moon-sun-icon" class="icon-btn" aria-label="Modo oscuro">🌙</button>
			<a id="download-cv" class="btn-cv" href="${root}assets/pdf/${defaultLang.cv}" target="_blank" rel="noopener">
				<span class="cv-full" data-i18n="download">Descargar CV</span>
				<span class="cv-short" aria-hidden="true" data-i18n="downloadShort">CV</span>
			</a>
		</div>

		<div class="roles-menu" id="roles-menu">
			<div class="roles-menu-title" data-i18n="rolesMenuTitle">En lo que me quiero convertir:</div>
			${roleLinks}
		</div>`;

	// Marcar el rol de la página actual
	const current = nav.querySelector(`#roles-menu a[href$="/${(document.body.dataset.role || "")}.html"]`);
	if (document.body.dataset.role && current) current.setAttribute("aria-current", "page");

	const rolesToggle = nav.querySelector("#roles-toggle");
	const rolesMenu = nav.querySelector("#roles-menu");
	const langBtn = nav.querySelector("#current-lang");
	const langMenu = nav.querySelector("#lang-menu");

	function setOpen(menu, button, open) {
		menu.classList.toggle("open", open);
		button.setAttribute("aria-expanded", String(open));
	}

	rolesToggle.addEventListener("click", () => {
		const open = !rolesMenu.classList.contains("open");
		setOpen(langMenu, langBtn, false);
		setOpen(rolesMenu, rolesToggle, open);
	});

	langBtn.addEventListener("click", () => {
		const open = !langMenu.classList.contains("open");
		setOpen(rolesMenu, rolesToggle, false);
		setOpen(langMenu, langBtn, open);
	});

	langMenu.addEventListener("click", e => {
		const option = e.target.closest(".lang-option");
		if (!option || !window.i18n) return;
		window.i18n.setLanguage(option.dataset.lang);
		setOpen(langMenu, langBtn, false);
		langBtn.focus();
	});

	// Cerrar al hacer click afuera
	document.addEventListener("click", e => {
		if (!e.target.closest("#roles-toggle, #roles-menu")) setOpen(rolesMenu, rolesToggle, false);
		if (!e.target.closest(".lang-selector")) setOpen(langMenu, langBtn, false);
	});

	// Cerrar con Escape
	document.addEventListener("keydown", e => {
		if (e.key !== "Escape") return;
		if (rolesMenu.classList.contains("open")) { setOpen(rolesMenu, rolesToggle, false); rolesToggle.focus(); }
		if (langMenu.classList.contains("open")) { setOpen(langMenu, langBtn, false); langBtn.focus(); }
	});
})();
