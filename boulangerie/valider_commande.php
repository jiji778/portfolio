<?php
session_start();
include "dbconfig.php";

if (!isset($_SESSION['loggedin'])) {
    header("Location: connexion.php");
    exit();
}
if (empty($_SESSION['panier'])) {
    header("Location: catalogue.php");
    exit();
}

$id_utilisateur = (int) $_SESSION['id'];

$total = 0;
foreach ($_SESSION['panier'] as $id_produit => $quantite) {
    $prod = $conn->query("SELECT prix FROM produits WHERE id = $id_produit")->fetch_assoc();
    $total += $prod["prix"] * $quantite;
}

$sql = "INSERT INTO commandes (id_utilisateur, total) VALUES ($id_utilisateur, $total)";
$conn->query($sql);
$id_commande = $conn->insert_id;

foreach ($_SESSION['panier'] as $id_produit => $quantite) {
    $prod = $conn->query("SELECT prix FROM produits WHERE id = $id_produit")->fetch_assoc();
    $prix = $prod["prix"];
    $sql = "INSERT INTO details_commande (id_commande, id_produit, quantite, prix_unitaire)
            VALUES ($id_commande, $id_produit, $quantite, $prix)";
    $conn->query($sql);
}

unset($_SESSION['panier']);

$conn->close();
include "header.php";
?>
    <h2>Commande validée !</h2>
    <p class="message succes">
        Merci, votre commande n&deg;<?php echo $id_commande; ?> a bien ete enregistree.
    </p>
    <p><a href="mes_commandes.php">Voir mes commandes</a></p>
<?php include "footer.php"; ?>
