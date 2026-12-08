/* Ativa o modo "app": permite instalar o site na tela inicial do celular */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
