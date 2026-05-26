import { headersMap, sortButtonUp, sortButtonRight, } from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
        <!-- Sección superior (50%) -->
        <div class="table-section height-50">
            <div class="dual-table-header">
                <div class="title-search-group">
                    <slot name="selectComponent" id="selectComponent"></slot>
                    <slot name="searchComponent" id="filtrarRetenes"></slot>
                    <div class="mx-3 divRegistrosValidar">
                        <label>Registros a validar:</label> <label class="mx-1" id="labelRegistrosAValidar"></label>
                    </div>
                    <slot name="datePickerMultipleComponent" id="datePickerMultiple"></slot>
                </div>

                <div class="button-group">
                    <button id="botonRegistrarRetenes" class="btn-save" disabled">
                        <span class="text">Validar Todo</span>
                        <div class="spinner" id="spinnerValidarTodo"></div>
                    </button>
                </div>
            </div>

            <div class="dual-table-wrapper" id="divtablaDisponibilidades0" tabindex="0">
                <table class="tablaValidacion" id="tablaValidacionDisponibilidades0" keys=on
                    sortableClass="btnOrdenar1">
                    <thead>
                        <tr>
                            <th defaultSort="asc" sort="asc">
                                <article>${headersMap.get("recurso")}${sortButtonUp}</article>
                            </th>
                            <th class="consultaRetenes">
                                <article>${headersMap.get("eid")}${sortButtonRight}</article>
                            </th>
                            <th type="date">
                                <article>${headersMap.get("fecha")}${sortButtonRight}</article>
                            </th>
                            <th>
                                <article>${headersMap.get("modulo")}${sortButtonRight}</article>
                            </th>
                            <th class="consultaRetenes">
                                <article>${headersMap.get("disponibilidad")}${sortButtonRight}</article>
                            </th>
                            <th class="consultaRetenes">
                                <article>${headersMap.get("reten puntual")}${sortButtonRight}</article>
                            </th>
                            <th>
                                <article>${headersMap.get("peticion")}${sortButtonRight}</article>
                            </th>
                            <th>
                                <article>${headersMap.get("titulo")}${sortButtonRight}</article>
                            </th>
                            <th type="numeric">
                                <article>${headersMap.get("horas actuacion")}${sortButtonRight}</article>
                            </th>
                            <th class="accionesDisponibilidad">${headersMap.get("acciones")}</th>
                        </tr>
                    </thead>
                    <tbody id="tbodyValidacionDisponibilidades0"></tbody>
                </table>
            </div>
        </div>

        <!-- Sección inferior (40%) -->
        <div class="table-section height-40">
            <slot name="actuacionesComponent"></slot>
        </div>
`;

export const rowTemplate = `
       <tr disponibilidad={disponibilidad}>
        <td>{nombre}</td>
        <td class="consultaRetenes">{eid}</td>
        <td>{fechaReten}</td>
        <td>{modulo}</td>
        <td class="consultaRetenes">{tipoDisponibilidad}</td>
        <td class="consultaRetenes">{retenPuntual}</td>
        <td>{peticion}</td>
        <td>{titulo}</td>
        <td>{horasActuaciones}</td>
        <td class="accionesDisponibilidad">{accionesDisponibilidad}</td>
    </tr>
`;

export const componentStyle = `
    <style>
        .title-search-group {
            display: flex;
            align-items: center;
            gap: 1rem;
        }

        .dual-table-wrapper {
            min-height: 36vh !important;
            height: auto !important;
            overflow-y: auto !important;
            overflow-x: auto !important; /* Scroll horizontal */
            border-radius: 0.375rem;
            white-space: nowrap; /* Evitar que el contenido se ajuste */
        }

 

        .date-button-group {
            display: flex;
            align-items: center;
            gap: 1rem;
        }

        .table-wrapper {
            height: 20rem !important;
            overflow-y: auto !important;
            overflow-x: auto !important; /* Scroll horizontal también aquí */
            max-height: 40.5vh !important;
            border-radius: 0.375rem;
        }

        .table-wrapper:focus {
            outline: none;
        }

        tbody tr {
            height: 4.044rem !important; /* 64.7px convertido a rem */
        }

        /* Spinner animado */
        .spinner {
            border: 3px solid rgba(255, 255, 255, 0.3);
            border-top: 3px solid white;
            border-radius: 50%;
            width: 1rem;
            height: 1rem;
            animation: spin 1s linear infinite;
            position: absolute;
            display: none; /* Oculto por defecto */
        }

        @keyframes spin {
            from {
                transform: rotate(0deg);
            }
            to {
                transform: rotate(360deg);
            }
        }

        .btnValidarSimple {
            margin-left: 0 !important;
        }

        .btnValidarSimple, .btnRechazar {
            width: 2.5rem !important; /* 40px convertido a rem */
            height: 2.5rem !important;
            margin-bottom: 0.3rem !important; 
            margin-top: 0.25rem !important;
        }

        .btnValidarSimple {
            margin-left: 1rem !important;          
        }

        .btnValidarSimple:hover, .btnRechazar:hover, .btnDesvalidar:hover, .btnDesrechazar:hover {
            background-color: rgb(123, 123, 123) !important;
            color: white !important;
        }

        .table-wrapper table thead {
            position: sticky !important;
            z-index: 5;
            top: 0 !important;
            background-color: rgb(222, 206, 232) !important;
        }

        .titulo-ligero{
            padding: 0.313rem; /* 5px convertido a rem */
        }

        /* TABLA DISPONIBILIDADES POR VALIDAR */
        #tablaValidacionDisponibilidades0 {
            table-layout: fixed;
            width: 100%;
            min-width: 90rem; /* Ancho mínimo para la tabla */
        }

        /* Asegurar que las celdas no se compriman */
        .tablaValidacion td {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        /* RECURSO */
        .tablaValidacion th:nth-child(1) {
            width: 8.75rem !important; /* 140px convertido a rem */
            min-width: 8.75rem !important;
        }

        /* EID */
        .tablaValidacion th:nth-child(2) {
            width: 5rem !important; /* 80px convertido a rem */
            min-width: 5rem !important;
        }

        /* FECHA */
        .tablaValidacion th:nth-child(3) {
            width: 5rem !important; /* 80px convertido a rem */
            min-width: 5rem !important;
        }

        /* MODULO */
        .tablaValidacion th:nth-child(4) {
            width: 10rem !important; /* 160px convertido a rem */
            min-width: 10rem !important;
        }

        /* DISPONIBILIDAD */
        .tablaValidacion th:nth-child(5) {
            width: 8rem !important;
            min-width: 8rem !important;
        }

        /* RETEN PUNTUAL */
        .tablaValidacion th:nth-child(6) {
            width: 8rem !important;
            min-width: 8rem !important;
        }

        /* PETICION */
        .tablaValidacion th:nth-child(7) {
            width: 11.875rem !important; /* 190px convertido a rem */
            min-width: 11.875rem !important;
        }

        /* TITULO */
        .tablaValidacion th:nth-child(8) {
            width: 21.875rem !important; /* 350px convertido a rem */
            min-width: 21.875rem !important;
        }

        /* HORAS */
        .tablaValidacion th:nth-child(9) {
            width: 6.875rem !important; /* 110px convertido a rem */
            min-width: 6.875rem !important;
        }

        /* ACCION */
        .tablaValidacion th:nth-child(10) {
            width: 6.5rem !important; /* 104px convertido a rem */
            min-width: 6.5rem !important;
        }

        .divRegistrosValidar {
            display: flex;
            align-items: center;
        }

        #validacionRetenes thead {
            position: sticky;
            top: 0;
            z-index: 10;
        }

        .sectionDetalleTotal {
            height: 25rem !important; /* 400px convertido a rem */
        }

        .validarRetenDIV {
            display: flex;
            flex-direction: column;
        }

        .validacionRetenes thead {
            position: sticky;
            top: 0;
            z-index: 10;
            background-color: rgb(218, 213, 213) !important;
        }

        .fechasValidacion, .fechasPeticion {
            margin-left: 0.5rem !important;
            margin-right: 0.5rem !important;
        }

        .divTitleBasic {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis !important;
        }
        .form-switch {
            padding-left: 4rem !important; /* 6em convertido a rem */
            padding-top: 0.5rem !important; /* 0.5em convertido a rem */
        }

        .actividadValidada,
        .descripcionValidada {
            width: 26.875rem !important; /* 430px convertido a rem */
            text-overflow: ellipsis;
        }

        /* Animaciones diferentes para cada fila */
        .fade-out {
            animation: fadeOut 1s forwards;
        }

        @keyframes fadeOut {
            0% {
                opacity: 1;
            }

            100% {
                opacity: 0;
                transform: translateX(100%);
            }
        }

        .fade-out2 {
            transform: scale(0); /* Reducir tamaño a 0 */
            opacity: 0; /* Desvanecer */
        }

        .slide-up {
            animation: slideUp 1s forwards;
        }

        @keyframes slideUp {
            0% {
                opacity: 1;
                transform: translateY(0);
            }

            100% {
                opacity: 0;
                transform: translateY(-100%);
            }
        }

        .scale-down {
            animation: scaleDown 1s forwards;
        }

        @keyframes scaleDown {
            0% {
                opacity: 1;
                transform: scale(1);
            }

            100% {
                opacity: 0;
                transform: scale(0);
            }
        }

        /* Fade-down animación (desvanecerse hacia abajo) */
        .fade-down {
            animation: fadeDown 1s forwards;
        }

        @keyframes fadeDown {
            0% {
                opacity: 1;
            }

            100% {
                opacity: 0;
                transform: translateY(100%);
            }
        }

        /* Slide-left animación (deslizarse hacia la izquierda) */
        .slide-left {
            animation: slideLeft 1s forwards;
        }

        @keyframes slideLeft {
            0% {
                opacity: 1;
                transform: translateX(0);
            }

            100% {
                opacity: 0;
                transform: translateX(-100%);
            }
        }

        /* Rotate-out animación (rotación y desvanecimiento) */
        .rotate-out {
            animation: rotateOut 1s forwards;
        }

        @keyframes rotateOut {
            0% {
                opacity: 1;
                transform: rotate(0deg);
            }

            100% {
                opacity: 0;
                transform: rotate(180deg);
            }
        }

        /* Scale-down y slide animación (escala y se desliza hacia abajo) */
        .scale-down-slide {
            animation: scaleDownSlide 1s forwards;
        }

        @keyframes scaleDownSlide {
            0% {
                opacity: 1;
                transform: scale(1) translateY(0);
            }

            100% {
                opacity: 0;
                transform: scale(0) translateY(100%);
            }
        }

        /* Slide-right-rotate animación (deslizarse a la derecha y rotar) */
        .slide-right-rotate {
            animation: slideRightRotate 1s forwards;
        }

        @keyframes slideRightRotate {
            0% {
                opacity: 1;
                transform: translateX(0) rotate(0deg);
            }
                
            100% {
                opacity: 0;
                transform: translateX(100%) rotate(180deg);
            }
        }

        .btnValidar, .btnValidarTodo, btnNoValidar {
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        /* BOTON VALIDAR TODO */
        .btnValidarTodo.disabled {
            background-color: #6c757d !important; /* Color de fondo deshabilitado */
            cursor: not-allowed;
        }

        /* Botón deshabilitado */
        .btnValidar:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }

        /* Estilos para el botón de "No Validar" */
        .btnNoValidar:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }

        .btnValidarTodo, .btnValidar {
            background-color: rgb(177, 65, 224); /* Color de fondo */
            color: white; /* Color del texto */
            font-weight: bold; /* Texto en negrita */
            border-color: rgb(255, 255, 255); /* Color del borde */
            margin-left: 0.7%; /* Espacio alrededor del botón */
        }

        .consultaRetenes {
            display: none !important; /* Ocultar por defecto */
        }

        .btnValidar{
            height: 2.5rem !important; /* 40px convertido a rem */
        }

        button.loading .text {
            visibility: hidden !important; /* Oculto por defecto */
        }

        #spinnerValidarTodo {
            display: none !important;
        }

        .btnValidarTodo.spinnerVisible > #spinnerValidarTodo {
            display: inline-block !important; /* Mostrar el spinner */
        }

        .loading {
            position: relative;
        }

        .adminTable th:nth-child(1) {
            width: 10.625rem !important; /* 170px convertido a rem */
        }
        .adminTable th:nth-child(2) {
            width: 6.875rem !important; /* 110px convertido a rem */
        }
        .adminTable th:nth-child(3) {
            width: 6.25rem !important; /* 100px convertido a rem */
        }
        .adminTable th:nth-child(4) {
            width: 14.333rem !important; /* 229.33px convertido a rem */
        }
        .adminTable th:nth-child(5) {
            width: 9.375rem !important; /* 150px convertido a rem */
        }

        .adminTable th:nth-child(6) {
            width: 7.5rem !important; /* 120px convertido a rem */
        }

        .adminTable th:nth-child(7) {
            width: 14.331rem !important; /* 229.3px convertido a rem */
        }

        .adminTable th:nth-child(8) {
            width: 14.331rem !important; /* 229.3px convertido a rem */
        }
        .adminTable th:nth-child(9) {
            width: 8.75rem; /* 140px convertido a rem */
        }

        .btn-disabled-custom {
            background-color: #6c757d !important;
            cursor: not-allowed;
            color: white !important;
        }
    </style>
`;