/* INTEIRO: tema claro/escuro. Carregue no <head>, sem defer, para a página não piscar.
   Chave de armazenamento: <html data-in-theme-key="minha.chave">; padrão "inteiro.theme".
   <button data-in-theme-toggle> alterna; <select data-in-theme-choice> ou rádios escolhem. */
(() => {
  if (typeof document === "undefined" || window.InteiroTheme) return;
  const root = document.documentElement;
  const valid = ["auto", "light", "dark", "contrast-light", "contrast-dark"];
  const key = root.dataset.inThemeKey || "inteiro.theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const read = () => {
    try {
      const value = localStorage.getItem(key);
      return valid.includes(value) ? value : null;
    } catch {
      return null;
    }
  };
  const get = () =>
    valid.includes(root.dataset.inTheme) ? root.dataset.inTheme : "auto";
  const isDark = () => {
    const value = get();
    return value === "auto" ? system.matches : value.endsWith("dark");
  };
  const sync = (scope = document) => {
    for (const button of scope.querySelectorAll("[data-in-theme-toggle]"))
      button.setAttribute("aria-pressed", String(isDark()));
    for (const field of scope.querySelectorAll("[data-in-theme-choice]"))
      if (field.type === "radio") field.checked = field.value === get();
      else field.value = get();
  };
  const apply = (value) => {
    root.dataset.inTheme = value;
    sync();
    document.dispatchEvent(
      new CustomEvent("inteiro:theme", {
        detail: { theme: value, dark: isDark() },
      }),
    );
  };
  const set = (value) => {
    if (!valid.includes(value)) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Armazenamento bloqueado: o tema vale só para esta página. */
    }
    apply(value);
  };
  const toggle = () => {
    const contrast = get().startsWith("contrast") ? "contrast-" : "";
    set(contrast + (isDark() ? "light" : "dark"));
  };
  window.InteiroTheme = { get, set, toggle, isDark, sync };

  const saved = read();
  if (saved) root.dataset.inTheme = saved;
  document.addEventListener("click", (event) => {
    if (event.target.closest?.("[data-in-theme-toggle]")) toggle();
  });
  document.addEventListener("change", (event) => {
    if (event.target.matches?.("[data-in-theme-choice]"))
      set(event.target.value);
  });
  addEventListener("storage", (event) => {
    if (event.key === key) apply(read() ?? "auto");
  });
  system.addEventListener("change", () => get() === "auto" && apply("auto"));
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", () => sync());
  else sync();
})();
