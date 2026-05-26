export const mainTemplate = `
     <div class="table-header">
         <div class="title-search-group">
                <h3 class="dual-table-title">Coste</h3>
         </div>
     </div>

     <div class="table-wrapper">
         <table class="table tablaCoste table-striped estiloTablas" id="tablaDinamicaCoste"
             style="width:100% !important;">
             <thead>
                 <tr>
                     <th>COSTE</th>
                     <th>DESDE</th>
                     <th>HASTA</th>
                 </tr>
             </thead>
             <tbody id="myTableCoste">
             </tbody>
         </table>
     </div>
`;

export const rowTemplateCoste = `
    <tr>
        <td>{costeTotal}</td>
        <td>{costeDesde}</td>
        <td>{costeHasta}</td>
    </tr>
`;

export const componentStyle = `
    <style>

    .table-component {
        min-height: 250px;
        max-height: none; /* Cambiar de 400px a none para que use todo el espacio disponible */
        border: 1px solid #ddd;
        border-radius: 4px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .table-wrapper {
        flex: 1 !important;
        overflow-y: auto !important;
        max-height: none !important; /* Cambiar para que use todo el espacio disponible */
    }
    </style>
`;