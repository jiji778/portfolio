const boutonTheme = document.getElementById("bouton-theme");

// Passe du mode clair au mode sombre (et inversement) et garde le choix
function changerTheme() {
  document.body.classList.toggle("sombre");
  const estSombre = document.body.classList.contains("sombre");
  boutonTheme.textContent = estSombre ? "Clair" : "Sombre";
  localStorage.setItem("theme", estSombre ? "sombre" : "clair");
}

// Remet le thème choisi lors de la dernière visite
function chargerTheme() {
  if (localStorage.getItem("theme") === "sombre") {
    document.body.classList.add("sombre");
    boutonTheme.textContent = "Clair";
  }
}

// Affiche la lettre dans la langue choisie (français ou anglais)
function changerLangue(evenement) {
  const langue = evenement.target.dataset.langue;
  document.querySelectorAll(".onglet").forEach(function (bouton) {
    bouton.classList.toggle("actif", bouton === evenement.target);
  });
  document.getElementById("lettre-fr").hidden = langue !== "fr";
  document.getElementById("lettre-en").hidden = langue !== "en";
}

boutonTheme.addEventListener("click", changerTheme);
document.querySelectorAll(".onglet").forEach(function (bouton) {
  bouton.addEventListener("click", changerLangue);
});

chargerTheme();
