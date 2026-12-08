<?php
session_start();
unset($_SESSION['panier']);
header("Location: catalogue.php");
exit();
?>
