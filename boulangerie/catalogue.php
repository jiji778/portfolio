<?php
include "dbconfig.php";
include "header.php";
?>
    <h2>Notre catalogue</h2>

<?php
$sql_cat = "SELECT * FROM categories";
$categories = $conn->query($sql_cat);

while ($cat = $categories->fetch_assoc()) {
    echo "<div class='categorie'>";
    echo "<h2>" . $cat["nom"] . "</h2>";
    echo "<div class='produits'>";

    $id_cat = $cat["id"];
    $sql_prod = "SELECT * FROM produits WHERE id_categorie = $id_cat";
    $produits = $conn->query($sql_prod);

    while ($prod = $produits->fetch_assoc()) {
        echo "<div class='carte'>";
        echo "<img src='images/" . $prod["image"] . "' alt='" . $prod["nom"] . "'>";
        echo "<h3>" . $prod["nom"] . "</h3>";
        echo "<p>" . $prod["description"] . "</p>";
        echo "<p class='prix'>" . $prod["prix"] . " EUR</p>";

        if (isset($_SESSION['loggedin'])) {
            echo "<form action='ajouter_panier.php' method='post'>";
            echo "<input type='hidden' name='id_produit' value='" . $prod["id"] . "'>";
            echo "<input type='number' name='quantite' value='1' min='1'>";
            echo "<button type='submit'>Ajouter au panier</button>";
            echo "</form>";
        } else {
            echo "<p><a href='connexion.php'>Connectez-vous pour commander</a></p>";
        }

        echo "</div>";
    }

    echo "</div></div>";
}
$conn->close();
include "footer.php";
?>
