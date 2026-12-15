// form.js
// Formulario de contacto

(function () {
	const form = document.getElementById("contact-form");
	if (!form) return;

	const statusDiv = document.getElementById("form-status");
	const submitBtn = document.getElementById("submit-btn");
	const spinner = submitBtn.querySelector(".spinner");

	const t = key => (window.i18n ? window.i18n.t(key) : key);

	function clearStatus() {
		statusDiv.textContent = "";
		statusDiv.classList.remove("success", "error");
	}

	function showMessage(message, type, input) {
		statusDiv.textContent = message;
		statusDiv.classList.add(type);

		if (input) {
			input.classList.add("input-error");
			setTimeout(() => input.classList.remove("input-error"), 500);
		}
		setTimeout(clearStatus, 5000);
	}

	form.addEventListener("submit", async e => {
		e.preventDefault();

		// Anti-spam: el campo oculto debe estar vacío
		if (form.querySelector('input[name="website"]').value) {
			console.warn("Bot detected");
			return;
		}

		const nameInput = form.querySelector('input[name="name"]');
		const messageInput = form.querySelector('textarea[name="message"]');

		clearStatus();

		if (!nameInput.value.trim()) return showMessage(t("requiredField"), "error", nameInput);
		if (!messageInput.value.trim()) return showMessage(t("requiredField"), "error", messageInput);

		submitBtn.disabled = true;
		spinner.classList.add("active");

		try {
			const response = await fetch(form.action, { method: "POST", body: new FormData(form) });

			if (response.ok) {
				form.reset();
				showMessage(t("formSuccess"), "success");
			} else {
				showMessage(t("formSendError"), "error");
			}
		} catch (error) {
			console.error("Submission error:", error);
			showMessage(t("formNetworkError"), "error");
		} finally {
			submitBtn.disabled = false;
			spinner.classList.remove("active");
		}
	});
})();
