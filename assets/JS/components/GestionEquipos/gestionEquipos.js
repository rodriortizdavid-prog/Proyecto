import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionEquiposTemplate.js?v=20260220_1';
import {
    GestionEquiposData
} from './gestionEquiposData.js?v=20260220_1';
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
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';

export class GestionEquipos extends HTMLElement {

    dataManager = new GestionEquiposData();

    listResponsables = [];
    listNegocios = [];
    DOMListResponsables = "";
    DOMListNegocios = "";
    equiposCache = [];
    equipoSeleccionado = null;

    cancelarBtn = '<button class="btnAddCancelEquipo btn btn-danger btn-sm">Cancelar</button>';
    borrarBtn = '<button class="btn botonEspecial btn-sm btnBorrarEquipo btnCallBorrarEquipo"><img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Eliminar"></button>';

    PermisosVisibilidad;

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


    get table() {
        return this.shadowRoot.getElementById('tablaEquipos');
    }

    get thead() {
        return this.shadowRoot.getElementById('tablaEquipos thead');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tbodyEquipos');
    }

    get btnGuardarEquipos() {
        return this.shadowRoot.getElementById('btnGuardarEquipos');
    }

    get btnAddEquipo() {
        return this.shadowRoot.getElementById('btnAddEquipo');
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    connectedCallback() {
        this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

    }

    _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

        const filter = e.detail;
        this.tableManager.filterBy(filter);
    }

    _receiveExportToExcelEvent(e) {
        const dataEquipos = this.tableManager.getDataVisibleFromTable();

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        let page = 'Equipos';

        this.$export2ExcelComponent.addWorksheet(page);
        // Cogemos los headers de la última fila del thead (títulos reales)
        const headerRow = this.$tableConsulta.tHead.rows[this.$tableConsulta.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headers = headerCells.map(th => th.innerText.trim());
        

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

        this.export2ExcelComponent.addRowToWorksheet(page, headers);
        this.export2ExcelComponent.createExcelRows(page, headers, dataEquipos, columnTypes);

        // Aplicar formato según el tipo de columna
        columnTypes.forEach((type, idx) => {
            if (type === 'date') {
                this.export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
            }
        });

        this.export2ExcelComponent.write(fileName);
    }


    getPermisosVisibilidad() {
        try {
            const permisos = localStorage.getItem('permisosVisibilidad');
            this.PermisosVisibilidad = permisos ? JSON.parse(permisos) : null;
        } catch (e) {
            this.PermisosVisibilidad = null;
        }
    }

    //#region Load Template
    loadTemplate() {
        this.getPermisosVisibilidad();
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();

        if (this.PermisosVisibilidad && this.PermisosVisibilidad.includes('gestion-celulas')) {
            this.btnAddEquipo.addEventListener('click', this.addEquipo.bind(this));
            this.btnGuardarEquipos.addEventListener('click', this.guardarEquipos.bind(this));
        } else {
            this.shadowRoot.querySelector('th.equipoAcciones')?.remove();
            this.btnAddEquipo.style.display = 'none';
            this.btnGuardarEquipos.style.display = 'none';
        }

        this.getData();
    }

    //#region Get Data
    async getData() {

        this.tableManager.emptyTableBody();
        this.$searchFilter.clearInput();
        this.tableManager.showStatusMessage("Obteniendo equipos...");

        const json = await this.dataManager.getEquipos();

        const jsonResponsable = await this.dataManager.getResponsables();

        const jsonNegocios = await this.dataManager.getNegocios();

        await this.renderSelectOptions(jsonResponsable.data, jsonNegocios.data);

        this.renderDataTable(json.data);
    }

    //#region Render Select Options
    async renderSelectOptions(responsables, negocios) {
        this.DOMListResponsables = "";
        this.DOMListNegocios = "";

        responsables.forEach((element) => {
            this.DOMListResponsables +=
                "<option value='" +
                element.RECUR_COD +
                "'>" +
                element.RECUR_DESC +
                "</option>";
        });

        negocios.forEach((element) => {
            this.DOMListNegocios +=
                "<option value='" +
                element.TIPEQU_COD +
                "'>" +
                element.TIPEQU_DESC +
                "</option>";
        });
    }

    //#region Render Data Table
    renderDataTable(data) {
        this.equiposCache = data;
        const filas = [];

        this.tableManager.emptyTableBody();

        if (data.length == 0) {
            this.tableManager.showNoDataMessage("No hay equipos disponibles.");
            return;
        }

        for (let i = 0; i < data.length; i++) {
            const equipo = data[i];

            let domListRLS = this.DOMListResponsables;

            // Si en las opciones de domListRLS no existe el responsable de la célula, lo añadimos
            if (!domListRLS.includes("value='" + equipo.RECUR_COD + "'")) {
                domListRLS +=
                    "<option value='" +
                    equipo.RECUR_COD +
                    "'>" +
                    equipo.RECUR_DESC +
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
                equipo: `<input type='text' data-default='${equipo.EQU_DESC}' data-code='${equipo.EQU_COD}' class='equipoDesc form-control form-control-sm' name='equipoDesc' value='${equipo.EQU_DESC}' EQU_DESC>`,
                responsable: `<select class='rlsSelect form-select form-select-sm' data-code='${equipo.RECUR_COD}' data-default='${equipo.RECUR_COD}' name='rlsSelect'>${domListRLS}</select>`,
                negocio: `<select class='negocioSelect form-select form-select-sm' data-default='${equipo.TIPEQU_COD}' name='negocioSelect'>${this.DOMListNegocios}</select>`,
                acciones: (this.PermisosVisibilidad && !this.PermisosVisibilidad.includes('gestion-celulas')) ? '' : this.borrarBtn
            });

            const template = document.createElement('template');
            template.innerHTML = rowHtml;
            const tr = template.content.firstElementChild;

            // Añadir clases CSS a las celdas
            tr.querySelectorAll('td').forEach(td => {
                td.classList.add('td-SinEstilo');
            });

            tr.setAttribute('data-code', equipo.EQU_COD);

            // Agregar la fila al array como HTML string
            filas.push(tr.outerHTML);

        }

        this.tableBody.innerHTML = filas.join('');

        if (this.PermisosVisibilidad && !this.PermisosVisibilidad.includes('gestion-celulas')) {
            this.tableBody.querySelectorAll('td.equipoAcciones').forEach(td => td.remove());
        }

        // DESPUÉS configurar los valores de los selects y event listeners
        const rows = this.tableBody.querySelectorAll('tr');
        rows.forEach((row, index) => {
            const equipo = data[index]; // Cambiar 'datos' por 'data'

            const selectElement = row.querySelector("select[name='rlsSelect']");
            if (selectElement) {
                selectElement.value = equipo.RECUR_COD;
            }

            const selectGrupo = row.querySelector("select[name='negocioSelect']");
            if (selectGrupo) {
                selectGrupo.value = equipo.TIPEQU_COD;
            }

            const btnBorrar = row.querySelector('.btnBorrarEquipo');
            if (btnBorrar) {
                btnBorrar.addEventListener('click', (e) => this.borrarEquipo(e, row));
            }
        });

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

        this.initTippyButtons();

    }

    //#region Click Row
    clickRow(row) {
        this.equipoSeleccionado = row;

        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('gestion-celulas')) {
            this.btnGuardarEquipos.disabled = false;
            // Optimización: una sola operación para cambiar clases en todos los elementos
            const elements = row.querySelectorAll('td, input, select');

            elements.forEach(element => {
                element.classList.remove('td-SinEstilo');
                element.classList.add('td-Editando');
            });

            const equipoAcciones = row.querySelector('.equipoAcciones');
            if (!row.hasAttribute('newRow')) {
                equipoAcciones.innerHTML = this.cancelarBtn;
                row.setAttribute('rowEditingEquipo', 'true');
            }
            const btnCancelar = equipoAcciones.querySelector('.btnAddCancelEquipo');
            if (btnCancelar) {
                btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, row));
            }

            this.initTippyButtons();
        }
    }

    //#region Cancelar Edición
    async cancelarEdicion(event, row) {
        event.stopPropagation(); // Evitar que el evento suba por el DOM
        this.tableManager.deselectSelectedRow();

        if (row.getAttribute('newRow') === 'true') {
            row.remove();

            // Si no quedan filas, mostrar mensaje de estado
            if (this.tableBody.children.length === 0) {
                this.tableManager.showStatusMessage('No hay equipos disponibles.');
                this.btnGuardarEquipos.disabled = true;
            } else if (!this.tableBody.querySelectorAll('[rowEditingEquipo="true"]').length && !this.tableBody.querySelectorAll('[newRow="true"]').length) {
                this.btnGuardarEquipos.disabled = true;
            }
            return;
        }

        const equipoCod = row.getAttribute('data-code');
        row.removeAttribute('rowEditingEquipo');
        row.querySelectorAll("td").forEach(td => td.classList.add('td-SinEstilo'));


        const equipoOriginal = this.equiposCache.find(equipo => {
            return equipo.EQU_COD == parseInt(equipoCod)
        });

        if (!equipoOriginal) return;

        row.querySelector('.equipoDesc').value = equipoOriginal.EQU_DESC;
        row.querySelector('.rlsSelect').value = equipoOriginal.RECUR_COD;
        row.querySelector('.negocioSelect').value = equipoOriginal.EQU_COD;

        const equipoAcciones = row.querySelector('.equipoAcciones');
        equipoAcciones.innerHTML = this.borrarBtn;

        const btnBorrar = equipoAcciones.querySelector('.btnBorrarEquipo');
        if (btnBorrar) {
            btnBorrar.addEventListener('click', (e) => this.borrarEquipo(e, row));
        }

        // Si no quedan filas en edicion, 
        if (!this.tableBody.querySelectorAll('[rowEditingEquipo="true"]').length && !this.tableBody.querySelectorAll('[newRow="true"]').length) {
            this.btnGuardarEquipos.disabled = true;
        }

        this.initTippyButtons();
    }

    //#region Borrar Equipo
    async borrarEquipo(event, row) {
        event.stopPropagation(); // Evitar que el evento suba por el DOM   

        const equipoCode = row.getAttribute('data-code');
        const equipoDesc = row.querySelector('.equipoDesc').value;

        this.notyf.confirm(
            `¿Confirma que desea eliminar el equipo "${equipoDesc}" ?`,
            async () => {
                    const json = await this.dataManager.eliminarEquipo(parseInt(equipoCode));
                    if (json.code === 200) {
                        this.notyf.success(`Equipo ${equipoDesc} eliminado correctamente.`);
                        row.remove();
                    } else {
                        this.notyf.error(json.message || 'Error al eliminar el equipo.');
                    }
                },
                () => {
                }
        );
    }

    //#region Añadir Equipos
    async addEquipo() {
        this.tableManager.deselectSelectedRow();

        // Limpiar cualquier fila nueva existente que no se haya guardado
        const existingNewRows = this.tableBody.querySelectorAll('tr[newRow="true"]');
        existingNewRows.forEach(row => row.remove());

        const newRowHtml = componentTemplate.rowTemplate.stringFormat({
            equipo: `<input type='text' class='equipoDesc form-control form-control-sm' name='equipoDesc' placeholder='Equipo' value='' EQU_DESC>`,
            responsable: `<select class='rlsSelect form-select form-select-sm' name='rlsSelect'>${this.DOMListResponsables}</select>`,
            negocio: `<select class='negocioSelect form-select form-select-sm' name='negocioSelect'>${this.DOMListNegocios}</select>`,
            acciones: this.cancelarBtn
        });

        const template = document.createElement('template');
        template.innerHTML = newRowHtml;
        const tr = template.content.firstElementChild;
        tr.setAttribute('newRow', 'true');

        // Quitar la clase td-SinEstilo de todos los elementos en la nueva fila
        tr.querySelectorAll('td').forEach(element => {
            element.classList.remove('td-SinEstilo');
            element.classList.add('td-Editando');
        });

        this.tableBody.prepend(tr);

        // Corregir: usar firstElementChild en lugar de lastElementChild
        this.tableManager.updateSelectRowCallBackNewRow(this.tableBody.firstElementChild, 1);

        const btnCancelar = tr.querySelector('.btnAddCancelEquipo');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, tr));
        }

        // focus en el input del equipo
        tr.querySelector('input[name="equipoDesc"]').focus();
        this.btnGuardarEquipos.disabled = false;
        this.initTippyButtons();
    }

    //#region sendData
    async sendEquipos(rowsForRequest) {
        let lengthRequests = rowsForRequest.length;
        let cntRequestFall = 0; // Definir la variable que faltaba

        try {
            // Crear un array de promesas para todas las peticiones
            const promises = [];

            for (let i = 0; i < lengthRequests; i++) {
                const row = rowsForRequest[i];

                // Preparar los datos
                const data = {
                    equipo: row.querySelector("input[name='equipoDesc']").value,
                    responsableCode: row.querySelector("select[name='rlsSelect']").value,
                    negocioCode: row.querySelector("select[name='negocioSelect']").value,
                };

                let method = "";

                // Determinar el método y si es edición
                if (row.hasAttribute('rowEditingEquipo')) {
                    method = "PUT";
                    data.equipoCode = row.getAttribute('data-code');
                } else if (row.hasAttribute('newRow')) {
                    method = "POST";
                }

                // Crear la promesa para esta petición
                const promise = this.dataManager.guardarEquipo(method, data)
                    .then(response => {
                        if (response.code === 200) {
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
            const results = await Promise.allSettled(promises);

            // Actualizar UI después de completar todas las operaciones
            this.btnGuardarEquipos.disabled = true;
            this.tableManager.deselectSelectedRow();

            // Mostrar mensaje de resultado
            if (cntRequestFall === 0) {
                this.notyf.success(`Equipos procesados correctamente.`);
                // Opcional: recargar datos para asegurar consistencia
                await this.getData();
            } else {
                console.error('Error al procesar equipos:', results);
                this.notyf.error('Error al procesar los equipos');
                this.btnGuardarEquipos.disabled = false;
            }
        } catch (error) {
            console.error('Error al procesar equipos:', error);
            this.notyf.error('Error al procesar los equipos');
            this.btnGuardarEquipos.disabled = false;
        }
    }

    //#region Guardar Equipos
    async guardarEquipos() {
        // Deshabilitar el botón inmediatamente para evitar clicks múltiples
        this.btnGuardarEquipos.disabled = true;

        // Obtener las filas que están siendo editadas o son nuevas
        let linesValidated = this.tableBody.querySelectorAll('tr[rowEditingEquipo="true"], tr[newRow="true"]');

        // Obtener todos los inputs de equipos
        let inputEquipos = Array.from(this.tableBody.querySelectorAll('input[name="equipoDesc"]'));
        let hasError = false;

        // Validación
        validacion: for (let i = 0; i < linesValidated.length; i++) {
            let row = linesValidated[i];
            let equipoInput = row.querySelector('input[name="equipoDesc"]');
            let grupoEquipo = equipoInput.value;
            let equipoCode = equipoInput.dataset.code || 0;

            // Validar que el nombre no esté vacío
            if (grupoEquipo.trim() === "") {
                this.notyf.error("Debe ingresar el nombre del equipo");
                equipoInput.focus();
                hasError = true;
                break;
            }

            // Validar que no haya nombres duplicados en la tabla
            for (let j = 0; j < inputEquipos.length; j++) {
                if (inputEquipos[j].value.trim() === grupoEquipo.trim() && inputEquipos[j] !== equipoInput) {
                    this.notyf.error(`No pueden haber 2 equipos con el mismo nombre: ${grupoEquipo}`);
                    equipoInput.focus();
                    hasError = true;
                    break validacion;
                }
            }

            // Llamar a la función de confirmación
            let result = await this.confirmNameEquipo(grupoEquipo, equipoCode);

            // Validar que no exista en la base de datos
            if (result.data === true) {
                this.notyf.error("Ya existe un equipo con el mismo nombre");
                equipoInput.focus();
                hasError = true;
                break;
            }
        }

        if (!hasError) {
            // Proceder con el guardado
            await this.sendEquipos(linesValidated);
        } else {
            // Re-habilitar el botón si hay errores
            this.btnGuardarEquipos.disabled = false;
        }
    }

    //#region Confirmar Nombre Equipo
    async confirmNameEquipo(nombreEquipo, equipoCode) {
        try {
            // Implementar la llamada al dataManager para verificar si existe el nombre
            return await this.dataManager.confirmNameEquipo(nombreEquipo, equipoCode);
        } catch (error) {
            log('Error al verificar nombre del equipo:', error);
            return false;
        }
    }

    //#region Procesar Guardado Equipos
    async procesarGuardadoEquipos(linesValidated) {
        this.btnGuardarEquipos.disabled = true;

        try {
            const equiposParaGuardar = [];

            for (let row of linesValidated) {
                const equipoInput = row.querySelector('input[name="equipoDesc"]');
                const responsableSelect = row.querySelector('select[name="rlsSelect"]');
                const negocioSelect = row.querySelector('select[name="negocioSelect"]');

                const equipoData = {
                    EQU_COD: equipoInput.dataset.code || null,
                    EQU_DESC: equipoInput.value.trim(),
                    RECUR_COD: responsableSelect.value,
                    TIPEQU_COD: negocioSelect.value,
                    isNew: row.hasAttribute('newRow')
                };

                equiposParaGuardar.push(equipoData);
            }

            // Guardar los equipos
            const result = await this.dataManager.guardarEquipos(equiposParaGuardar);

            if (result.code === 200) {
                this.notyf.success('Equipos guardados correctamente');
                // Recargar los datos
                await this.getData();
            } else {
                this.notyf.error('Error al guardar los equipos');
                this.btnGuardarEquipos.disabled = false;
            }

        } catch (error) {
            log('Error al guardar equipos:', error);
            this.notyf.error('Error al guardar los equipos');
            this.btnGuardarEquipos.disabled = false;
        }
    }

    //#region Tippy Buttons
    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const deleteBtns = this.shadowRoot.querySelectorAll('.btnCallBorrarEquipo');
        [...deleteBtns].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Eliminar equipo',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }
}


customElements.define("gestion-equipos-component", GestionEquipos);