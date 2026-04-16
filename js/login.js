$(document).ready(function () {
  $("#loginForm").submit(function (evento) {
    evento.preventDefault();
    let usuario = $("#txtusuario").val();
    let password = $("#txtpassword").val();

    $.ajax({
      // CAMBIO 1: La ruta debe apuntar al archivo que procesa los datos
      url: "login.php", 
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
          didOpen: () => {
            Swal.showLoading();
          },
        });
      },
success: function (respuesta) {
// ... dentro de la función success de tu AJAX
if (respuesta.status === "success") { 
    Swal.fire({
        icon: "success",
        title: "¡Acceso Concedido!",
        text: "Has iniciado sesión correctamente.",
        showConfirmButton: false,
        timer: 2000,
    }).then(() => {
        // CORRECCIÓN DE RUTA:
        // Como ambos archivos están en la raíz, NO uses "php/"
        window.location.href = "dashboard2.php"; 
    });

    } else {
          Swal.fire({
            icon: "error",
            title: "Acceso Denegado",
            text: "El usuario o la contraseña son incorrectos.",
            confirmButtonColor: "#d33",
          });
        }
      },
      error: function (xhr, status, error) {
        // Tip: Consola para ver qué error exacto da el servidor
        console.error(xhr.responseText); 
        Swal.fire({
          icon: "error",
          title: "¡Error de conexión!",
          text: "No se pudo conectar con el servidor.",
          confirmButtonColor: "#3085d6",
        });
      },
    });
  });
});