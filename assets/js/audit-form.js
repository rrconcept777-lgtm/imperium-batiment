(function () {
  "use strict";

  const form = document.querySelector("#audit-form");

  if (!form) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  const status = document.querySelector("#audit-form-status");
  const fallback = document.querySelector("#audit-form-fallback");
  const endpoint = form.dataset.endpoint;

  function setSubmitting(isSubmitting) {
    submitButton.disabled = isSubmitting;
    submitButton.textContent = isSubmitting
      ? "Envoi en cours..."
      : submitButton.dataset.idleLabel;
    form.setAttribute("aria-busy", String(isSubmitting));
  }

  function showResult(type, message, showFallback = false) {
    status.className = `form-status form-status-${type}`;
    status.textContent = message;
    fallback.hidden = !showFallback;
  }

  function buildPayload() {
    const data = new FormData(form);

    return {
      name: String(data.get("name") || "").trim(),
      company: String(data.get("company") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      email: String(data.get("email") || "").trim(),
      needType: String(data.get("needType") || "").trim(),
      business: String(data.get("business") || "").trim(),
      city: String(data.get("city") || "").trim(),
      message: String(data.get("message") || "").trim(),
      website: String(data.get("website") || "").trim()
    };
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    fallback.hidden = true;
    status.textContent = "";
    status.className = "form-status";

    if (!form.reportValidity()) {
      showResult("error", "Vérifiez les champs obligatoires avant d'envoyer votre demande.");
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    setSubmitting(true);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(buildPayload()),
        signal: controller.signal
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "La demande n'a pas pu être envoyée.");
      }

      form.reset();
      showResult("success", "Votre demande a bien été transmise. Nous vous recontactons rapidement.");
    } catch (error) {
      const message = error.name === "AbortError"
        ? "Le service met trop de temps à répondre. Réessayez ou contactez-nous sur WhatsApp."
        : "L'envoi a échoué. Réessayez dans quelques instants ou contactez-nous sur WhatsApp.";

      showResult("error", message, true);
    } finally {
      window.clearTimeout(timeout);
      setSubmitting(false);
    }
  });
})();
