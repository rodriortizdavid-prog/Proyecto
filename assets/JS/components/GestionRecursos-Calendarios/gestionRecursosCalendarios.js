import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionRecursosCalendariosTemplate.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    gestionRecursosCalendariosData
} from './gestionRecursosCalendariosData.js?v=20260220_1';
import {
    MySelectFilter
} from '../SelectFilter/selectFilter.js?v=20260220_1';
import {
    ValidateDateHelper,
    formatFecha
} from '../ValidateDatesHelper.js?v=20260220_1';

export class GestionRecursosCalendarios extends HTMLElement {

    dataManager = new gestionRecursosCalendariosData();
    validateDatesHelper = new ValidateDateHelper();


    dataCalendariosRecursosCache = [];
    dataCalendariosCache = [];
    DOMListCalendarios = [];
    currentIdRecurso = null;

    _isDisabled = false;
    cancelarBtn = '<button class="btnCancelCalendario btn btn-danger btn-sm">Cancelar</button>';

    get divTablaRecurso() {
        return this.shadowRoot.getElementById('divCalendariosRecursos');
    }

    get table() {
        return this.shadowRoot.getElementById('tablaCalendariosRecursos');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tablaCalendariosRecursosTbody');
    }

    get btnAddCalendario() {
        return this.shadowRoot.getElementById('btnAddCalendario');
    }

    get btnGuardarCalendarios() {
        return this.shadowRoot.getElementById('btnGuardarCalendarios');
    }


    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.loadTemplate();

        this.MySelectFilter = new MySelectFilter();
    }

    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();
        this.tableManager.showStatusMessage('Selecciona un recurso para ver sus calendarios.');

        this.btnAddCalendario.addEventListener('click', () => this.agregarCalendario());
        this.btnGuardarCalendarios.addEventListener('click', () => this.saveCalendarios());
    }

    async getCalendarios() {
        const response = await this.dataManager.getCalendarios();
        this.dataCalendariosCache = response.data;
        this.createOptionsOfProject();

        return response.data;    
    }

    createOptionsOfProject() {
        this.DOMListCalendarios = this.dataCalendariosCache.map((calendario) => ({
            id: calendario.ID,
            value: calendario.ID,
            text: calendario.DESCRIPCION,
        }));
    }

    async getCalendariosRecursos(idRecurso = null) {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage('Cargando calendarios...');
        const response = await this.dataManager.getCalendariosRecursos();
        this.dataCalendariosRecursosCache = response.data;
        this.tableManager.setData(response.data);
        if(idRecurso) {
            await this.loadCalendarios(idRecurso, false);
        } else {
            return response.data;
        }
    }

    //#region LOAD CALENDARIOS
    async loadCalendarios(idRecurso, render = true) {
        try {

            if(this.currentIdRecurso === idRecurso && !render) return;
            this.currentIdRecurso = idRecurso;
            this.btnGuardarCalendarios.disabled = true;
            this._dispatchCambiosEvent(false);

            const calendariosXRecurso = this.dataCalendariosRecursosCache.filter(c => c.ID_RECURSO === parseInt(idRecurso));

            if (calendariosXRecurso.length === 0) {
                this.tableManager.emptyTableBody();
                this.tableManager.showStatusMessage('No se encontraron calendarios para este recurso.');
                if (!this._isDisabled) this.btnAddCalendario.disabled = false;
                return;
            }

            this.tableManager.deselectSelectedRow();
            this.tableManager.renderTableBody(
                calendariosXRecurso,
                (calendario) => componentTemplate.rowTemplate({
                    calendario,
                    acciones: 'N/A',
                    extraAttrs: `data-id="${calendario.ID}"`
                }),
                (calendario) => ({ 'data-id': calendario.ID })
            );


            if (!this._isDisabled) this.btnAddCalendario.disabled = false;

            this.tableBody.querySelectorAll('tr').forEach(tr => {
                const rowId = parseInt(tr.getAttribute('data-id'));
                const calendarioData = calendariosXRecurso.find(c => c.ID === rowId);
                this._setupRow(tr, calendarioData);
            });

            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

        } catch (error) {
            console.error('Error al cargar calendarios:', error);
            this.notyf.error('Ocurrió un error al cargar los calendarios. Inténtalo de nuevo.');
        }
    }

    async clickRow(tr) {
        // Quitamos la clase td-SinEstilo de los date-picker y de los my-select-filter para que se vean los estilos al hacer click en la fila
        tr.querySelectorAll('date-picker').forEach(dp => dp.classList.remove('td-SinEstilo'));
        tr.querySelectorAll('my-select-filter').forEach(msf => msf.classList.remove('td-SinEstilo'));
        // Ponemos el boton de cancelar en la fila seleccionada
        const accionesTd = tr.querySelector('.accionesCalendario');
        if (accionesTd && !accionesTd.querySelector('.btnCancelCalendario')) {
            accionesTd.innerHTML = this.cancelarBtn;
            accionesTd.querySelector('.btnCancelCalendario')
                .addEventListener('click', (event) => this._cancelarFila(tr, event));
        }
        
    }

    //#region SETUP ROW
    _setupRow(tr, calendarioData) {
        const mySelectFilter = tr.querySelector('my-select-filter');
        if (mySelectFilter) {
            setTimeout(() => {
                mySelectFilter.receiveOptions(this.DOMListCalendarios);
                if (calendarioData?.ID_CALENDARIO != null) {
                    mySelectFilter.setValue(calendarioData.ID_CALENDARIO);
                }
                mySelectFilter.addEventListener('selectFilter-change', () => this._markDirty(tr));
            }, 0);
        }

        tr.querySelectorAll('date-picker').forEach(dp => {
            dp.addEventListener('date-picker-input', () => this._markDirty(tr));
        });

        const btnCancel = tr.querySelector('.btnCancelCalendario');
        if (btnCancel) {
            btnCancel.addEventListener('click', (event) => this._cancelarFila(tr, event));
        }
    }

    //#region AGREGAR CALENDARIO
    agregarCalendario() {
        if (!this.currentIdRecurso) return;

        // Quitar la fila de status si existe
        const statusRow = this.tableBody.querySelector('.statusRow');
        if (statusRow) {
            this.tableManager.emptyTableBody();
        }

        const rowHtml = componentTemplate.rowTemplate({
            calendario: {},
            acciones: this.cancelarBtn,
            extraAttrs: 'newRow="true"'
        });

        const template = document.createElement('template');
        template.innerHTML = rowHtml;
        const tr = template.content.firstElementChild;
        tr.classList.add('filasNoGuardadas');

        this.tableBody.prepend(tr);
        // Quitar la clase td-SinEstilo de los date-picker y de los my-select-filter para que se vean los estilos
        tr.querySelectorAll('date-picker').forEach(dp => dp.classList.remove('td-SinEstilo'));
        tr.querySelectorAll('my-select-filter').forEach(msf => msf.classList.remove('td-SinEstilo'));

        this._setupRow(tr, null);
        this._checkCambios();
    }

    //#region CANCELAR FILA
    _cancelarFila(tr, event) {
        event.preventDefault();
        event.stopPropagation();
        if (tr.getAttribute('newRow') === 'true') {
            this.tableManager.deselectSelectedRow();
            tr.remove();
        } else {
            const id = parseInt(tr.getAttribute('data-id'));
            const original = this.dataCalendariosRecursosCache.find(c => c.ID === id);
            if (original) {
                tr.classList.remove('filasNoGuardadas');
                tr.removeAttribute('editing');

                const accionesTd = tr.querySelector('.accionesCalendario');
                if (accionesTd) accionesTd.textContent = 'N/A';

                const dpDesde = tr.querySelector('.componenteFechaDesdeCalendariosRecursos');
                const dpHasta = tr.querySelector('.componenteFechaFinCalendariosRecursos');
                const msf = tr.querySelector('my-select-filter');

                if (dpDesde) {
                    dpDesde.classList.add('td-SinEstilo');
                    dpDesde.setValueWithOutEmit(this._rawToDisplayDate(original.FECHA_DESDE));
                }
                if (dpHasta) {
                    dpHasta.classList.add('td-SinEstilo');
                    dpHasta.setValueWithOutEmit(this._rawToDisplayDate(original.FECHA_HASTA));
                }
                if (msf) {
                    msf.classList.add('td-SinEstilo');
                    msf.setValue(original.ID_CALENDARIO ?? undefined);
                }
            }
        }
        this._checkCambios();
    }

    //#region MARK DIRTY
    _markDirty(tr) {
        if (tr.getAttribute('newRow') !== 'true') {
            const changed = this._hasChanges(tr);
            tr.classList.toggle('filasNoGuardadas', changed);
            if (changed) {
                tr.setAttribute('editing', 'true');
            } else {
                tr.removeAttribute('editing');
            }

            const accionesTd = tr.querySelector('.accionesCalendario');
            if (accionesTd && !accionesTd.querySelector('.btnCancelCalendario')) {
                accionesTd.innerHTML = this.cancelarBtn;
                accionesTd.querySelector('.btnCancelCalendario')
                    .addEventListener('click', (event) => this._cancelarFila(tr, event));
            }
        }
        this._checkCambios();
    }

    _hasChanges(tr) {
        const id = parseInt(tr.getAttribute('data-id'));
        const original = this.dataCalendariosRecursosCache.find(c => c.ID === id);
        if (!original) return true;

        const msf = tr.querySelector('my-select-filter');
        const dpDesde = tr.querySelector('.componenteFechaDesdeCalendariosRecursos');
        const dpHasta = tr.querySelector('.componenteFechaFinCalendariosRecursos');

        const originalDesde = this._toFormatBBDD(original.FECHA_DESDE);
        const originalHasta = this._toFormatBBDD(original.FECHA_HASTA);

        // eslint-disable-next-line eqeqeq
        return msf?.getValue() != original.ID_CALENDARIO ||
               (dpDesde?.getValueFormatBBDD() || null) !== originalDesde ||
               (dpHasta?.getValueFormatBBDD() || null) !== originalHasta;
    }

    _toFormatBBDD(value) {
        if (!value) return null;
        const raw = typeof value === 'object' && value.date ? value.date : value;
        const match = String(raw).match(/^(\d{4}-\d{2}-\d{2})/);
        return match ? match[1] : null;
    }

    //#region CHECK CAMBIOS
    _checkCambios() {
        const hayCambios = !!this.tableBody.querySelector('.filasNoGuardadas');
        this.btnGuardarCalendarios.disabled = !hayCambios;
        this._dispatchCambiosEvent(hayCambios);
    }

    _dispatchCambiosEvent(hasCambios) {
        this.dispatchEvent(new CustomEvent('calendarios-table-changed', {
            bubbles: true,
            composed: true,
            detail: { hasCambios }
        }));
    }

    //#region SAVE CALENDARIOS
    async saveCalendarios() {
        const rows = this.tableBody.querySelectorAll('tr:not(.statusRow)');
        if (rows.length === 0) return;

        if (!await this.validarCalendarios()) return;

        const payload = [];
        for (const tr of rows) {
            const mySelectFilter = tr.querySelector('my-select-filter');
            const dpDesde = tr.querySelector('.componenteFechaDesdeCalendariosRecursos');
            const dpHasta = tr.querySelector('.componenteFechaFinCalendariosRecursos');
            let fechaHasta = dpHasta?.getValueFormatBBDD() || null;
            fechaHasta = fechaHasta === '9999-12-31' ? null : fechaHasta;

            const idCalendario = mySelectFilter?.getValue();
            if (!idCalendario) {
                this.notyf.error('Selecciona un calendario para todas las filas.');
                return;
            }

            payload.push({
                id: tr.getAttribute('newRow') === 'true' ? null : tr.getAttribute('data-id'),
                idRecurso: this.currentIdRecurso,
                idCalendario,
                fechaDesde: dpDesde?.getValueFormatBBDD() || null,
                fechaHasta: fechaHasta,
                accion: tr.getAttribute('newRow') === 'true' ? 'INSERT' : 'UPDATE',
            });
        }

        try {
            this.btnGuardarCalendarios.disabled = true;
            const response = await this.dataManager.guardarCalendariosRecursos(payload);

            if (response.code === 200) {
                this.notyf.success('Calendarios guardados correctamente.');
                const savedId = this.currentIdRecurso;
                this.currentIdRecurso = null;
                await this.getCalendariosRecursos(savedId);

                const activeCalendario = this.dataCalendariosRecursosCache.find(c =>
                    c.ID_RECURSO === parseInt(this.currentIdRecurso) && !c.FECHA_HASTA
                );
                this.dispatchEvent(new CustomEvent('calendarios-recurso-saved', {
                    bubbles: true,
                    composed: true,
                    detail: {
                        idRecurso: parseInt(this.currentIdRecurso),
                        descripcionCalendario: activeCalendario?.DESCRIPCION ?? null
                    }
                }));
            } else {
                this.notyf.error(response.message || 'Error al guardar calendarios.');
                this.btnGuardarCalendarios.disabled = false;
            }
        } catch {
            this.notyf.error('Error al guardar calendarios.');
            this.btnGuardarCalendarios.disabled = false;
        }
    }
    //#region VALIDAR CALENDARIOS
    async validarCalendarios() {
        const rows = this.tableBody.querySelectorAll('tr:not(.statusRow)');

        if (rows.length === 0) {
            this.notyf.error('No hay calendarios para validar');
            return false;
        }

        const elementos = [];
        let hasInvalidCalendario = false;

        rows.forEach((row, index) => {
            if (hasInvalidCalendario) return;

            const mySelectFilter = row.querySelector('my-select-filter');
            const dpDesde = row.querySelector('.componenteFechaDesdeCalendariosRecursos');
            const dpHasta = row.querySelector('.componenteFechaFinCalendariosRecursos');

            const idCalendario = mySelectFilter?.getValue();
            if (!idCalendario) {
                this.notyf.error('Selecciona un calendario para todas las filas antes de guardar.');
                hasInvalidCalendario = true;
                return;
            }

            const descripcion = this.DOMListCalendarios.find(c => c.value == idCalendario)?.text || `Código ${idCalendario}`;

            if (!dpDesde || !dpHasta) {
                console.warn('Elementos de fecha no encontrados en la fila', index);
                return;
            }

            elementos.push({
                codigo: idCalendario,
                descripcion,
                porcentaje: 100,
                fechaDesde: dpDesde.getValueDate(),
                fechaHasta: dpHasta.getValueDate()
            });
        });

        if (hasInvalidCalendario) return false;
 
        const data = {
            elementos,
            fechaAlta: null,
            fechaBaja: null,
            labelElemento: 'calendario'
        };

        if (!this.validateDatesHelper.validarFechasTabla(data)) return false;

        return true;
    }

    _rawToDisplayDate(value) {
        if (!value) return '';
        const raw = typeof value === 'object' && value.date ? value.date : value;
        const d = new Date(raw);
        return isNaN(d.getTime()) ? '' : formatFecha(d);
    }

    setDisabled(disabled) {
        this._isDisabled = disabled;
        this.btnAddCalendario.disabled = disabled;
        const tableWrapper = this.shadowRoot.getElementById('divtablaRecurso');
        if (disabled) {
            this.btnGuardarCalendarios.disabled = true;
            tableWrapper.classList.add('table-disabled');
        } else {
            const hayCambios = !!this.tableBody.querySelector('.filasNoGuardadas');
            this.btnGuardarCalendarios.disabled = !hayCambios;
            tableWrapper.classList.remove('table-disabled');
        }
    }

    show() {
        this.divTablaRecurso.classList.remove("d-none");
    }

    hide() {
        this.divTablaRecurso.classList.add("d-none");
        this.currentIdRecurso = null;
        this.tableManager.emptyTableBody();
        this.tableManager.deselectSelectedRow();
    }

    getHeadersForExcel() {
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        return headerCells.map(th => th.innerText.trim());
    }

    getColumnTypesForExcel() {
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        return headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());
    }

    async getAllDataFormatted() {
        return await this.tableManager.getAllDataFormatted();
    }

    getCalendariosForRecursos(resourceIds) {
        const ids = new Set(resourceIds.map(id => parseInt(id)));
        return this.dataCalendariosRecursosCache.filter(c => ids.has(c.ID_RECURSO));
    }

}

customElements.define("gestion-recursos-calendarios-component", GestionRecursosCalendarios);
