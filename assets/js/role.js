// role.js
// Muestra el contenido de un rol (data/roles/<rol>.json) en el idioma elegido.
//
// En "contenido" (o en fotos / videos / documentos) basta con poner la dirección.
// El tipo se detecta solo: foto, video (YouTube, Facebook, TikTok, Instagram, Vimeo, mp4),
// audio (Spotify, SoundCloud, mp3), documento (Google Docs, Drive, PDF...) o enlace.
//
//   "https://www.youtube.com/watch?v=abc"
//   { "url": "https://...", "titulo": { "es": "Mi título", "en": "My title" } }
//   { "titulo": {...}, "fecha": "2026", "texto": {...} }      <- anécdota

(function () {
	const slug = document.body.dataset.role;
	if (!slug) return;

	const S = window.SITE;
	const role = S.roles.find(r => r.slug === slug);
	const root = document.body.dataset.root || "";
	const t = key => window.i18n.t(key);

	let data = null;
	let failed = false;

	// ---------- Utilidades ----------
	function loc(value) {
		if (value && typeof value === "object") {
			const first = Object.values(value)[0];
			return value[window.i18n.lang] ?? value[S.defaultLang] ?? first ?? "";
		}
		return value ?? "";
	}

	function make(tag, { className, text, attrs } = {}) {
		const el = document.createElement(tag);
		if (className) el.className = className;
		if (text) el.textContent = text;
		if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
		return el;
	}

	// Rutas propias (relativas a la raíz del sitio) o direcciones completas
	const url = path => (/^(https?:)?\/\//.test(path) ? path : root + path);

	// ---------- Detección del tipo de contenido ----------
	const EXT = {
		photo: /\.(jpe?g|png|gif|webp|avif|svg|bmp)$/i,
		video: /\.(mp4|webm|mov|m4v|ogv)$/i,
		audio: /\.(mp3|wav|m4a|oga|ogg|aac|flac)$/i,
		document: /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|txt|csv|rtf)$/i
	};

	// Palabras que se pueden usar en "tipo" para forzar el tipo
	const KINDS = {
		foto: "photo", imagen: "photo", photo: "photo", image: "photo",
		video: "video", audio: "audio", musica: "audio", música: "audio",
		documento: "document", document: "document", enlace: "link", link: "link"
	};

	function classify(item, hint) {
		if (item.texto !== undefined && !item.url) return { kind: "anecdote" };

		const raw = String(item.url || "").trim();
		if (!raw) return null;
		if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:/i.test(raw)) return null; // solo http(s)

		const forced = KINDS[String(item.tipo || hint || "").toLowerCase()];
		const isWeb = /^https?:\/\//i.test(raw);
		const href = url(raw);
		let u;
		try { u = new URL(href, location.href); } catch (e) { return null; }

		const host = u.hostname.replace(/^(www|m)\./, "");
		const path = u.pathname;

		if (isWeb) {
			// YouTube
			if (/(^|\.)youtube(-nocookie)?\.com$/.test(host) || host === "youtu.be") {
				const id = host === "youtu.be"
					? path.split("/")[1]
					: u.searchParams.get("v") || (path.match(/^\/(?:embed|shorts|live|v)\/([\w-]+)/) || [])[1];
				if (id) {
					return {
						kind: "video", platform: "youtube", vertical: /^\/shorts\//.test(path),
						embed: `https://www.youtube-nocookie.com/embed/${id}`
					};
				}
			}
			// Facebook
			if ((host === "facebook.com" && /\/(videos?|reel|watch)\b/.test(path)) || host === "fb.watch") {
				return {
					kind: "video", platform: "facebook", vertical: /\/reel\//.test(path),
					embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw)}&show_text=false&t=0`
				};
			}
			// TikTok (hace falta la dirección larga, con /video/número)
			if (host === "tiktok.com") {
				const m = path.match(/\/video\/(\d+)/);
				if (m) return { kind: "video", platform: "tiktok", vertical: true, embed: `https://www.tiktok.com/embed/v2/${m[1]}` };
			}
			// Instagram
			if (host === "instagram.com") {
				const m = path.match(/^\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/);
				if (m) {
					const type = m[1].startsWith("reel") ? "reel" : m[1];
					return { kind: "video", platform: "instagram", vertical: true, embed: `https://www.instagram.com/${type}/${m[2]}/embed` };
				}
			}
			// Vimeo
			if (host === "vimeo.com" || host === "player.vimeo.com") {
				const m = path.match(/(\d{5,})/);
				if (m) return { kind: "video", platform: "vimeo", embed: `https://player.vimeo.com/video/${m[1]}` };
			}
			// Spotify
			if (host === "open.spotify.com") {
				const m = path.match(/\/(track|album|playlist|episode|show|artist)\/(\w+)/);
				if (m) {
					return {
						kind: "audio", platform: "spotify", height: /track|episode/.test(m[1]) ? 152 : 352,
						embed: `https://open.spotify.com/embed/${m[1]}/${m[2]}`
					};
				}
			}
			// SoundCloud
			if (host === "soundcloud.com") {
				return { kind: "audio", platform: "soundcloud", height: 166, embed: `https://w.soundcloud.com/player/?url=${encodeURIComponent(raw)}` };
			}
			// Google Docs, Hojas de cálculo y Presentaciones
			if (host === "docs.google.com") {
				const m = path.match(/^\/(document|spreadsheets|presentation)\/d\/([\w-]+)/);
				if (m) {
					const base = `https://docs.google.com/${m[1]}/d/${m[2]}`;
					const download = m[1] === "presentation" ? `${base}/export/pptx`
						: `${base}/export?format=${m[1] === "document" ? "pdf" : "xlsx"}`;
					return { kind: "document", platform: "google", view: `${base}/preview`, download };
				}
				return { kind: "link", view: raw };
			}
			// Google Drive
			if (host === "drive.google.com") {
				const id = (path.match(/\/file\/d\/([\w-]+)/) || [])[1] || u.searchParams.get("id");
				if (id) {
					if (forced === "photo") return { kind: "photo", src: `https://drive.google.com/thumbnail?id=${id}&sz=w1600`, view: raw };
					if (forced === "video") return { kind: "video", platform: "drive", embed: `https://drive.google.com/file/d/${id}/preview` };
					if (forced === "audio") return { kind: "audio", platform: "drive", height: 90, embed: `https://drive.google.com/file/d/${id}/preview` };
					return {
						kind: "document", platform: "google",
						view: `https://drive.google.com/file/d/${id}/preview`,
						download: `https://drive.google.com/uc?export=download&id=${id}`
					};
				}
				return { kind: "link", view: raw };
			}
		}

		// Por extensión del archivo (propio o de otra web)
		if (EXT.photo.test(path)) return { kind: "photo", src: href };
		if (EXT.video.test(path)) return { kind: "video", file: href };
		if (EXT.audio.test(path)) return { kind: "audio", file: href };
		if (EXT.document.test(path)) return { kind: "document", view: href, download: isWeb ? null : href };

		// Sin pistas: usar "tipo" si existe; si no, es un enlace
		if (forced === "photo") return { kind: "photo", src: href };
		if (forced === "video") return { kind: "video", file: href };
		if (forced === "audio") return { kind: "audio", file: href };
		if (forced === "document") return { kind: "document", view: href, download: isWeb ? null : href };
		return { kind: "link", view: href };
	}

	// Acepta un texto simple (solo la dirección), un objeto, y el formato anterior
	function normalize(raw, hint) {
		const item = typeof raw === "string" ? { url: raw } : { ...raw };

		if (!item.url) {
			if (item.youtube) item.url = `https://www.youtube.com/watch?v=${item.youtube}`;
			else if (item.facebook) item.url = item.facebook;
			else if (item.tiktok) item.url = /^https?:/.test(item.tiktok) ? item.tiktok : `https://www.tiktok.com/@_/video/${item.tiktok}`;
			else if (item.vimeo) item.url = /^https?:/.test(item.vimeo) ? item.vimeo : `https://vimeo.com/${item.vimeo}`;
			else if (item.src) item.url = item.src;
		}

		const info = classify(item, hint);
		if (!info) return null;
		if (item.formato === "vertical") info.vertical = true;
		if (item.formato === "horizontal") info.vertical = false;
		return { ...info, item };
	}

	// ---------- Construcción de cada tipo ----------
	function buildPhoto(x) {
		const caption = loc(x.item.titulo);
		const figure = make("figure");
		const link = make("a", { attrs: { href: x.view || x.src, target: "_blank", rel: "noopener" } });
		link.appendChild(make("img", { attrs: { src: x.src, alt: caption || t("photoAlt"), loading: "lazy" } }));
		figure.appendChild(link);
		if (caption) figure.appendChild(make("figcaption", { text: caption }));
		return figure;
	}

	function buildMedia(x, fallbackTitle) {
		const caption = loc(x.item.titulo);
		const classes = [x.platform || "", x.vertical ? "vertical" : ""].join(" ").trim();
		const figure = make("figure", { className: classes });

		if (x.embed) {
			if (x.height) figure.style.setProperty("--h", `${x.height}px`);
			figure.appendChild(make("iframe", {
				attrs: {
					src: x.embed,
					title: caption || fallbackTitle,
					loading: "lazy",
					allow: "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share",
					referrerpolicy: "strict-origin-when-cross-origin",
					allowfullscreen: ""
				}
			}));
		} else if (x.kind === "audio") {
			figure.appendChild(make("audio", { attrs: { src: x.file, controls: "", preload: "metadata" } }));
		} else {
			figure.appendChild(make("video", { attrs: { src: x.file, controls: "", preload: "metadata", playsinline: "" } }));
		}
		if (caption) figure.appendChild(make("figcaption", { text: caption }));
		return figure;
	}

	function buildAnecdote(x) {
		const item = x.item;
		const article = make("article", { className: "anecdote" });
		const title = loc(item.titulo);
		if (title) article.appendChild(make("h3", { text: title }));
		if (item.fecha) article.appendChild(make("time", { text: loc(item.fecha) }));
		article.appendChild(make("p", { text: loc(item.texto) }));
		return article;
	}

	function buildDoc(x, number) {
		let title = loc(x.item.titulo);
		if (!title) {
			title = x.kind === "link"
				? new URL(x.view, location.href).hostname.replace(/^www\./, "")
				: `${t("docDefault")} ${number}`;
		}
		const li = make("li");
		li.appendChild(make("span", { text: `${x.kind === "link" ? "🔗" : "📄"} ${title}` }));

		const actions = make("span", { className: "doc-actions" });
		actions.appendChild(make("a", { text: t("docView"), attrs: { href: x.view, target: "_blank", rel: "noopener" } }));
		if (x.download) {
			actions.appendChild(document.createTextNode(" · "));
			actions.appendChild(make("a", { text: t("docDownload"), attrs: { href: x.download, download: "", rel: "noopener" } }));
		}
		li.appendChild(actions);
		return li;
	}

	// ---------- Secciones (solo aparecen las que tienen contenido) ----------
	const SECTIONS = [
		{ id: "photos",    icon: "📷", key: "sectionPhotos",    kinds: ["photo"] },
		{ id: "videos",    icon: "🎬", key: "sectionVideos",    kinds: ["video"] },
		{ id: "audio",     icon: "🎵", key: "sectionAudio",     kinds: ["audio"] },
		{ id: "anecdotes", icon: "📖", key: "sectionAnecdotes", kinds: ["anecdote"] },
		{ id: "documents", icon: "📄", key: "sectionDocuments", kinds: ["document", "link"] }
	];

	function sectionsHost() {
		let host = document.getElementById("role-sections");
		if (!host) {
			// Páginas antiguas: se quitan las secciones fijas y se usa este contenedor
			document.querySelectorAll("main > .section-box").forEach(s => s.remove());
			host = make("div");
			host.id = "role-sections";
			document.querySelector("main").appendChild(host);
		}
		return host;
	}

	function collect() {
		const lists = [
			[data.contenido, ""],
			[data.fotos, "photo"], [data.videos, "video"],
			[data.anecdotas, "anecdote"], [data.documentos, "document"]
		];
		const out = [];
		lists.forEach(([list, hint]) => {
			(Array.isArray(list) ? list : []).forEach(raw => {
				const x = normalize(raw, hint);
				if (x) out.push(x);
				else console.warn("Contenido ignorado (dirección no válida):", raw);
			});
		});
		return out;
	}

	function render() {
		if (!window.i18n || !window.i18n.ready) return;

		const title = document.getElementById("role-title");
		title.removeAttribute("data-i18n");

		const name = role ? t(role.key) : slug;
		document.title = `${name} · ${t("name")}`;

		if (failed) {
			title.textContent = t("roleError");
			document.getElementById("role-description").textContent = t("roleErrorHint");
			return;
		}

		title.textContent = role ? `${role.icon} ${name}` : name;
		if (!data) return;

		document.getElementById("role-description").textContent = loc(data.descripcion);

		const host = sectionsHost();
		host.textContent = "";

		const items = collect();
		let shown = 0;

		SECTIONS.forEach(sec => {
			const list = items.filter(x => sec.kinds.includes(x.kind));
			if (!list.length) return;
			shown++;

			const box = make("section", { className: "section-box" });
			box.id = sec.id;
			const h2 = make("h2");
			h2.appendChild(make("span", { text: sec.icon, attrs: { "aria-hidden": "true" } }));
			h2.appendChild(document.createTextNode(" " + t(sec.key)));
			box.appendChild(h2);

			let container;
			if (sec.id === "photos") {
				container = make("div", { className: "gallery" });
				list.forEach(x => container.appendChild(buildPhoto(x)));
			} else if (sec.id === "videos" || sec.id === "audio") {
				container = make("div", { className: "videos" });
				list.forEach(x => container.appendChild(buildMedia(x, sec.id === "audio" ? "Audio" : "Video")));
			} else if (sec.id === "anecdotes") {
				container = make("div");
				list.forEach(x => container.appendChild(buildAnecdote(x)));
			} else {
				container = make("ul", { className: "docs" });
				let n = 0;
				list.forEach(x => container.appendChild(buildDoc(x, x.kind === "link" ? 0 : ++n)));
			}
			box.appendChild(container);
			host.appendChild(box);
		});

		if (!shown) {
			const box = make("section", { className: "section-box" });
			box.appendChild(make("p", { className: "empty", text: t("roleEmpty") }));
			host.appendChild(box);
		}
	}

	document.addEventListener("i18n:change", render);

	fetch(`${root}data/roles/${slug}.json`)
		.then(r => {
			if (!r.ok) throw new Error(r.status);
			return r.json();
		})
		.then(json => { data = json; })
		.catch(err => { console.warn("No se pudo cargar el contenido del rol:", err.message); failed = true; })
		.finally(render);
})();