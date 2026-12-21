/**
 * Synapta · recepción de las consultas de precio de la web.
 * Cada consulta se guarda en la hoja «Consultas web» y llega un correo de aviso.
 * Instrucciones de instalación en apps-script/LEEME.md
 */
var AVISAR_A = "synapta.agencia@gmail.com";   // a quién llega el correo de aviso (separa varios con comas)
var HOJA = "Consultas web";

var COLUMNAS = [
  ["fecha", "Fecha"], ["negocio", "Negocio"], ["sector", "Sector"], ["servicios", "Le interesa"],
  ["nombre", "Nombre"], ["telefono", "Teléfono"], ["email", "Email"], ["preferencia", "Contactar por"],
  ["horario", "Horario"], ["ciudad", "Ciudad"], ["tieneWeb", "¿Tiene web?"], ["enlace", "Web / Instagram"],
  ["canalActual", "Cómo coge citas ahora"], ["mensaje", "Mensaje"], ["idioma", "Idioma"], ["pagina", "Página"]
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || "{}");
    if (!d.nombre || !d.telefono) return respuesta({ ok: false, error: "faltan datos" });

    var libro = SpreadsheetApp.getActiveSpreadsheet();
    var hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(COLUMNAS.map(function (c) { return c[1]; }).concat(["Estado"]));
      hoja.getRange(1, 1, 1, COLUMNAS.length + 1).setFontWeight("bold").setBackground("#14122B").setFontColor("#FFFFFF");
      hoja.setFrozenRows(1);
    }
    var fila = COLUMNAS.map(function (c) { return limpiar(d[c[0]]); }).concat(["Nueva"]);
    hoja.appendRow(fila);

    var cuerpo = COLUMNAS.map(function (c) { return c[1] + ": " + (limpiar(d[c[0]]) || "—"); }).join("\n");
    MailApp.sendEmail({
      to: AVISAR_A,
      subject: "Nueva consulta de precio · " + (limpiar(d.negocio) || limpiar(d.nombre)),
      body: "Ha llegado una consulta desde la web de Synapta:\n\n" + cuerpo + "\n\nHoja: " + libro.getUrl(),
      replyTo: d.email && /@/.test(d.email) ? String(d.email) : AVISAR_A,
      name: "Web Synapta"
    });
    return respuesta({ ok: true });
  } catch (err) {
    return respuesta({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Evita que una celda empiece por = + - @ (fórmulas) y recorta textos larguísimos
function limpiar(v) {
  var s = v == null ? "" : String(v).slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function respuesta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Para probar desde el editor: Ejecutar → probar
function probar() {
  doPost({ postData: { contents: JSON.stringify({ fecha: "prueba", negocio: "Negocio de prueba", nombre: "Prueba", telefono: "600000000", servicios: "Web profesional" }) } });
}
