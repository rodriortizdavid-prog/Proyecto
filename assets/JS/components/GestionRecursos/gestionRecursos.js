import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionRecursosTemplate.js?v=20260220_1';
import {
    Pagination
} from '../Pagination/pagination.js?v=20260220_1';
import {
    gestionRecursosData
} from './gestionRecursosData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import '../GestionRecursos-Calendarios/gestionRecursosCalendarios.js?v=20260220_1';
import '../GestionRecursos-Proyectos/gestionRecursosProyectos.js?v=20260220_1';

export class GestionRecursos extends HTMLElement {

    dataManager = new gestionRecursosData();
    dataRecursosCache = [];

    cancelarBtn = '<button class="btnAddCancelRecurso btn btn-danger btn-sm">Cancelar</button>';

    /** @type {SearchFilter} */
    get $searchFilterComponent() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    /** @type {Pagination} */
    get $paginationComponent() {
        return this.shadowRoot.querySelector('slot[name="paginationComponent"]').assignedElements()[0];
    }

    /** @type {GestionRecursosCalendarios} */
    get $calendariosComponent() {
        return this.shadowRoot.querySelector('slot[name="calendariosRecursosComponentSlot"]').assignedElements()[0];
    }

    get $calendariosSection() {
        return this.shadowRoot.getElementById('calendariosSection');
    }

    /** @type {GestionRecursosProyectos} */
    get $proyectosComponent() {
        return this.shadowRoot.querySelector('slot[name="proyectosRecursosComponentSlot"]').assignedElements()[0];
    }

    get $proyectosSection() {
        return this.shadowRoot.getElementById('proyectosSection');
    }

    /** @type {Export2Excel} */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    get table() {
        return this.shadowRoot.getElementById('tablaGestionRecursos');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tbodyRecursos');
    }

    get btnAddRecursos() {
        return this.shadowRoot.getElementById('btnAddRecursos');
    }

    get btnGuardarRecursos() {
        return this.shadowRoot.getElementById('botonGuardarRecursos');
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.loadTemplate();
    }

    async connectedCallback() {
        this.addEventListener("search-filter-keyup", this.handleSearchFilterKeyup.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
        this.addEventListener("prev-page", this.handlePrevPage.bind(this));
        this.addEventListener("next-page", this.handleNextPage.bind(this));
        this.addEventListener("first-page", this.handleFirstPage.bind(this));
        this.addEventListener("last-page", this.handleLastPage.bind(this));
        this.addEventListener('calendarios-table-changed', this.handleCalendariosCambios.bind(this));
        this.addEventListener('calendarios-recurso-saved', this.handleCalendariosSaved.bind(this));
        this.addEventListener('proyectos-table-changed', this.handleProyectosCambios.bind(this));
        this.addEventListener('rowSelectionChanged', this.handleRowSelectionChanged.bind(this));
        this.addEventListener('tableSorted', this.handleTableSorted.bind(this));
    }

    handleTableSorted() {
        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);
        this.tableBody.querySelectorAll('tr').forEach(tr => {
            tr.addEventListener('click', (e) => {
                if (e.target.tagName.toLowerCase() === 'button' || e.target.closest('button')) return;
                this.$calendariosComponent.show();
                this.$calendariosComponent?.loadCalendarios(tr.getAttribute('data-id'), false);
                this.$proyectosComponent?.show();
                this.$proyectosComponent?.loadProyectos(tr.getAttribute('data-id'), false);
            });
        });
    }

    handleRowSelectionChanged(event) {
        const row = event.detail;
        if (row) {
            const recursoId = row.getAttribute('data-id');
            if(row.getAttribute('newRow') !== 'true') {
                this.$calendariosComponent?.show();
                this.$calendariosComponent?.loadCalendarios(recursoId);
                this.$proyectosComponent?.show();
                this.$proyectosComponent?.loadProyectos(recursoId);
            } else {
                this.$calendariosComponent?.hide();
                this.$proyectosComponent?.hide();
            }
        }
    }

    //#region EVENT HANDLERS
    handleCalendariosCambios(event) {
        const hasCambios = event.detail?.hasCambios;
        const divTable = this.shadowRoot.getElementById('divGestionRecursos');
        if (hasCambios) {
            divTable.classList.add('table-disabled');
            this.btnAddRecursos.disabled = true;
            this.$paginationComponent.disabledPaginationButtons(true);
            this.$proyectosComponent?.setDisabled(true);
        } else {
            divTable.classList.remove('table-disabled');
            this.btnAddRecursos.disabled = this.dataRecursosCache.length === 0;
            this._enablePagination();
            this.$proyectosComponent?.setDisabled(false);
        }
    }

    handleProyectosCambios(event) {
        const hasCambios = event.detail?.hasCambios;
        const divTable = this.shadowRoot.getElementById('divGestionRecursos');
        if (hasCambios) {
            divTable.classList.add('table-disabled');
            this.btnAddRecursos.disabled = true;
            this.$paginationComponent.disabledPaginationButtons(true);
            this.$calendariosComponent?.setDisabled(true);
        } else {
            divTable.classList.remove('table-disabled');
            this.btnAddRecursos.disabled = this.dataRecursosCache.length === 0;
            this._enablePagination();
            this.$calendariosComponent?.setDisabled(false);
        }
    }

    handleCalendariosSaved(event) {
        const { idRecurso, descripcionCalendario } = event.detail;

        const recurso = this.dataRecursosCache.find(r => r.ID === idRecurso);
        if (recurso) {
            recurso.DESCRIPCION_CALENDARIO = descripcionCalendario;
        }

        const tr = this.tableBody.querySelector(`tr[data-id="${idRecurso}"]`);
        if (tr) {
            const tdCalendario = tr.querySelector('.calendarioAsignado');
            if (tdCalendario) {
                tdCalendario.textContent = descripcionCalendario ?? 'SIN CALENDARIO ASIGNADO';
            }
        }
    }

    async handleSearchFilterKeyup(event) {
        const filterTerm = event.detail;
        const previousId = this.tableManager.$selectedRow?.getAttribute('data-id') ?? null;

        this.tableManager.filterByWithPagination(filterTerm);
        await this.updateTableAndPagination();

        if (previousId) {
            const row = this.tableBody.querySelector(`tr[data-id="${previousId}"]`);
            if (row) {
                row.classList.add('filaResaltada');
                const rowIndex = [...this.tableManager.$tableRows].indexOf(row);
                if (rowIndex !== -1) this.table.setAttribute('selected-row', rowIndex);
                this.$calendariosComponent?.show();
                this.$calendariosComponent?.loadCalendarios(previousId, false);
                this.$proyectosComponent?.show();
                this.$proyectosComponent?.loadProyectos(previousId, false);
            } else {
                this.$calendariosComponent?.hide();
                this.$proyectosComponent?.hide();
            }
        }
    }

    handlePrevPage() {
        this.tableManager.deselectSelectedRow();
        this.$calendariosComponent?.hide();
        this.$proyectosComponent?.hide();
        this.tableManager.prevPage();
        this.updateTableAndPagination();
    }

    handleNextPage() {
        this.tableManager.deselectSelectedRow();
        this.$calendariosComponent?.hide();
        this.$proyectosComponent?.hide();
        this.tableManager.nextPage();
        this.updateTableAndPagination();
    }

    handleFirstPage() {
        this.tableManager.deselectSelectedRow();
        this.$calendariosComponent?.hide();
        this.$proyectosComponent?.hide();
        this.tableManager.goToPage(1);
        this.updateTableAndPagination();
    }

    handleLastPage() {
        this.tableManager.deselectSelectedRow();
        this.$calendariosComponent?.hide();
        this.$proyectosComponent?.hide();
        this.tableManager.goToPage(this.tableManager.totalPages);
        this.updateTableAndPagination();
    }

    async _receiveExportToExcelEvent(e) {
        const fileName = 'Gestion_Recursos.xlsx';

        let dataRecursos = this.tableManager.getDataVisibleFromTable();
        const pageIds = this.tableManager.getPageData().map(r => r.ID);
        let dataCalendarios = this.$calendariosComponent.getCalendariosForRecursos(pageIds);
        let dataProyectos = this.$proyectosComponent.getProyectosForRecursos(pageIds);

        if (this.tableManager.hasPagination()) {

            // Si solo hay una página, exportamos lo visible sin preguntar
            if (this.tableManager.getTotalPages() === 1) {
                this._exportToExcel(fileName, dataRecursos, dataCalendarios, dataProyectos);
                return;
            }

        this.notyf.promptRadioButtons(
            '¿Qué datos desea exportar?',
            'Todas las páginas',
            'Página actual',
            async (selected) => {
            if (selected === 'Página actual') {
                this._exportToExcel(fileName, dataRecursos, dataCalendarios, dataProyectos);
            } else {
                const allDataRecursos = this.tableManager.getAllDataFormatted();
                const allDataCalendarios = await this.$calendariosComponent.getAllDataFormatted();
                const allDataProyectos = await this.$proyectosComponent.getAllDataFormatted();
                this._exportToExcel(fileName, allDataRecursos, allDataCalendarios, allDataProyectos);
            }
            }, () => {
            // Si cancela, reestablecemos el botón de exportar para que pueda intentarlo de nuevo
            this.$export2ExcelComponent._enableButton();
            }
        );
        return;
        }

        this._exportToExcel(fileName, dataRecursos, dataCalendarios, dataProyectos);
    }

    _exportToExcel(fileName, dataRecursos, dataCalendarios, dataProyectos = []) {
        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        this.$export2ExcelComponent.addWorksheet('Recursos');
        const headerRowRecursos = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCellsRecursos = Array.from(headerRowRecursos.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headersRecursos = headerCellsRecursos.map(th => th.innerText.trim());

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypesRecursos = headerCellsRecursos.map(th => (th.getAttribute('type') || '').toLowerCase());

        const sortedRecursos = dataRecursos;

        this.$export2ExcelComponent.addRowToWorksheet('Recursos', headersRecursos);
        this.$export2ExcelComponent.createExcelRows('Recursos', headersRecursos, sortedRecursos, columnTypesRecursos);
        columnTypesRecursos.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Recursos', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Recursos', idx + 1, '#,##0.00');
            }
        });

        this.$export2ExcelComponent.addWorksheet('Calendarios');
        let headersCalendarios = ['RECURSO', ...this.$calendariosComponent.getHeadersForExcel()];
        this.$export2ExcelComponent.addRowToWorksheet('Calendarios', headersCalendarios);
        let columnTypesCalendarios = ['', ...this.$calendariosComponent.getColumnTypesForExcel()];

        const currentIdRecurso = this.$calendariosComponent.currentIdRecurso;
        const dataCalendariosConRecurso = dataCalendarios.map(row => {
            const idRecurso = row.ID_RECURSO ?? currentIdRecurso;
            const recurso = this.dataRecursosCache.find(r => String(r.ID) === String(idRecurso));
            return { 'RECURSO': recurso?.DESCRIPCION ?? '', ...row };
        });

        const firstRecurso = dataRecursos[0] ?? {};
        const descKey = Object.keys(firstRecurso).find(k => k.toUpperCase().startsWith('DESCRIPCI')) ?? 'DESCRIPCION';
        const recursoOrder = new Map(dataRecursos.map((r, i) => [String(r[descKey] ?? ''), i]));
        const sortedCalendarios = [...dataCalendariosConRecurso].sort((a, b) => {
            const idxA = recursoOrder.get(String(a['RECURSO'] ?? '')) ?? Number.MAX_SAFE_INTEGER;
            const idxB = recursoOrder.get(String(b['RECURSO'] ?? '')) ?? Number.MAX_SAFE_INTEGER;
            return idxA - idxB;
        });

        this.$export2ExcelComponent.createExcelRows('Calendarios', headersCalendarios, sortedCalendarios, columnTypesCalendarios);

        columnTypesCalendarios.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Calendarios', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Calendarios', idx + 1, '#,##0.00');
            }
        });
        

        this.$export2ExcelComponent.addWorksheet('Proyectos');
        let headersProyectos = ['RECURSO', ...this.$proyectosComponent.getHeadersForExcel()];
        this.$export2ExcelComponent.addRowToWorksheet('Proyectos', headersProyectos);
        let columnTypesProyectos = ['', ...this.$proyectosComponent.getColumnTypesForExcel()];

        const currentIdRecursoProyectos = this.$proyectosComponent.currentIdRecurso;
        const dataProyectosConRecurso = dataProyectos.map(row => {
            const idRecurso = row.ID_RECURSO ?? currentIdRecursoProyectos;
            const recurso = this.dataRecursosCache.find(r => String(r.ID) === String(idRecurso));
            return { 'RECURSO': recurso?.DESCRIPCION ?? '', ...row };
        });

        this.$export2ExcelComponent.createExcelRows('Proyectos', headersProyectos, dataProyectosConRecurso, columnTypesProyectos);

        columnTypesProyectos.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Proyectos', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Proyectos', idx + 1, '#,##0.00');
            }
        });

        this.$export2ExcelComponent.write(fileName);
    }

    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.tableManager.pagination = this.$paginationComponent;

        this.tableManager.setPageLength(100);
        this.notyf = new NotyfService();
        this.tableManager.pagination = this.$paginationComponent;

        this.getData();

        this.btnAddRecursos.addEventListener('click', this.agregarRecurso.bind(this));
        this.btnGuardarRecursos.addEventListener('click', this.saveRecurso.bind(this));
    }


    _reSelectAfterSave(reSelectById, reSelectByEid) {
        let targetRow = null;

        if (reSelectById) {
            targetRow = this.tableBody.querySelector(`tr[data-id="${reSelectById}"]`);
        } else if (reSelectByEid) {
            const recurso = this.dataRecursosCache.find(r =>
                r.ID_ACCENTURE && String(r.ID_ACCENTURE).trim() === reSelectByEid
            );
            if (recurso) {
                targetRow = this.tableBody.querySelector(`tr[data-id="${recurso.ID}"]`);
            }
        }

        if (!targetRow) return;

        targetRow.classList.add('filaResaltada');
        const rowIndex = [...this.tableManager.$tableRows].indexOf(targetRow);
        if (rowIndex !== -1) this.table.setAttribute('selected-row', rowIndex);
        targetRow.scrollIntoView({ behavior: 'auto', block: 'nearest' });

        this.$calendariosComponent?.show();
        this.$calendariosComponent?.loadCalendarios(targetRow.getAttribute('data-id'));
        this.$proyectosComponent?.show();
        this.$proyectosComponent?.loadProyectos(targetRow.getAttribute('data-id'));
    }

    //#region GETDATA
    async getData(cargaCalendarios = true) {
        this.tableManager.resetFilter = true;
        this.$searchFilterComponent.setDisabled(false);
        this.$searchFilterComponent.clearInput();
        this.tableManager.emptyTableBody();
        this.$calendariosComponent?.hide();
        this.$proyectosComponent?.hide();

        try {
            this.tableManager.showStatusMessage('Cargando Recursos...');

            const response = (await (cargaCalendarios
                ? Promise.all([
                    this.dataManager.getRecursos(),
                    this.$calendariosComponent.getCalendarios(),
                    this.$calendariosComponent.getCalendariosRecursos(),
                    this.$proyectosComponent.getProyectosRecursos()
                ])
                : [await this.dataManager.getRecursos()])
            )[0];


            if (response.code !== 200) {
                this.tableManager.emptyTableBody();
                this.tableManager.showStatusMessage('Error al cargar los recursos.');
                return;
            }

            if(response.data === null || response.data.length === 0) {
                this.tableManager.emptyTableBody();
                this.tableManager.showStatusMessage('No se encontraron recursos para el proyecto.');
                this.btnAddRecursos.disabled = false;
                return;
            }

            this.dataRecursosCache = response.data;
            this.tableManager.setData(response.data);
            this.updateTableAndPagination();

        } catch (error) {
            console.error("Error al cargar los recursos:", error);
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage('Error al cargar los recursos.');
            this.notyf.error('Error al cargar los recursos');
        }
    }

    //#region UPDATE TABLE AND PAGINATION
    async updateTableAndPagination() {

        const pageData = this.tableManager.getPageData();

        if (pageData.length === 0) {
            this.tableManager.renderTableBody([], 'No se encontraron recursos.');
            this.$paginationComponent.setPaginationData(
                0,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
        } else {
            this.tableManager.renderTableBody(
                pageData,
                (recurso) => componentTemplate.rowTemplate({
                    recurso,
                    acciones: 'N/A',
                    extraAttrs: `data-id="${recurso.ID}" data-paginationId="${recurso.ID}"`,
                }),
                (recurso) => ({
                    'data-id': recurso.ID,
                })
            );
        }
        
        this.$paginationComponent.setPaginationData(
            this.tableManager._filtered.length,
            this.tableManager.pageLength,
            this.tableManager.currentPage
        );
        
        this.btnAddRecursos.disabled = false;
        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

        this.tableBody.querySelectorAll('tr').forEach(tr => {
            tr.addEventListener('click', (e) => {
                // Si el target es un botón dentro de la fila, no hacer nada (evitar conflicto con botones de acción)
                if ( e.target.tagName.toLowerCase() === 'button' || e.target.closest('button') ) {
                    return;
                }

                this.$calendariosComponent.show();
                this.$calendariosComponent?.loadCalendarios(tr.getAttribute('data-id'), false);
                this.$proyectosComponent?.show();
                this.$proyectosComponent?.loadProyectos(tr.getAttribute('data-id'), false);
            });
        });
        await this._updatePaginationUI();

    }

    parseDate(dateString) {
        if (!dateString || dateString === "null") {
            return null;
        }

        // Si es formato ISO (contiene 'T' o termina en 'Z')
        if (dateString.includes('T') || dateString.endsWith('Z')) {
            let date = new Date(dateString);
            date.setHours(0, 0, 0, 0);
            return date;
        }

        // Si es formato YYYY-MM-DD HH:MM:SS (con o sin microsegundos)
        if (/^\d{4}-\d{2}-\d{2} /.test(dateString)) {
            let date = new Date(dateString.replace(' ', 'T'));
            date.setHours(0, 0, 0, 0);
            return isNaN(date.getTime()) ? null : date;
        }

        // Si es formato DD/MM/YYYY
        let parts = dateString.split("/");
        if (parts.length === 3) {
            let date = new Date(parts[2] + "-" + parts[1] + "-" + parts[0]);
            date.setHours(0, 0, 0, 0);
            return date;
        }

        return null;
    }

    async _updatePaginationUI() {
        if (!this.$paginationComponent) return;

        const isFirstPage = this.tableManager.currentPage <= 1;
        const isLastPage = this.tableManager.currentPage >= this.tableManager.totalPages;

        this.$paginationComponent.firstButton.disabled = isFirstPage;
        this.$paginationComponent.prevButton.disabled = isFirstPage;
        this.$paginationComponent.nextButton.disabled = isLastPage;
        this.$paginationComponent.lastButton.disabled = isLastPage;
    }

    _enablePagination() {
        this.$paginationComponent.disabledPaginationButtons(false);
        this._updatePaginationUI();
    }

    //#region CLICK ROW
    clickRow(row) {
        row.querySelectorAll('td:not(.calendarioAsignado)').forEach(td => td.classList.remove('td-SinEstilo'));

        if (row.getAttribute('newRow') === 'true') return;

        const editableInputs = row.querySelectorAll('input[name="descripcion"], input[name="idAccenture"], input[name="mailEmpresa"], input[name="expediente"]');
        editableInputs.forEach(input => {
            input.classList.remove('disabledField');
            input.removeAttribute('readonly');
            input.style.pointerEvents = '';
            input.addEventListener('input', (event) => this.checkEdicion(event, row));
        });

        const expedienteInput = row.querySelector("input[name='expediente']");
        if (expedienteInput) this._applyExpedienteFilter(expedienteInput);

        const accionesTd = row.querySelector('.accionesRecurso');
        if (accionesTd) {
            accionesTd.innerHTML = this.cancelarBtn;
            const btnCancelar = accionesTd.querySelector('.btnAddCancelRecurso');
            if (btnCancelar) {
                btnCancelar.addEventListener('click', (event) => this.cancelarEdicion(event, row));
            }
        }
    }

    _applyExpedienteFilter(input) {
        input.addEventListener('input', () => {
            const val = input.value.toUpperCase();
            let result = '';
            let digitCount = 0;

            for (const char of val) {
                if (result.length === 0) {
                    if (/[A-Z]/.test(char)) result += char;
                } else {
                    if (/[0-9]/.test(char) && digitCount < 6) {
                        result += char;
                        digitCount++;
                    }
                }
            }

            input.value = result;
        });
    }

    //#region CHECK EDICION
    checkEdicion(event, row) {
        const recursoOriginal = this.dataRecursosCache.find(r => String(r.ID) === row.getAttribute('data-id'));
        let hayCambios = false;

        if (recursoOriginal) {
            const descripcion  = row.querySelector("input[name='descripcion']")?.value  ?? '';
            const idAccenture  = row.querySelector("input[name='idAccenture']")?.value  ?? '';
            const mailEmpresa  = row.querySelector("input[name='mailEmpresa']")?.value  ?? '';
            const expediente   = row.querySelector("input[name='expediente']")?.value   ?? '';

            hayCambios =
                descripcion !== (recursoOriginal.DESCRIPCION  ?? '') ||
                idAccenture !== (recursoOriginal.ID_ACCENTURE ?? '') ||
                mailEmpresa !== (recursoOriginal.MAIL_EMPRESA ?? '') ||
                expediente  !== (recursoOriginal.EXPEDIENTE_IBD ?? '').toString();

            if (hayCambios) {
                row.classList.add('filasNoGuardadas');
                row.setAttribute('editing', 'true');
            } else {
                row.classList.remove('filasNoGuardadas');
                row.removeAttribute('editing');
            }
        }

        const anyUnsaved = this.tableBody.querySelector('.filasNoGuardadas');
        if (!anyUnsaved) {
            this.btnGuardarRecursos.disabled = true;
            this._enablePagination();
            this.$searchFilterComponent.setDisabled(false);
            this.$calendariosComponent?.setDisabled(false);
            this.$proyectosComponent?.setDisabled(false);
        } else {
            this.btnGuardarRecursos.disabled = false;
            this.$paginationComponent.disabledPaginationButtons(true);
            this.$searchFilterComponent.setDisabled(true);
            this.$calendariosComponent?.setDisabled(true);
            this.$proyectosComponent?.setDisabled(true);
        }
    }

    //#region AGREGAR RECURSO
    agregarRecurso() {
        this.$paginationComponent.disabledPaginationButtons(true);
        this.tableManager.deselectSelectedRow();
        this.btnGuardarRecursos.disabled = false;

        this.$calendariosComponent?.hide();
        this.$calendariosComponent?.setDisabled(true);
        this.$proyectosComponent?.hide();
        this.$proyectosComponent?.setDisabled(true);

        const rowHtml = componentTemplate.rowTemplate({
            recurso:    {},
            acciones:   this.cancelarBtn,
            extraAttrs: 'newRow="true"'
        });

        const template = document.createElement('template');
        template.innerHTML = rowHtml;
        const tr = template.content.firstElementChild;
        tr.classList.add('filasNoGuardadas');

        tr.querySelectorAll('td').forEach(td => {
            td.classList.remove('td-SinEstilo');
            td.classList.add('td-Editando');
        });

        const placeholders = {
            descripcion: 'Descripción',
            idAccenture: 'EID / ID Accenture',
            expediente:  'Expediente',
            mailEmpresa: 'correo@empresa.com'
        };

        tr.querySelectorAll('input').forEach(input => {
            input.classList.remove('disabledField');
            input.removeAttribute('readonly');
            input.style.pointerEvents = '';
            if (placeholders[input.name]) input.placeholder = placeholders[input.name];
        });

        const expedienteInputNew = tr.querySelector("input[name='expediente']");
        if (expedienteInputNew) this._applyExpedienteFilter(expedienteInputNew);

        this.tableBody.prepend(tr);
        this.tableManager.updateSelectRowCallBackNewRow(this.tableBody.firstElementChild, 1);

        this.$searchFilterComponent.setDisabled(true);

        tr.addEventListener('click', (e) => {
            this.$calendariosComponent.hide();
            this.$proyectosComponent?.hide();
        });

        const btnCancelar = tr.querySelector('.btnAddCancelRecurso');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (event) => this.cancelarEdicion(event, tr));
        }
    }

    //#region GUARDAR CAMBIOS
    async saveRecurso() {
        const rowsForRequest = this.tableBody.querySelectorAll('tr[newRow="true"], tr[editing="true"]');

        if (rowsForRequest.length === 0) {
            this.notyf.error('No hay cambios para guardar.');
            return;
        }

        let reSelectById = null;
        let reSelectByEid = null;
        for (const row of rowsForRequest) {
            if (row.getAttribute('newRow') === 'true') {
                reSelectByEid = row.querySelector("input[name='idAccenture']")?.value.trim() || null;
            } else {
                reSelectById = row.getAttribute('data-id');
            }
        }

        const recursosPayload = [];

        for (const row of rowsForRequest) {
            const descripcion = row.querySelector("input[name='descripcion']")?.value.trim() ?? '';
            if (!descripcion) {
                this.notyf.error('La descripción no puede estar vacía.');
                return;
            }

            const idAccenture = row.querySelector("input[name='idAccenture']")?.value.trim() ?? '';
            const mailEmpresa = row.querySelector("input[name='mailEmpresa']")?.value.trim() ?? '';

            const expediente = row.querySelector("input[name='expediente']")?.value.trim() || null;

            if (expediente && !/^[A-Za-z]\d{6}$/.test(expediente)) {
                this.notyf.error('El expediente IBD debe tener el formato: 1 letra seguida de 6 números (ej. A123456).');
                return;
            }

            recursosPayload.push({
                id:           row.hasAttribute('editing') ? row.getAttribute('data-id') : null,
                descripcion,
                idAccenture,
                expediente,
                mailEmpresa,
                accion:       row.hasAttribute('editing') ? 'UPDATE' : 'INSERT',
            });
        }

        const camposAValidar = [
            { key: 'descripcion', cacheKey: 'DESCRIPCION',    label: 'Descripción' },
            { key: 'idAccenture', cacheKey: 'ID_ACCENTURE',   label: 'ID Accenture' },
            { key: 'mailEmpresa', cacheKey: 'MAIL_EMPRESA',   label: 'Mail empresa' },
            { key: 'expediente',  cacheKey: 'EXPEDIENTE_IBD', label: 'Expediente'  },
        ];

        const idsActualizando = new Set(
            recursosPayload.filter(r => r.accion === 'UPDATE').map(r => String(r.id))
        );
        const cacheExistente = this.dataRecursosCache.filter(r => !idsActualizando.has(String(r.ID)));

        for (const { key, cacheKey, label } of camposAValidar) {
            const valoresPayload = recursosPayload.map(r => r[key]).filter(v => v !== null && v !== '');

            // Duplicados entre las filas del payload
            const vistos = new Set();
            const duplicadoInterno = valoresPayload.find(v => vistos.size === vistos.add(v).size);
            if (duplicadoInterno !== undefined) {
                this.notyf.error(`El campo "${label}" tiene un valor repetido: "${duplicadoInterno}".`);
                return;
            }

            // Duplicados contra registros ya guardados
            const valoresExistentes = new Set(
                cacheExistente
                    .map(r => r[cacheKey])
                    .filter(v => v !== null && v !== undefined && v !== '')
                    .map(v => String(v).trim())
            );
            const duplicadoConExistente = valoresPayload.find(v => valoresExistentes.has(v));
            if (duplicadoConExistente !== undefined) {
                this.notyf.error(`El campo "${label}" tiene un valor repetido: "${duplicadoConExistente}".`);
                return;
            }
        }

        console.log('Payload a enviar:', recursosPayload);

        try {
            this.btnGuardarRecursos.disabled = true;

            const response = await this.dataManager.guardarRecursos(recursosPayload);

            if (response.code === 200) {
                this.notyf.success('Recursos procesados correctamente.');
                this._enablePagination();
                this.$calendariosComponent?.setDisabled(false);
                this.$proyectosComponent?.setDisabled(false);
                this.tableManager.deselectSelectedRow();
                await this.getData(false);
                this._reSelectAfterSave(reSelectById, reSelectByEid);
            } else {
                this.notyf.error(response.message || 'Error al procesar los recursos.');
                this.btnGuardarRecursos.disabled = false;
                this._enablePagination();
            }

        } catch (error) {
            this.notyf.error('Error al procesar los recursos.');
            this.btnGuardarRecursos.disabled = false;
            this._enablePagination();
        }
    }

    //#region CANCELAR EDICION
    cancelarEdicion(event, row) {
        event.preventDefault();
        event.stopPropagation();

        if (row.getAttribute('newRow') === 'true') {
            this.tableManager.deselectSelectedRow();
            this.$calendariosComponent.hide();
            this.$proyectosComponent?.hide();
            row.remove();
        } else {
            const recursoOriginal = this.dataRecursosCache.find(r => String(r.ID) === row.getAttribute('data-id'));

            if (recursoOriginal) {
                row.querySelector("input[name='descripcion']").value = recursoOriginal.DESCRIPCION    ?? '';
                row.querySelector("input[name='idAccenture']").value = recursoOriginal.ID_ACCENTURE   ?? '';
                row.querySelector("input[name='mailEmpresa']").value = recursoOriginal.MAIL_EMPRESA   ?? '';
                row.querySelector("input[name='expediente']").value  = recursoOriginal.EXPEDIENTE_IBD ?? '';

                row.querySelectorAll('input').forEach(input => {
                    input.classList.add('disabledField');
                    input.setAttribute('readonly', '');
                    input.style.pointerEvents = '';
                });

                row.querySelectorAll('td:not(.calendarioAsignado)').forEach(td => td.classList.add('td-SinEstilo'));
                row.querySelector('.accionesRecurso').textContent = 'N/A';
                row.classList.remove('filasNoGuardadas');
                row.removeAttribute('editing');
            }

            // Mantener la fila resaltada y los calendarios/proyectos visibles
            this.$calendariosComponent?.show();
            this.$proyectosComponent?.show();
        }

        const anyUnsaved = this.tableBody.querySelector('.filasNoGuardadas');
        if (!anyUnsaved) {
            this.btnGuardarRecursos.disabled = true;
            this._enablePagination();
            this.$searchFilterComponent.setDisabled(false);
            this.$calendariosComponent?.setDisabled(false);
            this.$proyectosComponent?.setDisabled(false);
        }

        this.tableManager.activeElement();
    }
}

customElements.define("gestion-recursos-component", GestionRecursos);
