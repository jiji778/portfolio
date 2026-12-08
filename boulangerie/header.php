<?php
session_start();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Boulangerie du Village</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <h1>Boulangerie du Village</h1>
        <nav>
            <a href="index.php">Accueil</a>
            <a href="catalogue.php">Catalogue</a>
            <a href="infos.php">Infos pratiques</a>

            <?php if (isset($_SESSION['loggedin'])) { ?>
                <a href="panier.php">Panier</a>
                <a href="mes_commandes.php">Mes commandes</a>
                <?php if ($_SESSION['role'] == 'admin') { ?>
                    <a href="admin_commandes.php">Admin</a>
                <?php } ?>
                <span>Bonjour <?php echo $_SESSION['prenom']; ?></span>
                <a href="deconnexion.php">Deconnexion</a>
            <?php } else { ?>
                <a href="connexion.php">Connexion</a>
                <a href="inscription.php">Inscription</a>
            <?php } ?>
        </nav>
    </header>
    <main>
