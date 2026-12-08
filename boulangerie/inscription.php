<?php
include "dbconfig.php";
$message = "";
$type = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nom = $conn->real_escape_string($_POST["nom"]);
    $prenom = $conn->real_escape_string($_POST["prenom"]);
    $email = $conn->real_escape_string($_POST["email"]);
    $mdp = $_POST["mot_de_passe"];

    if ($nom == "" || $prenom == "" || $email == "" || $mdp == "") {
        $message = "Veuillez remplir tous les champs.";
        $type = "erreur";
    } else {
        $mdp_hache = password_hash($mdp, PASSWORD_DEFAULT);

        $sql = "INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role)
                VALUES ('$nom', '$prenom', '$email', '$mdp_hache', 'client')";

        if ($conn->query($sql) === TRUE) {
            $message = "Inscription reussie ! Vous pouvez vous connecter.";
            $type = "succes";
        } else {
            $message = "Erreur : cet email est peut-etre deja utilise.";
            $type = "erreur";
        }
    }
}
$conn->close();
include "header.php";
?>
    <h2>Inscription</h2>

    <?php if ($message != "") { echo "<p class='message $type'>$message</p>"; } ?>

    <form action="<?php echo $_SERVER['PHP_SELF']; ?>" method="post">
        <label>Nom :</label>
        <input type="text" name="nom">

        <label>Prenom :</label>
        <input type="text" name="prenom">

        <label>Email :</label>
        <input type="email" name="email">

        <label>Mot de passe :</label>
        <input type="password" name="mot_de_passe">

        <input type="submit" class="bouton" value="S'inscrire">
    </form>

<?php include "footer.php"; ?>
