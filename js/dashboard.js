$(document).ready(function () {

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

            if (!data || data.length === 0) {
                tbody.append(`<tr><td colspan="14">No hay registros</td></tr>`);
                return;
            }

            $.each(data, function (index, alumno) {
                let estado = (alumno.ESTADO || 'En Proceso').trim();
                let claseColor = '';
                if (estado === 'Activo') claseColor = 'bg-success';
                else if (estado === 'Inactivo') claseColor = 'bg-danger';
                else if (estado === 'En Proceso') claseColor = 'bg-warning';
                else claseColor = 'bg-secondary';

                let genero = alumno.GENERO === 'M' ? 'Masculino' : alumno.GENERO === 'F' ? 'Femenino' : alumno.GENERO;

                let fila = `
                <tr data-id="${alumno.ID_ALUMNO}">
                    <td>${alumno.ID_ALUMNO}</td>
                    <td>${alumno.DNI_ALUMNO}</td>
                    <td>${alumno.NOMBRES}</td>
                    <td>${alumno.APELLIDOS}</td>
                    <td>${alumno.FECHA_NACIMIENTO}</td>
                    <td>${alumno.EDAD}</td>
                    <td>${genero}</td>
                    <td>${alumno.DIRECCION}</td>
                    <td>${alumno.CELULAR}</td>
                    <td>${alumno.CORREO || 'Sin correo'}</td>
                    <td>${alumno.NOMBRE_APODERADO}</td>
                    <td>${alumno.CELULAR_APODERADO}</td>
                    <td><span class="badge ${claseColor}">${estado}</span></td>
                    <td>
                        <i class="fa-solid fa-pen-to-square edit" style="cursor:pointer; color:#3498db;"></i>
                        <i class="fa-solid fa-trash delete" style="cursor:pointer; color:#e74c3c; margin-left:10px;"></i>
                    </td>
                </tr>`;
                tbody.append(fila);
            });
        },
        error: function () { console.error("Error al cargar alumnos"); }
    });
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
                        <td class="${colorVacante}" style="font-weight:bold;">${aula.VACANTES_DISPONIBLES}</td>
                        <td>
                            <i class="fa-solid fa-pen-to-square edit-aula" style="cursor:pointer; color:#3498db;"></i>
                            <i class="fa-solid fa-trash delete-aula" style="cursor:pointer; color:#e74c3c; margin-left:10px;"></i>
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

    /* ========================================================
       5. GESTIÓN DE MODAL Y CRUD (ESTUDIANTES)
    ======================================================== */
    $('#btnNuevoRegistro').on('click', function (e) {
        e.preventDefault();
        $('#formAlumno')[0].reset();
        $('#id_alumno').val('');
        $('#opcion').val('1');
        $('#tituloModal').text('Registrar Alumno');
        $('#modalAlumno').css('display', 'flex');
    });

    $('#cerrarModal, .btn-cerrar-modal').on('click', function () {
        $('#modalAlumno').hide();
    });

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
                    Swal.fire('Éxito', 'Registro procesado correctamente', 'success');
                    $('#modalAlumno').hide();
                    cargarAlumnos();
                } else {
                    Swal.fire('Error', respuesta.mensaje, 'error');
                }
            }
        });
    });

    $(document).on('click', '.edit', function () {
        let fila = $(this).closest('tr');
        $('#id_alumno').val(fila.data('id'));
        $('#opcion').val('2');
        $('#tituloModal').text('Editar Alumno');
        $('#dni').val(fila.find('td:eq(1)').text());
        $('#nombres').val(fila.find('td:eq(2)').text());
        $('#apellidos').val(fila.find('td:eq(3)').text());
        let correo = fila.find('td:eq(4)').text();
        $('#correo').val(correo === 'Sin correo' ? '' : correo);
        $('#estado').val(fila.find('span.badge').text().trim());
        $('#modalAlumno').css('display', 'flex');
    });

    $(document).on('click', '.delete', function () {
        let fila = $(this).closest('tr');
        let idAlumno = fila.data('id');

        Swal.fire({
            title: '¿Eliminar?',
            text: "Esta acción no se puede deshacer",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: "php/crud_alumnos.php",
                    type: "POST",
                    dataType: "json",
                    data: { opcion: 3, id_alumno: idAlumno },
                    success: function (respuesta) {
                        if (respuesta.exito) {
                            fila.remove();
                            Swal.fire('Eliminado', 'El registro ha sido borrado', 'success');
                        }
                    }
                });
            }
        });
    });

    // Carga inicial por defecto
    cargarAlumnos();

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
                tbody.append(`<tr><td colspan="6">No hay cursos registrados</td></tr>`);
                return;
            }

            $.each(data, function (index, curso) {
                let fila = `
                <tr data-id="${curso.ID_CURSO}" data-id-aula="${curso.ID_AULA}">
                    <td>${curso.ID_CURSO}</td>
                    <td><code style="color:#1a73e8; font-weight:bold;">${curso.CODIGO_CURSO}</code></td>
                    <td><strong>${curso.NOM_CURSO}</strong><br><small class="text-muted">${curso.AULA_INFO}</small></td>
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
    e.preventDefault();
    
    // Gestión de estado activo
    $('.sidebar-nav li').removeClass('active');
    $(this).addClass('active');

    let menuTexto = $(this).text().trim();

    // Ocultamos todos los módulos (Usa clases para que sea más limpio)
    $('.modulo-seccion, #moduloDashboard, #moduloEstudiantes, #moduloAulas, #moduloCursos').hide();

    // Lógica de carga de secciones
    if (menuTexto === 'Dashboard') {
        $('#moduloDashboard').fadeIn(300);
        cargarDatosDashboard();
    } 
    else if (menuTexto === 'Estudiantes') {
        $('#moduloEstudiantes').fadeIn(300);
        cargarAlumnos();
    } 
    else if (menuTexto === 'Aulas') {
        $('#moduloAulas').fadeIn(300);
        cargarAulas(); // Asegúrate de tener esta función definida
    } 
    else if (menuTexto === 'Cursos') {
        $('#moduloCursos').fadeIn(300);
        cargarCursos(); // Asegúrate de tener esta función definida
    }
    else {
        Swal.fire('Módulo en Desarrollo', 'Esta sección estará disponible pronto.', 'info');
    }
});

// Dentro de $(document).ready o al final del archivo
$('#btnVerAulas').on('click', function() {
    $('.modulo-seccion').hide();
    $('#moduloAulas').show();
    cargarAulas(); // <--- Aquí es donde fallaba porque no estaba definida arriba
});

/* ========================================================
    10. OBTENER DATOS DEL SERVIDOR PARA DASHBOARD
   ======================================================== */
function cargarDatosDashboard() {
    $.ajax({
        url: "php/dashboard_datos.php", // Verifica que el nombre del archivo sea correcto
        type: "POST",
        dataType: "json",
        success: function (res) {
            if (res.exito) {
                let info = res.datos;

                // 1. Actualizar las tarjetas (KPIs)
                // Usamos || 0 para evitar que aparezca vacío si la BD no tiene datos
                $('#totalEstudiantes').text(info.kpis.totalAlumnos || 0);
                $('#totalAulas').text(info.kpis.totalAulas || 0);
                $('#totalCursos').text(info.kpis.vacantesDisp || 0); 

                // 2. Gráfico de Género
                if (info.graficos.genero && info.graficos.genero.length > 0) {
                    let etiquetasGen = info.graficos.genero.map(item => item.GENERO || 'Desconocido');
                    let valoresGen = info.graficos.genero.map(item => item.cantidad || 0);
                    dibujarGraficoGenero(etiquetasGen, valoresGen);
                }

                // 3. Gráfico de Niveles
                if (info.graficos.niveles && info.graficos.niveles.length > 0) {
                    let etiquetasNiv = info.graficos.niveles.map(item => item.NIVEL);
                    let totalesNiv = info.graficos.niveles.map(item => item.totales);
                    let dispNiv = info.graficos.niveles.map(item => item.disponibles);
                    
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

/* ========================================================
    --- FUNCIONES AUXILIARES PARA DIBUJAR ---
   ======================================================== */

function dibujarGraficoGenero(etiquetas, datos) {
    let canvas = document.getElementById('graficoGenero');
    if (!canvas) return;

    let ctx = canvas.getContext('2d');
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
    // 1. Obtener el elemento canvas por su ID (el que está en tu dashboard2.html)
    const ctx = document.getElementById('graficoNiveles');
    
    // 2. IMPORTANTE: Si el gráfico ya existe, hay que destruirlo para que no de error al recargar
    if (window.graficoNivelesInstance) {
        window.graficoNivelesInstance.destroy();
    }

    // 3. Crear la instancia del gráfico
    window.graficoNivelesInstance = new Chart(ctx, {
        type: 'bar', // Tipo de gráfico de barras
        data: {
            labels: etiquetas,
            datasets: [
                {
                    label: 'Total Alumnos',
                    data: totales,
                    backgroundColor: '#95A5A6', // Gris
                    borderRadius: 4
                },
                {
                    label: 'Vacantes Disponibles',
                    data: disponibles,
                    backgroundColor: '#2ECC71', // Verde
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