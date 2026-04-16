/* ========================================================
       2. CARGAR ALUMNOS
    ======================================================== */
    function cargarAlumnos() {
    $.ajax({
        url: "php/crud_alumnos.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 4 },
        success: function (data) {
            let tbody = $('#tablaAlumnos');
            tbody.empty();
            $.each(data, function (i, alumno) {
                let estado = (alumno.ESTADO || 'Activo').trim();
                let badge = estado === 'Activo' ? 'bg-success' : 'bg-danger';
                tbody.append(`
                    <tr data-id="${alumno.ID_ALUMNO}">
                        <td>${alumno.ID_ALUMNO}</td>
                        <td>${alumno.DNI_ALUMNO}</td>
                        <td>${alumno.NOMBRES}</td>
                        <td>${alumno.APELLIDOS}</td>
                        <td>${alumno.EDAD}</td>
                        <td>${alumno.GENERO}</td>
                        <td>${alumno.DIRECCION}</td>
                        <td>${alumno.CORREO || 'Sin correo'}</td>
                        <td><span class="badge ${badge}">${estado}</span></td>
                        <td>
                            <button class="btn btn-sm btn-warning edit"><i class="fa-solid fa-pen"></i></button>
                            <button class="btn btn-sm btn-danger delete"><i class="fa-solid fa-trash"></i></button>
                        </td>
                    </tr>
                `);
            });
        }
    });
}

function abrirModalAlumno(titulo) {
    $('#tituloModal').text(titulo);
    $('#modalAlumno').css('display', 'flex');
}
    /* ========================================================
       3. CARGAR AULAS
    ======================================================== */
    function cargarAulas() {
    $.ajax({
        url: "php/crud_aulas.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 4 },
        success: function (data) {
            let tbody = $('#tablaAulas');
            tbody.empty();

            if (!data || data.length === 0) {
                tbody.append(`<tr><td colspan="6">No hay aulas registradas</td></tr>`);
                return;
            }

            $.each(data, function (index, aula) {
                let colorVacante = (aula.VACANTES_DISPONIBLES > 0) ? 'text-success' : 'text-danger';
                let fila = `
                <tr data-id="${aula.ID_AULA}">
                    <td>${aula.ID_AULA}</td>
                    <td><span class="badge bg-info">${aula.NIVEL}</span></td>
                    <td>${aula.GRADO}° ${aula.SECCION}</td>
                    <td>${aula.VACANTES_TOTALES}</td>
                    <td class="${colorVacante}">${aula.VACANTES_DISPONIBLES}</td>
                    <td>
                        <i class="fa-solid fa-pen-to-square edit-aula"></i>
                        <i class="fa-solid fa-trash delete-aula"></i>
                    </td>
                </tr>`;
                tbody.append(fila);
            });
        }
    });
}

    /* ========================================================
       4. CARGAR CURSOS
    ======================================================== */
    function cargarCursos() {
        $.ajax({
            url: "php/crud_cursos.php",
            type: "POST",
            dataType: "json",
            data: { opcion: 4 },
            success: function (data) {
                let tbody = $('#tablaCursos');
                tbody.empty();

                if (!data || data.length === 0) {
                    tbody.append(`<tr><td colspan="5">No hay cursos registrados</td></tr>`);
                    return;
                }

                $.each(data, function (index, curso) {
                    let fila = `
                    <tr data-id="${curso.ID_CURSO}">
                        <td>${curso.ID_CURSO}</td>
                        <td><code style="color:#1a73e8; font-weight:bold;">${curso.CODIGO_CURSO}</code></td>
                        <td><strong>${curso.NOM_CURSO}</strong></td>
                        <td>${curso.CREDITO}</td>
                        <td>
                            <i class="fa-solid fa-pen-to-square edit-curso" style="cursor:pointer; color:#3498db;"></i>
                            <i class="fa-solid fa-trash delete-curso" style="cursor:pointer; color:#e74c3c; margin-left:10px;"></i>
                        </td>
                    </tr>`;
                    tbody.append(fila);
                });
            }
        });
    }


$(document).ready(function () {

    /* ========================================================
       1. CERRAR SESIÓN (LOGOUT)
    ======================================================== */
    $(document).on('click', '#btnCerrarSesion', function (e) {
    e.preventDefault(); // Detiene el enlace para que actúe el JS

    Swal.fire({
        title: '¿Cerrar sesión?',
        text: "Volverás a la pantalla de login.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        confirmButtonText: 'Sí, salir'
    }).then((result) => {
        if (result.isConfirmed) {
            // Esta es la línea que hace la magia
            window.location.href = "php/logout.php"; 
        }
    });
});

    /* ========================================================
       1. NAVEGACIÓN Y CAMBIO DE VISTAS
    ======================================================== */
    function mostrarSeccion(idSeccion) {
        // Oculta todas las secciones con la clase modulo-seccion
        $('.modulo-seccion').hide(); 
        // Muestra la sección solicitada con un efecto suave
        $('#' + idSeccion).fadeIn(300);
        // Gestiona la clase 'active' en el menú lateral
        $('.sidebar-nav li').removeClass('active');
    }

    // Eventos de clic para el Sidebar
    $(document).on('click', '#btnVerEstudiantes', function (e) {
        e.preventDefault();
        mostrarSeccion('seccionEstudiantes');
        $(this).closest('li').addClass('active');
        cargarAlumnos();
    });

    $(document).on('click', '#btnVerAulas', function (e) {
        e.preventDefault();
        mostrarSeccion('seccionAulas');
        $(this).closest('li').addClass('active');
        cargarAulas();
    });

    $(document).on('click', '#btnVerCursos', function (e) {
        e.preventDefault();
        mostrarSeccion('seccionCursos');
        $(this).closest('li').addClass('active');
        cargarCursos();
    });

  });  
    /* ========================================================
       5. GESTIÓN DE MODAL Y CRUD (ESTUDIANTES)
    ======================================================== */

$(document).ready(function () {

    // --- FUNCIONES DE UTILIDAD PARA EL MODAL ---
    function abrirModal(titulo) {
        $('#tituloModal').text(titulo);
        // Mostramos el modal y quitamos la restricción de accesibilidad
        $('#modalAlumno').css('display', 'flex').removeAttr('aria-hidden');
        
        // Foco automático en el primer input con un pequeño delay para asegurar visibilidad
        setTimeout(() => {
            $('#dni').focus();
        }, 100);
    }

    function cerrarModal() {
        // Ocultamos y volvemos a poner aria-hidden="true"
        $('#modalAlumno').hide().attr('aria-hidden', 'true');
        // Devolvemos el foco al botón que abre el modal por buena práctica
        $('#btnNuevoRegistro').focus();
    }

    // --- EVENTOS ---

    // Nuevo Registro
    $('#btnNuevoRegistro').on('click', function (e) {
        e.preventDefault();
        $('#formAlumno')[0].reset();
        $('#id_alumno').val('');
        $('#opcion').val('1'); // Opción 1: Insertar
        
        abrirModal('Registrar Alumno');
    });

    // Cerrar Modal (X, Botón Cancelar o Botón Cerrar)
    $('#cerrarModal, .btn-cerrar-modal, #btnCancelar').on('click', function () {
        cerrarModal();
    });

    // Editar Registro
    $(document).on('click', '.edit', function () {
        let fila = $(this).closest('tr');
        $('#id_alumno').val(fila.data('id'));
        $('#opcion').val('2');
        $('#dni').val(fila.find('td:eq(1)').text());
        $('#nombres').val(fila.find('td:eq(2)').text());
        $('#apellidos').val(fila.find('td:eq(3)').text());
        let correo = fila.find('td:eq(7)').text();
        $('#correo').val(correo === 'Sin correo' ? '' : correo);
        abrirModalAlumno('Editar Alumno');
    });

    // Guardar (Submit Form)
    $('#formAlumno').on('submit', function (e) {
        e.preventDefault();
        let datos = $(this).serialize();

        $.ajax({
            url: "php/crud_alumnos.php",
            type: "POST",
            dataType: "json",
            data: datos,
            success: function (respuesta) {
                if (respuesta.exito) {
                    Swal.fire({
                        title: '¡Logrado!',
                        text: 'El registro se guardó correctamente',
                        icon: 'success',
                        timer: 1500
                    });

                    cerrarModal();
                    if (typeof cargarAlumnos === 'function') cargarAlumnos();
                } else {
                    Swal.fire('Error', respuesta.mensaje, 'error');
                }
            },
            error: function() {
                Swal.fire('Error', 'Hubo un problema con la conexión al servidor', 'error');
            }
        });
    });
window.cargarAlumnos = function() {
    $.ajax({
        url: "php/crud_alumnos.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 4 }, 
        success: function(res) {
            let html = "";
            let lista = Array.isArray(res) ? res : res.data;

            lista.forEach(a => {
                // --- LÓGICA DE COLORES CORREGIDA ---
                let badgeClass = "";
                let estadoActual = a.ESTADO.trim().toUpperCase(); // Convertimos a Mayúsculas para comparar

                if (estadoActual === "ACTIVO") {
                    badgeClass = "bg-success"; // Verde
                } else if (estadoActual === "INACTIVO") {
                    badgeClass = "bg-danger";  // Rojo
                } else if (estadoActual === "EN PROCESO") {
                    badgeClass = "bg-warning text-dark"; // Amarillo con letras negras para que se vea
                } else {
                    badgeClass = "bg-secondary"; // Gris por si hay otro estado
                }

                html += `
                <tr data-id="${a.ID_ALUMNO}">
                    <td>${a.ID_ALUMNO}</td>
                    <td>${a.DNI_ALUMNO}</td>
                    <td>${a.NOMBRES}</td>
                    <td>${a.APELLIDOS}</td>
                    <td>${a.EDAD}</td>
                    <td>${a.GENERO}</td>
                    <td>${a.DIRECCION}</td>
                    <td>${a.CORREO || 'Sin correo'}</td>
                    <td><span class="badge ${badgeClass}">${a.ESTADO}</span></td>
                    <td>
                        <button class="btn btn-warning btn-sm edit"><i class="fa fa-edit"></i></button>
                        <button class="btn btn-danger btn-sm delete"><i class="fa fa-trash"></i></button>
                    </td>
                </tr>`;
            });
            $("#tablaAlumnos").html(html);
        }
    });
};
    // Eliminar Registro
    $(document).on('click', '.delete', function () {
        let fila = $(this).closest('tr');
        let idAlumno = fila.data('id');

        Swal.fire({
            title: '¿Estás seguro?',
            text: "Esta acción eliminará al alumno permanentemente",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: "php/crud_alumnos.php",
                    type: "POST",
                    dataType: "json",
                    data: { opcion: 3, id_alumno: idAlumno },
                    success: function (respuesta) {
                        if (respuesta.exito) {
                            fila.fadeOut(400, function() { $(this).remove(); });
                            Swal.fire('Eliminado', 'El registro ha sido borrado', 'success');
                        } else {
                            Swal.fire('Error', 'No se pudo eliminar: ' + respuesta.mensaje, 'error');
                        }
                    }
                });
            }
        });
    });
});

/* ========================================================
   6. GESTIÓN DE MODAL Y CRUD (CURSOS)
======================================================== */

// Abrir Modal para Nuevo Curso
$(document).on('click', '#btnNuevoCurso', function (e) {
    e.preventDefault();
    $('#formCurso')[0].reset();
    $('#id_curso').val('');
    $('#opcion_curso').val('1'); // Opción 1: Insertar
    $('#tituloModalCurso').text('Registrar Nuevo Curso');
    
    // Cargamos las aulas en el select antes de mostrar el modal
    cargarSelectAulas();
    $('#modalCurso').css('display', 'flex');
});

// Cerrar Modal Curso
$(document).on('click', '#cerrarModalCurso, .btn-cerrar-modal-curso', function () {
    $('#modalCurso').hide();
});

// Función para cargar el Select de Aulas dinámicamente
function cargarSelectAulas(idSeleccionado = null) {
    $.ajax({
        url: "php/crud_cursos.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 5 }, // Opción 5 que creamos para listar aulas
        success: function (data) {
            let select = $('#id_aula_select');
            select.empty();
            select.append('<option value="">Seleccione un aula...</option>');
            $.each(data, function (index, aula) {
                let selected = (aula.ID_AULA == idSeleccionado) ? 'selected' : '';
                select.append(`<option value="${aula.ID_AULA}" ${selected}>${aula.NOMBRE_AULA}</option>`);
            });
        }
    });
}

// Enviar formulario de Curso (Guardar / Actualizar)
$('#formCurso').on('submit', function (e) {
    e.preventDefault();
    let datos = $(this).serialize();

    $.ajax({
        url: "php/crud_cursos.php",
        type: "POST",
        dataType: "json",
        data: datos,
        success: function (respuesta) {
            if (respuesta.exito) {
                Swal.fire('Éxito', respuesta.mensaje, 'success');
                $('#modalCurso').hide();
                cargarCursos(); // Recargar la tabla
            } else {
                Swal.fire('Error', respuesta.mensaje, 'error');
            }
        }
    });
});

// Editar Curso (Cargar datos en modal)
$(document).on('click', '.edit-curso', function () {
    let fila = $(this).closest('tr');
    let idCurso = fila.data('id');
    
    $('#id_curso').val(idCurso);
    $('#opcion_curso').val('2'); // Opción 2: Editar
    $('#tituloModalCurso').text('Editar Curso');
    
    $('#codigo_curso').val(fila.find('td:eq(1)').text().trim());
    $('#nom_curso').val(fila.find('td:eq(2)').text().trim());
    $('#credito').val(fila.find('td:eq(3)').text().trim());
    
    // Si guardaste el ID_AULA en un atributo data o necesitas cargarlo:
    let idAulaActual = fila.data('id-aula'); 
    cargarSelectAulas(idAulaActual);
    
    $('#modalCurso').css('display', 'flex');
});

// Eliminar Curso
$(document).on('click', '.delete-curso', function () {
    let fila = $(this).closest('tr');
    let idCurso = fila.data('id');

    Swal.fire({
        title: '¿Eliminar Curso?',
        text: "Los alumnos matriculados podrían verse afectados.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#e74c3c',
        confirmButtonText: 'Sí, eliminar'
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: "php/crud_cursos.php",
                type: "POST",
                dataType: "json",
                data: { opcion: 3, id_curso: idCurso },
                success: function (respuesta) {
                    if (respuesta.exito) {
                        fila.remove();
                        Swal.fire('Eliminado', 'El curso ha sido borrado', 'success');
                    }
                }
            });
        }
    });
});

$(document).ready(function () {
    // ... (Mantén tu código anterior de Navegación, Alumnos y Cursos) ...

    /* ========================================================
       7. GESTIÓN DE MODAL Y CRUD (AULAS)
    ======================================================== */

    // Abrir Modal para Nueva Aula
    $(document).on('click', '#btnNuevaAula', function (e) {
        e.preventDefault();
        $('#formAula')[0].reset();       // Limpia los campos
        $('#id_aula').val('');           // Limpia el ID
        $('#opcion_aula').val('1');      // Opción 1: Insertar
        $('#tituloModalAula').text('Registrar Nueva Aula');
        $('#modalAula').fadeIn(200).css('display', 'flex');
    });

    // Cerrar Modal Aula (X, botón cancelar o clic fuera)
    $(document).on('click', '#cerrarModalAula, #btnCancelarAula', function () {
        $('#modalAula').fadeOut(200);
    });

    // Enviar formulario de Aula (Guardar / Actualizar)
    $('#formAula').on('submit', function (e) {
        e.preventDefault();
        let datos = $(this).serialize();

        $.ajax({
            url: "php/crud_aulas.php",
            type: "POST",
            dataType: "json",
            data: datos,
            success: function (respuesta) {
                if (respuesta.exito) {
                    Swal.fire({
                        icon: 'success',
                        title: '¡Logrado!',
                        text: respuesta.mensaje,
                        timer: 2000
                    });
                    $('#modalAula').fadeOut(200);
                    cargarAulas(); // Refresca la tabla de aulas
                } else {
                    Swal.fire('Error', respuesta.mensaje, 'error');
                }
            },
            error: function () {
                Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
            }
        });
    });
    
    // ================= MATRÍCULA =================
$(document).on('click', '#btnMatricular', function(){

    let id_alumno = $("#selectAlumno").val();
    let id_curso = $("#selectCurso").val();

    // VALIDACIÓN
    if (!id_alumno || !id_curso) {
        Swal.fire("Error", "Debes seleccionar alumno y curso", "warning");
        return;
    }

    $.ajax({
        url: "php/crud_matricula.php",
        type: "POST",
        dataType: "json",
        data: {
            opcion: 1,
            id_alumno: id_alumno,
            id_curso: id_curso
        },
        success: function(res){

            if(res.exito){
                Swal.fire("Éxito", res.mensaje, "success");

                // Limpiar selects
                $("#selectAlumno").val("");
                $("#selectCurso").val("");

                // Recargar tabla
                listarMatriculas();

            } else {
                Swal.fire("Error", res.mensaje, "error");
            }
        },

        error: function(){
            Swal.fire("Error", "No se pudo conectar con el servidor", "error");
        }
    });

});

    // Editar Aula (Cargar datos en el modal)
    $(document).on('click', '.edit-aula', function () {
        let fila = $(this).closest('tr');
        let idAula = fila.data('id');
        
        // Extraemos los datos de la fila de la tabla
        let nivel = fila.find('td:eq(1)').text().trim();
        let gradoSeccion = fila.find('td:eq(2)').text().trim(); // Ejemplo: "1° A"
        let grado = gradoSeccion.split('°')[0];
        let seccion = gradoSeccion.split(' ')[1];
        let totales = fila.find('td:eq(3)').text().trim();
        let disponibles = fila.find('td:eq(4)').text().trim();

        // Llenamos el formulario
        $('#id_aula').val(idAula);
        $('#opcion_aula').val('2'); // Opción 2: Editar
        $('#tituloModalAula').text('Editar Aula');
        
        $('#nivel').val(nivel);
        $('#grado').val(grado);
        $('#seccion').val(seccion);
        $('#vacantes_totales').val(totales);
        $('#vacantes_disponibles').val(disponibles);

        $('#modalAula').fadeIn(200).css('display', 'flex');
    });

    // Eliminar Aula
    $(document).on('click', '.delete-aula', function () {
        let fila = $(this).closest('tr');
        let idAula = fila.data('id');

        Swal.fire({
            title: '¿Eliminar esta aula?',
            text: "Asegúrate de que no tenga cursos o alumnos vinculados.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e74c3c',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: "php/crud_aulas.php",
                    type: "POST",
                    dataType: "json",
                    data: { opcion: 3, id_aula: idAula },
                    success: function (respuesta) {
                        if (respuesta.exito) {
                            fila.fadeOut(400, function() { $(this).remove(); });
                            Swal.fire('Eliminado', 'El aula ha sido borrada.', 'success');
                        } else {
                            Swal.fire('Error', respuesta.mensaje, 'error');
                        }
                    }
                });
            }
        });
    });
});

/* ========================================================
   8. GESTIÓN DE MODAL Y CRUD (CURSOS)
======================================================== */

// Función para cargar el Select de Aulas (Necesario para la FK de tu tabla)
function cargarSelectAulasCurso(idSeleccionado = null) {
    $.ajax({
        url: "php/crud_aulas.php", // Reutilizamos el crud de aulas para listar
        type: "POST",
        dataType: "json",
        data: { opcion: 4 }, // Suponiendo que opción 4 devuelve todas las aulas
        success: function (data) {
            let select = $('#id_aula_select');
            select.empty();
            select.append('<option value="">Seleccione Aula...</option>');
            $.each(data, function (index, aula) {
                let selected = (aula.ID_AULA == idSeleccionado) ? 'selected' : '';
                select.append(`<option value="${aula.ID_AULA}" ${selected}>${aula.NIVEL} - ${aula.GRADO}° ${aula.SECCION}</option>`);
            });
        }
    });
}

// Abrir Modal Nuevo Curso
$(document).on('click', '#btnNuevoCurso', function (e) {
    e.preventDefault();
    $('#formCurso')[0].reset();
    $('#id_curso').val('');
    $('#opcion_curso').val('1'); // 1 = Insertar
    $('#tituloModalCurso').text('Registrar Nuevo Curso');
    cargarSelectAulasCurso(); // Llenar el combo de aulas
    $('#modalCurso').fadeIn(200).css('display', 'flex');
});

// Cerrar Modal Curso
$(document).on('click', '#cerrarModalCurso, #btnCancelarCurso', function () {
    $('#modalCurso').fadeOut(200);
});

// Guardar o Editar Curso
$('#formCurso').on('submit', function (e) {
    e.preventDefault();
    let datos = $(this).serialize();

    $.ajax({
        url: "php/crud_cursos.php",
        type: "POST",
        dataType: "json",
        data: datos,
        success: function (respuesta) {
            if (respuesta.exito) {
                Swal.fire('Éxito', respuesta.mensaje, 'success');
                $('#modalCurso').fadeOut(200);
                cargarCursos(); // Refrescar tabla de cursos
            } else {
                Swal.fire('Error', respuesta.mensaje, 'error');
            }
        }
    });
});

// Editar Curso (Cargar datos)
$(document).on('click', '.edit-curso', function () {
    let fila = $(this).closest('tr');
    let idCurso = fila.data('id');
    let idAula = fila.data('id-aula'); // Asegúrate de que cargarCursos() guarde este data

    $('#id_curso').val(idCurso);
    $('#opcion_curso').val('2'); // 2 = Editar
    $('#tituloModalCurso').text('Editar Curso');
    
    $('#codigo_curso').val(fila.find('td:eq(1)').text().trim());
    $('#nom_curso').val(fila.find('td:eq(2)').text().trim());
    $('#credito').val(fila.find('td:eq(3)').text().trim());
    
    cargarSelectAulasCurso(idAula);
    $('#modalCurso').fadeIn(200).css('display', 'flex');
});
/* ========================================================
        9. NAVEGACIÓN DEL MENÚ LATERAL (SPA)
    ======================================================== */

    // Variables globales para los gráficos
    let chartGenero = null;
    let chartNiveles = null;

    // Evento de navegación
    $(document).on('click', '.sidebar-nav li', function (e) {
        
        // 1. AGREGA ESTO AQUÍ (EL FILTRO)
        // Si el clic fue en cerrar sesión, salimos de esta función 
        // para que no ejecute el Swal de "Módulo en Desarrollo"
        if ($(e.target).closest('#btnCerrarSesion').length > 0) {
            return; 
        }

        e.preventDefault();
        
        // Gestión de estado activo
        $('.sidebar-nav li').removeClass('active');
        $(this).addClass('active');

        let menuTexto = $(this).text().trim();

        // Ocultamos todos los módulos
        $('.modulo-seccion, #moduloDashboard, #moduloEstudiantes, #moduloAulas, #moduloCursos, #moduloMatriculas, #moduloConfiguracion').hide();

        // Lógica de carga de secciones
        if (menuTexto.includes('Dashboard')) {
            $('#moduloDashboard').fadeIn(300);
            cargarDatosDashboard();
        } 
        else if (menuTexto.includes('Estudiantes')) {
            $('#moduloEstudiantes').fadeIn(300);
            cargarAlumnos();
        } 
        else if (menuTexto.includes('Aulas')) {
            $('#moduloAulas').fadeIn(300);
            cargarAulas();
        } 
        else if (menuTexto.includes('Cursos')) {
            $('#moduloCursos').fadeIn(300);
            cargarCursos();
        }
        else if (menuTexto.includes('Matrículas')) {
            $('#moduloMatriculas').fadeIn(300);
            cargarCombosMatricula();
            listarMatriculas();
        }
        else if (menuTexto.includes('Configuración')) {
            $('#moduloConfiguracion').fadeIn(300);
        }
        else {
            // Este es el que te está fastidiando
            Swal.fire('Módulo en Desarrollo', 'Esta sección estará disponible pronto.', 'info');
        }
    });

$('#formMiCuenta').on('submit', function (e) {
        e.preventDefault();
        let pass = $('#new_pass').val();
        
        if(pass.trim() === ""){
            Swal.fire("Atención", "Escribe una nueva contraseña para actualizar.", "info");
            return;
        }

        $.ajax({
            url: "php/crud_configuracion.php",
            type: "POST",
            dataType: "json",
            data: $(this).serialize(),
            success: function (res) {
                if (res.exito) {
                    Swal.fire("¡Actualizado!", res.mensaje, "success");
                    $('#new_pass').val("");
                } else {
                    Swal.fire("Error", res.mensaje, "error");
                }
            },
            error: function () {
                Swal.fire("Error", "No se pudo conectar con el servidor", "error");
            }
        });
    });

/* ========================================================
    10. OBTENER DATOS DEL SERVIDOR PARA DASHBOARD (SINCRONIZADO)
   ======================================================== */
function cargarDatosDashboard() {
    $.ajax({
        url: "php/dashboard_datos.php", // Archivo que debe calcular vacantes y géneros
        type: "POST",
        dataType: "json",
        success: function (res) {
            if (res.exito) {
                let info = res.datos;

                // Sincronización de tarjetas (KPIs) con datos de Aulas y Alumnos
                $('#totalEstudiantes').text(info.kpis.totalAlumnos || 0);
                $('#totalAulas').text(info.kpis.totalAulas || 0);
                $('#totalCursos').text(info.kpis.vacantesDisp || 0); // Sincronizado con vacantes de Aulas

                // Sincronización Gráfico de Género
                if (info.graficos.genero && info.graficos.genero.length > 0) {
                    let etiquetasGen = info.graficos.genero.map(item => {
                        if(item.GENERO === 'M') return 'Masculino';
                        if(item.GENERO === 'F') return 'Femenino';
                        return item.GENERO || 'Otros';
                    });
                    let valoresGen = info.graficos.genero.map(item => item.cantidad || 0);
                    dibujarGraficoGenero(etiquetasGen, valoresGen);
                }

                // Sincronización Gráfico de Niveles (Datos reales de Aulas)
                if (info.graficos.niveles && info.graficos.niveles.length > 0) {
                    let etiquetasNiv = info.graficos.niveles.map(item => item.NIVEL);
                    let totalesNiv = info.graficos.niveles.map(item => item.totales);
                    let dispNiv = info.graficos.niveles.map(item => item.disponibles); // Vacantes reales
                    dibujarGraficoNiveles(etiquetasNiv, totalesNiv, dispNiv);
                }

            } else {
                console.error("Error reportado por el servidor: " + res.mensaje);
            }
        },
        error: function (xhr) {
            console.error("Error crítico: No se pudo conectar con el archivo PHP. Revisa la ruta.");
        }
    });
}

// Carga inicial al abrir la página
cargarDatosDashboard();

/* ========================================================
    --- FUNCIONES AUXILIARES PARA DIBUJAR ---
   ======================================================== */

function dibujarGraficoGenero(etiquetas, datos) {
    let canvas = document.getElementById('graficoGenero');
    if (!canvas) return;

    let ctx = canvas.getContext('2d');
    
    // Usamos la variable global chartGenero
    if (chartGenero) { chartGenero.destroy(); }

    chartGenero = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: etiquetas,
            datasets: [{
                data: datos,
                backgroundColor: ['#3498DB', '#E74C3C', '#F1C40F', '#2ECC71'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

function dibujarGraficoNiveles(etiquetas, totales, disponibles) {
    const ctx = document.getElementById('graficoNiveles');
    if (!ctx) return;
    
    // Usamos la variable global chartNiveles
    if (chartNiveles) {
        chartNiveles.destroy();
    }

    chartNiveles = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: etiquetas,
            datasets: [
                {
                    label: 'Capacidad Total',
                    data: totales,
                    backgroundColor: '#95A5A6',
                    borderRadius: 4
                },
                {
                    label: 'Vacantes Disponibles', // Sincronizado con tabla AULA
                    data: disponibles,
                    backgroundColor: '#2ECC71',
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
// ================= MATRÍCULA =================

function cargarCombosMatricula(){

    $.ajax({
        url: "php/crud_alumnos.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 4 },
        success: function(data){
            let html = "";
            data.forEach(a=>{
                html += `<option value="${a.ID_ALUMNO}">
                    ${a.NOMBRES} ${a.APELLIDOS}
                </option>`;
            });
            $("#selectAlumno").html(html);
        }
    });

    $.ajax({
        url: "php/crud_cursos.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 4 },
        success: function(data){
            let html = "";
            data.forEach(c=>{
                html += `<option value="${c.ID_CURSO}">
                    ${c.NOM_CURSO}
                </option>`;
            });
            $("#selectCurso").html(html);
        }
    });
}

function listarMatriculas(){
    $.ajax({
        url: "php/crud_matricula.php",
        type: "POST",
        dataType: "json",
        data: { opcion: 2 },
        success: function(res){

            let html = "";

            if(!res.exito){
                Swal.fire("Error", res.mensaje, "error");
                return;
            }

            res.data.forEach(m=>{
                html += `
                <tr>
                    <td>${m.ID_MATRICULA}</td>
                    <td>${m.NOMBRES} ${m.APELLIDOS}</td>
                    <td>${m.NOM_CURSO}</td>
                    <td>${m.FECHA_MATRICULA}</td>
                    <td>
                        <button class="btn btn-danger btn-sm"
                        onclick="eliminarMatricula(${m.ID_MATRICULA})">
                        <i class="fa fa-trash"></i>
                        </button>
                    </td>
                </tr>`;
            });

            $("#tablaMatriculas").html(html);
        }
    });
}

function eliminarMatricula(id){

    Swal.fire({
        title: "¿Eliminar?",
        icon: "warning",
        showCancelButton: true
    }).then((result)=>{

        if(result.isConfirmed){

            $.ajax({
                url: "php/crud_matricula.php",
                type: "POST",
                data: {
                    opcion: 3,
                    id: id
                },
                success: function(){
                    listarMatriculas();
                }
            });

        }
    });
}

// ================= PAGOS =================

$(document).ready(function() {
    
    // 1. NAVEGACIÓN: Muestra la sección y carga los datos
    // Esto quita el aviso de "Módulo en Desarrollo" al activar la sección real
    $('#btnVerPagos').off('click').on('click', function(e) {
        e.preventDefault();
        
        // Gestión de vistas
        $('.modulo-seccion').hide(); 
        $('#seccionPagos').fadeIn(300); 
        
        // Gestión de menú lateral
        $('.sidebar-nav li').removeClass('active');
        $(this).closest('li').addClass('active');

        // Carga de datos
        cargarPagos(); 
    });

    // 2. FUNCIÓN PARA LISTAR PAGOS
    window.cargarPagos = function() {
        $.post('php/crud_pagos.php', { opcion: '2' }, function(data) {
            let html = "";
            
            if (!data || data.length === 0) {
                html = "<tr><td colspan='7' class='text-center'>No hay pagos registrados en la base de datos</td></tr>";
            } else {
                data.forEach(p => {
                    // Acceso a datos usando MAYÚSCULAS según la BD
                    // Se incluye ALUMNO que viene del JOIN en el PHP
                    html += `
                    <tr>
                        <td>${p.ID_PAGO}</td>
                        <td>${p.ALUMNO || 'Sin asignar'}</td>
                        <td><b>S/ ${parseFloat(p.MONTO).toFixed(2)}</b></td>
                        <td>${p.CONCEPTO}</td>
                        <td><span class="badge bg-info">${p.METODO_PAGO}</span></td>
                        <td>${p.FECHA_PAGO}</td>
                        <td>
                            <button class="btn btn-danger btn-sm" onclick="eliminarPago(${p.ID_PAGO})">
                                <i class="fa fa-trash"></i>
                            </button>
                        </td>
                    </tr>`;
                });
            }
            $('#tablaPagos').html(html);
        }, 'json').fail(function() {
            console.error("Error al conectar con crud_pagos.php");
        });
    };

    // 3. GUARDAR PAGO (MODAL)
    $('#formPago').submit(function(e) {
        e.preventDefault();
        let datos = $(this).serialize() + '&opcion=1';
        
        $.post('php/crud_pagos.php', datos, function(res) {
            if(res.exito) {
                Swal.fire({
                    title: '¡Registrado!',
                    text: 'El pago se guardó correctamente',
                    icon: 'success',
                    timer: 1500
                });
                $('#modalPago').hide();
                $('#formPago')[0].reset();
                cargarPagos();
            } else {
                Swal.fire('Error', res.error || 'No se pudo guardar el pago', 'error');
            }
        }, 'json');
    });

    // 4. ELIMINAR PAGO
    window.eliminarPago = function(id) {
        Swal.fire({
            title: '¿Eliminar pago?',
            text: "Esta acción no se puede deshacer",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, borrar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                $.post('php/crud_pagos.php', { opcion: '3', ID_PAGO: id }, function(res) {
                    if(res.exito) {
                        cargarPagos();
                        Swal.fire('Eliminado', 'El registro ha sido borrado', 'success');
                    } else {
                        Swal.fire('Error', 'No se pudo eliminar el registro', 'error');
                    }
                }, 'json');
            }
        });
    };
});