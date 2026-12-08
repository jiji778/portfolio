const boutonTheme = document.getElementById("theme-btn");
const boutonPdf = document.getElementById("print-btn");

try {
  if (localStorage.getItem("theme") === "sombre") {
    document.body.classList.add("sombre");
    boutonTheme.textContent = "Mode clair";
  }
} catch (e) {}

boutonTheme.addEventListener("click", () => {
  const sombre = document.body.classList.toggle("sombre");
  boutonTheme.textContent = sombre ? "Mode clair" : "Mode sombre";
  try {
    localStorage.setItem("theme", sombre ? "sombre" : "clair");
  } catch (e) {}
});

boutonPdf.addEventListener("click", () => window.print());