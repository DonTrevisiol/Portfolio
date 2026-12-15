// cert.js
// Botones "Ver / Ocultar certificado"

(function () {
	const buttons = document.querySelectorAll(".toggle-cert");
	if (!buttons.length) return;

	function refresh(button) {
		const frame = button.closest(".certificate").querySelector(".frame");
		const open = frame.classList.contains("visible");
		const texts = (window.i18n && window.i18n.texts) || {};

		button.setAttribute("aria-expanded", String(open));
		button.textContent = open
			? (texts.hideCertificate || "Ocultar certificado")
			: (texts.viewCertificate || "Ver certificado");
	}

	buttons.forEach(button => {
		button.addEventListener("click", () => {
			button.closest(".certificate").querySelector(".frame").classList.toggle("visible");
			refresh(button);
		});
	});

	document.addEventListener("i18n:change", () => buttons.forEach(refresh));
})();
