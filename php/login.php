<?php
// 1. Iniciar sesión siempre al principio
session_start();
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'matricula';
$user = 'root';
$pass = ''; 

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $usuarioIngresado = $_POST['user'] ?? '';
    $passwordIngresada = $_POST['pass'] ?? '';

    // Buscamos al usuario
    $sql = "SELECT ID, PASSWORD_HASH FROM USUARIO WHERE USERNAME = :usuario LIMIT 1";
    $stmt = $pdo->prepare($sql);
    $stmt->bindParam(':usuario', $usuarioIngresado);
    $stmt->execute();

    $usuarioFila = $stmt->fetch(PDO::FETCH_ASSOC);

    // CORRECCIÓN: Usar índices en MAYÚSCULAS para que coincidan con su BD
    if ($usuarioFila && password_verify($passwordIngresada, $usuarioFila['PASSWORD_HASH'])) {
        
        $_SESSION['usuario_id'] = $usuarioFila['ID'];

        echo json_encode([
            "exito" => true,
            "mensaje" => "Login correcto"
        ], JSON_UNESCAPED_UNICODE);

    } else {
        echo json_encode([
            "exito" => false,
            "mensaje" => "Usuario o contraseña incorrectos."
        ], JSON_UNESCAPED_UNICODE);
    }

} catch (PDOException $e) {
    echo json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión: " . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}
?>