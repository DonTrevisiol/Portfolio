// assets/js/menu.js
// Menú desplegable "En lo que me quiero convertir" (se abre al hacer click en tu nombre)

(function () {
	const ROLES = [
		{ slug: "artista-marcial", label: "Artista Marcial", icon: "🥋" },
		{ slug: "poliglota",       label: "Políglota",       icon: "🌍" },
		{ slug: "politico",        label: "Político",        icon: "🏛️" },
		{ slug: "programador",     label: "Programador",     icon: "💻" },
		{ slug: "actor",           label: "Actor",           icon: "🎭" },
		{ slug: "musico",          label: "Músico",          icon: "🎵" },
		{ slug: "director",        label: "Director",        icon: "🎬" }
	];

	// "" en index.html, "../" en roles/*.html (se define con data-root en <body>)
	const root = document.body.dataset.root || "";
	const navbar = document.querySelector(".navbar");
	const toggle = document.getElementById("roles-toggle");
	if (!navbar || !toggle) return;

	const menu = document.createElement("div");
	menu.id = "roles-menu";
	menu.className = "roles-menu";

	const title = document.createElement("div");
	title.className = "roles-menu-title";
	title.textContent = "En lo que me quiero convertir:";
	menu.appendChild(title);

	ROLES.forEach(role => {
		const link = document.createElement("a");
		link.href = `${root}roles/${role.slug}.html`;
		link.textContent = `${role.icon}  ${role.label}`;
		if (location.pathname.endsWith(`/${role.slug}.html`)) {
			link.setAttribute("aria-current", "page");
		}
		menu.appendChild(link);
	});

	navbar.appendChild(menu);

	function setOpen(open) {
		menu.classList.toggle("open", open);
		toggle.setAttribute("aria-expanded", String(open));
	}

	toggle.addEventListener("click", () => {
		setOpen(!menu.classList.contains("open"));
	});

	// Cerrar al hacer click afuera
	document.addEventListener("click", e => {
		if (!e.target.closest("#roles-toggle") && !e.target.closest("#roles-menu")) {
			setOpen(false);
		}
	});

	// Cerrar con Escape
	document.addEventListener("keydown", e => {
		if (e.key === "Escape" && menu.classList.contains("open")) {
			setOpen(false);
			toggle.focus();
		}
	});
})();