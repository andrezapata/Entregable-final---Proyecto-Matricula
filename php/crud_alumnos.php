<?php
header('Content-Type: application/json');

$host = 'localhost';
$db   = 'MATRICULA';
$user = 'root';
$pass = '';
// Cambia 3306 por 3307 si MySQL no conecta
$port = '3307'; 

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $opcion = $_POST['opcion'] ?? '';

    switch ($opcion) {

        /* =========================
           1. CREAR (Registrar Nuevo)
        ========================= */
        case '1':
            if (empty($_POST['dni']) || empty($_POST['nombres']) || empty($_POST['apellidos'])) {
                echo json_encode(["exito" => false, "mensaje" => "Campos obligatorios faltantes"]);
                exit;
            }

            $username = $_POST['username'] ?? $_POST['dni'];
            $password = $_POST['password'] ?? '123456';
            $hash = password_hash($password, PASSWORD_DEFAULT);
            
            // Capturamos el estado, si no viene, por defecto es 'En Proceso'
            $estado = $_POST['estado'] ?? 'En Proceso';

            $sql = "INSERT INTO ALUMNO 
            (DNI_ALUMNO, NOMBRES, APELLIDOS, FECHA_NACIMIENTO, EDAD, GENERO, DIRECCION, CELULAR, CORREO, NOMBRE_APODERADO, CELULAR_APODERADO, USERNAME, PASSWORD_HASH, ESTADO) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $_POST['dni'], 
                $_POST['nombres'], 
                $_POST['apellidos'],
                $_POST['fecha_nac'] ?? '2000-01-01',
                $_POST['edad'] ?? 18,
                $_POST['genero'] ?? 'M',
                $_POST['direccion'] ?? '',
                $_POST['celular'] ?? '',
                $_POST['correo'] ?? '',
                $_POST['apoderado'] ?? '',
                $_POST['cel_apoderado'] ?? '',
                $username,
                $hash,
                $estado
            ]);

            echo json_encode(["exito" => true]);
            break;

        /* =========================
           2. EDITAR (Actualizar)
        ========================= */
        case '2':
            $estado = $_POST['estado'] ?? 'Activo';

            $sql = "UPDATE ALUMNO SET 
                DNI_ALUMNO=?, NOMBRES=?, APELLIDOS=?, CORREO=?, ESTADO=? 
                WHERE ID_ALUMNO=?";

            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $_POST['dni'],
                $_POST['nombres'],
                $_POST['apellidos'],
                $_POST['correo'],
                $estado,
                $_POST['id_alumno']
            ]);

            echo json_encode(["exito" => true]);
            break;

        /* =========================
           3. ELIMINAR
        ========================= */
        case '3':
            $sql = "DELETE FROM ALUMNO WHERE ID_ALUMNO=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$_POST['id_alumno']]);

            echo json_encode(["exito" => true]);
            break;

        /* =========================
           4. LISTAR (Cargar Tabla)
        ========================= */
        case '4':
            $sql = "SELECT 
                        ID_ALUMNO, 
                        DNI_ALUMNO, 
                        NOMBRES, 
                        APELLIDOS, 
                        CORREO,
                        ESTADO
                    FROM ALUMNO 
                    ORDER BY ID_ALUMNO DESC";

            $stmt = $pdo->prepare($sql);
            $stmt->execute();

            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            break;

        default:
            echo json_encode(["exito" => false, "mensaje" => "Opción no válida"]);
            break;
    }

} catch (PDOException $e) {
    echo json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión: " . $e->getMessage()
    ]);
}
?>