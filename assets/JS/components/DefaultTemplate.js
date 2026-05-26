export const defaultStyle = `
    <!-- BOOTSTRAP -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css" rel="stylesheet"
        integrity="sha384-KK94CHFLLe+nY2dmCWGMq91rCGa5gtU4mk92HdvYe+M/SXH301p5ILy+dN9+nJOZ" crossorigin="anonymous">

    <!-- FLATPICKER -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">

    <!-- TIMEPICKER -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/timepicker/1.3.5/jquery.timepicker.min.css">
    <link rel="icon" type="image/x-icon" href="../assets/IMG/iconPage.png">

    <!-- DATATABLE -->
    <link rel="stylesheet" href="https://cdn.datatables.net/1.10.22/css/dataTables.bootstrap4.min.css">

    <!-- EXCEL -->
    <link rel="stylesheet" href="../assets/CSS/styles.css">

    <!-- FONT AWESOME -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" rel="stylesheet">

    <!-- NOTYF -->
    <script src="https://cdn.jsdelivr.net/npm/notyf@3/notyf.min.js"></script>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/notyf@3/notyf.min.css">

    <!-- Order Style -->
    <style>
        .arrowUp{
            position: relative;
            width: 10px;
            height: 10px;
            content:url("../assets/IMG/flechaOrdenacion.png");
        }
        .arrowRight{
            position: relative;
            width: 10px;
            height: 10px;
            content:url("../assets/IMG/flechaOrdenacion.png");
            transform: rotate(90deg);
        }
        .arrowDown{
            position: relative;
            width: 10px;
            height: 10px;
            content:url("../assets/IMG/flechaOrdenacion.png");
            transform: rotate(180deg);
        }

    /* Importar estilos globales críticos para el layout */
    :host {
      --color-principal: rgb(166, 21, 227);
      --color-secundario: rgb(222, 206, 232);
      --color-texto: #000;
      --color-blanco: #fff;
      display: flex;
      flex-direction: column;
      height: 100%;
      max-height: calc(100vh - 4.75rem);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
      box-sizing: border-box;
    }

    /* ESTILOS DE TABLA DESDE STYLES.CSS */
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: white;
      border-bottom: 0.0625rem solid #e5e7eb;
      flex-shrink: 0;
    }

    .title-search-group {
      display: flex;
      align-items: center;
      vertical-align: middle;
      gap: 1rem;
    }

    .button-group {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .table-wrapper {
      flex: 1 1 auto;
      overflow: auto;
      padding: 0 0.75rem 0.75rem;
      position: relative;
      min-height: 0;
    }

    /* ESTILOS DE TABLA */
    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      table-layout: fixed;
      white-space: nowrap !important;
    }

    thead {
      background-color: rgb(222, 206, 232) !important;
    }

    thead th {
      position: sticky;
      top: 0;
      color: rgb(0, 0, 0);
      padding: 0.5rem;
      text-align: left;
      z-index: 10;
      background-color: rgb(222, 206, 232) !important;
      border-left: 0.05rem solid #dee2e6 !important;
      border-right: 0.05rem solid #dee2e6 !important;
    }

    tbody tr {
      height: 2.9875rem !important;
      font-size: 0.6875rem !important;
    }

    tbody td {
      padding: 0.5rem;
      border-top: 0.0625rem solid #e5e7eb;
      border-left: 0.05rem solid #dee2e6 !important;
      border-right: 0.05rem solid #dee2e6 !important;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    tbody tr:nth-child(even) {
      background: #efefef;
    }

    tbody tr:nth-child(odd) {
      background: white;
    }

    .filaResaltada {
      color: black !important;
      background-color: rgb(250, 234, 255) !important;
    }

    /* BOTONES */
    .btn-add {
      background-color: rgb(222, 206, 232, 1) !important;
      border-color: rgb(255, 255, 255) !important;
      color: #000000 !important;
      font-weight: bold !important;
      border: none !important;
      padding: 0.5rem 1rem !important;
      border-radius: 0.375rem !important;
      cursor: pointer !important;
      font-size: 0.875rem !important;
      transition: background-color 0.2s !important;
    }

    .btn-save {
      background-color: rgb(166, 21, 227) !important;
      border-color: rgb(255, 255, 255) !important;
      color: #ffffff !important;
      font-weight: bold !important;
      border: none !important;
      padding: 0.5rem 1rem !important;
      border-radius: 0.375rem !important;
      cursor: pointer !important;
      font-size: 0.875rem !important;
      transition: background-color 0.2s !important;
    }

    .btnDisabled {
      cursor: not-allowed !important;
      pointer-events: none !important;
      opacity: 0.6 !important;
    }

    /* Resto de estilos específicos del componente */
    #tablaVisibilidadRoles th.checkboxHabilitado {
      width: 6rem
    }

    #tablaVisibilidadRoles th.checkboxPermisos {
      width: 7.7rem;
    }

    #tablaVisibilidadRoles th.type {
      width: 6rem;
    }

    #tablaVisibilidadRoles th.order {
      width: 4.5rem;
    }

    #tablaVisibilidadRoles td input[type="checkbox"] {
      display: block;
      margin-left: auto;
      margin-right: auto;
    }

    .celda-checkbox-pointer {
      cursor: pointer !important;
    }

    input[type="checkbox"] {
      width: clamp(1rem, 2vw, 1.25rem);
      height: clamp(1rem, 2vw, 1.25rem);
      accent-color: var(--color-principal) !important;
    }

    input[type="checkbox"]:not(:disabled) {
      cursor: pointer;
    }

    .btnOculto {
      display: none;
    }

    .divTContenedorTablas {
      scroll-behavior: smooth;
    }

    .filasNoGuardadas{
      box-shadow: inset 7px 0 0 rgb(166, 21, 227);
    }

    .filaDeshabilitada {
      opacity: 0.5;
      pointer-events: none;
      filter: grayscale(0.7);
      background: #f5f5f5 !important;
    }

    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
      
    input[type="number"] {
      -moz-appearance: textfield;
    }

    p {
      max-width: 100% !important;
      overflow-wrap: ellipsis !important;
    }

    .form-control {
      padding: 0.2rem 0.4rem;
    }

    #tablaVisibilidadRoles th.order,
    #tablaVisibilidadRoles td.order {
      text-align: center;
    }

    #tablaVisibilidadRoles td input[type="number"] {
      text-align: center;
      display: block;
      margin-left: auto;
      margin-right: auto;
      width: 70%;
    }

    .td-SinEstilo select,
    .td-SinEstilo input:not([type="checkbox"]),
    .td-SinEstilo date-picker {
        border: none;
        background: transparent !important;
        appearance: none; /* Oculta los estilos nativos del sistema */
        pointer-events: none; /* Desactiva la interacción */
        width: 100vw;
        font-size: inherit;
    }

    
        /* ============================================
               LAYOUT PARA PÁGINAS CON DOS TABLAS
               ============================================ */

        /* Contenedor principal para dos tablas */
        .dual-table-layout {
          display: grid;
          grid-template-rows: 4.75rem 1fr;
          /* Navbar fijo de 76px convertido a rem, resto para las tablas */
          height: 100vh;
          width: 100vw;
        }

        /* Área de contenido con dos tablas */
        .dual-table-content {
          display: flex;
          grid-row: 2 !important;
          flex-direction: column;
          overflow: hidden;
          background: #f8fafc;
          gap: 1rem;
        }

        /* Cada sección de tabla ocupa el 50% */
        .table-section {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: white;
          overflow: hidden;
        }

        /* Header específico para cada tabla en layout dual */
        .dual-table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: white;
          flex-shrink: 0;
        }

        /* Wrapper específico para tablas en layout dual */
        .dual-table-wrapper {
          min-height: 36vh !important;
          flex: 1;
          overflow: auto;
          padding: 0 0.75rem 0.75rem;
          position: relative;
        }

        /* Ajustes específicos para títulos en layout dual */
        .dual-table-title {
          margin: 0;
          color: rgb(206, 181, 221) !important;
          font-size: 1.25rem;
          white-space: nowrap;
        }

        /* ============================================
            PROPORCIONES PERSONALIZADAS PARA TABLAS DUALES
            ============================================ */

        /* Proporciones 80% */
        .table-section.height-80 {
          flex: 4;
          /* 80% aproximadamente */
        }

        /* Proporciones 70% */
        .table-section.height-70 {
          flex: 2.33;
          /* 70% aproximadamente */
        }

        /* Proporciones 60% */
        .table-section.height-60 {
          flex: 1.5;
          /* 60% aproximadamente */
        }

        /* Proporciones 50% */
        .table-section.height-50 {
          flex: 1;
          /* 50% cada una */
        }

        /* Proporciones 40% */
        .table-section.height-40 {
          flex: 0.67;
          /* 40% aproximadamente */
        }

        /* Proporciones 30% */
        .table-section.height-30 {
          flex: 0.43;
          /* 30% aproximadamente */
        }

        /* Proporciones 20% */
        .table-section.height-20 {
          flex: 0.25;
          /* 20% aproximadamente */
        }


        /* ============================================
           LAYOUT PARA PÁGINAS CON TRES TABLAS
           ============================================ */

        /* Contenedor principal — mismo grid que dual */
        .triple-table-layout {
          display: grid;
          grid-template-rows: 4.75rem 1fr;
          height: 100vh;
          width: 100vw;
        }

        /* Área de contenido con tres tablas */
        .triple-table-content {
          grid-row: 2;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #f8fafc;
          gap: 0.75rem;
        }

        /* Header de cada tabla */
        .triple-table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: white;
          flex-shrink: 0;
        }

        /* Wrapper con min-height reducido para que quepan 3 tablas */
        .triple-table-wrapper {
          min-height: 20vh !important;
          flex: 1;
          overflow: auto;
          padding: 0 0.75rem 0.75rem;
          position: relative;
        }

        /* Título de cada tabla */
        .triple-table-title {
          margin: 0;
          color: rgb(206, 181, 221) !important;
          font-size: 1.25rem;
          white-space: nowrap;
        }

        /* ============================================
           PROPORCIONES PARA TRES TABLAS
           ============================================ */

        /* Un tercio (33%) — usar las tres secciones con esta clase para igualarlas */
        .table-section.height-33 {
          flex: 1;
        }

        /* Un cuarto (25%) — combinar con height-50 para layout 50 / 25 / 25 */
        .table-section.height-25 {
          flex: 0.5;
        }


        .form-switch .form-check-input {
          width: 2.5rem !important;
        }
    
      .table-wrapper {
        min-height: 36vh !important;
        flex: none !important;
        height: auto !important;
        overflow-y: visible !important;
      }
        
        button:disabled {
            cursor: not-allowed !important;
            opacity: 0.6 !important;
            pointer-events: none !important;
        }

      .table-footer {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-left: 0.75rem;
          margin-right: 0.75rem;
          margin-top: 1.25rem;
          background: white;
          border-top: 0.0625rem solid #e5e7eb;
          position: sticky;
          bottom: 0;
          z-index: 10;
          gap: 0.5rem;
      }
      

    </style>
`;

export const defaultStyle2 = `
    <link rel="stylesheet" href="../assets/CSS/styles.css">
`;

export const sortButtonUp = '<button class="btnOrdenar1"> <img class="arrowUp" alt=""> </button>';

export const sortButtonRight = '<button class="btnOrdenar1"> <img class="arrowRight" alt=""> </button>';

export const sortButtonDown = '<button class="btnOrdenar1"> <img class="arrowDown" alt=""> </button>';

export const statusTemplateRow = `
    <tr class="statusRow">
        <td colspan="{numeroColumnas}">
            <span>{mensaje}</span>
        </td>
    </tr>
`;

export const headersMap = new Map([
    ["acciones", "ACCIONES"],
    ["actividad", "ACTIVIDAD"],
    ["descripcion", "DESCRIPCIÓN"],
    ["disponibilidad", "DISPONIBILIDAD"],
    ["fecha", "FECHA"],
    ["eid", "EID"],
    ["horas", "HORAS"],
    ["horas actuacion", "HORAS ACTUACIÓN"],
    ["hora inicio", "HORA INICIO"],
    ["hora fin", "HORA FIN"],
    ["modulo", "MÓDULO"],
    ["peticion", "PETICIÓN"],
    ["recurso", "RECURSO"],
    ["reten puntual", "RETÉN PUNTUAL"],
    ["titulo", "TÍTULO"],
    ["indicador", "IND"],
    ["codigo gadget", "CÓD GADGET"],
    ["nivelagrupacion", "NIVEL AGRUPACIÓN"],
    ["tipopeticion", "TIPO PETICIÓN"],
    ["servicio", "SERVICIO"],
    ["moduloaplicación", "MÓD/APLIC"],
    ["gradocumplimiento", "% CUMPL"],
    ["rls", "RLS"],
    ["responsable", "RESPONSABLE"],
    ["estado", "ESTADO"],
    ["acciones", "ACCIONES"],
    ["fechaHabilita", "HABILITACIÓN"],
    ["fechaDeshabilita", "DESHABILITACIÓN"],
    ["fechaDesde", "DESDE"],
    ["fechaHasta", "HASTA"]
]);