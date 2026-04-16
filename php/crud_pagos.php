<?php
header('Content-Type: application/json');

// Evitar que errores internos de PHP ensucien la respuesta JSON
error_reporting(0); 

try {
    // Configuración de conexión
    $pdo = new PDO("mysql:host=localhost;dbname=MATRICULA;charset=utf8", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $opcion = $_POST['opcion'] ?? '';

    switch ($opcion) {
        case '1': // REGISTRAR PAGO
            // Recibimos los datos del formulario (Asegúrate que el name en el HTML coincida)
            $id_alumno = $_POST['ID_ALUMNO'] ?? null;
            $monto     = $_POST['MONTO'] ?? 0;
            $concepto  = $_POST['CONCEPTO'] ?? '';
            $metodo    = $_POST['METODO_PAGO'] ?? 'Efectivo';

            if ($id_alumno && $monto > 0) {
                // Insertamos respetando las columnas en MAYÚSCULAS de tu tabla PAGO
                $sql = "INSERT INTO PAGO (ID_ALUMNO, MONTO, CONCEPTO, METODO_PAGO) VALUES (?, ?, ?, ?)";
                $stmt = $pdo->prepare($sql);
                $stmt->execute([$id_alumno, $monto, $concepto, $metodo]);
                echo json_encode(["exito" => true]);
            } else {
                echo json_encode(["exito" => false, "error" => "Datos incompletos o monto inválido"]);
            }
            break;

        case '2': // LISTAR PAGOS
            // Usamos JOIN para traer el nombre del alumno y no solo el ID
            $sql = "SELECT P.ID_PAGO, P.ID_ALUMNO, P.MONTO, P.CONCEPTO, P.FECHA_PAGO, P.METODO_PAGO, P.ESTADO_PAGO,
                           CONCAT(A.NOMBRES, ' ', A.APELLIDOS) AS ALUMNO 
                    FROM PAGO P 
                    JOIN ALUMNO A ON P.ID_ALUMNO = A.ID_ALUMNO 
                    ORDER BY P.ID_PAGO DESC";
            $stmt = $pdo->query($sql);
            $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Enviamos los resultados (respetando las mayúsculas para el JS)
            echo json_encode($resultados);
            break;

        case '3': // ELIMINAR PAGO
            $id = $_POST['ID_PAGO'] ?? null;
            if ($id) {
                $stmt = $pdo->prepare("DELETE FROM PAGO WHERE ID_PAGO = ?");
                $stmt->execute([$id]);
                echo json_encode(["exito" => true]);
            } else {
                echo json_encode(["exito" => false, "error" => "ID de pago no proporcionado"]);
            }
            break;
            
        default:
            echo json_encode(["exito" => false, "mensaje" => "Opción no válida"]);
    }

} catch (PDOException $e) {
    // Si hay un error (como columna no encontrada), lo capturamos aquí
    echo json_encode(["exito" => false, "error" => "Error de BD: " . $e->getMessage()]);
}   