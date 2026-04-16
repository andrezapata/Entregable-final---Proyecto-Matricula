<?php
session_start(); // Ubica la sesión actual
session_unset(); // Limpia las variables (como usuario_id)
session_destroy(); // Elimina la sesión del servidor
header("Location: ../login.php"); // Te manda de vuelta al login
exit();
?>