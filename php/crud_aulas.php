<?php
// php/crud_aulas.php
header('Content-Type: application/json');

// --- CONFIGURACIÓN DE CONEXIÓN DIRECTA ---
$host = 'localhost';
$db   = 'MATRICULA';
$user = 'root';
$pass = '';
$port = '3306'; // Puerto que indicaste en tus capturas
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset;port=$port";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error de conexión: " . $e->getMessage()]);
    exit;
}

// --- LÓGICA DEL CRUD ---
$opcion = $_REQUEST['opcion'] ?? '';

try {
    switch ($opcion) {
        
        case '1': // ================= REGISTRAR AULA =================
            $nivel    = $_POST['nivel'];
            $grado    = $_POST['grado'];
            $seccion  = $_POST['seccion'];
            $totales  = $_POST['vacantes_totales'];
            $dispon   = $_POST['vacantes_disponibles'];

            $sql = "INSERT INTO AULA (NIVEL, GRADO, SECCION, VACANTES_TOTALES, VACANTES_DISPONIBLES) VALUES (?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            
            if ($stmt->execute([$nivel, $grado, $seccion, $totales, $dispon])) {
                echo json_encode(["exito" => true, "mensaje" => "Aula registrada correctamente"]);
            }
            break;

        case '2': // ================= EDITAR AULA =================
            $id_aula  = $_POST['id_aula'];
            $nivel    = $_POST['nivel'];
            $grado    = $_POST['grado'];
            $seccion  = $_POST['seccion'];
            $totales  = $_POST['vacantes_totales'];
            $dispon   = $_POST['vacantes_disponibles'];

            $sql = "UPDATE AULA SET NIVEL = ?, GRADO = ?, SECCION = ?, VACANTES_TOTALES = ?, VACANTES_DISPONIBLES = ? WHERE ID_AULA = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$nivel, $grado, $seccion, $totales, $dispon, $id_aula]);
            echo json_encode(["exito" => true, "mensaje" => "Aula actualizada"]);
            break;

        case '3': // ================= ELIMINAR AULA =================
            $id_aula = $_POST['id_aula'];
            $sql = "DELETE FROM AULA WHERE ID_AULA = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id_aula]);
            echo json_encode(["exito" => true, "mensaje" => "Aula eliminada"]);
            break;

        case '4': // ================= LISTAR AULAS (Sincronización Total) =================
            $sql = "SELECT ID_AULA, NIVEL, GRADO, SECCION, VACANTES_TOTALES, VACANTES_DISPONIBLES FROM AULA ORDER BY ID_AULA DESC";
            $stmt = $pdo->prepare($sql);
            $stmt->execute();
            echo json_encode($stmt->fetchAll());
            break;

        default:
            echo json_encode(["exito" => false, "mensaje" => "Opción no válida"]);
            break;
    }
} catch (PDOException $e) {
    echo json_encode(["exito" => false, "mensaje" => "Error de BD: " . $e->getMessage()]);
}
?>