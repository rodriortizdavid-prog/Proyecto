import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './celulasTemplate.js?v=20260220_1';
import {
    CelulasData
} from './celulasData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import '../DatePicker/DatePicker.js?v=20260220_1';
import {
    ValidateDateHelper,
    formatFecha
} from '../ValidateDatesHelper.js?v=20260220_1';

export class Celulas extends HTMLElementBase {

    dataManager = new CelulasData();
    validateDatesHelper = new ValidateDateHelper();

    selectOptions;
    mapFechasRecurso = new Map();
    celulasCache;
    codigoRecurso;
    componentType;
    sendResponse;

    cancelarBtn = '<button class="btnAddCancelCelula btn btn-danger btn-sm">Cancelar</button>';
    borrarBtn = '<button class="btn botonEspecial btn-sm btnBorrarCelula btnCallBorrarCelula"><img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Eliminar"></button>';
    closeCelulaBtn = '<button class="btn ms-1 botonEspecial btn-sm btnCallCerrarCelula"><img src="../assets/IMG/btnCerrar.png" class="imgBtn imgReducida" alt="Cerrar"></button>';

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    get tableHeader() {
        return this.shadowRoot.querySelector(".table-header");
    }

    get tableWrapper() {
        return this.shadowRoot.getElementById("divTablaCelulasEquiPerf");
    }

    get spinnerGuardarCelulas() {
        return this.shadowRoot.getElementById("spinnerGuardarCelulas");
    }

    get textGuardarCelulas() {
        return this.shadowRoot.querySelector(".textCelulas");
    }

    get $table() {
        return this.shadowRoot.getElementById("tablaDinamicaCelulas");
    }

    get $tableBody() {
        return this.shadowRoot.getElementById("myTableCelulas");
    }

    get $tableHeaders() {
        return this.shadowRoot.querySelectorAll("#tablaDinamicaCelulas thead th");
    }

    get $btnAddCelula() {
        return this.shadowRoot.getElementById("btnAddCelula");
    }

    get $btnGuardarCelulas() {
        return this.shadowRoot.getElementById("btnGuardarCelulas");
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;
        this.tableManager = new TableManager(this.$table);
        this.notyf = new NotyfService();

        this.loadSelectOptions();
        this.$btnAddCelula.addEventListener('click', this.AddCelula.bind(this));
        this.$btnGuardarCelulas.addEventListener('click', this.GuardarCambios.bind(this));
    }

    //#region ADD CELULA
    async AddCelula() {
        this.$btnGuardarCelulas.disabled = false;

        // Si hay una fila con clase statusRow, la eliminamos
        const statusRow = this.$tableBody.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        }
        this.tableManager.deselectSelectedRow();

        let fecInicio = "today";
        if (this.$tableBody.children.length === 0) {
            fecInicio = this.mapFechasRecurso.get('fecha_alta');
            fecInicio = formatFecha(fecInicio);
        }

        let rowHTML = componentTemplate.rowTemplateCelulas.stringFormat({
            celulaNombre: `<select class='selectCelula form-select form-select-sm' name='selectCelula'>${this.selectOptions}</select>`,
            celulaPorcentaje: `<input class='form-control form-control-sm' type='number' value='100'>`,
            celulaDesde: `<date-picker class='componenteFechaInicioCelula controlForm' data-default-date='${fecInicio}'></date-picker>`,
            celulaHasta: `<date-picker class='componenteFechaFinCelula controlForm' data-default-date='max'></date-picker>`,
            accionBtn: this.cancelarBtn,
        });

        const template = document.createElement('template');
        template.innerHTML = rowHTML;
        const trFragment = template.content.cloneNode(true);

        const trElement = trFragment.querySelector('tr');
        if (trElement) {
            trElement.setAttribute('newRow', 'true');
        }

        this.$tableBody.prepend(trFragment);

        // Quitar la clase td-SinEstilo de todos los elementos en la nueva fila
        const newRow = this.$tableBody.firstElementChild;
        newRow.querySelectorAll('.td-SinEstilo').forEach(element => {
            element.classList.remove('td-SinEstilo');
        });

        this.tableManager.updateSelectRowCallBackNewRow(this.$tableBody.firstElementChild, 1);
        // Agregar event listener al botón cancelar de la nueva fila
        const btnCancelar = this.$tableBody.firstElementChild.querySelector('.btnAddCancelCelula');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, this.$tableBody.firstElementChild));
        }

        this.initTippyButtons();

    }

    closeCelula(event) {
        event.stopPropagation();
        let row = event.currentTarget.closest("tr");
        let codCelula = row.getAttribute("celulaCod");

        this.notyf.actionButtonWithDatePicker(
            'Seleccione la fecha de cierre de la celula:',
            'Aceptar',
            (fechaCierre) => {
                if (fechaCierre) {
                    console.log('Fecha seleccionada:', fechaCierre);
                    this.notyf.success('Fecha de cierre aplicada: ' + fechaCierre);

                    // Asignar la fecha de cierre a la celda correspondiente
                    row.querySelector(".componenteFechaFinCelula").setValue(fechaCierre);

                    // Convertir la fecha de cierre a un objeto Date
                    let partes = fechaCierre.split("/");
                    let fechaCierreMas1 = new Date(`${partes[2]}-${partes[1]}-${partes[0]}`); // yyyy-MM-dd
                    // Sumar un día a la fecha de cierre
                    fechaCierreMas1.setDate(fechaCierreMas1.getDate() + 1);
                    // Convertir a dia/mes/año
                    let fechaCierreMas1Formateada = `${fechaCierreMas1.getDate().toString().padStart(2, '0')}/${(fechaCierreMas1.getMonth() + 1).toString().padStart(2, '0')}/${fechaCierreMas1.getFullYear()}`;

                    // Clonar la fila usando el DOM nativo
                    let newRow = row.cloneNode(true);

                    // Asignar las fechas correspondientes a la fila clonada
                    newRow.querySelector(".componenteFechaInicioCelula").setAttribute("data-default-date", fechaCierreMas1Formateada);
                    newRow.querySelector(".componenteFechaFinCelula").setAttribute("data-default-date", "max");

                    // Eliminar la clase rowEditingCelula y añadir la clase rowAddingCelula
                    newRow.setAttribute('newRow', 'true');
                    newRow.removeAttribute('rowEditingCelula');

                    // Cambiar el botón de cancelar
                    const btnEditCancel = newRow.querySelector(".btnEditCancelCelula");
                    if (btnEditCancel) {
                        btnEditCancel.classList.remove("btnEditCancelCelula");
                        btnEditCancel.classList.add("btnAddCancelCelula");
                    }

                    // Establecer el valor del select
                    const selectElement = newRow.querySelector("select[name='selectCelula']");
                    if (selectElement) {
                        selectElement.value = codCelula;
                    }

                    // Prepender la nueva fila al tbody usando Shadow DOM
                    this.$tableBody.prepend(newRow);

                    // Habilitar el botón de guardar
                    this.$btnGuardarCelulas.disabled = false;

                    // Agregar event listener al botón cancelar de la nueva fila
                    const btnCancelar = newRow.querySelector('.btnAddCancelCelula');
                    if (btnCancelar) {
                        btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, newRow));
                    }
                }
            }
        );
    }

    //#region GUARDAR CAMBIOS
    async GuardarCambios() {
        const valido = await this.validarCelulas();
        if (valido) {
            this.saveCelulas();
        }
    }

    async saveCelulas() {
        this.notyf.confirm('¿Estás seguro de que deseas guardar los cambios?', async () => {
            // Obtener todas las filas que necesitan ser guardadas
            let rows = this.$tableBody.querySelectorAll('tr[newRow="true"], tr[rowEditingCelula="true"]');
            // Deshabilitar todo:
            this.tableHeader.classList.add('disabledAll');
            this.tableWrapper.classList.add('disabledAll');


            let lengthRequests = rows.length;

            if (lengthRequests === 0) {
                this.notyf.info('No hay cambios para guardar');
                return;
            }

            // Deshabilitar el botón de guardar durante el proceso
            this.$btnGuardarCelulas.disabled = true;
            this.textGuardarCelulas.classList.add('d-none');
            this.spinnerGuardarCelulas.classList.remove('d-none');
            this.spinnerGuardarCelulas.style.display = 'inline-block';

            await sleep(700); // Pequeña pausa para mostrar el spinner
            try {
                // Crear promesas para todas las peticiones
                const promises = Array.from(rows).map(async (row) => {
                    let method = "";
                    let data = {
                        recurcod: this.codigoRecurso,
                        celcod: row.querySelector("select[name='selectCelula']").value,
                    };

                    if (row.hasAttribute('newRow')) {
                        method = "POST";
                        data.porcentaje = parseInt(row.querySelector("input[type='number']").value);
                        data.fechaIni = row.querySelector(".componenteFechaInicioCelula").getValueFormatBBDD();
                        data.fechaFin = row.querySelector(".componenteFechaFinCelula").getValueFormatBBDD() || "9999-12-31";
                    } else if (row.hasAttribute('rowEditingCelula')) {
                        method = "PUT";
                        data.porcentaje = row.querySelector("input[type='number']").value;
                        data.fechaIniOld = this.convertDateFormat(row.querySelector(".componenteFechaInicioCelula").getAttribute("data-default-date"));
                        data.celcodOld = row.querySelector("select[name='selectCelula']").getAttribute("data-default");
                        data.fechaIni = row.querySelector(".componenteFechaInicioCelula").getValueFormatBBDD();
                        data.fechaFin = row.querySelector(".componenteFechaFinCelula").getValueFormatBBDD() || "9999-12-31";
                    }

                    try {
                        const result = await this.dataManager.saveCelula(method, data);
                        return {
                            success: result.code === 200,
                            result
                        };
                    } catch (error) {
                        return {
                            success: false,
                            error
                        };
                    }
                });

                // Esperar a que todas las promesas se resuelvan
                const results = await Promise.allSettled(promises);

                // Contar resultados exitosos y fallidos
                let cntRequestsDone = 0;
                let cntRequestFall = 0;

                results.forEach(result => {
                    if (result.status === 'fulfilled' && result.value.success) {
                        cntRequestsDone++;
                    } else {
                        cntRequestFall++;
                    }
                });

                // Mostrar mensaje de resultado
                if (cntRequestFall === 0) {
                    this.sendResponse = true;
                }
            } catch (error) {
                this.sendResponse = false;
            } finally {
                // Restaurar el estado del botón de guardar
                this.textGuardarCelulas.classList.remove('d-none');
                this.spinnerGuardarCelulas.classList.add('d-none');
                this.spinnerGuardarCelulas.style.display = 'none';
                // Habilitar de nuevo la tabla y el header
                this.tableWrapper.classList.remove('disabledAll');

                if(this.sendResponse){
                    this.notyf.success(`Registros guardados correctamente`);
                    await this.getData(this.codigoRecurso, this.mapFechasRecurso);
                } else {
                    this.notyf.error('Error al guardar los cambios');
                    this.$btnGuardarCelulas.disabled = false;
                }

                this.tableHeader.classList.remove('disabledAll');            
            }
        });
    }

    // Método auxiliar para convertir formato de fecha
    convertDateFormat(dateStr) {
        // Convierte de DD/MM/YYYY a YYYY-MM-DD
        if (!dateStr) return null;
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        return dateStr;
    }

    //#region LOAD SELECT OPTIONS
    async loadSelectOptions() {
        this.selectOptions = "";
        const selectOptions = await this.dataManager.obtenerOpcionesSelectCelulas();

        selectOptions.data.forEach(option => {
            this.selectOptions += "<option value='" + option.CEL_COD + "'>" + option.CEL_DESC + "</option>";
        });
    }

    //#region CLICK ROW
    clickRow(row) {
        if (this.componentType === 'Todos') {
            return;
        }
        this.$btnGuardarCelulas.disabled = false;

        row.querySelectorAll('.td-SinEstilo').forEach(td => {
            td.classList.remove('td-SinEstilo');
        });

        const celulaAcciones = row.querySelector('.celulaAcciones');
        if (!row.hasAttribute('newRow')) {
            celulaAcciones.innerHTML = this.cancelarBtn + this.closeCelulaBtn;
            row.setAttribute('rowEditingCelula', 'true');
        }
        const btnCancelar = celulaAcciones.querySelector('.btnAddCancelCelula');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, row));
        }

        // Agregar event listener para el botón cerrar célula
        const btnCerrarCelula = celulaAcciones.querySelector('.btnCallCerrarCelula');
        if (btnCerrarCelula) {
            btnCerrarCelula.addEventListener('click', (e) => this.closeCelula(e));
        }

        this.initTippyButtons();
    }

    //#region RENDER DATA
    async renderData(celulas) {
        this.$btnAddCelula.classList.add("btnDisabled");
        this.tableManager.emptyTableBody();
        this.$btnGuardarCelulas.disabled = true;
        if (celulas.length === 0) {
            this.tableManager.showStatusMessage('No hay células para este recurso');
            this.$btnAddCelula.classList.remove("btnDisabled");
            return;
        }

        celulas.forEach(celula => {
            const celDesde = formatFecha(new Date(celula.CELREC_DESDE.date));
            const celHasta = formatFecha(new Date(celula.CELREC_HASTA.date));
            let celDesc;

            if (celula.ACTIVA === 0) {
                celDesc = `<select class='selectCelula form-select form-select-sm' data-default='${celula.CELREC_CEL_COD}' name='selectCelula'><option value='${celula.CELREC_CEL_COD}'>${celula.CEL_DESC}</option>${this.selectOptions}</select>`;
            } else {
                celDesc = `<select class='selectCelula form-select form-select-sm' data-default='${celula.CELREC_CEL_COD}' name='selectCelula'>${this.selectOptions}</select>`;
            }

            let rowHTML = componentTemplate.rowTemplateCelulas.stringFormat({
                celulaNombre: celDesc,
                celulaPorcentaje: `<input class='form-control form-control-sm' type='number' value='${celula.CELREC_PORCENTAJE}'>`,
                celulaDesde: `<date-picker class='td-SinEstilo componenteFechaInicioCelula controlForm' data-default-date='${celDesde}'></date-picker>`,
                celulaHasta: `<date-picker class='td-SinEstilo componenteFechaFinCelula controlForm' data-default-date='${celHasta}'></date-picker>`,
                accionBtn: this.borrarBtn,
            });

            const template = document.createElement('template');
            template.innerHTML = rowHTML;
            const trFragment = template.content.cloneNode(true);

            const trElement = trFragment.querySelector('tr');
            if (trElement) {
                trElement.setAttribute('celulaCod', celula.CELREC_CEL_COD);
                trElement.setAttribute('celulaDesde', celula.CELREC_DESDE.date);
            }

            this.$tableBody.appendChild(trFragment);

            if (this.componentType === 'Todos') {
                this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.add('d-none'));
            } else {
                this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.remove('d-none'));
            }
            const selectElement = trElement.querySelector("select[name='selectCelula']");
            if (selectElement) {
                selectElement.value = celula.CELREC_CEL_COD;
            }

            const btnBorrar = trElement.querySelector('.btnBorrarCelula');
            if (btnBorrar) {
                btnBorrar.addEventListener('click', (e) => this.borrarCelula(e, trElement));
            }
        });

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);
        this.$btnAddCelula.classList.remove("btnDisabled");

        this.initTippyButtons();

    }

    //#region CANCELAR EDICION
    cancelarEdicion(event, row) {
        event.stopPropagation();
        this.tableManager.deselectSelectedRow();

        if (row.getAttribute('newRow') === 'true') {
            row.remove();

            // Si no quedan filas, mostrar mensaje de estado
            if (this.$tableBody.children.length === 0) {
                this.tableManager.showStatusMessage('No hay células para este recurso');
                this.$btnGuardarCelulas.disabled = true;
            } else if (!this.$tableBody.querySelectorAll('[rowEditingCelula="true"]').length && !this.$tableBody.querySelectorAll('[newRow="true"]').length) {
                this.$btnGuardarCelulas.disabled = true;
            }

            this.checkEmptyTableBody();
            return;
        }

        const celCod = row.getAttribute('celulaCod');
        const celulaDesde = row.getAttribute('celulaDesde');
        row.removeAttribute('rowEditingCelula');

        const celulaOriginal = this.celulasCache.find(celula =>
            celula.CELREC_CEL_COD == parseInt(celCod) &&
            celula.CELREC_DESDE.date === celulaDesde
        );

        if (!celulaOriginal) return;

        const celPorcentaje = celulaOriginal.CELREC_PORCENTAJE;

        row.querySelector("select[name='selectCelula']").value = celulaOriginal.CELREC_CEL_COD;
        row.querySelector("input[type='number']").value = celPorcentaje;
        row.querySelectorAll("td").forEach(td => td.classList.add('td-SinEstilo'));

        const fechaInicio = row.querySelector(".componenteFechaInicioCelula");
        if (fechaInicio) {
            fechaInicio.setValueWithOutEmit(fechaInicio.getAttribute("data-default-date"));
        }

        const fechaFin = row.querySelector(".componenteFechaFinCelula");
        if (fechaFin) {
            fechaFin.setValueWithOutEmit(fechaFin.getAttribute("data-default-date"));
        }

        const celulaAcciones = row.querySelector('.celulaAcciones');
        celulaAcciones.innerHTML = this.borrarBtn;

        const btnBorrar = celulaAcciones.querySelector('.btnBorrarCelula');
        if (btnBorrar) {
            btnBorrar.addEventListener('click', (e) => this.borrarCelula(e, row));
        }

        row.querySelectorAll('.componenteFechaInicioCelula, .componenteFechaFinCelula').forEach(element => {
            element.classList.add('td-SinEstilo');
        });


        // Si no quedan filas en edicion, 
        if (!this.$tableBody.querySelectorAll('[rowEditingCelula="true"]').length && !this.$tableBody.querySelectorAll('[newRow="true"]').length) {
            this.$btnGuardarCelulas.disabled = true;
        }

    }

    //#region BORRAR CELULA
    async borrarCelula(event, row) {
        event.stopPropagation();

        let celulaNombre = row.querySelector("select[name='selectCelula']");
        let textoOpcionSeleccionada = celulaNombre.options[celulaNombre.selectedIndex].text;
        let fechaInicio = row.querySelector(".componenteFechaInicioCelula").getValue();

        this.notyf.confirm(
            `¿Confirma que desea eliminar la célula "${textoOpcionSeleccionada}" con fecha inicio ${fechaInicio}?`,
            async () => {
                    // Lógica de eliminación
                    let data = {
                        celcod: row.querySelector("select[name='selectCelula']").value,
                        recurcod: this.codigoRecurso,
                        fechaIni: row.querySelector(".componenteFechaInicioCelula").getValueFormatBBDD()
                    };

                    try {
                        const jsonDelete = await this.dataManager.borrarCelulaRecurso(data);

                        if (jsonDelete.code === 200) {
                            this.notyf.success('Célula eliminada correctamente');
                            row.classList.add('fade-out'); // Animación de desvanecimiento hacia la derecha

                            row.addEventListener('animationend', function () {
                                row.remove(); // Eliminar la fila del DOM una vez termine la animación
                                //callback de borrado
                                if (this.deleteRowCallback) {
                                    this.deleteRowCallback(row);
                                }
                                this.checkEmptyTableBody();
                            }.bind(this));

                        } else {
                            this.notyf.error('Error al eliminar la célula');
                        }
                    } catch (error) {
                        this.notyf.error('Error al eliminar la célula');
                    }
                },
                () => {
                    // Opcional: función al cancelar
                }
        );
    }

    checkEmptyTableBody() {
        if (this.$tableBody.children.length === 0) {
            this.tableManager.showStatusMessage('No hay células para este recurso');
            this.$btnGuardarCelulas.disabled = true;
        } else {
            // Si no quedan filas en edicion, deshabilitar el botón de guardar
            if (!this.$tableBody.querySelectorAll('[rowEditingCelula="true"]').length && !this.$tableBody.querySelectorAll('[newRow="true"]').length) {
                this.$btnGuardarCelulas.disabled = true;
            }
        }
    }

    //#region VALIDAR CELULAS
    async validarCelulas() {
        const rows = this.$tableBody.querySelectorAll('tr:not(.statusRow)');
        if (rows.length === 0) {
            this.notyf.error('No hay células para validar');
            return false;
        }

        const elementos = [];
        rows.forEach((row, index) => {
            const selectEl = row.querySelector("select[name='selectCelula']");
            const codigo = parseInt(selectEl.value);
            const descripcion = selectEl.options[selectEl.selectedIndex]?.text ?? `Código ${codigo}`;

            const inputPorcentaje = row.querySelector("input[type='number']");
            const porcentaje = inputPorcentaje ? (isNaN(parseFloat(inputPorcentaje.value)) ? 0 : parseFloat(inputPorcentaje.value)) : 0;

            const fechaDesdeEl = row.querySelector('.componenteFechaInicioCelula');
            const fechaFinEl = row.querySelector('.componenteFechaFinCelula');
            if (!fechaDesdeEl || !fechaFinEl) {
                console.warn('Elementos de fecha no encontrados en la fila', index);
                return;
            }

            elementos.push({
                codigo,
                descripcion,
                porcentaje,
                fechaDesde: fechaDesdeEl.getValueDate(),
                fechaHasta: fechaFinEl.getValueDate()
            });
        });

        let data = {
            elementos,
            fechaAlta: this.mapFechasRecurso.get('fecha_alta'),
            fechaBaja: this.mapFechasRecurso.get('fecha_baja'),
            labelElemento: 'célula'
        };

        console.log(this.mapFechasRecurso);

        if (!this.validateDatesHelper.validarFechasTabla(data)) return false;

        return true;
    }

    //#region GET DATA
    async getData(codigoRecurso, fechas, componentType) {
        // Si el componenteType, es Todos, ocultamos los botones de añadir y guardar
        if (componentType === 'Todos') {
            this.$btnAddCelula.style.display = 'none';
            this.$btnGuardarCelulas.style.display = 'none';
            this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.add('d-none'));
        } else {
            this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.remove('d-none'));
            this.$btnAddCelula.classList.add("btnDisabled");
            this.tableManager.emptyTableBody();
            this.$btnGuardarCelulas.disabled = true;
            this.$btnAddCelula.style.display = 'block';
            this.$btnGuardarCelulas.style.display = 'block';
        }

        const row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: Array.from(this.$tableHeaders).filter(th => {
                const computedStyle = window.getComputedStyle(th);
                return computedStyle.display !== 'none';
            }).length,
            mensaje: 'Obteniendo células...'
        });

        const template = document.createElement('template');
        template.innerHTML = row;
        this.$tableBody.appendChild(template.content.cloneNode(true));

        this.componentType = componentType;
        this.mapFechasRecurso = fechas;
        this.codigoRecurso = codigoRecurso;
        const celulas = await this.dataManager.obtenerCelulas(parseInt(codigoRecurso));
        this.celulasCache = celulas.data;
        this.renderData(celulas.data);
    }

    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const closeBtns = this.shadowRoot.querySelectorAll('.btnCallCerrarCelula');
        const deleteBtns = this.shadowRoot.querySelectorAll('.btnBorrarCelula');
        [...closeBtns, ...deleteBtns].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: btn.classList.contains('btnCallCerrarCelula') ? 'Cerrar Celula' : 'Eliminar Celula',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }

    async getDataCelulas(CODES) {
        return await this.dataManager.obtenerCelulasExcel(CODES);
    }

    getTableHeaders() {
        const headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        let headers = headerCells.map(th => th.innerText.trim());
        headers.unshift('RECURSO');

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = ['string', ...headerCells.map(th => (th.getAttribute('type') || '').toLowerCase())];
        return { headers, columnTypes };
    }

}

customElements.define('celulas-component', Celulas);