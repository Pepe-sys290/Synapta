/* ============================================================
   CONFIGURACIÓN DE LA WEB DE SYNAPTA
   Cambia aquí los datos de contacto y adónde llegan los formularios.
   ============================================================ */
window.SYNAPTA = {
  // Adónde se envían las consultas de precio.
  // Pega aquí la URL de la «Aplicación web» de Google Apps Script (ver apps-script/LEEME.md).
  // Cada consulta se guarda en una hoja de Google y os llega un correo a synapta.agencia@gmail.com.
  // Si se deja vacío, la web funciona igual pero en modo demostración (la consulta no sale del navegador).
  formEndpoint: "",

  phones: ["611 463 341", "637 621 303"],
  whatsapp: "34611463341",           // número para el botón de WhatsApp (con prefijo 34, sin espacios)
  email: "synapta.agencia@gmail.com",
  instagram: "https://www.instagram.com/synapta.agencia/",
  linkedin: "https://www.linkedin.com/company/synapta-agencia/",
  city: "Sevilla",

  // Vídeos de las demos (reels publicados en Instagram)
  demos: {
    restaurante: "https://www.instagram.com/synapta.agencia/reel/DgqG7jCBgrb/",
    peluqueria: "https://www.instagram.com/synapta.agencia/reel/DgqHH3DOy2H/",
    clinica: "https://www.instagram.com/synapta.agencia/reel/Dg5WtzYvG1M/",
    taller: "https://www.instagram.com/synapta.agencia/reel/DgyYOdpA0ec/"
  }
};
