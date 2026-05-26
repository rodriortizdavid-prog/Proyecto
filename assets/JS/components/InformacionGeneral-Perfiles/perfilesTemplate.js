export const mainTemplate = `
     <div class="table-header">
         <div class="title-search-group">
                <h3 class="dual-table-title">Perfiles</h3>
         </div>
         <div class="button-group">
             <button id="btnGuardarPerfiles" class="btn-save" disabled>
                <span class="textPerfiles">
                    <i class="fas fa-save"></i> Guardar Todo
                </span>
                <div class="spinner d-none" id="spinnerGuardarPerfiles"></div>
              
                </button>
             <button class="btn-add btnDisabled" id="btnAddPerfil">+ Añadir Perfil</button>
         </div>
     </div>

     <div class="table-wrapper" id="divTablaPerfilesEquiPerf" tabindex="0">
         <table class="tablaFija" id="tablaDinamicaPerfiles" keys=on sortableclass="btnOrdenar1" data-keydown-event="true"
             style="width:100% !important;">
             <thead>
                 <tr>
                     <th>
                         <article>PERFIL<button class="btnOrdenar1"> <img class="arrowRight">
                             </button></article>
                     </th>
                     <th type="numeric">
                         <article>TARIFA<button class="btnOrdenar1"> <img class="arrowRight">
                             </button></article>
                     </th>
                     <th type="date">
                         <article>DESDE<button class="btnOrdenar1"> <img class="arrowRight">
                             </button></article>
                     </th>
                     <th type="date">
                         <article>HASTA<button class="btnOrdenar1"> <img class="arrowRight">
                             </button></article>
                     </th>
                     <th notExcel="true" class="columnaOculta">ACCIONES</th>
                 </tr>
             </thead>
             <tbody id="myTablePerfiles" class="modificacionTr">
             </tbody>
         </table>
     </div>
`;

export const rowTemplatePerfiles = `
    <tr>
        <td class="td-SinEstilo">{perfilDesc}</td>
        <td class="td-SinEstilo">{perfilTarifa}</td>
        <td>{perfilDesde}</td>
        <td>{perfilHasta}</td>
        <td class="perfilesAcciones columnaOculta">{accionBtn}</td>
    </tr>
`;

export const componentStyle = `
    <style>

    .table-component {
        min-height: 250px;
        max-height: none;
        border: 1px solid #ddd;
        border-radius: 4px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    button:disabled{
        cursor: not-allowed !important;
        opacity: 0.6;
        pointer-events: none;
    }

    .btn-save, .btn-add {
        width: 9rem;
        height: 2.5rem;
        min-width: 9rem;
        min-height: 2.5rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        border-radius: 0.375rem;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    /* Asegurar que el contenido del botón se mantenga centrado */
    .btn-save .textCelulas {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }

    .table-wrapper {
        flex: 1 !important;
        overflow-y: auto !important;
        max-height: calc(100% - 60px) !important; /* Altura fija menos el header */
        min-height: 200px !important; /* Altura mínima para que siempre aparezca scroll si es necesario */
    }

    /* Asegurar que el tbody tenga un contenedor scrolleable */
    #myTablePerfiles {
        display: block;
        max-height: inherit;
        overflow-y: visible;
    }

    /* Mantener la tabla con layout fijo pero permitir scroll en el contenedor */
    table {
        table-layout: fixed;
        width: 100% !important;
    }

    thead, tbody tr {
        display: table;
        width: 100%;
        table-layout: fixed;
    }

    .disabledAll * {
        pointer-events: none;
        opacity: 0.9;
    }
  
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

    /* Spinner animado */
    .spinner {
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-top: 3px solid white;
        border-radius: 50%;
        width: 1rem;
        height: 1rem;
        animation: spin 1s linear infinite;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 2;
    }

    /* Ocultar spinner por defecto */
    .spinner.d-none {
        display: none !important;
    }

    /* Mostrar spinner */
    .spinner:not(.d-none) {
        display: block;
    }

    @keyframes spin {
        0% {
            transform: translate(-50%, -50%) rotate(0deg);
        }
        100% {
            transform: translate(-50%, -50%) rotate(360deg);
        }
    }

    </style>
`;
