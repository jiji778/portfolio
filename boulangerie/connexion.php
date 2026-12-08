<?php
session_start();
include "dbconfig.php";
$message = "";

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $conn->real_escape_string($_POST["email"]);
    $mdp = $_POST["mot_de_passe"];

    $sql = "SELECT * FROM utilisateurs WHERE email = '$email'";
    $result = $conn->query($sql);

    if ($result->num_rows == 1) {
        $user = $result->fetch_assoc();
        if (password_verify($mdp, $user["mot_de_passe"])) {
            $_SESSION['loggedin'] = true;
            $_SESSION['id'] = $user['id'];
            $_SESSION['prenom'] = $user['prenom'];
            $_SESSION['role'] = $user['role'];
            header("Location: index.php");
            exit();
        } else {
            $message = "Mot de passe incorrect.";
        }
    } else {
        $message = "Aucun compte trouve avec cet email.";
    }
}
$conn->close();
include "header.php";
?>
    <h2>Connexion</h2>

    <?php if ($message != "") { echo "<p class='message erreur'>$message</p>"; } ?>

    <form action="<?php echo $_SERVER['PHP_SELF']; ?>" method="post">
        <label>Email :</label>
        <input type="email" name="email">

        <label>Mot de passe :</label>
        <input type="password" name="mot_de_passe">

        <input type="submit" class="bouton" value="Se connecter">
    </form>

<?php include "footer.php"; ?>
