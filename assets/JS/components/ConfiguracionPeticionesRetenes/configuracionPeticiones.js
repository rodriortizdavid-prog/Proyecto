import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './configuracionPeticionesTemplate.js?v=20260220_1';
import {
    ConfiguracionPeticionesData
} from './configuracionPeticionesData.js?v=20260220_1';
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

export class ConfiguracionPeticiones extends HTMLElement {

    dataManager = new ConfiguracionPeticionesData();
    modulosRes = [];
    peticionesCache = [];
    peticionSelected = [];
    // DOMS SELECTS
    DOMListModulos = [];
    DOMListTiposRetenes = [];
    DOMListCodigosActuacion = [];

    tiposRetenes = [{
            tipo: 0,
            TIPO_DESC: 'Anual'
        },
        {
            tipo: 1,
            TIPO_DESC: 'Puntual'
        },
    ];

    tiposDisponibilidad = [{
            tipo: 0,
            DISPONIBILIDAD_DESC: 'Semanal'
        },
        {
            tipo: 1,
            DISPONIBILIDAD_DESC: 'Festiva'
        },
    ];

    cancelarBtn = '<button class="btnAddCancelPeticion btn btn-danger btn-sm">Cancelar</button>';
    borrarBtn = '<button class="btn botonEspecial btn-sm btnBorrarPeticion "><img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Eliminar"></button>';

    constructor() {
        super();
        this.attachShadow({
            mode: 'open'
        });
    }

    // Getters para elementos del DOM

    /** @type {TableManager} */
    tableManager;

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }


    /**
     *@type {SearchFilter}
     */
    get $searchFilter() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }


    get botonGuardarPeticiones() {
        return this.shadowRoot.querySelector('#botonGuardarPeticiones');
    }

    get btnAddPeticion() {
        return this.shadowRoot.querySelector('#btnAddPeticion');
    }

    get table() {
        return this.shadowRoot.querySelector('#tablaGestionVisibilidadPeticiones');
    }

    get tableBody() {
        return this.shadowRoot.querySelector('#tbodyPeticionesVisibilidad');
    }

    //#region connectedCallback
    async connectedCallback() {
        this.loadTemplate();

        this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

    }

    //#region _receiveSearchFilterEvent
    _receiveSearchFilterEvent(event) {
        const searchTerm = event.detail;
        this.tableManager.filterBy(searchTerm);
    }

    //#region _receiveExportToExcelEvent
    _receiveExportToExcelEvent(e) {
        const data = this.tableManager.getDataVisibleFromTable();

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        this.$export2ExcelComponent.addWorksheet('Peticiones');
        // Cogemos los headers de la última fila del thead (títulos reales)
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headers = headerCells.map(th => th.innerText.trim());
        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = headerCells.map(th => {
            const realType = th.getAttribute('realType');
            // Si realType existe como atributo (incluso vacío), usarlo tal cual
            if (realType !== null) return realType.toLowerCase();
            // Si no existe realType, usar type como fallback
            return (th.getAttribute('type') || '').toLowerCase();
        });
        data.forEach(row => {
            if(row.ACTIVA === true || row.ACTIVA === "true" || row.ACTIVA === 1) {
                row.ACTIVA = "Sí";
            } else {
                row.ACTIVA = "No";
            }
        });      

        this.$export2ExcelComponent.addRowToWorksheet('Peticiones', headers);
        this.$export2ExcelComponent.createExcelRows('Peticiones', headers, data, columnTypes);

        columnTypes.forEach((type, idx) => {
        if (type === 'date') {
            this.$export2ExcelComponent.changeColumnType('Peticiones', idx + 1, 'dd/mm/yyyy');
        } else if (type === 'numeric') {
            this.$export2ExcelComponent.changeColumnType('Peticiones', idx + 1, '#,##0.00');
        }
        });
            

        this.$export2ExcelComponent.write('Configuración_Peticiones.xlsx');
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


    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

        this.notyf = new NotyfService();
        this.tableManager = new TableManager(this.table);

        this.getData();

        this.btnAddPeticion.addEventListener('click', this.addNewPeticion.bind(this));
        this.botonGuardarPeticiones.addEventListener('click', this.guardarPeticiones.bind(this));
    }

    //#region getData
    async getData() {
        this.$searchFilter.clearInput();
        this.tableManager.emptyTableBody();
        this.botonGuardarPeticiones.disabled = true;
        this.tableManager.showStatusMessage('Cargando peticiones...');

        try {
            const jsonPeticiones = await this.dataManager.getPeticiones();
            const jsonModulos = await this.dataManager.getModulos();

            this.modulosRes = jsonModulos.data;
            this.peticionesCache = jsonPeticiones.data;

            await this.renderSelectsOptions(this.modulosRes);
            this.renderTable(jsonPeticiones.data);
        } catch (error) {
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage('Error al cargar las peticiones.');
            this.notyf.error('Error al cargar las peticiones.');
        }
    }

    //#region renderSelectsOptions
    async renderSelectsOptions(modulos) {

        // Ordenar módulos alfabéticamente por descripción
        const modulosOrdenados = modulos.sort((a, b) =>
            a.MODRET_DESC.toLowerCase().localeCompare(b.MODRET_DESC.toLowerCase())
        );
        this.DOMListModulos = modulosOrdenados.map(modulo => `<option value='${modulo.MODRET_COD}'>${modulo.MODRET_DESC}</option>`).join('');

        // Ordenar tipos de retenes alfabéticamente por descripción
        const tiposRetenOrdenados = this.tiposRetenes.sort((a, b) =>
            a.TIPO_DESC.toLowerCase().localeCompare(b.TIPO_DESC.toLowerCase())
        );
        this.DOMListTiposRetenes = tiposRetenOrdenados.map(reten => `<option value='${reten.tipo}'>${reten.TIPO_DESC}</option>`).join('');

        // Ordenar tipos de disponibilidad alfabéticamente por descripción
        const tiposDisponibilidadOrdenados = this.tiposDisponibilidad.sort((a, b) =>
            a.DISPONIBILIDAD_DESC.toLowerCase().localeCompare(b.DISPONIBILIDAD_DESC.toLowerCase())
        );
        this.DOMListCodigosActuacion = tiposDisponibilidadOrdenados.map(disponibilidad => `<option value='${disponibilidad.tipo}'>${disponibilidad.DISPONIBILIDAD_DESC}</option>`).join('');

    }

    //#region renderTable
    renderTable(data) {

        this.tableManager.emptyTableBody();

        if (data.length === 0) {
            this.tableManager.showStatusMessage('No hay peticiones para mostrar.');
            return;
        }
        const filas = [];

        data.forEach(peticion => {

            const rowHtml = componentTemplate.rowTemplate.stringFormat({
                codigoPeticion: `<input type="text" class="form-control form-control-sm codigoPeticion" name="codigoPeticion" value="${peticion.CODIGO}">`,
                tipoDisponibilidad: `<select class='tipoDisponibilidadSelect form-select form-select-sm' data-code='${peticion.TIPO_DIA}' data-default='${peticion.TIPO_DIA}' name='tipoDisponibilidadSelect'>${this.DOMListCodigosActuacion}</select>`,
                tipoReten: `<select class='tipoRetenSelect form-select form-select-sm' data-code='${peticion.TIPO_RETEN}' data-default='${peticion.TIPO_RETEN}' name='tipoRetenSelect'>${this.DOMListTiposRetenes}</select>`,
                modulo: `<select class='moduloSelect form-select form-select-sm' data-code='${peticion.CODIGO_MODULO}' data-default='${peticion.CODIGO_MODULO}' name='moduloSelect'>${this.DOMListModulos}</select>`,
                codigoActuacion: `<input type="text" class="form-control form-control-sm codigoActuacion" name="codigoActuacion" value="${peticion.CODIGO_ACTUACION}">`,
                fecha: `<input class='fechaPeticion form-control form-control-sm' type='text' name='Fecha' value='${peticion.FECHA}' maxlength='4'>`,
                activa: `<input class='inputForm estado' type='checkbox' name='estado' disabled ${peticion.ESTADO ? 'checked' : ''} value=''>`,
                acciones: this.borrarBtn
            });

            const template = document.createElement('template');
            template.innerHTML = rowHtml;
            const tr = template.content.firstElementChild;

            tr.setAttribute('data-peticionCod', peticion.CODIGO_PETICION);
            filas.push(tr.outerHTML);
        });

        this.tableBody.innerHTML = filas.join('');

        const rows = Array.from(this.tableBody.querySelectorAll('tr'));
        rows.forEach((row, index) => {
            const peticion = data[index];

            const selectModulo = row.querySelector("select[name='moduloSelect']");
            if (selectModulo) {
                selectModulo.value = peticion.CODIGO_MODULO;
            }

            const selectTipoDisponibilidad = row.querySelector("select[name='tipoDisponibilidadSelect']");
            if (selectTipoDisponibilidad) {
                selectTipoDisponibilidad.value = peticion.TIPO_DIA;
            }

            const selectTipoReten = row.querySelector("select[name='tipoRetenSelect']");
            if (selectTipoReten) {
                selectTipoReten.value = peticion.TIPO_RETEN;
            }

            const btnBorrar = row.querySelector('.btnBorrarPeticion');
            if (btnBorrar) {
                btnBorrar.addEventListener('click', (e) => this.borrarPeticion(e, row));
            }

            // Agregar event listener para validar código duplicado
            const inputCodigo = row.querySelector('.codigoPeticion');
            if (inputCodigo) {
                inputCodigo.addEventListener('focusout', (e) => this.validarCodigoDuplicado(e));
                inputCodigo.addEventListener('input', (e) => this.checkRowChanges(row));
            }

            // Agregar event listener para validar solo números en fecha
            const inputFecha = row.querySelector('.fechaPeticion');
            if (inputFecha) {
                this.addNumericValidation(inputFecha);
                inputFecha.addEventListener('input', (e) => this.checkRowChanges(row));
            }

            // Agregar event listeners para el código de actuación
            const inputCodigoActuacion = row.querySelector('.codigoActuacion');
            if (inputCodigoActuacion) {
                inputCodigoActuacion.addEventListener('input', (e) => this.checkRowChanges(row));
            }

            // Agregar event listeners para los selects
            if (selectModulo) {
                selectModulo.addEventListener('change', (e) => this.checkRowChanges(row));
            }
            if (selectTipoDisponibilidad) {
                selectTipoDisponibilidad.addEventListener('change', (e) => this.checkRowChanges(row));
            }
            if (selectTipoReten) {
                selectTipoReten.addEventListener('change', (e) => this.checkRowChanges(row));
            }

            // Agregar event listener para el checkbox de estado
            const inputEstado = row.querySelector("input[name='estado']");
            if (inputEstado) {
                inputEstado.addEventListener('change', (e) => this.checkRowChanges(row));
            }
        });

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);
        this.initTippyButtons();
    }

    //#region checkRowChanges
    checkRowChanges(row) {
        // Solo verificar filas que NO tienen el atributo newRow
        if (row.hasAttribute('newRow')) {
            return;
        }

        const codigoPeticion = row.getAttribute('data-peticionCod');
        const peticionOriginal = this.peticionesCache.find(pet =>
            parseInt(pet.CODIGO_PETICION) === parseInt(codigoPeticion)
        );

        if (!peticionOriginal) {
            return;
        }

        // Obtener valores actuales de la fila
        const valoresActuales = {
            codigo: row.querySelector("input[name='codigoPeticion']").value,
            tipoDisponibilidad: row.querySelector("select[name='tipoDisponibilidadSelect']").value,
            tipoReten: row.querySelector("select[name='tipoRetenSelect']").value,
            modulo: row.querySelector("select[name='moduloSelect']").value,
            codigoActuacion: row.querySelector("input[name='codigoActuacion']").value,
            fecha: row.querySelector("input[name='Fecha']").value,
            estado: row.querySelector("input[name='estado']").checked
        };

        // Comparar con valores originales (convertir todos a string para comparación consistente)
        const haycambios = (
            valoresActuales.codigo !== peticionOriginal.CODIGO ||
            valoresActuales.tipoDisponibilidad !== peticionOriginal.TIPO_DIA.toString() ||
            valoresActuales.tipoReten !== peticionOriginal.TIPO_RETEN.toString() ||
            valoresActuales.modulo !== peticionOriginal.CODIGO_MODULO.toString() ||
            valoresActuales.codigoActuacion !== peticionOriginal.CODIGO_ACTUACION ||
            valoresActuales.fecha !== peticionOriginal.FECHA ||
            valoresActuales.estado !== Boolean(peticionOriginal.ESTADO)
        );

        // Añadir o quitar la clase según si hay cambios
        if (haycambios) {
            row.classList.add('filasNoGuardadas');
            row.setAttribute('rowEdited', 'true');
            this.botonGuardarPeticiones.disabled = false;
        } else {
            row.classList.remove('filasNoGuardadas');
            row.removeAttribute('rowEdited');
            this.botonGuardarPeticiones.disabled = true;
        }

        // Comprobar si hay al menos una fila modificada o nueva para habilitar el botón de guardar
        const filasModificadasONuevas = this.tableBody.querySelectorAll('tr.filasNoGuardadas, tr[rowEdited], tr[newRow]');
        this.botonGuardarPeticiones.disabled = filasModificadasONuevas.length === 0;
    }

    //#region validarCodigoDuplicado
    validarCodigoDuplicado(event) {
        const inputActual = event.target;
        const codigoActual = inputActual.value.trim(); // Agregar trim para eliminar espacios

        // Si el código está vacío, no validar duplicados
        if (codigoActual === '') {
            return;
        }

        let contadorRepetidos = 0;

        // Buscar todos los inputs de código de petición en el tbody
        const todosLosCodigos = this.tableBody.querySelectorAll('.codigoPeticion');

        todosLosCodigos.forEach(input => {
            const valorInput = input.value.trim();
            // Solo contar si el valor no está vacío y coincide
            if (valorInput !== '' && valorInput === codigoActual) {
                contadorRepetidos++;
            }
        });

        if (contadorRepetidos > 1) {
            this.notyf.error('El código de petición ya existe');

            // Obtener la fila que contiene el input actual
            const rowActual = inputActual.closest('tr');

            // Verificar si es una nueva fila o una fila existente
            if (rowActual.hasAttribute('newRow')) {
                // Si es newRow, vaciar el campo
                inputActual.value = '';
            } else {
                // Si no es newRow, restaurar el código original
                const codigoPeticion = rowActual.getAttribute('data-peticionCod');
                const peticionOriginal = this.peticionesCache.find(pet =>
                    parseInt(pet.CODIGO_PETICION) === parseInt(codigoPeticion)
                );

                if (peticionOriginal) {
                    inputActual.value = peticionOriginal.CODIGO;
                } else {
                    // Fallback si no se encuentra la petición original
                    inputActual.value = '';
                }
            }

            inputActual.focus();
        }
    }

    //#region addNewPeticion
    async addNewPeticion() {
        // Si hay una fila con clase statusRow, la eliminamos
        const statusRow = this.tableBody.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        }
        this.tableManager.deselectSelectedRow();

        this.botonGuardarPeticiones.disabled = false;

        const rowHTML = componentTemplate.rowTemplate.stringFormat({
            codigoPeticion: `<input type="text" class="form-control form-control-sm codigoPeticion" name="codigoPeticion" value="">`,
            tipoDisponibilidad: `<select class='tipoDisponibilidadSelect form-select form-select-sm' name='tipoDisponibilidadSelect'>${this.DOMListCodigosActuacion}</select>`,
            tipoReten: `<select class='tipoRetenSelect form-select form-select-sm' name='tipoRetenSelect'>${this.DOMListTiposRetenes}</select>`,
            modulo: `<select class='moduloSelect form-select form-select-sm' name='moduloSelect'>${this.DOMListModulos}</select>`,
            codigoActuacion: `<input type="text" class="form-control form-control-sm codigoActuacion" name="codigoActuacion" value="">`,
            fecha: `<input class='fechaPeticion form-control form-control-sm' type='text' name='Fecha' value='' maxlength='4' pattern='[0-9]*' inputmode='numeric'>`,
            activa: `<input class='inputForm estado' type='checkbox' name='estado' disabled value=''>`,
            acciones: this.cancelarBtn
        });

        const template = document.createElement('template');
        template.innerHTML = rowHTML;
        const trFragment = template.content.cloneNode(true);

        const trElement = trFragment.querySelector('tr');
        if (trElement) {
            trElement.setAttribute('newRow', 'true');
            trElement.classList.add('filasNoGuardadas');
        }

        this.tableBody.append(trFragment);

        // Quitar la clase td-SinEstilo de todos los elementos en la nueva fila
        const newRow = this.tableBody.lastElementChild;
        newRow.querySelectorAll('.td-SinEstilo').forEach(element => {
            element.classList.remove('td-SinEstilo');
        });

        // Agregar event listener al botón cancelar de la nueva fila
        const btnCancelar = newRow.querySelector('.btnAddCancelPeticion');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, newRow));
        }

        // Agregar event listener para validar código duplicado
        const inputCodigo = newRow.querySelector('.codigoPeticion');
        if (inputCodigo) {
            inputCodigo.addEventListener('focusout', (e) => this.validarCodigoDuplicado(e));
        }

        // Agregar event listener para validar solo números en fecha
        const inputFecha = newRow.querySelector('.fechaPeticion');
        if (inputFecha) {
            this.addNumericValidation(inputFecha);
        }

        this.tableManager.updateSelectRowCallBackNewRow(this.tableBody.lastElementChild, 1);
        this.initTippyButtons();
    }

    //#region guardarPeticiones
    async guardarPeticiones() {
        this.botonGuardarPeticiones.disabled = true;

        const linesValidated = this.tableBody.querySelectorAll('tr[newRow="true"], tr[rowEdited="true"]');

        if (linesValidated.length === 0) {
            this.notyf.error("No hay células para guardar.");
            this.btnGuardarCelulas.disabled = false;
            return;
        }

        // Comprobaciones antes de guardar
        for (const row of linesValidated) {
            const codigoPeticion = row.querySelector("input[name='codigoPeticion']").value.trim();
            const fecha = row.querySelector("input[name='Fecha']").value.trim();
            const codigoActuacion = row.querySelector("input[name='codigoActuacion']").value.trim();

            if (codigoPeticion === '') {
                this.notyf.error("El código de petición no puede estar vacío.");
                this.botonGuardarPeticiones.disabled = false;
                return;
            }
            if (fecha === '') {
                this.notyf.error("La fecha no puede estar vacía.");
                this.botonGuardarPeticiones.disabled = false;
                return;
            }

            if (codigoActuacion === '') {
                this.notyf.error("El código de actuación no puede estar vacío.");
                this.botonGuardarPeticiones.disabled = false;
                return;
            }
        }

        await this.sendPeticiones(linesValidated);
    }

    //#region sendPeticiones
    async sendPeticiones(rowsForRequest) {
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
                    codigoDisponibilidad: row.querySelector("input[name='codigoPeticion']").value,
                    codigoActuacion: row.querySelector("input[name='codigoActuacion']").value,
                    tipoDia: row.querySelector("select[name='tipoDisponibilidadSelect']").value,
                    tipoReten: row.querySelector("select[name='tipoRetenSelect']").value,
                    fecha: row.querySelector("input[name='Fecha']").value,
                    activo: row.querySelector("input[name='estado']").checked ? 1 : 0,
                    codigoModulo: row.querySelector("select[name='moduloSelect']").value
                };

                let method = "";

                // Determinar el método
                if (row.hasAttribute('rowEdited')) {
                    method = "PUT";
                    data.codigoPeticion = row.getAttribute('data-peticionCod');
                } else if (row.hasAttribute('newRow')) {
                    method = "POST";
                }

                // Crear la promesa para esta petición
                const promise = this.dataManager.sendPeticion(method, data)
                    .then(response => {
                        if (response.code === 200) {
                            cntRequestsDone++;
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
            this.botonGuardarPeticiones.disabled = true;
            this.tableManager.deselectSelectedRow();

            // Mostrar mensaje de resultado
            if (cntRequestFall === 0) {
                this.notyf.success(`Peticiones procesadas correctamente.`);
                // Recargar datos para asegurar consistencia
                await this.getData();
            } else {
                this.notyf.error('Error al procesar las peticiones.');
            }
        } catch (error) {
            console.log("🚀 ~ ConfiguracionPeticiones ~ sendPeticiones ~ error:", error);
            this.notyf.error('Error al procesar las peticiones');
            this.botonGuardarPeticiones.disabled = false;
        }
    }

    //#region clickRow
    async clickRow(row) {
        // Lógica al hacer clic en una fila (si es necesario)
        this.peticionSelected = row;

        // Optimización: una sola operación para cambiar clases en todos los elementos
        const elements = row.querySelectorAll('td, input, select');

        elements.forEach(element => {
            element.classList.remove('td-SinEstilo');
            element.classList.add('td-Editando');
            element.removeAttribute('disabled');
        });

        if (!row.hasAttribute('newRow')) {
            const accionesPeticion = row.querySelector('.accionesPeticion');
            accionesPeticion.innerHTML = this.cancelarBtn;

            const btnCancelar = accionesPeticion.querySelector('.btnAddCancelPeticion');
            if (btnCancelar) {
                btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, row));
            }
            this.initTippyButtons();
        }
    }

    //#region cancelarEdicion
    cancelarEdicion(event, row) {
        event.stopPropagation();

        if (row.hasAttribute('newRow')) {
            row.remove();
            this.peticionSelected = [];
        } else {
            row.classList.remove('filasNoGuardadas');

            // De la fila que se está editando, obtener el código de petición
            const codigoPeticion = row.getAttribute('data-peticionCod');
            const peticionOriginal = this.peticionesCache.find(pet => parseInt(pet.CODIGO_PETICION) === parseInt(codigoPeticion));

            // Revertir los cambios en la fila utilizando los datos originales
            if (peticionOriginal) {
                row.querySelector("input[name='codigoPeticion']").value = peticionOriginal.CODIGO;
                row.querySelector("select[name='tipoDisponibilidadSelect']").value = peticionOriginal.TIPO_DIA;
                row.querySelector("select[name='tipoRetenSelect']").value = peticionOriginal.TIPO_RETEN;
                row.querySelector("select[name='moduloSelect']").value = peticionOriginal.CODIGO_MODULO;
                row.querySelector("input[name='codigoActuacion']").value = peticionOriginal.CODIGO_ACTUACION;
                row.querySelector("input[name='Fecha']").value = peticionOriginal.FECHA;
                const estadoInput = row.querySelector("input[name='estado']");
                estadoInput.checked = peticionOriginal.ESTADO ? true : false;

                // Deshabilitar edición visualmente
                const elements = row.querySelectorAll('td, input, select');
                elements.forEach(element => {
                    element.classList.remove('td-Editando');
                    element.classList.add('td-SinEstilo');
                    element.setAttribute('disabled', 'true');
                });

                // Restaurar el botón de acciones
                const accionesPeticion = row.querySelector('.accionesPeticion');
                accionesPeticion.innerHTML = this.borrarBtn;
                const btnBorrar = accionesPeticion.querySelector('.btnBorrarPeticion');
                if (btnBorrar) {
                    btnBorrar.addEventListener('click', (e) => this.borrarPeticion(e, row));
                }
                this.peticionSelected = [];
            }
        }
        // Si no hay filas con la clase 'filasNoGuardadas', deshabilitar el botón de guardar
        const anyUnsaved = this.tableBody.querySelector('.filasNoGuardadas');
        if (!anyUnsaved) {
            this.botonGuardarPeticiones.disabled = true;
            this.$searchFilterComponent.setDisabled(false);
        } else {
            this.botonGuardarPeticiones.disabled = false;
            this.$searchFilterComponent.setDisabled(true);
        }
    }

    //#region Tippy Buttons
    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const deleteBtns = this.shadowRoot.querySelectorAll('.btnBorrarPeticion');
        const cancelBtns = this.shadowRoot.querySelectorAll('.btnAddCancelPeticion');
        [...deleteBtns, ...cancelBtns].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: btn.classList.contains('btnBorrarPeticion') ? 'Eliminar petición' : 'Cancelar edición',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }

    //#region addNumericValidation
    addNumericValidation(input) {
        // Prevenir entrada de caracteres no numéricos
        input.addEventListener('keypress', (e) => {
            // Permitir: backspace, delete, tab, escape, enter
            if ([8, 9, 27, 13, 46].indexOf(e.keyCode) !== -1 ||
                // Permitir Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
                (e.keyCode === 65 && e.ctrlKey === true) ||
                (e.keyCode === 67 && e.ctrlKey === true) ||
                (e.keyCode === 86 && e.ctrlKey === true) ||
                (e.keyCode === 88 && e.ctrlKey === true)) {
                return;
            }
            // Asegurar que solo sea un número
            if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
                e.preventDefault();
            }
        });

        // Filtrar caracteres no numéricos al pegar
        input.addEventListener('paste', (e) => {
            e.preventDefault();
            const paste = (e.clipboardData || window.clipboardData).getData('text');
            const numericValue = paste.replace(/\D/g, '');
            if (numericValue.length <= 4) {
                input.value = numericValue;
            }
        });

        // Filtrar caracteres no numéricos en entrada directa
        input.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }

    //#region borrarPeticion
    async borrarPeticion(event, row) {
        event.stopPropagation();
        const codigoPeticion = row.getAttribute('data-peticionCod');
        const peticionDesc = row.querySelector('.codigoPeticion').value;

        this.notyf.confirm(
            `¿Estás seguro de que deseas eliminar la petición ${peticionDesc}?`,
            async () => {
                    const json = await this.dataManager.eliminarPeticion(codigoPeticion);
                    if (json.code === 200) {
                        this.notyf.success(`Petición ${peticionDesc} eliminada correctamente.`);
                        row.remove();

                        // Si no quedan filas, mostrar mensaje de estado
                        if (this.tableBody.children.length === 0) {
                            this.tableManager.showStatusMessage('No hay peticiones asignadas');
                        }
                    } else {
                        this.notyf.error(`Error al eliminar la petición: ${peticionDesc}`);
                    }
                },
                () => {
                    // Si cancela, mantener la fila seleccionada
                }
        );
    }
}

customElements.define("configuracion-peticiones-component", ConfiguracionPeticiones);