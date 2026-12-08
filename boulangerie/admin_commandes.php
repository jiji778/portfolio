<?php
include "dbconfig.php";
include "header.php";

if (!isset($_SESSION['loggedin']) || $_SESSION['role'] != 'admin') {
    echo "<p class='message erreur'>Acces reserve a l'administrateur.</p>";
    include "footer.php";
    exit();
}

if (isset($_POST['id_commande']) && isset($_POST['statut'])) {
    $id = (int) $_POST['id_commande'];
    $statut = $conn->real_escape_string($_POST['statut']);
    $conn->query("UPDATE commandes SET statut = '$statut' WHERE id = $id");
}
?>
    <h2>Gestion des commandes</h2>
    <p><a href="admin_produits.php">Gérer les produits</a></p>
<?php
$sql = "SELECT commandes.id, commandes.total, commandes.statut,
               utilisateurs.nom, utilisateurs.prenom
        FROM commandes
        JOIN utilisateurs ON commandes.id_utilisateur = utilisateurs.id";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    echo "<table>";
    echo "<tr><th>N&deg;</th><th>Client</th><th>Total</th><th>Statut</th><th>Actions</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row["id"] . "</td>";
        echo "<td>" . $row["prenom"] . " " . $row["nom"] . "</td>";
        echo "<td>" . $row["total"] . " EUR</td>";
        echo "<td>" . $row["statut"] . "</td>";
        echo "<td>";
        echo "<form action='admin_commandes.php' method='post' style='border:none;padding:0;'>";
        echo "<input type='hidden' name='id_commande' value='" . $row["id"] . "'>";
        echo "<button type='submit' name='statut' value='prete'>Prete</button> ";
        echo "<button type='submit' name='statut' value='livree'>Livree</button>";
        echo "</form>";
        echo "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>Aucune commande pour le moment.</p>";
}
$conn->close();
include "footer.php";
?>
