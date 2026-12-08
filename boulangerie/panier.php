<?php
include "dbconfig.php";
include "header.php";

if (!isset($_SESSION['loggedin'])) {
    echo "<p>Veuillez vous <a href='connexion.php'>connecter</a>.</p>";
    include "footer.php";
    exit();
}
?>
    <h2>Mon panier</h2>

<?php
if (empty($_SESSION['panier'])) {
    echo "<p>Votre panier est vide. <a href='catalogue.php'>Voir le catalogue</a></p>";
} else {
    echo "<table>";
    echo "<tr><th>Produit</th><th>Prix unitaire</th><th>Quantite</th><th>Sous-total</th></tr>";

    $total = 0;
    foreach ($_SESSION['panier'] as $id_produit => $quantite) {
        $sql = "SELECT * FROM produits WHERE id = $id_produit";
        $prod = $conn->query($sql)->fetch_assoc();

        $sous_total = $prod["prix"] * $quantite;
        $total += $sous_total;

        echo "<tr>";
        echo "<td>" . $prod["nom"] . "</td>";
        echo "<td>" . $prod["prix"] . " EUR</td>";
        echo "<td>" . $quantite . "</td>";
        echo "<td>" . $sous_total . " EUR</td>";
        echo "</tr>";
    }

    echo "<tr><th colspan='3'>Total</th><th>" . $total . " EUR</th></tr>";
    echo "</table>";

    echo "<form action='valider_commande.php' method='post'>";
    echo "<button type='submit'>Valider la commande</button>";
    echo "</form>";
    echo "<p><a href='vider_panier.php'>Vider le panier</a></p>";
}
$conn->close();
include "footer.php";
?>
