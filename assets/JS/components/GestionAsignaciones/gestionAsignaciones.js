import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionAsignacionesTemplate.js?v=20260220_1';
import {
    GestionAsignacionesData
} from './gestionAsignacionesData.js?v=20260220_1';
import {
    AsignacionRecursos
} from '../GestionAsignaciones-Recursos/AsignacionRecursos.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    Actuaciones
} from '../Actuaciones/Actuaciones.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';

export class GestionAsignaciones extends HTMLElement {

    listResponsable = [];
    listGrupoCelula = [];
    DOMListResponsable;
    DOMListGrupoCelula;
    celulasCache = [];
    celulaSeleccionada;
    PermisosVisibilidad;

    cancelarBtn = '<button class="btnAddCancelCelula btn btn-danger btn-sm">Cancelar</button>';
    borrarBtn = '<button class="btn botonEspecial btn-sm btnBorrarCelula btnCallBorrarCelula"><img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Eliminar"></button>';

    dataManager = new GestionAsignacionesData();

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    /**
     *@type {SearchFilter}
     */
    get $searchFilter() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    /**
     *@type {AsignacionRecursos}
     */
    get $recursosComponent() {
        return this.shadowRoot.querySelector('slot[name="recursosComponentSlot"]').assignedElements()[0];
    }

    get dualTableHeader() {
        return this.shadowRoot.querySelector('.dual-table-header');
    }

    get table() {
        return this.shadowRoot.getElementById("tablaCelulas");
    }

    get tableBody() {
        return this.shadowRoot.getElementById("tablaCelulasTbody");
    }

    get btnGuardarCelulas() {
        return this.shadowRoot.getElementById("botonGuardar");
    }

    get btnAddCelula() {
        return this.shadowRoot.getElementById("btnAñadirCelula");
    }

    get thead() {
        return this.shadowRoot.querySelector("#tablaCelulas thead");
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
        this.getData();

    }

    connectedCallback() {
        this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
        this.addEventListener('rowSelectionChanged', this.handleRowSelectionChanged.bind(this));

        // Agregar event listener para prevenir selección de texto en doble clic
        this.tableBody.addEventListener('mousedown', (event) => {
            // Verificar que el evento ocurre en un tr
            const tr = event.target.closest('tr');
            if (tr && event.detail > 1) {
                event.preventDefault();
            }
        });
    }

    handleRowSelectionChanged(event) {
        const row = event.detail;
            if (row) {
                this.resaltoRecursos(row);
            } else {
                this.$recursosComponent.ordenarGrupoCelulaRecursos(null);
            }
    }

    //#region Search Filter Event
    _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

        const filter = e.detail;

        if (filter !== "") {
            this.CelulasEdicion();
        } else {
            this.CelulasEdicion();
        }

        this.tableManager.filterBy(filter);
        this.$recursosComponent.AplicarBusqueda(filter);
    }

    _receiveExportToExcelEvent(e) {
        const dataCelulas = this.tableManager.getDataVisibleFromTable();
        const dataRecursos = this.$recursosComponent.getRecursosDataVisibleFromTable();

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        this.$export2ExcelComponent.addWorksheet('Células');
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headersCelula = headerCells.map(th => th.innerText.trim());

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

        this.$export2ExcelComponent.addRowToWorksheet('Células', headersCelula);

        this.$export2ExcelComponent.createExcelRows('Células', headersCelula, dataCelulas, columnTypes);


        columnTypes.forEach((type, idx) => {
        if (type === 'date') {
            this.$export2ExcelComponent.changeColumnType('Células', idx + 1, 'dd/mm/yyyy');
        } else if (type === 'numeric') {
            this.$export2ExcelComponent.changeColumnType('Células', idx + 1, '#,##0.00');
        }
        });


        this.$export2ExcelComponent.addWorksheet('Recursos');
        let headersRecursos = this.$recursosComponent.getHeadersForExcel();
        this.$export2ExcelComponent.addRowToWorksheet('Recursos', headersRecursos);
        let columnTypesRecursos = this.$recursosComponent.getColumnTypesForExcel();

        this.$export2ExcelComponent.createExcelRows('Recursos', headersRecursos, dataRecursos, columnTypesRecursos);

        columnTypesRecursos.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Recursos', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Recursos', idx + 1, '#,##0.00');
            }
        });

        this.$export2ExcelComponent.write('Gestion_Asignaciones.xlsx');
    }

    parseExcelDate(dateValue) {
        if (!dateValue || dateValue === "null" || dateValue === "") {
            return null;
        }

        // Si ya es un objeto Date
        if (dateValue instanceof Date) {
            return dateValue;
        }

        // Si es un objeto con propiedad date
        if (typeof dateValue === 'object' && dateValue.date) {
            return new Date(dateValue.date);
        }

        // Si es una string con formato DD/MM/YYYY
        if (typeof dateValue === 'string' && dateValue.includes('/')) {
            const parts = dateValue.split('/');
            if (parts.length === 3) {
                // Crear fecha en formato YYYY-MM-DD para evitar problemas de zona horaria
                return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
            }
        }

        // Si es string ISO
        if (typeof dateValue === 'string') {
            return new Date(dateValue);
        }

        return null;
    }

    _receiveDatePickerInputEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

        // Comprobar de la fila que esta seleccionada, si la fecha de inicio es mayor que la de fin
        const datePickerDesde = this.celulaSeleccionada.querySelector('.componenteFechaInicioAsignaciones');
        const datePickerHasta = this.celulaSeleccionada.querySelector('.componenteFechaFinAsignaciones');

        const fechaDesde = datePickerDesde.getValue();
        const fechaHasta = datePickerHasta.getValue();

        // Convertir las fechas string a objetos Date para comparar correctamente
        const fechaDesdeObj = moment(fechaDesde, "DD/MM/YYYY").toDate();
        const fechaHastaObj = moment(fechaHasta, "DD/MM/YYYY").toDate();

        if (fechaDesdeObj > fechaHastaObj) {
            this.notyf.error("La fecha de fin debe ser mayor a la fecha de inicio");
            this.celulaSeleccionada.setAttribute('datePickerError', 'true');
        } else {
            this.celulaSeleccionada.removeAttribute('datePickerError');
        }
    }

    CelulasEdicion() {
        // Si existen filas en edicion, cancela la edicion
        const rowsEditing = this.shadowRoot.querySelectorAll('#tablaCelulas .rowEditing');
        if (rowsEditing.length > 0) {
            rowsEditing.forEach(row => {
                this.cancelarEdicion({
                    stopPropagation: () => {}
                }, row);
            });
        }
    }

    getPermisosVisibilidad() {
        // Generated by GitHub Copilot
        // Recuperar permisos de visibilidad desde localStorage de forma segura
        try {
            const permisos = localStorage.getItem('permisosVisibilidad');
            this.PermisosVisibilidad = permisos ? JSON.parse(permisos) : null;
        } catch (e) {
            this.PermisosVisibilidad = null;
        }
    }

    //#region TEMPLATE Y FECHA
    loadTemplate() {
        this.getPermisosVisibilidad();
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;

        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('gestion-celulas')) {
            this.dualTableHeader.insertAdjacentHTML('beforeend', componentTemplate.actionTemplate);
            this.btnAddCelula.addEventListener('click', this.AddCelula.bind(this));
            this.btnGuardarCelulas.addEventListener('click', this.checkGuardado.bind(this));
        } else {
            this.shadowRoot.getElementById('thAccionesCelula')?.remove();
        }

        //Add event listeners:
        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();

    }

    //#region Get Data
    async getData() {
        this.tableManager.emptyTableBody();
        this.$recursosComponent.vaciarRecursos()

        this.tableManager.showStatusMessage('Obteniendo celulas asignadas...');
        this.$recursosComponent.showStatusMessage();

        const json = await this.dataManager.obtenerCelulas("cargarCelulas");
        const jsonResponsables = await this.dataManager.obtenerResponsables("cargarResponsables");
        this.listResponsable = jsonResponsables.data;

        const jsonGrupoCelula = await this.dataManager.obtenerGrupoCelula("cargarGrupoCelula");
        this.listGrupoCelula = jsonGrupoCelula.data;

        await this.renderSelects();
        this.renderTable(json.data);
    }

    //#region Render Selects
    async renderSelects() {
        this.DOMListResponsable = "";
        this.DOMListGrupoCelula = "";

        this.listResponsable.forEach((element) => {
            this.DOMListResponsable +=
                "<option value='" +
                element.RECUR_COD +
                "'>" +
                element.RECUR_DESC +
                "</option>";
        });

        this.listGrupoCelula.forEach((element) => {
            this.DOMListGrupoCelula +=
                "<option value='" +
                element.EQU_COD +
                "'>" +
                element.EQU_DESC +
                "</option>";
        });
    }

    //#region Render Table
    renderTable(datos) {
        this.celulasCache = datos;
        let celDesde = "";
        let celHasta = "";
        const filas = [];

        // Limpiar el tbody
        this.tableManager.emptyTableBody();

        if (datos.length === 0) {
            this.tableManager.showStatusMessage('No hay células asignadas');
        } else {
            for (let i = 0; i < datos.length; i++) {
                const celula = datos[i];

                celDesde = this.formatFecha(new Date(celula.CEL_DESDE.date));
                celHasta = celula.CEL_HASTA ? this.formatFecha(new Date(celula.CEL_HASTA.date)) : this.formatFecha(new Date('9999-12-31'));

                let domListRLS = this.DOMListResponsable;

                // Si en las opciones de domListRLS no existe el responsable de la célula, lo añadimos
                if (!domListRLS.includes("value='" + celula.RECUR_COD + "'")) {
                    domListRLS +=
                        "<option value='" +
                        celula.RECUR_COD +
                        "'>" +
                        celula.RECUR_DESC +
                        "</option>";
                }

                // Ordenar las opciones alfabéticamente
                let options = domListRLS.match(/<option.*?<\/option>/g) || [];
                options.sort((a, b) => {
                    let textA = a.match(/>(.*?)<\/option>/)[1].toLowerCase();
                    let textB = b.match(/>(.*?)<\/option>/)[1].toLowerCase();
                    return textA.localeCompare(textB);
                });

                // Reconstruir el string de opciones ordenadas
                domListRLS = options.join("");

                // Usar el template de fila
                const rowHtml = componentTemplate.rowTemplate.stringFormat({
                    celula: `<input type='text' data-default='${celula.CEL_DESC}' data-code='${celula.CEL_COD}' class='celulaDesc form-control form-control-sm' name='celulaDesc' value='${celula.CEL_DESC}' CEL_DESC>`,
                    responsable: `<select class='rlsSelect form-select form-select-sm' data-code='${celula.RECUR_DESC}' data-default='${celula.RECUR_COD}' name='rlsSelect'>${domListRLS}</select>`,
                    grupo: `<select class='equipoSelect form-select form-select-sm' data-default='${celula.EQU_COD}' name='equipoSelect'>${this.DOMListGrupoCelula}</select>`,
                    fechaInicio: `<date-picker class='td-SinEstilo componenteFechaInicioAsignaciones controlForm' emit="true" data-label-text='' data-default-date='${celDesde}'></date-picker>`,
                    fechaFinal: `<date-picker class='td-SinEstilo componenteFechaFinAsignaciones controlForm' emit="true" data-label-text='' data-default-date='${celHasta}'></date-picker>`,
                    acciones: (this.PermisosVisibilidad && !this.PermisosVisibilidad.includes('gestion-celulas')) ? '' : this.borrarBtn
                });

                const template = document.createElement('template');
                template.innerHTML = rowHtml;
                const tr = template.content.firstElementChild;

                // Añadir clases CSS a las celdas
                tr.querySelectorAll('td').forEach(td => {
                    td.classList.add('td-SinEstilo');
                });

                tr.setAttribute('data-code', celula.CEL_COD);

                // Agregar la fila al array como HTML string
                filas.push(tr.outerHTML);
            }

            // Asignar todas las filas al tbody PRIMERO
            this.tableBody.innerHTML = filas.join('');

            if(this.PermisosVisibilidad && !this.PermisosVisibilidad.includes('gestion-celulas')) {
                this.tableBody.querySelectorAll('td.celulaAcciones').forEach(td => td.remove());
            }

            // DESPUÉS configurar los valores de los selects y event listeners
            const rows = this.tableBody.querySelectorAll('tr');
            rows.forEach((row, index) => {
                const celula = datos[index];

                const selectElement = row.querySelector("select[name='rlsSelect']");
                if (selectElement) {
                    selectElement.value = celula.RECUR_COD;
                }

                const selectEquipo = row.querySelector("select[name='equipoSelect']");
                if (selectEquipo) {
                    selectEquipo.value = celula.EQU_COD;
                }

                const btnBorrar = row.querySelector('.btnBorrarCelula');
                if (btnBorrar) {
                    btnBorrar.addEventListener('click', (e) => this.borrarCelula(e, row));
                }

                const fechaInicio = row.querySelector(".componenteFechaInicioAsignaciones");
                if (fechaInicio) {
                    fechaInicio.addEventListener('date-picker-input', (e) => this._receiveDatePickerInputEvent(e));
                }

                const fechaFin = row.querySelector(".componenteFechaFinAsignaciones");
                if (fechaFin) {
                    fechaFin.addEventListener('date-picker-input', (e) => this._receiveDatePickerInputEvent(e));
                }
            });

            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);


            this.tableBody.querySelectorAll('tr').forEach(tr => {
                tr.addEventListener('click', () => {
                    this.resaltoRecursos(tr);
                });
            });

            this.$recursosComponent.getDataRecursos();

            this.initTippyButtons();
        }
    }

    resaltoRecursos(row) {
        const celulaDesc = row.querySelector("input[name='celulaDesc']").value;
        this.$recursosComponent.ordenarGrupoCelulaRecursos(celulaDesc);
    }

    //#region Click Row
    clickRow(row) {
        this.$recursosComponent.ordenarGrupoCelulaRecursos(row.querySelector("input[name='celulaDesc']").value);

        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('gestion-celulas')) {
            this.celulaSeleccionada = row;

            this.btnGuardarCelulas.disabled = false;
            // Optimización: una sola operación para cambiar clases en todos los elementos
            const elements = row.querySelectorAll('td, input, select, date-picker');

            elements.forEach(element => {
                element.classList.remove('td-SinEstilo');
                element.classList.add('td-Editando');
            });

            const celulaAcciones = row.querySelector('.celulaAcciones');
            if (!row.hasAttribute('newRow')) {
                celulaAcciones.innerHTML = this.cancelarBtn;
                row.setAttribute('rowEditingCelula', 'true');
            }
            const btnCancelar = celulaAcciones.querySelector('.btnAddCancelCelula');
            if (btnCancelar) {
                btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, row));
            }


            this.initTippyButtons();
        }

    }

    //#region GUARDAR CELULA
    async checkGuardado() {
        this.btnGuardarCelulas.disabled = true;

        if (this.tableBody.querySelectorAll('[datePickerError="true"]').length > 0) {
            this.notyf.error("Existen errores en las fechas. Por favor, corríjalos antes de guardar.");
            this.btnGuardarCelulas.disabled = false;
            return;
        }

        const linesValidated = this.tableBody.querySelectorAll('tr[newRow="true"], tr[rowEditingCelula="true"]');

        if (linesValidated.length === 0) {
            this.notyf.error("No hay células para guardar.");
            this.btnGuardarCelulas.disabled = false;
            return;
        }

        let hasError = false;

        // Obtener todos los inputs de células para validar duplicados
        const inputEquipos = Array.from(this.tableBody.querySelectorAll('input[name="celulaDesc"]'));

        validacion: for (let i = 0; i < linesValidated.length; i++) {
            const row = linesValidated[i];
            const celulaInput = row.querySelector("input[name='celulaDesc']");

            const celula = celulaInput.value;
            const codeAntiguo = celulaInput.getAttribute('data-code');

            // Verificar si ya existe una célula con el mismo nombre
            // Procesar fechas usando la función auxiliar
            const fechaIni = this.procesarFecha(row, "componenteFechaInicioAsignaciones");
            const fechaFin = this.procesarFecha(row, "componenteFechaFinAsignaciones");

            // Validar nombre de célula vacío
            if (celula.trim() === "" || celula == null || celula === undefined) {
                this.notyf.error("Debe ingresar el nombre de la célula");
                celulaInput.focus();
                hasError = true;
                break;
            }

            // Validar células duplicadas en la tabla actual
            for (let j = 0; j < inputEquipos.length; j++) {
                if (inputEquipos[j].value.trim() === celula.trim() && inputEquipos[j] !== celulaInput) {
                    this.notyf.error("No puede haber dos células con el mismo nombre");
                    celulaInput.focus();
                    hasError = true;
                    break validacion;
                }
            }

            const result = await this.dataManager.confirmarNombreCelula('confirmarNombreCelula', celula, parseInt(codeAntiguo));
            // Validar si existe en la base de datos
            if (result.data === true) {
                this.notyf.error(`Ya existe una célula con el mismo nombre: ${celula}`);
                celulaInput.focus();
                hasError = true;
                break;
            }

            // Validar fecha de inicio
            if (fechaIni == null) {
                this.notyf.error("Debe ingresar la fecha de inicio");
                const fechaInicioElement = row.querySelector(".componenteFechaInicioAsignaciones");
                if (fechaInicioElement && typeof fechaInicioElement.styleError === 'function') {
                    fechaInicioElement.styleError();
                }
                hasError = true;
                break;
            }

            // Validar fecha de fin
            if (fechaFin <= fechaIni && fechaFin != null) {
                this.notyf.error("La fecha de fin debe ser mayor a la fecha de inicio");
                const fechaFinElement = row.querySelector(".componenteFechaFinAsignaciones");
                if (fechaFinElement && typeof fechaFinElement.styleError === 'function') {
                    fechaFinElement.styleError();
                }
                hasError = true;
                break;
            }
        }

        this.btnGuardarCelulas.disabled = false;

        if (!hasError) {
            await this.sendCelulas(linesValidated);
        }
    }

    //#region Enviar Datos
    async sendCelulas(rowsForRequest) {
        let cntRequestsDone = 0;
        let cntRequestFall = 0;
        let lengthRequests = rowsForRequest.length;

        try {
            // Crear un array de promesas para todas las peticiones
            const promises = [];

            for (let i = 0; i < lengthRequests; i++) {
                const row = rowsForRequest[i];

                // Preparar los datos
                const data = {
                    celula: row.querySelector("input[name='celulaDesc']").value,
                    responsableCode: row.querySelector("select[name='rlsSelect']").value,
                    grupoCode: row.querySelector("select[name='equipoSelect']").value,
                    fechaIni: row.querySelector(".componenteFechaInicioAsignaciones").getValueFormatBBDD(),
                    fechaFin: row.querySelector(".componenteFechaFinAsignaciones").getValueFormatBBDD() || null
                };

                let method = "";
                let isEditing = false;

                // Determinar el método y si es edición
                if (row.hasAttribute('rowEditingCelula')) {
                    method = "PUT";
                    data.celCode = row.querySelector("input[name='celulaDesc']").dataset.code;
                    isEditing = true;
                } else if (row.hasAttribute('newRow')) {
                    method = "POST";
                }

                // Crear la promesa para esta petición
                const promise = this.dataManager.sendCelula(method, data)
                    .then(response => {
                        if (response.code === 200) {
                            cntRequestsDone++;

                            // Si es una nueva célula, actualizar los atributos de la fila
                            if (!isEditing && response.data && response.data.celCode) {
                                row.setAttribute('data-code', response.data.celCode);
                                row.querySelector("input[name='celulaDesc']").dataset.code = response.data.celCode;
                            }

                            // Limpiar atributos de edición
                            row.removeAttribute('newRow');
                            row.removeAttribute('rowEditingCelula');

                            // Restaurar estilos normales
                            row.querySelectorAll('td, input, select, date-picker').forEach(element => {
                                element.classList.remove('td-Editando');
                                element.classList.add('td-SinEstilo');
                            });

                            // Cambiar botón cancelar por botón borrar
                            const celulaAcciones = row.querySelector('.celulaAcciones');
                            celulaAcciones.innerHTML = this.borrarBtn;

                            const btnBorrar = celulaAcciones.querySelector('.btnBorrarCelula');
                            if (btnBorrar) {
                                btnBorrar.addEventListener('click', (e) => this.borrarCelula(e, row));
                            }

                            return response;
                        } else {
                            cntRequestFall++;
                            throw new Error(`Error en la operación: ${response.message || 'Error desconocido'}`);
                        }
                    })
                    .catch(error => {
                        cntRequestFall++;
                        throw error;
                    });

                promises.push(promise);
            }

            // Esperar a que todas las promesas se resuelvan
            await Promise.allSettled(promises);

            // Actualizar UI después de completar todas las operaciones
            this.btnGuardarCelulas.disabled = true;
            this.tableManager.deselectSelectedRow();

            // Mostrar mensaje de resultado
            if (cntRequestFall === 0) {
                this.notyf.success(`Células procesadas correctamente.`);
                // Opcional: recargar datos para asegurar consistencia
                this.$searchFilter.clearInput();
                await this.getData();
            } else {
                this.notyf.error('Error al procesar algunas células.');
            }
        } catch (error) {
            this.notyf.error('Error al procesar las células');
            this.btnGuardarCelulas.disabled = false;
        }
    }

    //#region Añadir Célula
    async AddCelula() {

        this.$recursosComponent.ocultarRecursos();

        // Si hay una fila con clase statusRow, la eliminamos
        const statusRow = this.tableBody.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        }
        this.tableManager.deselectSelectedRow();

        this.btnGuardarCelulas.disabled = false;

        let domListRLS = this.DOMListResponsable;

        // Ordenar las opciones alfabéticamente
        let options = domListRLS.match(/<option.*?<\/option>/g) || [];
        options.sort((a, b) => {
            let textA = a.match(/>(.*?)<\/option>/)[1].toLowerCase();
            let textB = b.match(/>(.*?)<\/option>/)[1].toLowerCase();
            return textA.localeCompare(textB);
        });

        // Reconstruir el string de opciones ordenadas
        domListRLS = options.join("");

        let rowHTML = componentTemplate.rowTemplate.stringFormat({
            celula: `<input type='text' data-default='' data-code='' class='celulaDesc form-control form-control-sm' name='celulaDesc' value='' CEL_DESC>`,
            responsable: `<select class='rlsSelect form-select form-select-sm' data-code='' data-default='' name='rlsSelect'>${domListRLS}</select>`,
            grupo: `<select class='equipoSelect form-select form-select-sm' data-default='' name='equipoSelect'>${this.DOMListGrupoCelula}</select>`,
            fechaInicio: `<date-picker class='td-SinEstilo componenteFechaInicioAsignaciones controlForm' emit="true" data-label-text='' data-default-date='today'></date-picker>`,
            fechaFinal: `<date-picker class='td-SinEstilo componenteFechaFinAsignaciones controlForm' emit="true" data-label-text='' data-default-date='today'></date-picker>`,
            acciones: this.cancelarBtn
        });

        const template = document.createElement('template');
        template.innerHTML = rowHTML;
        const trFragment = template.content.cloneNode(true);


        const trElement = trFragment.querySelector('tr');
        if (trElement) {
            trElement.setAttribute('newRow', 'true');
        }

        this.tableBody.append(trFragment);

        this.celulaSeleccionada = this.tableBody.lastElementChild;

        // Quitar la clase td-SinEstilo de todos los elementos en la nueva fila
        const newRow = this.tableBody.lastElementChild;
        newRow.querySelectorAll('.td-SinEstilo').forEach(element => {
            element.classList.remove('td-SinEstilo');
        });


        // Agregar event listener al botón cancelar de la nueva fila
        const btnCancelar = newRow.querySelector('.btnAddCancelCelula');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, newRow));
        }

        const fechaInicio = newRow.querySelector(".componenteFechaInicioAsignaciones");
        if (fechaInicio) {
            fechaInicio.addEventListener('date-picker-input', (e) => this._receiveDatePickerInputEvent(e));
        }

        const fechaFin = newRow.querySelector(".componenteFechaFinAsignaciones");
        if (fechaFin) {
            fechaFin.addEventListener('date-picker-input', (e) => this._receiveDatePickerInputEvent(e));
        }

        this.tableManager.updateSelectRowCallBackNewRow(this.tableBody.lastElementChild, 1);

        this.initTippyButtons();
    }

    //#region Cancelar Edición
    async cancelarEdicion(event, row) {
        event.stopPropagation(); // Evitar que el evento suba por el DOM
        this.tableManager.deselectSelectedRow();
        this.$recursosComponent.ComprobarRecurso();

        if (row.getAttribute('newRow') === 'true') {
            row.remove();

            // Si no quedan filas, mostrar mensaje de estado
            if (this.tableBody.children.length === 0) {
                this.tableManager.showStatusMessage('No hay células asignadas');
                this.btnGuardarCelulas.disabled = true;
            } else if (!this.tableBody.querySelectorAll('[rowEditingCelula="true"]').length && !this.tableBody.querySelectorAll('[newRow="true"]').length) {
                this.btnGuardarCelulas.disabled = true;
            }
            return;
        }

        const celCod = row.getAttribute('data-code');
        row.removeAttribute('rowEditingCelula');
        row.querySelectorAll("td").forEach(td => td.classList.add('td-SinEstilo'));


        const celulaOriginal = this.celulasCache.find(celula => {
            return celula.CEL_COD == parseInt(celCod)
        });

        if (!celulaOriginal) return;

        row.querySelector('.celulaDesc').value = celulaOriginal.CEL_DESC;
        row.querySelector('.rlsSelect').value = celulaOriginal.RECUR_COD;
        row.querySelector('.equipoSelect').value = celulaOriginal.EQU_COD;

        const fechaInicio = row.querySelector(".componenteFechaInicioAsignaciones");
        fechaInicio.classList.add('td-SinEstilo');
        if (fechaInicio) {
            fechaInicio.setValueWithOutEmit(fechaInicio.getAttribute("data-default-date"));
        }

        const fechaFin = row.querySelector(".componenteFechaFinAsignaciones");
        fechaFin.classList.add('td-SinEstilo');
        if (fechaFin) {
            fechaFin.setValueWithOutEmit(fechaFin.getAttribute("data-default-date"));
        }


        const celulaAcciones = row.querySelector('.celulaAcciones');
        celulaAcciones.innerHTML = this.borrarBtn;

        const btnBorrar = celulaAcciones.querySelector('.btnBorrarCelula');
        if (btnBorrar) {
            btnBorrar.addEventListener('click', (e) => this.borrarCelula(e, row));
        }

        row.querySelectorAll('.componenteFechaInicioAsignaciones, .componenteFechaFinAsignaciones').forEach(element => {
            element.classList.add('td-SinEstilo');
        });

        // Si no quedan filas en edicion, 
        if (!this.tableBody.querySelectorAll('[rowEditingCelula="true"]').length && !this.tableBody.querySelectorAll('[newRow="true"]').length) {
            this.btnGuardarCelulas.disabled = true;
        }

        this.initTippyButtons();
    }

    //#region Borrar Célula
    //#region Borrar Célula
    async borrarCelula(event, row) {
        event.stopPropagation(); // Evitar que el evento suba por el DOM   

        // Resaltar la fila manualmente antes de eliminar
        this.tableManager.selectRow(row);
        this.resaltoRecursos(row);

        const celCode = row.getAttribute('data-code');
        const celDesc = row.querySelector('.celulaDesc').value;

        this.notyf.confirm(
            `¿Confirma que desea eliminar la célula "${celDesc}" ?`,
            async () => {
                    const json = await this.dataManager.eliminarCelula("deleteCelula", celCode);
                    if (json.code === 200) {
                        this.notyf.success(`Célula ${celDesc} eliminada correctamente.`);
                        row.remove();
                        this.$recursosComponent.ComprobarRecurso();

                        // Si no quedan filas, mostrar mensaje de estado
                        if (this.tableBody.children.length === 0) {
                            this.tableManager.showStatusMessage('No hay células asignadas');
                        }
                    } else {
                        this.notyf.error(`Error al eliminar la célula: ${celDesc}`);
                    }
                },
                () => {
                    // Si cancela, mantener la fila seleccionada
                }
        );
    }

    //#region Tippy Buttons
    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const deleteBtns = this.shadowRoot.querySelectorAll('.btnBorrarCelula');
        [...deleteBtns].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Eliminar Celula',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }

    formatFecha(fecha) {
        return `${fecha.getDate().toString().padStart(2, '0')}/${(fecha.getMonth() + 1).toString().padStart(2, '0')}/${fecha.getFullYear()}`;
    }

    // Función auxiliar para procesar fechas
    procesarFecha(row, className) {
        const elemento = row.querySelector(`.${className}`);
        if (!elemento) return null;

        const valor = typeof elemento.getValue === 'function' ? elemento.getValue() : null;
        return valor ? moment(valor, "DD/MM/YYYY").toDate() : null;
    }

}

customElements.define("gestion-asignaciones-component", GestionAsignaciones);