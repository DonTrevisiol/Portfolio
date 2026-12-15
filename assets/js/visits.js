// visits.js
// Contador propio de visitantes distintos (Cloudflare Worker).
// Pega aquí la dirección de tu Worker, sin barra al final:
const COUNTER_URL = "https://contador-visitas.valentin-trevi.workers.dev/";

// Número aleatorio que identifica este dispositivo (no contiene datos personales)
function getVisitorId() {
  try {
    let id = localStorage.getItem("visitor_id");
    if (!id) {
      id = (crypto.randomUUID && crypto.randomUUID()) || fallbackId();
      localStorage.setItem("visitor_id", id);
    }
    return id;
  } catch (err) {
    return null; // el navegador no deja guardar datos: solo se muestra el total
  }
}

function fallbackId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
// Crea el contador si la página todavía no lo tiene (así funciona en todas las páginas)
function ensureCounter() {
  let container = document.getElementById("visit-counter");
  if (!container) {
    container = document.createElement("div");
    container.id = "visit-counter";
    container.innerHTML = '<span data-i18n="visits">Visitas: </span> <span id="gc-visits"></span>';
    document.body.appendChild(container);
  }
  return container;
}

async function loadVisits() {
  const container = ensureCounter();
  const el = document.getElementById("gc-visits");

  if (!el || !container) return;

  // Tus pruebas en localhost no suman visitas
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);

  try {
    const id = isLocal ? null : getVisitorId();
    const alreadyCounted = (() => {
      try { return localStorage.getItem("visit_counted") === "1"; } catch (e) { return false; }
    })();

    // Primera vez en este dispositivo: se registra. Después: solo se lee el total.
    const options = id && !alreadyCounted
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
          cache: "no-store"
        }
      : { cache: "no-store" };

    const r = await fetch(COUNTER_URL, options);
    if (!r.ok) throw new Error("código " + r.status);

    const data = await r.json();
    if (!data || typeof data.count === "undefined") {
      throw new Error("respuesta sin count");
    }

    if (options.method === "POST") {
      try { localStorage.setItem("visit_counted", "1"); } catch (e) {}
    }

    el.textContent = data.count;
  } catch (err) {
    console.warn("Contador de visitas no disponible:", err.message);
    container.style.display = "none";
  }
}

loadVisits();