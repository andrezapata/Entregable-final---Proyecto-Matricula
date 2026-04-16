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
            $dni = $_POST['dni'];
            
            // 1. Verificar si el DNI ya existe
            $check = $pdo->prepare("SELECT COUNT(*) FROM ALUMNO WHERE DNI_ALUMNO = ?");
            $check->execute([$dni]);
            if ($check->fetchColumn() > 0) {
                echo json_encode(["exito" => false, "mensaje" => "Ya existe un alumno con ese DNI"]);
                break;
            }

            // Usaremos el DNI como username y password por defecto
            $username = $dni; 
            $hash = password_hash($dni, PASSWORD_DEFAULT); 

            try {
                // INICIAR TRANSACCIÓN (Para que se hagan los dos INSERTS o ninguno)
                $pdo->beginTransaction();

                // 2. PRIMERO: Insertar en la tabla USUARIO (Indispensable para la FK)
                $sqlUser = "INSERT INTO USUARIO (USERNAME, PASSWORD_HASH, ESTADO) VALUES (?, ?, 1)";
                $stmtUser = $pdo->prepare($sqlUser);
                $stmtUser->execute([$username, $hash]);

                // 3. SEGUNDO: Insertar en la tabla ALUMNO
                $sqlAlu = "INSERT INTO ALUMNO 
                    (DNI_ALUMNO, NOMBRES, APELLIDOS, CORREO, FECHA_NACIMIENTO, EDAD, GENERO, DIRECCION, CELULAR, NOMBRE_APODERADO, CELULAR_APODERADO, ESTADO, USERNAME, PASSWORD_HASH) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

                $stmtAlu = $pdo->prepare($sqlAlu);
                $stmtAlu->execute([    
                    $dni, $_POST['nombres'], $_POST['apellidos'], $_POST['correo'],
                    $_POST['fecha_nacimiento'], $_POST['edad'], $_POST['genero'],
                    $_POST['direccion'], $_POST['celular'], $_POST['nombre_apoderado'],
                    $_POST['celular_apoderado'], $_POST['estado'] ?? 'En Proceso',
                    $username, $hash
                ]);

                // Confirmar cambios
                $pdo->commit();
                echo json_encode(["exito" => true, "mensaje" => "Alumno y Usuario registrados correctamente"]);

            } catch (Exception $e) {
                // Si algo falla en el proceso, deshacemos todo
                $pdo->rollBack();
                echo json_encode(["exito" => false, "mensaje" => "Error al registrar: " . $e->getMessage()]);
            }
            break;

        case '2': // EDITAR
            // (Tu código de editar está bien, solo asegúrate de que el ID llegue correctamente)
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
            // Nota: Debido a la FK, podrías tener problemas al borrar si no borras el usuario también.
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