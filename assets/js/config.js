// config.js
// Lista central de idiomas y roles. Para agregar uno nuevo, basta con añadir una línea aquí.

window.SITE = {
	defaultLang: "es",

	// code: nombre del archivo en data/ (data/<code>.json)
	// flag: nombre del archivo en assets/img/flags/
	// cv:   archivo en assets/pdf/ que se descarga con ese idioma
	// enabled:  false -> aparece en el menú pero en gris, sin poder elegirse ("próximamente")
	// htmlLang: código oficial del idioma para el navegador (opcional)
	// dir:      "rtl" para idiomas que se leen de derecha a izquierda (opcional)
	langs: [
		{ code: "es", flag: "es", name: "Español", cv: "cv_es.pdf" },
		{ code: "en", flag: "us", name: "English", cv: "cv_en.pdf" },
		{ code: "fr", flag: "fr", name: "Français", cv: "cv_fr.pdf" },
		{ code: "it", flag: "it", name: "Italiano", cv: "cv_it.pdf" },
		{ code: "pt", flag: "pt", name: "Português", cv: "cv_pt.pdf" },
		{ code: "de", flag: "de", name: "Deutsch", cv: "cv_de.pdf" },
		{ code: "il", flag: "il", name: "עברית", cv: "cv_il.pdf", htmlLang: "he", dir: "rtl" },
		{ code: "jp", flag: "jp", name: "日本語", cv: "cv_jp.pdf", htmlLang: "ja" }
	],
	// slug: nombre de la página (roles/<slug>.html y data/roles/<slug>.json)
	// key:  clave del nombre del rol en data/<idioma>.json
	roles: [
		{ slug: "artista-marcial", key: "role_artista_marcial", icon: "🥋", label: "Artista Marcial" },
		{ slug: "poliglota",       key: "role_poliglota",       icon: "🌍", label: "Políglota" },
		{ slug: "politico",        key: "role_politico",        icon: "🏛️", label: "Político" },
		{ slug: "programador",     key: "role_programador",     icon: "💻", label: "Programador" },
		{ slug: "actor",           key: "role_actor",           icon: "🎭", label: "Actor" },
		{ slug: "musico",          key: "role_musico",          icon: "🎵", label: "Músico" },
		{ slug: "director",        key: "role_director",        icon: "🎬", label: "Director" }
	]
};
