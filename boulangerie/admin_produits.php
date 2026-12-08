<?php
include "dbconfig.php";
include "header.php";

if (!isset($_SESSION['loggedin']) || $_SESSION['role'] != 'admin') {
    echo "<p class='message erreur'>Acces reserve a l'administrateur.</p>";
    include "footer.php";
    exit();
}

$message = "";

if (isset($_POST['action']) && $_POST['action'] == 'ajouter') {
    $nom = $conn->real_escape_string($_POST['nom']);
    $description = $conn->real_escape_string($_POST['description']);
    $prix = (float) $_POST['prix'];
    $image = $conn->real_escape_string($_POST['image']);
    $id_cat = (int) $_POST['id_categorie'];

    $sql = "INSERT INTO produits (nom, description, prix, image, id_categorie)
            VALUES ('$nom', '$description', $prix, '$image', $id_cat)";
    if ($conn->query($sql)) {
        $message = "Produit ajoute.";
    }
}

if (isset($_POST['action']) && $_POST['action'] == 'modifier') {
    $id = (int) $_POST['id'];
    $nom = $conn->real_escape_string($_POST['nom']);
    $description = $conn->real_escape_string($_POST['description']);
    $prix = (float) $_POST['prix'];
    $image = $conn->real_escape_string($_POST['image']);
    $id_cat = (int) $_POST['id_categorie'];

    $sql = "UPDATE produits
            SET nom = '$nom', description = '$description', prix = $prix, image = '$image', id_categorie = $id_cat
            WHERE id = $id";
    if ($conn->query($sql)) {
        $message = "Produit modifie.";
    }
}

if (isset($_GET['supprimer'])) {
    $id = (int) $_GET['supprimer'];
    $conn->query("DELETE FROM produits WHERE id = $id");
    $message = "Produit supprime.";
}

$produit_a_modifier = null;
if (isset($_GET['modifier'])) {
    $id = (int) $_GET['modifier'];
    $produit_a_modifier = $conn->query("SELECT * FROM produits WHERE id = $id")->fetch_assoc();
}
?>
    <h2>Gestion des produits</h2>
    <p><a href="admin_commandes.php">Retour aux commandes</a></p>

    <?php if ($message != "") { echo "<p class='message succes'>$message</p>"; } ?>

<?php if ($produit_a_modifier == null) { ?>

    <h2>Ajouter un produit</h2>
    <form action="admin_produits.php" method="post">
        <input type="hidden" name="action" value="ajouter">
        <label>Nom :</label>
        <input type="text" name="nom">
        <label>Description :</label>
        <input type="text" name="description">
        <label>Prix (EUR) :</label>
        <input type="number" step="0.01" name="prix">
        <label>Nom de l'image (ex: pain.jpg) :</label>
        <input type="text" name="image">
        <label>Catégorie :</label>
        <select name="id_categorie">
        <?php
        $cats = $conn->query("SELECT * FROM categories");
        while ($c = $cats->fetch_assoc()) {
            echo "<option value='" . $c['id'] . "'>" . $c['nom'] . "</option>";
        }
        ?>
        </select>
        <button type="submit">Ajouter</button>
    </form>

<?php } else { ?>

    <h2>Modifier un produit</h2>
    <form action="admin_produits.php" method="post">
        <input type="hidden" name="action" value="modifier">
        <input type="hidden" name="id" value="<?php echo $produit_a_modifier['id']; ?>">
        <label>Nom :</label>
        <input type="text" name="nom" value="<?php echo $produit_a_modifier['nom']; ?>">
        <label>Description :</label>
        <input type="text" name="description" value="<?php echo $produit_a_modifier['description']; ?>">
        <label>Prix (EUR) :</label>
        <input type="number" step="0.01" name="prix" value="<?php echo $produit_a_modifier['prix']; ?>">
        <label>Nom de l'image :</label>
        <input type="text" name="image" value="<?php echo $produit_a_modifier['image']; ?>">
        <label>Catégorie :</label>
        <select name="id_categorie">
        <?php
        $cats = $conn->query("SELECT * FROM categories");
        while ($c = $cats->fetch_assoc()) {
            if ($c['id'] == $produit_a_modifier['id_categorie']) {
                echo "<option value='" . $c['id'] . "' selected>" . $c['nom'] . "</option>";
            } else {
                echo "<option value='" . $c['id'] . "'>" . $c['nom'] . "</option>";
            }
        }
        ?>
        </select>
        <button type="submit">Enregistrer</button>
        <a href="admin_produits.php">Annuler</a>
    </form>

<?php } ?>

    <h2>Liste des produits</h2>
<?php
$result = $conn->query("SELECT produits.*, categories.nom AS cat
                        FROM produits JOIN categories ON produits.id_categorie = categories.id");
echo "<table>";
echo "<tr><th>Nom</th><th>Categorie</th><th>Prix</th><th>Actions</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row["nom"] . "</td>";
    echo "<td>" . $row["cat"] . "</td>";
    echo "<td>" . $row["prix"] . " EUR</td>";
    echo "<td>";
    echo "<a href='admin_produits.php?modifier=" . $row["id"] . "'>Modifier</a> ";
    echo "<a href='admin_produits.php?supprimer=" . $row["id"] . "'>Supprimer</a>";
    echo "</td>";
    echo "</tr>";
}
echo "</table>";
$conn->close();
include "footer.php";
?>
