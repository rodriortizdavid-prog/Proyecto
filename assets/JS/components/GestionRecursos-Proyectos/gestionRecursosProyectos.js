import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionRecursosProyectosTemplate.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    gestionRecursosProyectosData
} from './gestionRecursosProyectosData.js?v=20260220_1';
import {
    ValidateDateHelper,
    formatFecha
} from '../ValidateDatesHelper.js?v=20260220_1';

export class GestionRecursosProyectos extends HTMLElement {

    dataManager = new gestionRecursosProyectosData();
    validateDatesHelper = new ValidateDateHelper();

    dataProyectosRecursosCache = [];
    currentIdRecurso = null;

    _isDisabled = false;
    cancelarBtn = '<button class="btnCancelProyecto btn btn-danger btn-sm">Cancelar</button>';

    get divTablaRecurso() {
        return this.shadowRoot.getElementById('divProyectosRecursos');
    }

    get table() {
        return this.shadowRoot.getElementById('tablaProyectosRecursos');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tablaProyectosRecursosTbody');
    }

    get btnAddProyecto() {
        return this.shadowRoot.getElementById('btnAddProyecto');
    }

    get btnGuardarProyectos() {
        return this.shadowRoot.getElementById('btnGuardarProyectos');
    }

    get proyectoId() {
        return this.dataset.proyectoId;
    }

    get proyectoDescripcion() {
        return this.dataset.proyectoDesc;
    }

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.loadTemplate();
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
        this.tableManager.showStatusMessage('Selecciona un recurso para ver sus proyectos.');

        this.btnAddProyecto.addEventListener('click', () => this.agregarProyecto());
        this.btnGuardarProyectos.addEventListener('click', () => this.saveProyectos());
    }

    async getProyectosRecursos(idRecurso = null) {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage('Cargando proyectos...');
        const response = await this.dataManager.getProyectosRecursos();
        this.dataProyectosRecursosCache = response?.data ?? [];
        this.tableManager.setData(this.dataProyectosRecursosCache);
        if (idRecurso) {
            await this.loadProyectos(idRecurso, false);
        } else {
            return response.data;
        }
    }

    //#region LOAD PROYECTOS
    async loadProyectos(idRecurso, render = true) {
        try {
            if (this.currentIdRecurso === idRecurso && !render) return;
            this.currentIdRecurso = idRecurso;
            this.btnGuardarProyectos.disabled = true;
            this._dispatchCambiosEvent(false);

            const proyectosXRecurso = this.dataProyectosRecursosCache.filter(p => p.ID_RECURSO === parseInt(idRecurso));

            if (proyectosXRecurso.length === 0) {
                this.tableManager.emptyTableBody();
                this.tableManager.showStatusMessage('No se encontraron proyectos para este recurso.');
                if (!this._isDisabled) this.btnAddProyecto.disabled = false;
                return;
            }

            this.tableManager.deselectSelectedRow();
            this.tableManager.renderTableBody(
                proyectosXRecurso,
                (proyecto) => componentTemplate.rowTemplate({
                    proyecto,
                    acciones: 'N/A',
                    extraAttrs: `data-id="${proyecto.ID}"`
                }),
                (proyecto) => ({ 'data-id': proyecto.ID })
            );

            if (!this._isDisabled) this.btnAddProyecto.disabled = false;

            this.tableBody.querySelectorAll('tr').forEach(tr => {
                const rowId = parseInt(tr.getAttribute('data-id'));
                const proyectoData = proyectosXRecurso.find(p => p.ID === rowId);
                this._setupRow(tr, proyectoData);
            });

            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

        } catch (error) {
            console.error('Error al cargar proyectos:', error);
            this.notyf.error('Ocurrió un error al cargar los proyectos. Inténtalo de nuevo.');
        }
    }

    async clickRow(tr) {
        tr.querySelectorAll('date-picker').forEach(dp => dp.classList.remove('td-SinEstilo'));
        const accionesTd = tr.querySelector('.accionesProyecto');
        if (accionesTd && !accionesTd.querySelector('.btnCancelProyecto')) {
            accionesTd.innerHTML = this.cancelarBtn;
            accionesTd.querySelector('.btnCancelProyecto')
                .addEventListener('click', (event) => this._cancelarFila(tr, event));
        }
    }

    //#region SETUP ROW
    _setupRow(tr, _proyectoData) {
        tr.querySelectorAll('date-picker').forEach(dp => {
            dp.addEventListener('date-picker-input', () => this._markDirty(tr));
        });

        const btnCancel = tr.querySelector('.btnCancelProyecto');
        if (btnCancel) {
            btnCancel.addEventListener('click', (event) => this._cancelarFila(tr, event));
        }
    }

    //#region AGREGAR PROYECTO
    agregarProyecto() {
        if (!this.currentIdRecurso) return;

        const statusRow = this.tableBody.querySelector('.statusRow');
        if (statusRow) {
            this.tableManager.emptyTableBody();
        }

        const rowHtml = componentTemplate.rowTemplate({
            proyecto: { proyectoDescripcion: this.proyectoDescripcion },
            acciones: this.cancelarBtn,
            extraAttrs: 'newRow="true"'
        });

        const template = document.createElement('template');
        template.innerHTML = rowHtml;
        const tr = template.content.firstElementChild;
        tr.classList.add('filasNoGuardadas');

        this.tableBody.prepend(tr);
        tr.querySelectorAll('date-picker').forEach(dp => dp.classList.remove('td-SinEstilo'));

        this._setupRow(tr, null);

        if (!this.tableManager.selectRowCallback) {
            this.tableManager.selectRowCallback = this.clickRow.bind(this);
        }
        this.tableManager.updateSelectRowCallBackNewRow(tr, 1);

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
            const original = this.dataProyectosRecursosCache.find(p => p.ID === id);
            if (original) {
                tr.classList.remove('filasNoGuardadas');
                tr.removeAttribute('editing');

                const accionesTd = tr.querySelector('.accionesProyecto');
                if (accionesTd) accionesTd.textContent = 'N/A';

                const dpAlta = tr.querySelector('.componenteFechaAltaProyectosRecursos');
                const dpBaja = tr.querySelector('.componenteFechaBajaProyectosRecursos');

                if (dpAlta) {
                    dpAlta.classList.add('td-SinEstilo');
                    dpAlta.setValueWithOutEmit(this._rawToDisplayDate(original.FECHA_ALTA));
                }
                if (dpBaja) {
                    dpBaja.classList.add('td-SinEstilo');
                    dpBaja.setValueWithOutEmit(this._rawToDisplayDate(original.FECHA_BAJA));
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

            const accionesTd = tr.querySelector('.accionesProyecto');
            if (accionesTd && !accionesTd.querySelector('.btnCancelProyecto')) {
                accionesTd.innerHTML = this.cancelarBtn;
                accionesTd.querySelector('.btnCancelProyecto')
                    .addEventListener('click', (event) => this._cancelarFila(tr, event));
            }
        }
        this._checkCambios();
    }

    _hasChanges(tr) {
        const id = parseInt(tr.getAttribute('data-id'));
        const original = this.dataProyectosRecursosCache.find(p => p.ID === id);
        if (!original) return true;

        const dpAlta = tr.querySelector('.componenteFechaAltaProyectosRecursos');
        const dpBaja = tr.querySelector('.componenteFechaBajaProyectosRecursos');

        const originalAlta = this._toFormatBBDD(original.FECHA_ALTA);
        const originalBaja = this._toFormatBBDD(original.FECHA_BAJA);

        return (dpAlta?.getValueFormatBBDD() || null) !== originalAlta ||
               (dpBaja?.getValueFormatBBDD() || null) !== originalBaja;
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
        this.btnGuardarProyectos.disabled = !hayCambios;
        this._dispatchCambiosEvent(hayCambios);
    }

    _dispatchCambiosEvent(hasCambios) {
        this.dispatchEvent(new CustomEvent('proyectos-table-changed', {
            bubbles: true,
            composed: true,
            detail: { hasCambios }
        }));
    }

    //#region SAVE PROYECTOS
    async saveProyectos() {
        const rows = this.tableBody.querySelectorAll('tr:not(.statusRow)');
        if (rows.length === 0) return;

        if (!await this.validarProyectos()) return;

        const payload = [];
        for (const tr of rows) {
            const dpAlta = tr.querySelector('.componenteFechaAltaProyectosRecursos');
            const dpBaja = tr.querySelector('.componenteFechaBajaProyectosRecursos');
            let fechaBaja = dpBaja?.getValueFormatBBDD() || null;
            fechaBaja = fechaBaja === '9999-12-31' ? null : fechaBaja;

            payload.push({
                id: tr.getAttribute('newRow') === 'true' ? null : tr.getAttribute('data-id'),
                idRecurso: this.currentIdRecurso,
                idProyecto: this.proyectoId,
                fechaAlta: dpAlta?.getValueFormatBBDD() || null,
                fechaBaja: fechaBaja,
                accion: tr.getAttribute('newRow') === 'true' ? 'INSERT' : 'UPDATE',
            });
        }

        try {
            this.btnGuardarProyectos.disabled = true;
            const response = await this.dataManager.guardarProyectosRecursos(payload);

            if (response.code === 200) {
                this.notyf.success('Proyectos guardados correctamente.');
                const savedId = this.currentIdRecurso;
                this.currentIdRecurso = null;
                await this.getProyectosRecursos(savedId);
            } else {
                this.notyf.error(response.message || 'Error al guardar proyectos.');
                this.btnGuardarProyectos.disabled = false;
            }
        } catch {
            this.notyf.error('Error al guardar proyectos.');
            this.btnGuardarProyectos.disabled = false;
        }
    }

    //#region VALIDAR PROYECTOS
    async validarProyectos() {
        const rows = this.tableBody.querySelectorAll('tr:not(.statusRow)');

        if (rows.length === 0) {
            this.notyf.error('No hay proyectos para validar');
            return false;
        }

        const elementos = [];

        rows.forEach((row, index) => {
            const dpAlta = row.querySelector('.componenteFechaAltaProyectosRecursos');
            const dpBaja = row.querySelector('.componenteFechaBajaProyectosRecursos');

            if (!dpAlta || !dpBaja) {
                console.warn('Elementos de fecha no encontrados en la fila', index);
                return;
            }

            elementos.push({
                codigo: this.proyectoId,
                descripcion: this.proyectoDescripcion,
                porcentaje: 100,
                fechaDesde: dpAlta.getValueDate(),
                fechaHasta: dpBaja.getValueDate()
            });
        });

        const data = {
            elementos,
            fechaAlta: null,
            fechaBaja: null,
            labelElemento: 'proyecto'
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
        this.btnAddProyecto.disabled = disabled;
        const tableWrapper = this.shadowRoot.getElementById('divtablaProyecto');
        if (disabled) {
            this.btnGuardarProyectos.disabled = true;
            tableWrapper.classList.add('table-disabled');
        } else {
            const hayCambios = !!this.tableBody.querySelector('.filasNoGuardadas');
            this.btnGuardarProyectos.disabled = !hayCambios;
            tableWrapper.classList.remove('table-disabled');
        }
    }

    show() {
        this.divTablaRecurso.classList.remove('d-none');
    }

    hide() {
        this.divTablaRecurso.classList.add('d-none');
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

    getProyectosForRecursos(resourceIds) {
        const ids = new Set(resourceIds.map(id => parseInt(id)));
        return this.dataProyectosRecursosCache.filter(p => ids.has(p.ID_RECURSO));
    }
}

customElements.define('gestion-recursos-proyectos-component', GestionRecursosProyectos);
