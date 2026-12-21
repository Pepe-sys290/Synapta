# Cómo hacer que las consultas de la web os lleguen (10 minutos, gratis)

Cuando alguien rellena «Consultar precio», la web envía los datos a un pequeño programa de Google (Apps Script) que:
1. los guarda en una hoja de Google llamada **«Consultas web»** (una fila por consulta, con una columna «Estado» para que la vayáis cambiando), y
2. os manda un **correo de aviso** a synapta.agencia@gmail.com con todos los datos. Si el cliente dejó su email, podéis contestar directamente al correo.

## Pasos (con la cuenta synapta.agencia@gmail.com)
1. Abre https://sheets.new y llama a la hoja, por ejemplo, **«Synapta · Consultas web»**.
2. Menú **Extensiones → Apps Script**.
3. Borra lo que haya y pega el contenido de `Code.gs` (esta carpeta). Guarda (icono del disquete).
4. (Opcional) Arriba, elige la función **probar** y pulsa **Ejecutar**. Google pedirá permisos: acepta con la cuenta de Synapta (aparece «Google no ha verificado esta aplicación» → *Configuración avanzada* → *Ir a …*; es vuestro propio script). Debe aparecer una fila de prueba y llegar un correo.
5. Pulsa **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - *Ejecutar como*: **Yo** (synapta.agencia@gmail.com)
   - *Quién tiene acceso*: **Cualquier usuario**
   - Pulsa **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
6. Abre `js/config.js` de la web y pega esa URL en `formEndpoint: "…"`. Guarda y sube la web.

Listo: cada consulta aparecerá en la hoja y os llegará un correo.

## Notas
- Si cambiáis el código del script, hay que hacer **Implementar → Gestionar implementaciones → Editar → Nueva versión** (la URL no cambia).
- La web lleva un campo oculto antispam: los robots que lo rellenan no envían nada.
- Mientras `formEndpoint` esté vacío, la web funciona en **modo demostración**: el formulario se puede probar, pero la consulta no sale del navegador (se avisa en la pantalla de «¡Gracias!»).
