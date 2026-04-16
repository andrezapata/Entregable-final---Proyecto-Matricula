<?php
header('Content-Type: application/json');
session_start();

// Si no hay sesión, bloquear acceso
if (!isset($_SESSION['usuario'])) {
    echo json_encode(["exito" => false, "mensaje" => "No autorizado"]);
    exit;
}

// 1. Configuración de la base de datos (Ajusta si es necesario)
$host = 'localhost';
$db   = 'MATRICULA'; // Asegúrate que este sea el nombre de tu BD
$user = 'root';
$pass = '';
$port = '3306';

try {
    // 2. Conexión PDO
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // --- A. CÁLCULO DE KPIS (TARJETAS SUPERIORES) ---

    // Total de Alumnos matriculados
    $sqlAlumnos = "SELECT COUNT(*) as total FROM ALUMNO";
    $kpiAlumnos = $pdo->query($sqlAlumnos)->fetch(PDO::FETCH_ASSOC);

    // Total de Aulas registradas
    $sqlAulas = "SELECT COUNT(*) as total FROM AULA";
    $kpiAulas = $pdo->query($sqlAulas)->fetch(PDO::FETCH_ASSOC);

    // Suma total de Vacantes Disponibles de TODAS las aulas
    $sqlVacantes = "SELECT SUM(VACANTES_DISPONIBLES) as total FROM AULA";
    $kpiVacantes = $pdo->query($sqlVacantes)->fetch(PDO::FETCH_ASSOC);

    // --- B. DATOS PARA GRAFICO DE GÉNERO (DOUGHNUT) ---
    // Agrupa y cuenta alumnos por género ('M', 'F', etc.)
    $sqlGenero = "SELECT GENERO, COUNT(*) as cantidad FROM ALUMNO GROUP BY GENERO";
    $datosGenero = $pdo->query($sqlGenero)->fetchAll(PDO::FETCH_ASSOC);

    // --- C. DATOS PARA GRAFICO DE NIVELES (BAR) ---
    // Obtiene total de vacantes y disponibles agrupado por Nivel (Primaria, Secundaria)
    $sqlNiveles = "SELECT 
                        NIVEL, 
                        SUM(VACANTES_TOTALES) as totales, 
                        SUM(VACANTES_DISPONIBLES) as disponibles 
                    FROM AULA 
                    GROUP BY NIVEL";
    $datosNiveles = $pdo->query($sqlNiveles)->fetchAll(PDO::FETCH_ASSOC);

    // 3. Estructurar y enviar respuesta JSON
    $respuesta = [
        "exito" => true,
        "datos" => [
            "kpis" => [
                "totalAlumnos" => $kpiAlumnos['total'] ?? 0,
                "totalAulas"   => $kpiAulas['total'] ?? 0,
                "vacantesDisp" => $kpiVacantes['total'] ?? 0
            ],
            "graficos" => [
                "genero"  => $datosGenero, // Array con [{GENERO: 'M', cantidad: 10}, ...]
                "niveles" => $datosNiveles // Array con [{NIVEL: 'Primaria', totales: 50, disponibles: 20}, ...]
            ]
        ]
    ];

    echo json_encode($respuesta);

} catch (PDOException $e) {
    // Si hay error en la BD, enviamos el mensaje
    echo json_encode([
        "exito" => false,
        "mensaje" => "Error de conexión o consulta: " . $e->getMessage()
    ]);
}
?>