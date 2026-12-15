const boutonTheme = document.getElementById("bouton-theme");
const boutonHaut = document.getElementById("bouton-haut");
const boutonCopier = document.getElementById("bouton-copier");
const liensMenu = document.querySelectorAll(".menu nav a");
const sections = document.querySelectorAll("section");
const mots = ["marchent vraiment.", "simplifient le quotidien.", "donnent envie d'être utilisés."];
let indexMot = 0;
let indexLettre = 0;
let enTrainDEffacer = false;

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

// Écrit l'année actuelle dans le pied de page
function afficherAnnee() {
  document.getElementById("annee").textContent = new Date().getFullYear();
}

// Écrit puis efface les phrases de l'accueil lettre par lettre
function effetMachine() {
  const mot = mots[indexMot];
  const zone = document.getElementById("machine");
  if (enTrainDEffacer) {
    indexLettre--;
  } else {
    indexLettre++;
  }
  zone.textContent = mot.slice(0, indexLettre);

  let delai = enTrainDEffacer ? 40 : 80;
  if (!enTrainDEffacer && indexLettre === mot.length) {
    enTrainDEffacer = true;
    delai = 1800;
  } else if (enTrainDEffacer && indexLettre === 0) {
    enTrainDEffacer = false;
    indexMot = (indexMot + 1) % mots.length;
    delai = 400;
  }
  setTimeout(effetMachine, delai);
}

// Fait apparaître en douceur chaque bloc quand il entre dans l'écran
function faireApparaitre(entrees) {
  entrees.forEach(function (entree) {
    if (entree.isIntersecting) {
      entree.target.classList.add("visible");
    }
  });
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

// Colore dans le menu le lien de la section qu'on est en train de lire
function surlignerMenu() {
  let actuelle = "";
  sections.forEach(function (section) {
    if (window.scrollY >= section.offsetTop - 100) {
      actuelle = section.id;
    }
  });
  liensMenu.forEach(function (lien) {
    lien.classList.toggle("actif", lien.getAttribute("href") === "#" + actuelle);
  });
}

// Affiche le bouton "remonter" seulement quand on a descendu la page
function gererBoutonHaut() {
  boutonHaut.classList.toggle("visible", window.scrollY > 400);
}

// Remonte tout en haut de la page en douceur
function remonter() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Copie l'adresse e-mail dans le presse-papier
function copierEmail() {
  const email = document.getElementById("email").textContent;
  navigator.clipboard.writeText(email);
  boutonCopier.textContent = "Copié !";
  setTimeout(function () {
    boutonCopier.textContent = "Copier";
  }, 2000);
}

// Lance les deux actions à chaque défilement de la page
function auDefilement() {
  surlignerMenu();
  gererBoutonHaut();
}

const observateur = new IntersectionObserver(faireApparaitre, { threshold: 0.15 });
document.querySelectorAll(".apparait").forEach(function (bloc) {
  observateur.observe(bloc);
});

boutonTheme.addEventListener("click", changerTheme);
boutonHaut.addEventListener("click", remonter);
boutonCopier.addEventListener("click", copierEmail);
document.querySelectorAll(".onglet").forEach(function (bouton) {
  bouton.addEventListener("click", changerLangue);
});
window.addEventListener("scroll", auDefilement);

chargerTheme();
afficherAnnee();
effetMachine();
auDefilement();
