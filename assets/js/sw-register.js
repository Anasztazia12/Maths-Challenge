if ("serviceWorker" in navigator) {
  const HIDDEN_RELOAD_MS = 15 * 60 * 1000;
  const CHECK_EVERY_MS = 30 * 60 * 1000;
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;
  let hiddenAt = 0;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((registration) => {
        const checkForUpdate = () => registration.update().catch(() => {});

        if (registration.waiting) registration.waiting.postMessage("skipWaiting");
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              worker.postMessage("skipWaiting");
            }
          });
        });

        checkForUpdate();
        setInterval(checkForUpdate, CHECK_EVERY_MS);

        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "hidden") {
            hiddenAt = Date.now();
            return;
          }
          checkForUpdate();
          if (hiddenAt && Date.now() - hiddenAt > HIDDEN_RELOAD_MS && !refreshing) {
            refreshing = true;
            window.location.reload();
          }
        });
      })
      .catch(() => {});
  });
}
