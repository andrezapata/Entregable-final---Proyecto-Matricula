<?php
header('Content-Type: application/json');

try {

    // CONEXIÓN
    $pdo = new PDO("mysql:host=localhost;dbname=MATRICULA;charset=utf8","root","");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $opcion = $_POST['opcion'] ?? '';

    switch ($opcion) {

        /* ========================================================
           1. REGISTRAR MATRÍCULA
        ======================================================== */
        case '1':

            $id_alumno = $_POST['id_alumno'] ?? '';
            $id_curso  = $_POST['id_curso'] ?? '';

            // VALIDACIÓN
            if (empty($id_alumno) || empty($id_curso)) {
                echo json_encode([
                    "exito" => false,
                    "mensaje" => "Debe seleccionar alumno y curso"
                ]);
                exit;
            }

            // EVITAR DUPLICADOS
            $check = $pdo->prepare("
                SELECT COUNT(*) 
                FROM MATRICULA 
                WHERE ID_ALUMNO = ? AND ID_CURSO = ?
            ");
            $check->execute([$id_alumno, $id_curso]);

            if ($check->fetchColumn() > 0) {
                echo json_encode([
                    "exito" => false,
                    "mensaje" => "El alumno ya está matriculado en este curso"
                ]);
                exit;
            }

            // INSERTAR
            $sql = "INSERT INTO MATRICULA (ID_ALUMNO, ID_CURSO, FECHA_MATRICULA, ESTADO)
                    VALUES (?, ?, CURDATE(), 'Activo')";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([$id_alumno, $id_curso]);

            echo json_encode([
                "exito" => true,
                "mensaje" => "Matrícula registrada correctamente"
            ]);
        break;


        /* ========================================================
           2. LISTAR MATRÍCULAS
        ======================================================== */
        case '2': // LISTAR
    $sql = "SELECT m.ID_MATRICULA,
                   a.NOMBRES,
                   a.APELLIDOS,
                   c.NOM_CURSO,
                   m.FECHA_MATRICULA,
                   m.ESTADO
            FROM MATRICULA m
            JOIN ALUMNO a ON m.ID_ALUMNO = a.ID_ALUMNO
            JOIN CURSO c ON m.ID_CURSO = c.ID_CURSO
            ORDER BY m.ID_MATRICULA DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "exito" => true,
        "data" => $data
    ]);
break;


        /* ========================================================
           3. ELIMINAR MATRÍCULA
        ======================================================== */
        case '3':

            $id = $_POST['id'] ?? '';

            if (empty($id)) {
                echo json_encode([
                    "exito" => false,
                    "mensaje" => "ID inválido"
                ]);
                exit;
            }

            $stmt = $pdo->prepare("DELETE FROM MATRICULA WHERE ID_MATRICULA = ?");
            $stmt->execute([$id]);

            echo json_encode([
                "exito" => true,
                "mensaje" => "Matrícula eliminada"
            ]);
        break;


        /* ========================================================
           DEFAULT
        ======================================================== */
        default:
            echo json_encode([
                "exito" => false,
                "mensaje" => "Opción inválida"
            ]);
    }

} catch (PDOException $e) {

    echo json_encode([
        "exito" => false,
        "mensaje" => "Error en el servidor"
        // Para debug puedes usar:
        // "detalle" => $e->getMessage()
    ]);
}