  <?php
  // --- PARTE 1: PROCESAMIENTO PHP (Sincronización con HeidiSQL) ---
  if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['user'])) {
      header('Content-Type: application/json');
      
      $servidor   = "localhost";
      $usuario_db = "root";
      $password   = ""; 
      $base_datos = "MATRICULA"; // Tu base de datos confirmada

      try {
          $conexion = new PDO("mysql:host=$servidor;dbname=$base_datos", $usuario_db, $password);
          $conexion->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
          $conexion->exec("set names utf8");

          $u = $_POST['user'] ?? '';
          $p = $_POST['pass'] ?? '';

          // Buscamos al usuario en tu tabla USUARIO
          $sql = "SELECT * FROM USUARIO WHERE USERNAME = :u AND ESTADO = 1 LIMIT 1";
          $stmt = $conexion->prepare($sql);
          $stmt->bindParam(':u', $u);
          $stmt->execute();
          $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

          // Verificamos la contraseña con el hash que insertaste en HeidiSQL
          if ($usuario && password_verify($p, $usuario['PASSWORD_HASH'])) {
              session_start();
              $_SESSION['usuario'] = $usuario['USERNAME'];
              echo json_encode(["status" => "success"]); 
          } else {
              echo json_encode(["status" => "error", "message" => "Usuario o contraseña incorrectos."]);
          }

      } catch (PDOException $e) {
          // Error capturado en tus capturas de pantalla
          echo json_encode(["status" => "error", "message" => "Error de BD: " . $e->getMessage()]);
      }
      exit; 
  }
  ?>

  <!DOCTYPE html>
  <html lang="es">
  <head>
      <meta charset="UTF-8">
      <title>Login - Sistema de Matrícula</title>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.0.2/dist/css/bootstrap.min.css" rel="stylesheet">
      <link rel="stylesheet" href="css/login.css">
      <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  </head>
  <body>

      <article class="login-card">
          <h1 class="titulo">Iniciar Sesión</h1>
          <form id="loginForm">
              <input type="text" id="txtusuario" placeholder="Usuario" required>
              <input type="password" id="txtpassword" placeholder="Contraseña" required>
              <button type="submit" class="boton">Entrar</button>
          </form>
      </article>

      <script>
      $(document).ready(function () {
        $("#loginForm").submit(function (evento) {
          evento.preventDefault();
          
          let usuario = $("#txtusuario").val();
          let password = $("#txtpassword").val();

          $.ajax({
            url: "login.php", // Apunta a este mismo archivo
            type: "POST",
            dataType: "json",
            data: {
              user: usuario,
              pass: password,
            },
            beforeSend: function () {
              Swal.fire({
                title: "Validando credenciales...",
                html: "Por favor, espere un momento.",
                allowOutsideClick: false,
                didOpen: () => { Swal.showLoading(); },
              });
            },
            success: function (respuesta) {
              // CORRECCIÓN: Usamos 'status' y 'success' para sincronizar con el PHP superior
              if (respuesta.status === "success") { 
                Swal.fire({
                  icon: "success",
                  title: "¡Acceso Concedido!",
                  text: "Has iniciado sesión correctamente.",
                  showConfirmButton: false,
                  timer: 2000,
                }).then(() => {
                  // Redirige al dashboard en la misma carpeta
                  window.location.href = "dashboard2.php"; 
                });
              } else {
                Swal.fire({
                  icon: "error",
                  title: "Acceso Denegado",
                  text: respuesta.message || "Credenciales incorrectas.",
                  confirmButtonColor: "#d33",
                });
              }
            },
            error: function (xhr) {
              console.error(xhr.responseText); 
              Swal.fire({
                icon: "error",
                title: "¡Error de conexión!",
                text: "No se pudo conectar con el servidor. Verifica que MySQL esté activo en XAMPP.",
                confirmButtonColor: "#3085d6",
              });
            },
          });
        });
      });
      </script>

      <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
  </body>
  </html>