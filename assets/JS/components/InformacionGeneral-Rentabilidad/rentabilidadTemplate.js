export const mainTemplate = `
     <div class="table-header">
         <div class="title-search-group">
                <h3 class="dual-table-title">Rentabilidad</h3>
             <p class="titulo">Ra= (Tarifa perfil actual-coste actual)/Tarifa perfil actual​</p>
         </div>
     </div>

     <div class="table-wrapper">
         <table class="" id="tablaDinamicaRenta" style="width:100% !important;">
             <thead>
                 <tr>
                     <th>RENTABILIDAD</th>
                 </tr>
             </thead>
             <tbody id="myTableRenta">
             </tbody>
         </table>
     </div>
`;

export const rowTemplateRentabilidad = `
    <tr>
        <td>{rentabilidad}</td>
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