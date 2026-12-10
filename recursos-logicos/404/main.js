/* PSJPII — FUNCIONES DE LA PÁGINA 404 */
(() => {
  "use strict";

  // Año automático del pie de página.
  const year = document.getElementById("current-year");
  if (year) year.textContent = new Date().getFullYear();

  // Regresar, con alternativa al inicio si no hay historial.
  const backButton = document.getElementById("back-button");
  if (backButton) {
    backButton.addEventListener("click", () => {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "../index.html";
      }
    });
  }
})();
