import "./palette.css";

const storageKey = "yyw-palette";

export function orangePalette() {
  return document.documentElement.dataset.palette === "orange";
}

// Both the React homepage and the static audit directory use this control.
// Apply a change in place so it never restarts the scene or the current task.
export function bindPaletteSwitch(button: HTMLButtonElement | null) {
  if (!button) return;
  const control = button;
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  function apply(orange: boolean) {
    document.documentElement.dataset.palette = orange ? "orange" : "blue";
    const label = orange ? "当前为橙红色，切换为浅蓝色" : "当前为浅蓝色，切换为橙红色";
    control.title = label;
    control.setAttribute("aria-label", label);
    const href = orange ? "/favicon-orange.svg" : "/favicon.svg";
    if (icon && icon.getAttribute("href") !== href) icon.setAttribute("href", href);
  }
  function restore() {
    try { apply(localStorage.getItem(storageKey) === "orange"); }
    catch { apply(orangePalette()); }
  }
  function toggle() {
    const orange = !orangePalette();
    apply(orange);
    try { localStorage.setItem(storageKey, orange ? "orange" : "blue"); }
    catch { /* The control still works when the browser blocks storage. */ }
  }
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) restore();
  }
  function resume(event: PageTransitionEvent) {
    if (event.persisted) restore();
  }
  restore();
  control.hidden = false;
  control.addEventListener("click", toggle);
  window.addEventListener("storage", sync);
  window.addEventListener("pageshow", resume);
  return () => {
    control.removeEventListener("click", toggle);
    window.removeEventListener("storage", sync);
    window.removeEventListener("pageshow", resume);
  };
}
