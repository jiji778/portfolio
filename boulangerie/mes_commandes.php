<?php
include "dbconfig.php";
include "header.php";

if (!isset($_SESSION['loggedin'])) {
    echo "<p>Veuillez vous <a href='connexion.php'>connecter</a>.</p>";
    include "footer.php";
    exit();
}

$id_utilisateur = (int) $_SESSION['id'];
?>
    <h2>Mes commandes</h2>
<?php
$sql = "SELECT * FROM commandes WHERE id_utilisateur = $id_utilisateur";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    echo "<table>";
    echo "<tr><th>N&deg;</th><th>Total</th><th>Statut</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row["id"] . "</td>";
        echo "<td>" . $row["total"] . " EUR</td>";
        echo "<td>" . $row["statut"] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p>Vous n'avez pas encore passe de commande.</p>";
}
$conn->close();
include "footer.php";
?>
