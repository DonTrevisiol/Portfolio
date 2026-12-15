# Guía rápida de WebCVHotels

## Ver la web en tu computadora
Abre una terminal en la carpeta del proyecto y escribe:

    python3 -m http.server 8000

Luego entra a `http://localhost:8000` en el navegador. (No abras `index.html` con doble click: las traducciones y los roles no cargarían.)

## Agregar fotos, videos, anécdotas y documentos a un rol
1. Copia tus archivos a `assets/` (por ejemplo `assets/img/roles/actor/foto1.jpg`, `assets/pdf/diploma.pdf`).
2. Abre `data/roles/<rol>.json` (por ejemplo `data/roles/actor.json`) y regístralos.
   Cualquier texto puede ser un texto simple o uno por idioma (`es` / `en`):

```json
{
	"descripcion": { "es": "Mi camino en la actuación.", "en": "My path in acting." },
	"fotos": [
		{ "src": "assets/img/roles/actor/foto1.jpg", "titulo": { "es": "Mi primera obra", "en": "My first play" } }
	],
	"videos": [
		{ "youtube": "ID_DEL_VIDEO", "titulo": "Demo" },
		{ "src": "assets/video/clip-corto.mp4", "titulo": "Clip" }
	],
	"anecdotas": [
		{
			"titulo": { "es": "Mi primera obra", "en": "My first play" },
			"fecha": "2026",
			"texto": { "es": "Texto en español", "en": "Text in English" }
		}
	],
	"documentos": [
		{ "src": "assets/pdf/diploma.pdf", "titulo": { "es": "Diploma", "en": "Diploma" } }
	]
}
```

- El ID de un video de YouTube es lo que va después de `v=` en su dirección.
- GitHub no acepta archivos de más de 100 MB: para videos largos usa YouTube.
- Si un texto no está en el idioma elegido, se muestra el español.

## Cambiar o agregar textos de la web
Todos los textos están en `data/es.json` y `data/en.json`. En el HTML, un elemento con
`data-i18n="clave"` toma su texto de esa clave. Si agregas una clave nueva, agrégala en los dos archivos.

## Agregar un idioma nuevo (por ejemplo francés)
1. Completa `data/fr.json` con las mismas claves que `data/es.json` (las que falten se mostrarán en español).
2. En `assets/js/config.js`, agrega una línea en `langs`:
   `{ code: "fr", flag: "fr", name: "Français", cv: "cv_fr.pdf" }`
3. Si no tienes CV en ese idioma, pon `cv: "cv_en.pdf"` o el que corresponda.

## Agregar un rol nuevo
1. Copia `roles/_plantilla.html` como `roles/<nombre>.html` y cambia `__ROL__` por el nombre (sin espacios ni tildes).
2. Crea `data/roles/<nombre>.json` (copia uno existente).
3. En `assets/js/config.js`, agrega una línea en `roles`, y en `data/es.json` y `data/en.json` la clave con el nombre del rol.
