<?php
header('Content-Type: application/json');
include 'conexion.php'; 

$opcion = $_POST['opcion'] ?? '';

// Usamos el '10' que pusimos en el input hidden del HTML
if ($opcion == '10') {
    $new_pass = $_POST['new_pass'];
    
    if (!empty($new_pass)) {
        $hash = password_hash($new_pass, PASSWORD_DEFAULT);
        
        // Cambia 'admin' por el nombre de usuario que tengas en tu BD
        $stmt = $pdo->prepare("UPDATE USUARIO SET PASSWORD_HASH = ? WHERE USERNAME = 'admin'");
        
        if ($stmt->execute([$hash])) {
            echo json_encode(["exito" => true, "mensaje" => "Contraseña actualizada correctamente"]);
        } else {
            echo json_encode(["exito" => false, "mensaje" => "Error al actualizar en la base de datos"]);
        }
    } else {
        echo json_encode(["exito" => false, "mensaje" => "La contraseña no puede estar vacía"]);
    }
}
?>