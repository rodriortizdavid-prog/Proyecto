/* =========================
   MAIN TEMPLATE
========================= */

// INSERT DE RECURSOS PARA RLS
export const insertResources = `
    <fieldset class="fieldset-recursos">
    <legend>Incurridos del Recurso: </legend>
      <div class="control-group">
            <button class="btn-search btn botonEspecial" title="Buscar personas" disabled id="searchPersonasBtn">
                <img src="../assets/IMG/infoPerson.png" class="imgBtn imgReducida imgInfoPerson" alt="Imagen Boton">
            </button>
            <label id="personaSeleccionada" class="persona-seleccionadas">Ninguna persona seleccionada</label>
        </div>
    </fieldset>
`;

export const mainTemplate = `
    <div class="table-header d-none" id="insertResourcesSection">
  
    </div>
    <div class="table-header">
        <div class="title-search-group">
            <button class="btn-add" id="btnAddTarjeta" disabled>
                + Añadir Tarea
            </button>

            <section id="datePickerSection" class="date-picker-section">
                <button class="btn-save btnPagination" id="btnPreviousWeek">&lt;</button>
                <slot name="datePickerComponent"></slot>
                <button class="btn-save btnPagination" id="btnNextWeek">&gt;</button>
            </section>
            
            <button class="btn-add" id="copyWeekBtn" disabled>
                <img src="../assets/IMG/iconCopiar.png" class="imgBtn imgReducida" alt="Imagen Boton">
            </button>

            <button id="exportExcelPorFecha" class="excel-button btn-add" tabindex="0" type="button" title="Excel">
                <div class="excel-icons">
                    <i class="fas fa-download" id="excelIcon"></i> 
                    <i class="fas fa-spinner fa-spin iconsNone" aria-hidden="true" id="spinnerIcon"></i>
                </div>
            </button>
        </div>

        <div class="center-section">
            <p id="periodo"></p>
        </div>

        <div class="button-group">
            <button class="btn-save" id="btnSaveTarjeta" disabled>
                <i class="fas fa-save"></i> Guardar Todo
            </button>
        </div>
    </div>
                
    <div class="table-wrapper" id="divRegistroIncurridos" tabindex="0">
        <table id="registroIncurridosTable" class="registroIncurridosTable" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
            <thead>
                <tr id="theadRegistroIncurridos">
                    <th notExcel="true">Acciones</th>
                    <th>
                        <article> Tipo de Trabajo </article>
                    </th>

                    <th defaultSort="asc" sort="asc">
                        <article> Padre  </article>
                    </th>

                    <th defaultSort="asc" sort="asc">
                        <article> Tarea  </article>
                    </th>

                    <th class="PY1" filter="false">
                        <article> Tecnología</article>
                    </th>

                    <th class="PY2" filter="false">
                        <article> Tarea Gadget</article>
                    </th>

                    <th filter="false" notExcel="true">
                        <article>Limpiar</article>
                    </th>     

                    <th type="numeric" name="thNameDia1" filter="false"><article class="diasSeamanas" id="thDia1">Lun</article></th>
                    <th type="numeric" name="thNameDia2" filter="false"><article class="diasSeamanas" id="thDia2">Mar</article></th>
                    <th type="numeric" name="thNameDia3" filter="false"><article class="diasSeamanas" id="thDia3">Mié</article></th>
                    <th type="numeric" name="thNameDia4" filter="false"><article class="diasSeamanas" id="thDia4">Jue</article></th>
                    <th type="numeric" name="thNameDia5" filter="false"><article class="diasSeamanas" id="thDia5">Vie</article></th>
                    <th type="numeric" name="thNameDia6" filter="false" class="festivoDay festivosTh"><article class="diasSeamanas" id="thDia6">Sáb</article></th>
                    <th type="numeric" name="thNameDia7" filter="false" class="festivoDay festivosTh"><article class="diasSeamanas" id="thDia7">Dom</article></th>      
                </tr>
            </thead>

            <tbody id="tbodyRegistroIncurridos"></tbody>
        </table>
    </div>

    <slot name="ModalSlot" id="ModalSlot"></slot>
    <slot name="dataPickerPersonaComponent"></slot>

`;

// ========================
// ATRIBUTOS
// defaultItemKey: Comprobar si se ha vuelto a la misma tarea en editIncurrido.
//
// itemKey: Guardamos el valor WORK_ITEM_KEY en tareas JIRA, GADGET_ID en tareas GADGET y OTROS_ID en tareas OTROS.
//
// KeyRow: Guardamos el valor: Tipo de hora extra || WORK_ITEM_KEY y TECNOLOGÍA (ESTE ÚLTIMO SOLO EN JIRA).
//
// incurridoHourType: Guardamos si es tipo 1 o 2 (hora extra o no).
//
// incurridoType: Guardamos el tipo de incurrido (Jira, Otros, Gadget).
// ========================

export function setRowTemplateExpandible(acciones, incurrido, options){
    const incurridoHourType1 = incurrido.tipo1;
    const incurridoHourType2 = incurrido.tipo2;

    const incurridoType = incurridoHourType1.origen;
    const tipoPeticion = incurridoHourType1.tipoPeticion || '';

    // Añadir clase 'withExtra' si incurridoHourType2 no es null
    let rowMainClass = "row-main";
    let rowDetailClass = "row-detail overtimeRow";
    if (
        incurridoHourType2 &&
        Array.isArray(incurridoHourType2.dias) &&
        incurridoHourType2.dias.some(h => h !== '' && h !== undefined && h !== null && h !== 0 && h !== '0')
    ) {
        rowMainClass += " withExtra";
    } else {
        rowDetailClass += " hidden";
        // En el boton expandir de acciones, quitamos la clase expanded
        acciones = acciones.replace('expandRowBtn expanded', 'expandRowBtn');
        // Reemplazar el ▲ por ▼
        acciones = acciones.replace('&#9650;', '&#9660;');
    }

    if(tipoPeticion === 'Ausencias') {
        rowDetailClass += " ausenciasRow";
        // Al boton expandir de acciones, añadimos la clase hidden para ocultarlo
        acciones = acciones.replace('expandRowBtn', 'expandRowBtn hidden');
    }

    // Si incurridoHourType2 es null, usar valores vacíos
    const type2 = incurridoHourType2 || {
        tarea: incurridoHourType1.tarea,
        dias: Array(7).fill('')
    };

    let atributos = `data-KeyRow="${incurridoHourType1.key}" data-itemKey="${incurridoHourType1.itemKey}" data-defaultItemKey="${incurridoHourType1.itemKey}"`;

    return `
        <tr ${atributos} data-idAlma="${incurridoHourType1.idAlma ? incurridoHourType1.idAlma : ''}" data-traceability="${incurridoHourType1.traceability ? incurridoHourType1.traceability : ''}" data-incurridoHourType="${incurridoHourType1.tipo ? incurridoHourType1.tipo : '1'}" data-incurridoType="${incurridoType}" class="${rowMainClass}">
            <td name="acciones" class="acciones">${acciones}</td>
            <td name="tipoTrabajo">${incurridoHourType1.tipoTrabajo}</td>
            <td name="padre">${incurridoHourType1.PARENT ? incurridoHourType1.PARENT : ''}</td>
            <td name="tarea">${incurridoHourType1.tarea}</td>
            <td class="PY1" name="tecnologia">
                <select 
                    class="tecnologiasSelect form-select form-select-sm ${incurridoType === 'JIRA' ? '' : 'd-none'}"
                    data-code="${incurridoHourType1.tecnologiaId}"
                    data-default="${incurridoHourType1.tecnologiaId}"
                    name="tecnologiasSelect">
                    ${options}
                </select>
            </td>
            
            <td class="PY2" name="tareaGadget">${incurridoHourType1.tareaGadget ? incurridoHourType1.tareaGadget : ''}</td>

           <td name="accionesHE"> 
                <button class="btn botonEspecial btn-sm LimpiarHoraExtraBtn" >
                   <i class="fas fa-broom"></i>
                </button> 
            </td>
            <td name="dia1"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[0] !== '' && incurridoHourType1.dias[0] !== undefined ? incurridoHourType1.dias[0].toString().replace('.', ',') : ''}" ></td>
            <td name="dia2"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[1] !== '' && incurridoHourType1.dias[1] !== undefined ? incurridoHourType1.dias[1].toString().replace('.', ',') : ''}" ></td>
            <td name="dia3"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[2] !== '' && incurridoHourType1.dias[2] !== undefined ? incurridoHourType1.dias[2].toString().replace('.', ',') : ''}" ></td>
            <td name="dia4"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[3] !== '' && incurridoHourType1.dias[3] !== undefined ? incurridoHourType1.dias[3].toString().replace('.', ',') : ''}" ></td>
            <td name="dia5"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[4] !== '' && incurridoHourType1.dias[4] !== undefined ? incurridoHourType1.dias[4].toString().replace('.', ',') : ''}" ></td>
            <td name="dia6" class="festivoDay"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[5] !== '' && incurridoHourType1.dias[5] !== undefined ? incurridoHourType1.dias[5].toString().replace('.', ',') : ''}" ></td>
            <td name="dia7" class="festivoDay"><input type="text" class="input-dia" maxlength="5" value="${incurridoHourType1.dias[6] !== '' && incurridoHourType1.dias[6] !== undefined ? incurridoHourType1.dias[6].toString().replace('.', ',') : ''}" ></td>
        </tr>

        <tr ${atributos} data-idAlma="${incurridoHourType1.idAlma ? incurridoHourType1.idAlma : ''}" data-traceability="${incurridoHourType1.traceability ? incurridoHourType1.traceability : ''}" data-incurridoHourType="${type2.tipo ? type2.tipo : '2'}" data-incurridoType="${incurridoType}" class="${rowDetailClass}">
            <td colspan="5" name="tarea"> </td>
            <td name="accionesHE"> 
                <button class="btn botonEspecial btn-sm LimpiarHoraExtraBtn">
                   <i class="fas fa-broom"></i>
                </button> 
            </td>
            <td name="dia1"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[0] !== '' && type2.dias[0] !== undefined ? type2.dias[0].toString().replace('.', ',') : ''}" ></td>
            <td name="dia2"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[1] !== '' && type2.dias[1] !== undefined ? type2.dias[1].toString().replace('.', ',') : ''}" ></td>
            <td name="dia3"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[2] !== '' && type2.dias[2] !== undefined ? type2.dias[2].toString().replace('.', ',') : ''}" ></td>
            <td name="dia4"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[3] !== '' && type2.dias[3] !== undefined ? type2.dias[3].toString().replace('.', ',') : ''}" ></td>
            <td name="dia5"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[4] !== '' && type2.dias[4] !== undefined ? type2.dias[4].toString().replace('.', ',') : ''}" ></td>
            <td name="dia6" class="festivoDay"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[5] !== '' && type2.dias[5] !== undefined ? type2.dias[5].toString().replace('.', ',') : ''}" ></td>
            <td name="dia7" class="festivoDay"><input type="text" class="input-dia" maxlength="5" value="${type2.dias[6] !== '' && type2.dias[6] !== undefined ? type2.dias[6].toString().replace('.', ',') : ''}" ></td>
        </tr> 
    `;
}
 
export const rowTemplateTotalIncurridoJornada = `
<tr class="totalRowIncurridoJornada" notOrderable>
    <td colspan="6">
        <p>Total Incurrido Jornada</p>
    </td>
    <td class="totalIncurridoJornada" name="totalIncurridoJornada1">{totalDia1}</td>
    <td class="totalIncurridoJornada" name="totalIncurridoJornada2">{totalDia2}</td>
    <td class="totalIncurridoJornada" name="totalIncurridoJornada3">{totalDia3}</td>
    <td class="totalIncurridoJornada" name="totalIncurridoJornada4">{totalDia4}</td>
    <td class="totalIncurridoJornada" name="totalIncurridoJornada5">{totalDia5}</td>
    <td class="totalIncurridoJornada festivoDay" name="totalIncurridoJornada6">{totalDia6}</td>
    <td class="totalIncurridoJornada festivoDay" name="totalIncurridoJornada7">{totalDia7}</td>
</tr>
`;

export const rowCalendarTemplate = `
<tr class="totalRowCalendar" {atributos} notOrderable>
    <td colspan="6" >
        <p>
            Calendario
            <i class="fa fa-info-circle infoCalendario" id="infoCalendario"></i>
        </p>
    </td>
    <td class="totalCalendario {classDia1}">{totalDia1}</td>
    <td class="totalCalendario {classDia2}">{totalDia2}</td>
    <td class="totalCalendario {classDia3}">{totalDia3}</td>
    <td class="totalCalendario {classDia4}">{totalDia4}</td>
    <td class="totalCalendario {classDia5}">{totalDia5}</td>
    <td class="totalCalendario festivoDay {classDia6}">{totalDia6}</td>
    <td class="totalCalendario festivoDay {classDia7}">{totalDia7}</td>
</tr>
`;

export const rowOvertimeTemplate = `
<tr class="totalRowOvertime" notOrderable>
    <td colspan="6" class="overtimeCell">
        <p>Horas Extra</p>
    </td>
    <td class="totalOvertime {classDia1}">{totalDia1}</td>
    <td class="totalOvertime {classDia2}">{totalDia2}</td>
    <td class="totalOvertime {classDia3}">{totalDia3}</td>
    <td class="totalOvertime {classDia4}">{totalDia4}</td>
    <td class="totalOvertime {classDia5}">{totalDia5}</td>
    <td class="totalOvertime festivoDay {classDia6}">{totalDia6}</td>
    <td class="totalOvertime festivoDay {classDia7}">{totalDia7}</td>
</tr>
`;

export const rowDetailTemplate = `
<tr class="totalRow" notOrderable>
    <td colspan="6">
        <p>TOTAL DIARIO</p>
    </td>
    <td class="totalHorasDias" name="totalHorasDias1">{totalDia1}</td>
    <td class="totalHorasDias" name="totalHorasDias2">{totalDia2}</td>
    <td class="totalHorasDias" name="totalHorasDias3">{totalDia3}</td>
    <td class="totalHorasDias" name="totalHorasDias4">{totalDia4}</td>
    <td class="totalHorasDias" name="totalHorasDias5">{totalDia5}</td>
    <td class="totalHorasDias" name="totalHorasDias6">{totalDia6}</td>
    <td class="totalHorasDias" name="totalHorasDias7">{totalDia7}</td>
</tr>
`;

export const defaultStyle = `
<style>

    #insertResourcesSection {
        padding-bottom: 0.5rem !important;
        padding-top: 0rem !important;
        padding-left: 1rem !important;
        padding-right: 1rem !important;
    }

    .btn-search{
        background: rgb(166, 21, 227) !important;
        color: white;
        border: none;
        border-radius: 4px;
        width: 30px;
        height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        transition: all 0.3s ease;
        flex-shrink: 0;
    }

    .btn-search:hover {
        background: rgb(140, 18, 190);
        transform: scale(1.05);
    }

    /* Disabled state for search buttons */
    .btn-search:disabled {
        background: #cccccc !important;
        color: #666666;
        cursor: not-allowed;
        transform: none;
        opacity: 0.8;
    }

    .btn-search:disabled:hover {
        background: #cccccc;
        transform: none;
    }

    fieldset {
        border: 2px solid rgb(166, 21, 227) !important;
        padding: 0.5rem;
        height: inherit;
        border-radius: 8px;
        margin: 0;
        width: auto !important;
        max-width: none;
        word-wrap: break-word;
        overflow-wrap: break-word;
        background: #fafafa;
        box-sizing: border-box;
    }

    fieldset legend {
        color: rgb(166, 21, 227);
        font-size: 16px;
        font-weight: bold;
        width: auto;
        float: none !important;
        margin-bottom: 0 !important;
        padding: 0 10px;
        background: white;
    }

    .imgInfoPerson {
        width: 1.3rem !important;
    }

    .control-group {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-height: 35px;
    }

    .control-group label {
        font-weight: 600;
        color: #333;
        font-size: 14px;
        white-space: nowrap;
        margin: 0;
        flex: 1 1 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

        .excel-button {
            color: black !important;
            border: none !important;
            outline: none !important;
            cursor: pointer !important;
            margin: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 0.875rem !important;
            transition: color 0.2s ease !important;
        }

        .excel-button:hover {
            color: black !important;
        }

        .excel-icons {
            align-items: center !important;
            justify-content: center !important;
            gap: 0.25rem !important;
            white-space: nowrap !important;
        }

        .excel-text {
            font-size: 0.875rem !important;
            font-weight: 500 !important;
        }

        .disabledExcel {
            color: #9ca3af !important;
            cursor: not-allowed !important;
        }

        .disabledExcel:hover {
            color: #9ca3af !important;
        }

        /* Spinner específico - SIN display: none !important */
        #spinnerIcon {
            color: black !important;
            font-size: 0.875rem !important;
        }

        /* Asegurar que la animación funcione */
        .fa-spin {
            animation: fa-spin 2s infinite linear !important;
        }

        @keyframes fa-spin {
            0% {
                transform: rotate(0deg);
            }
            100% {
                transform: rotate(360deg);
            }
        }

        .center-section {
            margin-right: 15rem !important;
        }

        .iconsNone {
            display: none !important;
        }

/* =========================
   MODAL
========================= */
slot[name="ModalSlot"] {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1000;
}

slot[name="ModalSlot"]:has(modal-component[visible]) {
    pointer-events: auto;
}

/* =========================
   HEADER / DATE PICKER
========================= */
#datePickerSection {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.btnPagination {
    background: transparent;
    border: 0;
}

/* =========================
   TABLE LAYOUT
========================= */
#registroIncurridosTable {
    width: 100%;
    table-layout: fixed;
}

tbody tr:nth-child(even) {
  background: white;
}

tbody tr:nth-child(odd) {
  background: white;
}

.acciones {
    display: flex;
    justify-content: space-around;
}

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

#registroIncurridosTable th {
    width: 2rem;
    min-width: 2rem;
    max-width: 2rem;
}

/* Column widths */
#registroIncurridosTable th:nth-child(1) { width: 3.5rem; min-width: 3.5rem; max-width: 3.5rem; }
#registroIncurridosTable th:nth-child(2) { width: 4rem; min-width: 4rem; max-width: 4rem; }
#registroIncurridosTable th:nth-child(3) { width: 3rem; min-width: 3rem; max-width: 3rem; }
#registroIncurridosTable th:nth-child(4) { width: 9.75rem; min-width: 9.75rem; max-width: 9.75rem; }
#registroIncurridosTable th:nth-child(5) { width: 4.75rem; min-width: 4.75rem; max-width: 4.75rem; }
#registroIncurridosTable th:nth-child(6) { width: 1.6rem; }

/* Proyecto 2: columna Tecnología (PY1) eliminada → nth-child se desplaza */
#registroIncurridosTable.project-2 th:nth-child(5) { width: 1.6rem !important; min-width: 0 !important; max-width: none !important; }
#registroIncurridosTable.project-2 th:nth-child(6) { width: 2rem !important; }

/* =========================
   CELLS
========================= */
#registroIncurridosTable tbody td {
    color: #000 !important;
    transition: background-color 0.4s, color 0.4s;
}

#registroIncurridosTable tbody td:nth-last-child(2),
#registroIncurridosTable tbody td:last-child {
    background: #f5f5f5 !important;
}

.totalHorasDias,
.totalIncurridoJornada,
.totalCalendario,
.totalOvertime {
    text-align: center;
}

/* =========================
   STATES
========================= */
#registroIncurridosTable tbody td.totalIncurridoJornada.noIncurrido {
    background-color: #fbc6c6ff !important;
    font-weight: bold !important;
}   

#registroIncurridosTable tbody td.totalOvertime.overtimeCell,
#registroIncurridosTable tbody tr.overtimeRow td.overtimeCell,
#registroIncurridosTable tbody tr.totalRowOvertime td.overtimeCell {
    background-color: rgba(206, 158, 235, 0.21) !important;
}

#registroIncurridosTable tbody td.totalHorasDias.noIncurrido {
    background-color: #fbc6c6ff !important;
    font-weight: bold !important;
    /* Puedes agregar aquí cualquier otro estilo que deba prevalecer */
    z-index: 1;
}
/* =========================
   INPUTS
========================= */
.input-dia,
input[type="text"][readonly] {
    width: 100%;
    border: none;
    background: transparent;
    text-align: center;
    font: inherit;
    outline: none;
}

.totalIncurridoJornada,
.totalCalendario,
.totalOvertime,
.totalHorasDias,
input[type="text"] {
    font-size: 1rem;
}

#registroIncurridosTable tbody tr.totalRowCalendar td,
#registroIncurridosTable tbody tr.totalRowIncurridoJornada td,
#registroIncurridosTable tbody tr.totalRowOvertime td {
    background: #e5e1e1 !important;
}

#registroIncurridosTable tbody td.festivoDay,
#registroIncurridosTable tbody tr.totalRow td,
#registroIncurridosTable tbody td.totalCalendario.festivoDay,
#registroIncurridosTable tbody td.totalOvertime.festivoDay,
#registroIncurridosTable tbody td.totalIncurridoJornada.festivoDay {
    background: #a5a2a26b !important;
}

th.festivoDay {
    background: #c4c0c0 !important;
}

/* =========================
    EXPANDIBLE ROWS & BUTTON
========================= */

.tdAccionesDetail {
    display: flex;
    justify-content: center;
    align-items: center;
}

.row-detail {
    max-height: 500px;
    opacity: 1;
    overflow: hidden;
}

.row-detail.hidden {
    max-height: 0;
    opacity: 0;
    pointer-events: none;
    display: none; 
}

.hidden {
    visibility: hidden !important;
}

.expandRowBtn .arrow {
    display: inline-block;
    transition: transform 0.3s;
    transform: rotate(180deg);
}
.expandRowBtn.expanded .arrow {
    transform: rotate(0deg);
}

.row-main.withExtra td.acciones button.expandRowBtn {
    background-color: rgb(188, 93, 247) !important;
    color: white !important;
}

#registroIncurridosTable.registroIncurridosTable > tbody > tr:nth-child(4n-3),
#registroIncurridosTable.registroIncurridosTable > tbody > tr:nth-child(4n-2) {
  background: #ebebeba3 !important;
}
 
#registroIncurridosTable.registroIncurridosTable > tbody > tr:nth-child(4n-1),
#registroIncurridosTable.registroIncurridosTable > tbody > tr:nth-child(4n) {
  background: white !important;
}

.ausenciasRow {
    display: none !important;
}
    

</style>
`;
