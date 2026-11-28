// Applies the saved light or dark theme before the page is painted, so it does not flash.
// This is a separate file (not an inline script) so the Content Security Policy can forbid inline scripts.
try {
  var theme = localStorage.getItem("lwp-theme");
  if (theme === "dark" || theme === "light") {
    document.documentElement.setAttribute("data-theme", theme);
  }
} catch (e) {}
