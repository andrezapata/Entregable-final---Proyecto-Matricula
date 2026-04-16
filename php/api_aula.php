<?php
// PASO #1: CABECERAS HTTP
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");

// PASO #2: CONEXIÓN A LA BASE DE DATOS
$servidor = "localhost";
$usuario  = "root";
$password = ""; 
$base_datos = "MATRICULA";
$port = "3306"; // Asegúrate de que este sea el puerto correcto de tu MySQL

try {
    // EL CAMBIO ESTÁ AQUÍ: Se agrega el port=$port dentro del primer string
    $dsn = "mysql:host=$servidor;port=$port;dbname=$base_datos;charset=utf8";
    $pdo = new PDO($dsn, $usuario, $password);
    
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(["mensaje" => "Error de conexion: " . $e->getMessage()]);
    exit();
}

// PASO #3: CAPTURAMOS EL MÉTODO
$metodoHTTP = $_SERVER['REQUEST_METHOD'];

// PASO #4: PETICIONES CON SWITCH
switch ($metodoHTTP) {
    case 'GET':
        if(isset($_GET['id'])) {
            $sql = "SELECT * FROM AULA WHERE ID_AULA = :id";
            $stmt = $pdo->prepare($sql);
            $stmt->execute(['id' => $_GET['id']]);
            $resultado = $stmt->fetch(PDO::FETCH_ASSOC);
        } else {
            $sql = "SELECT * FROM AULA";
            $stmt = $pdo->prepare($sql);
            $stmt->execute();
            $resultado = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
        
        // Si no hay datos, devolvemos un array vacío en lugar de false
        echo json_encode($resultado ? $resultado : []);
        break;

    case 'POST':
        // Leer el JSON que envía el cliente
        $datosJSON = json_decode(file_get_contents("php://input"));

        // Validar que lleguen los datos requeridos
        if (!empty($datosJSON->nivel) && !empty($datosJSON->grado) && !empty($datosJSON->seccion)) {
            
            $sql = "INSERT INTO AULA (NIVEL, GRADO, SECCION, VACANTES_TOTALES, VACANTES_DISPONIBLES) 
                    VALUES (:nivel, :grado, :seccion, :totales, :disponibles)";
            
            $stmt = $pdo->prepare($sql);
            
            // Ejecutar con los datos del JSON
            $exito = $stmt->execute([
                'nivel' => $datosJSON->nivel,
                'grado' => $datosJSON->grado,
                'seccion' => $datosJSON->seccion,
                'totales' => $datosJSON->vacantes_totales,
                'disponibles' => $datosJSON->vacantes_disponibles
            ]);

            if ($exito) {
                http_response_code(201); // Created
                echo json_encode(["mensaje" => "Aula creada con éxito."]);
            } else {
                http_response_code(503); // Service Unavailable
                echo json_encode(["mensaje" => "No se pudo crear el aula."]);
            }
        } else {
            http_response_code(400); // Bad Request
            echo json_encode(["mensaje" => "Datos incompletos. Faltan campos requeridos."]);
        }
        break;

    default:
        echo json_encode(["mensaje" => "Método no soportado"]);
        break;
}
?>