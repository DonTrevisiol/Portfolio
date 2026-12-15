// theme.js
// Modo claro / oscuro (se recuerda en el navegador)

function readTheme() {
	try { return localStorage.getItem("theme"); } catch (e) { return null; }
}

function saveTheme(value) {
	try { localStorage.setItem("theme", value); } catch (e) { /* sin almacenamiento */ }
}

// Aplicar el tema guardado lo antes posible (evita el parpadeo)
if (readTheme() === "dark") {
	document.documentElement.classList.add("dark-mode");
}

document.addEventListener("DOMContentLoaded", () => {
	const button = document.getElementById("moon-sun-icon");
	if (!button) return;

	function update() {
		const dark = document.documentElement.classList.contains("dark-mode");
		const texts = (window.i18n && window.i18n.texts) || {};
		const label = dark ? (texts.themeLight || "Modo claro") : (texts.themeDark || "Modo oscuro");

		button.textContent = dark ? "☀️" : "🌙";
		button.setAttribute("aria-label", label);
		button.title = label;
	}

	button.addEventListener("click", () => {
		document.documentElement.classList.toggle("dark-mode");
		saveTheme(document.documentElement.classList.contains("dark-mode") ? "dark" : "light");
		update();
	});

	document.addEventListener("i18n:change", update);
	update();
});
