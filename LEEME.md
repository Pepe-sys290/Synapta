# Web de Synapta

Web corporativa de Synapta: servicios (web profesional, agente de citas con IA y panel de gestión), cómo funciona, demos por sector, sobre nosotros, preguntas frecuentes y contacto. Español e inglés (botón ES · EN, mismo sistema que las webs de los clientes). HTML + CSS + JS sin dependencias ni compilación.

## Verla en el ordenador
```powershell
powershell -ExecutionPolicy Bypass -File tools/serve.ps1 -Port 5190
```
y abre http://localhost:5190

## Qué tocar
| Qué | Dónde |
|---|---|
| Teléfonos, email, WhatsApp, Instagram, LinkedIn, vídeos de las demos | `js/config.js` |
| Adónde llegan las consultas de precio | `js/config.js` → `formEndpoint` (ver `apps-script/LEEME.md`) |
| Textos de la página | `index.html` (el español es el texto del HTML; el inglés va en el atributo `data-en` de cada elemento) |
| Conversaciones de la portada, comparativa, demos y preguntas frecuentes | `js/main.js` (bloques `SCEN`, `TL`, `DEMOS` y `FAQ`, cada texto con `es` y `en`) |
| Colores y estilos | `css/styles.css` (variables al principio; colores de marca de `Redes/marca/marca.md`) |
| Política de privacidad (completar titular, NIF y dirección) | `privacidad.html` (lo resaltado en verde) |

## Sección «Sobre nosotros»
En `index.html`, sección `id="nosotros"`. Fotos de los socios en `assets/img/rafael.jpg` y `assets/img/juanjo.jpg` (sacadas de LinkedIn).
- **Foto del equipo** (pendiente): de momento se muestra el logo. Cuando la tengáis, sustituid el bloque `.about-photo` por `<img src="assets/img/equipo.jpg" alt="…">`.
- **Socios** (`.founder`): nombre, cargo, una línea de trayectoria y enlace a LinkedIn.
- **Valores** (`.value`): tres frases cortas.
Cada texto lleva su traducción en el atributo `data-en`.

## Formulario «Consultar precio»
Cada botón «Consultar precio» abre el formulario en 3 pasos (qué le interesa → su negocio → contacto) y marca ya el servicio de la tarjeta desde la que se pulsó. Valida los campos, tiene un campo oculto antispam y casilla de privacidad. Envía a `formEndpoint`. Si no hay destino configurado, funciona en modo demostración.

## Publicarla
Es una web estática: vale cualquier hosting (Netlify, Vercel, GitHub Pages, Hostinger…). Sube la carpeta entera, salvo `tools/` y `apps-script/`.
