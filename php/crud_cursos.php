<?php
// php/crud_cursos.php
header('Content-Type: application/json');

// --- CONFIGURACIÓN DE CONEXIÓN ---
$host = 'localhost';
$db   = 'MATRICULA';
$user = 'root';
$pass = '';
$port = '3306'; // Tu puerto específico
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
        
        case '1': // ================= REGISTRAR =================
            // ERROR CORREGIDO: No envíes ID_CURSO si es AUTO_INCREMENT
            $id_aula = $_POST['id_aula'];
            $codigo  = $_POST['codigo_curso'];
            $nombre  = $_POST['nom_curso'];
            $credito = $_POST['credito'];

            $sql = "INSERT INTO CURSO (ID_AULA, CODIGO_CURSO, NOM_CURSO, CREDITO) VALUES (?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            
            if ($stmt->execute([$id_aula, $codigo, $nombre, $credito])) {
                echo json_encode(["exito" => true, "mensaje" => "Curso guardado correctamente"]);
            }
            break;

        case '2': // ================= EDITAR =================
            $id_curso = $_POST['id_curso'];
            $id_aula  = $_POST['id_aula'];
            $codigo   = $_POST['codigo_curso'];
            $nombre   = $_POST['nom_curso'];
            $credito  = $_POST['credito'];

            $sql = "UPDATE CURSO SET ID_AULA = ?, CODIGO_CURSO = ?, NOM_CURSO = ?, CREDITO = ? WHERE ID_CURSO = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id_aula, $codigo, $nombre, $credito, $id_curso]);
            echo json_encode(["exito" => true, "mensaje" => "Curso actualizado"]);
            break;

        case '3': // ================= ELIMINAR =================
            $id_curso = $_POST['id_curso'];
            $sql = "DELETE FROM CURSO WHERE ID_CURSO = ?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id_curso]);
            echo json_encode(["exito" => true, "mensaje" => "Curso eliminado"]);
            break;

        case '4': // ================= LISTAR (Sincronización Total) =================
            $sql = "SELECT 
                        c.ID_CURSO, 
                        c.CODIGO_CURSO, 
                        c.NOM_CURSO, 
                        c.CREDITO,
                        c.ID_AULA,
                        IFNULL(CONCAT(a.GRADO, '° ', a.SECCION, ' (', a.NIVEL, ')'), 'Sin Aula') as INFO_AULA 
                    FROM CURSO c
                    LEFT JOIN AULA a ON c.ID_AULA = a.ID_AULA
                    ORDER BY c.ID_CURSO DESC";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute();
            echo json_encode($stmt->fetchAll());
            break;

        case '5': // ================= OBTENER AULAS (Para el Select) =================
            $sql = "SELECT ID_AULA, CONCAT(GRADO, ' ', SECCION, ' (', NIVEL, ')') AS NOMBRE_AULA FROM AULA";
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