export function mainTemplate(roles = []) {
    const rolHeaders = roles.map(r => `
                <th data-key="rol_${r.ROLUSU_MASK}" class="th-rol">
                    <article>
                        ${r.ROLUSU_DESC}
                        <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                    </article>
                </th>`).join('');

    return `
<div class="table-header">
    <div class="title-search-group">
        <slot name="searchComponent"></slot>
    </div>

    <div class="button-group" id="buttonGroup">
        <button class="btn-save" disabled id="botonGuardarUsuarios">
            <i class="fas fa-save"></i> Guardar Todo
        </button>
        <button class="btn-add" id="btnAddUsuarios">
            + Añadir Usuario
        </button>
    </div>
</div>

<div class="table-wrapper" tabindex="0" id="divGestionUsuarios">
    <table class="" id="tablaGestionUsuarios" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
        <thead>
            <tr>
                <th defaultSort="asc" sort="asc" data-key="DESCRIPCION">
                    <article>
                        DESCRIPCION
                        <button class="btnOrdenar1"><img class="arrowUp" alt=""></button>
                    </article>
                </th>
                <th data-key="username">
                    <article>
                        USUARIO
                        <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                    </article>
                </th>
                ${rolHeaders}
                <th notExcel="true" >ACCIONES</th>
            </tr>
        </thead>
        <tbody id="tbodyUsuarios">
        </tbody>
    </table>
</div>

<div class="table-footer" id="footerButtonGroup">
    <slot name="paginationComponent"></slot>
</div>
`;
}

export function rowTemplate({
    usuario,
    opciones,
    opcionesRol,
    acciones = '',
    extraAttrs = '',
    roles = [],
    userMask = 0
}) {
    const rolCells = roles.map(r => {
        const checked = (Number(userMask) & Number(r.ROLUSU_MASK)) === Number(r.ROLUSU_MASK) ? 'checked' : '';
        return `
            <td class="td-SinEstilo text-center">
                <input type="checkbox" disabled class="rolCheckbox form-check-input" data-mask="${r.ROLUSU_MASK}" name="rolCheckbox" title="${r.ROLUSU_DESC}" ${checked}>
            </td>`;
    }).join('');

    return `
        <tr ${extraAttrs}>
            <td class="td-SinEstilo">
                <select  class='disabledField recursoSelect form-select form-select-sm' data-code='${usuario.RECUR_COD ?? usuario.ID_RECURSO}' data-default='${usuario.RECUR_COD ?? usuario.ID_RECURSO}' name='recursoSelect'>
                    ${opciones}
                </select>
            </td>
            <td class="td-SinEstilo">
                <input  type="text" class="disabledField usuarioInput form-control form-control-sm" name="usuario" value="${usuario.USERNAME}" readonly>
            </td>
            ${rolCells}
            <td class="accionesUsuario">${acciones}</td>
        </tr>
    `;
}


export function newRowTemplate({ roles = [], acciones = '' }) {
    const rolCells = roles.map(r => `
        <td class="text-center">
            <input type="checkbox" class="rolCheckbox form-check-input" data-mask="${r.ROLUSU_MASK}" name="rolCheckbox" title="${r.ROLUSU_DESC}">
        </td>`).join('');

    return `
        <tr newRow="true">
            <td class="">
                <my-select-filter data-external placeholder="Selecciona un recurso">
                    <search-filter data-iconChanged="true" slot="selectSearchComponent" class="search-inputIcon"></search-filter>
                </my-select-filter>
            </td>
            <td class="">
                <input type="text" class="disabledField usuarioInput form-control form-control-sm" name="usuario" value="" placeholder="EID" readonly>
            </td>
            ${rolCells}
            <td class="accionesUsuario">${acciones}</td>
        </tr>
    `;
}


export const defaultStyle = `

<style>
    input[type="checkbox"] {
        cursor: pointer;
        width: clamp(1rem, 2vw, 1.25rem);
        height: clamp(1rem, 2vw, 1.25rem);
        accent-color: rgb(177, 65, 224);
        border-color: rgb(177, 65, 224) !important;
    }
    input[type="checkbox"]:checked {
        accent-color: rgb(177, 65, 224) !important;
        background-color: rgb(177, 65, 224) !important;
        border-color: rgb(177, 65, 224) !important;
    }

    html { overflow-y: hidden; }

    .disabledField {
        background-color: #ebf5ffff !important;
        cursor: not-allowed !important;
    }

    #tablaGestionUsuarios {
        table-layout: fixed;
        width: 100%;
    }
    #tablaGestionUsuarios th:nth-child(1) { width: 280px !important; }
    #tablaGestionUsuarios th:nth-child(2) { width: 220px !important; }
    #tablaGestionUsuarios th.th-rol      { width: 110px !important; }
    #tablaGestionUsuarios th:last-child  { width: 100px !important; }

    .table-component {
        height: calc(100vh - 4.75rem) !important;
        display: flex !important;
        flex-direction: column !important;
    }
    .table-wrapper {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        position: relative !important;
    }
</style>
`;