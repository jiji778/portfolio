<?php
session_start();
if (!isset($_SESSION['loggedin'])) {
    header("Location: connexion.php");
    exit();
}

$id_produit = (int) $_POST["id_produit"];
$quantite = (int) $_POST["quantite"];

if (!isset($_SESSION['panier'])) {
    $_SESSION['panier'] = array();
}

if (isset($_SESSION['panier'][$id_produit])) {
    $_SESSION['panier'][$id_produit] += $quantite;
} else {
    $_SESSION['panier'][$id_produit] = $quantite;
}

header("Location: panier.php");
exit();
?>
