<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'MATRICULA';
$user = 'root';
$pass = '';
$port = '3306';

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $opcion = $_POST['opcion'] ?? '';

    switch ($opcion) {
        case '1': // INSERTAR
            $username = $_POST['dni']; 
            $hash = password_hash($_POST['dni'], PASSWORD_DEFAULT); 

            $sql = "INSERT INTO ALUMNO 
                (DNI_ALUMNO, NOMBRES, APELLIDOS, CORREO, FECHA_NACIMIENTO, EDAD, GENERO, DIRECCION, CELULAR, NOMBRE_APODERADO, CELULAR_APODERADO, ESTADO, USERNAME, PASSWORD_HASH) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $stmt = $pdo->prepare($sql);
            $stmt->execute([    
                $_POST['dni'], $_POST['nombres'], $_POST['apellidos'], $_POST['correo'],
                $_POST['fecha_nacimiento'], $_POST['edad'], $_POST['genero'],
                $_POST['direccion'], $_POST['celular'], $_POST['nombre_apoderado'],
                $_POST['celular_apoderado'], $_POST['estado'] ?? 'En Proceso',
                $username, $hash
            ]);

            echo json_encode(["exito" => true, "mensaje" => "Alumno registrado correctamente"]);
            break;

        case '2': // EDITAR
            $sql = "UPDATE ALUMNO SET DNI_ALUMNO=?, NOMBRES=?, APELLIDOS=?, CORREO=?, FECHA_NACIMIENTO=?, EDAD=?, GENERO=?, DIRECCION=?, CELULAR=?, NOMBRE_APODERADO=?, CELULAR_APODERADO=?, ESTADO=? WHERE ID_ALUMNO=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $_POST['dni'], $_POST['nombres'], $_POST['apellidos'], $_POST['correo'],
                $_POST['fecha_nacimiento'], $_POST['edad'], $_POST['genero'],
                $_POST['direccion'], $_POST['celular'], $_POST['nombre_apoderado'],
                $_POST['celular_apoderado'], $_POST['estado'] ?? 'En Proceso',
                $_POST['id_alumno']
            ]);
            echo json_encode(["exito" => true, "mensaje" => "Alumno actualizado correctamente"]);
            break;

        case '3': // ELIMINAR
            $stmt = $pdo->prepare("DELETE FROM ALUMNO WHERE ID_ALUMNO = ?");
            $stmt->execute([$_POST['id_alumno']]);
            echo json_encode(["exito" => true, "mensaje" => "Alumno eliminado"]);
            break;

        case '4': // LISTAR
            $sql = "SELECT ID_ALUMNO, DNI_ALUMNO, NOMBRES, APELLIDOS, FECHA_NACIMIENTO, EDAD, GENERO, DIRECCION, CELULAR, CORREO, NOMBRE_APODERADO, CELULAR_APODERADO, ESTADO FROM ALUMNO ORDER BY ID_ALUMNO DESC";
            $stmt = $pdo->prepare($sql);
            $stmt->execute();
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            break;

        default:
            echo json_encode(["exito" => false, "mensaje" => "Opción no válida"]);
            break;
    }
} catch (PDOException $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error de BD: " . $e->getMessage()]);
}
?>