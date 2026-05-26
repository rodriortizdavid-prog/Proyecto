// (function (global) {
//   const STORAGE_KEY = "ultimaActividad";

//   function logout() {
//     localStorage.removeItem("activeLink");
//     localStorage.removeItem("menuStructure");
//     localStorage.removeItem(STORAGE_KEY);

//     fetch("../code/controller/IndexController.php/logOut")
//       .then(() => {
//         window.location.href = "../index.php";
//       })
//       .catch(err => {
//         console.error("Error cerrando sesión:", err);
//         window.location.href = "../index.php";
//       });
//   }

//   function initInactividad({
//     timeout = 10 * 60 * 1000,   // 5 min
//     onTimeout = () => logout(),
//     throttleDelay = 1000,
//     checkInterval = 10 * 1000  // verificar cada 10 seg
//   } = {}) {
//     let ultimoEvento = 0;
//     const canal = new BroadcastChannel("actividad-usuario");

//     // Guardar actividad en localStorage para que persista aunque se cierre la pestaña
//     function registrarActividad() {
//       const ahora = Date.now();
//       localStorage.setItem(STORAGE_KEY, ahora.toString());
//     }

//     // Verificar si el tiempo de inactividad se excedió
//     function verificarInactividad() {
//       const ultima = parseInt(localStorage.getItem(STORAGE_KEY), 10);
//       if (!ultima) {
//         // Si no hay registro, registrar ahora
//         registrarActividad();
//         return;
//       }
//       const transcurrido = Date.now() - ultima;
//       if (transcurrido >= timeout) {
//         onTimeout();
//       }
//     }

//     function manejarActividad() {
//       const ahora = Date.now();
//       if (ahora - ultimoEvento > throttleDelay) {
//         ultimoEvento = ahora;
//         registrarActividad();
//         canal.postMessage("activo");
//       }
//     }

//     // Cuando otra pestaña reporta actividad, no necesitamos hacer nada extra
//     // porque ya se actualizó localStorage desde esa pestaña
//     canal.onmessage = (e) => {
//       if (e.data === "activo") {
//         // La otra pestaña ya actualizó localStorage
//       }
//     };

//     // Al volver a la pestaña (o al navegador), verificar inactividad
//     document.addEventListener("visibilitychange", () => {
//       if (document.visibilityState === "visible") {
//         verificarInactividad();
//       }
//     });

//     // Al reenfocar la ventana del navegador
//     window.addEventListener("focus", () => {
//       verificarInactividad();
//     });

//     const eventos = [
//       "mousemove", "keydown", "click", "scroll",
//       "touchstart", "touchmove"
//     ];

//     eventos.forEach(e =>
//       window.addEventListener(e, manejarActividad, { passive: true })
//     );

//     // Verificación periódica (funciona incluso si el usuario no interactúa)
//     setInterval(verificarInactividad, checkInterval);

//     // Inicializar
//     registrarActividad();
//   }

//   global.initInactividad = initInactividad;

//   document.addEventListener("DOMContentLoaded", () => {
//     initInactividad({
//       timeout: 10 * 60 * 1000,   // 5 min
//       onTimeout: () => {
//         logout();
//       }
//     });
//   });
// })(window);