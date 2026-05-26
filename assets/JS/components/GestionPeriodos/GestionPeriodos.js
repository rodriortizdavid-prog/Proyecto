import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionPeriodoTemplate.js?v=20260220_1';
import { GestionPeriodosData } from './gestionPeriodosData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';

export class GestionPeriodos extends HTMLElementBase {

    periodSelected = null;
    periodosCache = null;
    contNewPeriod = 0;
    page = "";
    _tipo = null;

    BTNDelete = '<button type="button" class="btn botonEspecial eliminarPeriodoExistente"><img  src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';

    BTNDeleteNew =  '<button class="eliminarPeriodoNew btn btn-danger btn-sm">Cancelar</button>';

    
    dataManager = new GestionPeriodosData();
    
    /**
    * @type {MySelect}
    */
    get $selectComponent() {
        return this.shadowRoot.querySelector('slot[name="selectComponent"]').assignedElements()[0];
    }

     /**
    *@type {Export2Excel}
    */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    get data() {
        return JSON.parse(this._data);
    }
    set data(v) {
        this._data = JSON.stringify(v);
    }

    get mode() {
        return this.dataset.mode;
    }

    set mode(value) {
        this.dataset.mode = value;
    }
    
    get type() {
        return this.dataset.type;
    }

    get $rol(){
        return this.dataset.rol;
    }

    //
    // 

    get $tablePeriodos(){
        return this.shadowRoot.getElementById("tablaPeriodos");
    }

    get $tableHeaders(){
        return this.shadowRoot.querySelectorAll("#tablaPeriodos thead th");
    }

    get $tableBody(){
        return this.shadowRoot.getElementById("tbodyPeriodos");
    }

    get $divVisibilidadRoles(){
        return this.shadowRoot.getElementById("divVisibilidadRoles");
    }  

    // #endregion
    get $datePickerHabilita(){
        return this.shadowRoot.querySelector(".datePickerFechaHabilita");
    }

    get $datePickerDeshabilita(){
        return this.shadowRoot.querySelector(".datePickerFechaDeshabilita");
    }

    get $datePickerDesde(){
        return this.shadowRoot.querySelector(".datePickerFechaDesde");
    }

    get $btnAñadirPeriodo(){
        return this.shadowRoot.getElementById("añadirPeriodoBTN");
    }

    get $btnGuardarTodo(){
        return this.shadowRoot.getElementById("botonGuardarPeriodo");
    }

    get $datePickerYear(){
        const slot = this.shadowRoot.querySelector('slot[name="datePickerComponent"]');
        return slot?.assignedElements()[0] || null;
    }

    get $deletePeriod(){
        return this.shadowRoot.querySelectorAll(".eliminarPeriodoExistente");
    }

    get $deleteNewPeriod(){
        return this.shadowRoot.querySelectorAll(".eliminarPeriodoNew");
    }


    // #endregion

    // #region HTMLElement:

    // The observedAttributes array 
    static get observedAttributes() { 
        return ["loading", "visible", "mode"]; // 
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
    }
    //#region CALLBACKS
    async connectedCallback() {
        document.addEventListener('cambioVista', this._cambioModo.bind(this));

        if(this.mode !== "consultaRegistro"){
            const jsonSelect = await this.dataManager.obtenerPaginasPeriodos();
            await this.$selectComponent.setValuesPages(jsonSelect.data, this.mode);
            await this.$selectComponent.setValue(this.mode);
        }
        
        this.getData(this.$datePickerYear.getValue());
    }

    //#region GETDATA
    async getData(year) {
 
        this.restoreEffects();
        let mensaje = null;

        if(!year){
            year = this.$datePickerYear.getValue();
        }
        
        // Mapeo de tipos a valores numéricos
        const tiposMap = {
            'Validación de Retenes': 2,  // Sin tilde
            'Revisión de Retenes': 3,    // Sin tilde
        };
        
        this._tipo = tiposMap[this.mode] || null;

        if(this.mode === "consultaRegistro"){
            mensaje = "Cargando periodos de Registro de Retenes de "  + year + "...";
        } else if(this.mode === "Validación de Retenes"){
            mensaje = "Cargando periodos de Validación de Retenes de " + year + "...";
        } else if(this.mode === "Revisión de Retenes"){
            mensaje = "Cargando periodos de Revisión de Retenes de " + year + "...";
        }

        var row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: this.$tableHeaders.length,
            mensaje: mensaje
        });
        
        var template = document.createElement('template');
        template.innerHTML = row;
        this.$tableBody.appendChild(template.content.cloneNode(true));       

        if(this.mode === "consultaRegistro"){
            const json = await this.dataManager.obtenerPeriodos(year, false);
            this.data = json.data;  
        } else {
            const json = await this.dataManager.obtenerPeriodos(year, this._tipo);
            this.data = json.data;  
        }

        // Guardar en caché
        this.periodosCache = this.data;

        this.renderTable();
    }

    _cambioModo(event) {
        let type = event.detail.data[1].text;
        // Cambiar el atributo en lugar de la propiedad
        this.setAttribute('mode', type);
    }

    attributeChangedCallback(attrName, oldVal, newVal) {
        super.attributeChangedCallback(attrName, oldVal, newVal);
        // Manejar el cambio del atributo mode
            this.dataset.mode = newVal;
            this.getData(this.$datePickerYear.getValue());
        
    }

    adoptedCallback() {
    }

    disconnectedCallback() {
        this.remove();
    }

    _receiveExportToExcelEvent(event) {
        if(this.isVisible()){

            if (typeof this.$export2ExcelComponent.reset === 'function') {
                this.$export2ExcelComponent.reset();
            }
                const data = this.tableManager.getDataVisibleFromTable();
                
                if (data.length === 0) {
                    this.notyf.error("No hay datos para exportar.", 5);
                    return;
                }
                
            const headerRow = this.$tablePeriodos.tHead.rows[this.$tablePeriodos.tHead.rows.length - 1];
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
            this.$export2ExcelComponent.addWorksheet('Periodos');

            const isRegistro = this.mode === "consultaRegistro";
            let dataTransformed = [];
            data.forEach(periodo => {
                dataTransformed.push(isRegistro
                    ? {
                        'DESDE': periodo['DESDE'].desde,
                        'HASTA': periodo['DESDE'].hasta,
                        'INICIO CALENDARIO': periodo['INICIO CALENDARIO']
                    }
                    : {
                        'HABILITACIÓN': periodo['HABILITACIÓN'].desde,
                        'DESHABILITACIÓN': periodo['HABILITACIÓN'].hasta
                    });
                });

               this.$export2ExcelComponent.addRowToWorksheet('Periodos', headers);
                this.$export2ExcelComponent.createExcelRows('Periodos', headers, dataTransformed, columnTypes);

                // Aplicar formato según el tipo de columna
                columnTypes.forEach((type, idx) => {
                if (type === 'date') {
                    this.$export2ExcelComponent.changeColumnType('Periodos', idx + 1, 'dd/mm/yyyy');
                } else if (type === 'numeric') {
                    this.$export2ExcelComponent.changeColumnType('Periodos', idx + 1, '#,##0.00');
                }
                });

            const nombres = {
                consultaRegistro: 'Periodos Registro de Retenes.xlsx',
                'Validación de Retenes': 'Periodos Validación de Retenes.xlsx',  // Sin tilde en la clave
                'Revisión de Retenes': 'Periodos Revisión de Retenes.xlsx'       // Sin tilde en la clave
            };
            this.$export2ExcelComponent.write(nombres[this.mode] || 'Periodos.xlsx');
        }
    }
    
    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.mainTemplate}
        ${componentTemplate.defaultStyle}
        `;      
        if(this.mode !== "consultaRegistro"){
            this.shadowRoot.querySelectorAll('.registroPeriodo').forEach(el => el.remove());
        } else {
            // Cambiamos los textos de las cabeceras
            const headersMap = new Map([
                ["fechaHabilita", "DESDE"],
                ["fechaDeshabilita", "HASTA"],
                ["fechaDesde", "INICIO CALENDARIO"]
            ]);
            this.$tableHeaders[0].querySelector('article').firstChild.textContent = headersMap.get("fechaHabilita");
            this.$tableHeaders[1].querySelector('article').firstChild.textContent = headersMap.get("fechaDeshabilita");
            this.$tableHeaders[2].querySelector('article').firstChild.textContent = headersMap.get("fechaDesde");
        }

        this.$btnAñadirPeriodo.disabled = true;
        this.$btnGuardarTodo.disabled = true;
        this.$datePickerYear.disabled();
            
        if(this.mode === "consultaRegistro"){
            this.page = "Registro de Retenes";
        } else if(this.mode === "Validación de Retenes"){
            this.page = "Validación de Retenes";
        } else if(this.mode === "Revisión de Retenes"){
            this.page = "Revisión de Retenes";
        }


        this.addEventListener('date-picker-multiple-input', this._receiveDatePickerMultipleEvent.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

        // Eventos click
        this.$btnAñadirPeriodo.addEventListener("click", this._AddPeriodo.bind(this));
        this.$btnGuardarTodo.addEventListener("click", this._GuardarTodo.bind(this));
        
        this.tableManager = new TableManager(this.$tablePeriodos);
        this.notyf = new NotyfService();

    }

    _getTableAndPage() {
        switch (this.mode) {
            case "consultaRegistro":
                return {  page: "Registro de Retenes" };
            case "Validación de Retenes":
                return {  page: "Validación de Retenes" };
            case "Revisión de Retenes":
                return { page: "Revisión de Retenes" };
            default:
                return {};
        }
    }
    
    //#region DELETE PERIOD
    async deletePeriodoExistente(e) {
        e.stopPropagation(); // Evita que el evento se propague y active otros manejadores
        const fila = e.target.closest("tr");
        if (!fila) return;
    
        const periodoId = fila.getAttribute("data-id");
        if (!periodoId) return;
    
        const { page } = this._getTableAndPage();
        if (!page) return;
    
        const fechaIni = fila.querySelector(".datePickerFechaHabilita").getValue();
        const fechaFin = fila.querySelector(".datePickerFechaDeshabilita").getValue();
    
        const mensajeSuccess = `Periodo: ${fechaIni} - ${fechaFin} eliminado correctamente de ${page}.`;
        const mensajeError = `Error al eliminar el periodo: ${fechaIni} - ${fechaFin} de ${page}.`;
    
        try {
            let json = null;
            if(this.mode === "consultaRegistro"){
                json = await this.dataManager.eliminarPeriodo(Number(periodoId), false);
            } else {
                json = await this.dataManager.eliminarPeriodo(Number(periodoId), true);
            }

            if (json.code === 200) {
                this.notyf.success(mensajeSuccess, 5);
                fila.remove();
                this.#checkChanges();
            } else {
                this.notyf.error(mensajeError, 5);
            }
        } catch (error) {
            this.notyf.error(mensajeError, 5);
        }
    }
    
    //#region DELETE NEW PERIOD
    deletePeriodoNew(e) {
        e.stopPropagation(); // Evita que el evento se propague y active otros manejadores
        const fila = e.target.closest("tr");
        if (!fila) return;
    
        const { page } = this._getTableAndPage();
        const fechaIni = fila.querySelector(".datePickerFechaHabilita").getValue();
        const fechaFin = fila.querySelector(".datePickerFechaDeshabilita").getValue();
    
        if(!fila.hasAttribute("new-period")){
            const mensajeSuccess = `Periodo: ${fechaIni} - ${fechaFin} eliminado correctamente de ${page}.`;
            this.notyf.success(mensajeSuccess, 5);
        }
        fila.remove();
        this.#checkChanges();
    }

    //#region DATEPICK MLTPL EVENT
    async _receiveDatePickerMultipleEvent(e) {
        let fechaDesde = null;

        if(e.detail.error === true){
            this.periodSelected.classList.add("filasErronea");
            return;
        }


        if(this.periodSelected.hasAttribute("new-period")) {
            this.periodSelected.classList.remove("filasErronea");
            return;
        };
        
        const periodo = this.periodosCache.find(
            p => p.PERIODO_ID == this.periodSelected.getAttribute("data-id")
        );

        // Extraer y formatear fecha
        const getFechaFormateada = obj => {
            if (!obj) return '';
            if (typeof obj === 'object' && obj.date) return this.formatFecha(obj.date);
            return this.formatFecha(obj);
        };

        // Obtener valores de los date pickers
        const fechaHabilita = this.periodSelected.querySelector(".datePickerFechaHabilita").getValue();
        const fechaDeshabilita = this.periodSelected.querySelector(".datePickerFechaDeshabilita").getValue();
        if (this.mode === "consultaRegistro") {
            fechaDesde = this.periodSelected.querySelector(".datePickerFechaDesde").getValue();
        }
        // Función para validar rango de fechas dd/mm/yyyy
        const fechasValidas = (f1, f2) => {
            if (!f1 || !f2) return false;
            const d1 = new Date(f1.split('/').reverse().join('-'));
            const d2 = new Date(f2.split('/').reverse().join('-'));
            return d1 < d2;
        };

        let validas = fechasValidas(fechaHabilita, fechaDeshabilita);


        // Si ambas comparaciones son válidas, quitar filasErronea
        if (validas) {
            this.periodSelected.classList.remove("filasErronea");
        }
        // Comprobar si hay cambios respecto a la caché
        let sinCambios =
            getFechaFormateada(periodo.PERIODO_HABILITA) === fechaHabilita &&
            getFechaFormateada(periodo.PERIODO_DESHABILITA) === fechaDeshabilita;
            
            if (this.mode === "consultaRegistro") {
            sinCambios = sinCambios &&
            getFechaFormateada(periodo.PERIODO_DESDE) === fechaDesde;
        }
        
        this.periodSelected.classList.toggle("filasNoGuardadas", !sinCambios);
        if (sinCambios) {
            this.periodSelected.classList.remove("filasNoGuardadas");
        }

        this.#checkChanges();
    }

    //#region CHECK CHANGES
    #checkChanges() {
        const cambios = this.$tableBody.querySelectorAll(".filasNoGuardadas").length > 0;
        this.$btnGuardarTodo.disabled = !cambios;

        // Comprobar si hay filas en la tabla
        const filas = this.$tableBody.querySelectorAll("tr").length > 0;
        if (!filas) {
            this.$btnGuardarTodo.classList.add("disabled", true);
            
            var row = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeaders.length,
                mensaje: " No hay periodos disponibles para " + this.page + " en el año:  " + this.$datePickerYear.getValue(),
            });
            
            var template = document.createElement('template');
            template.innerHTML = row;
            this.$tableBody.appendChild(template.content.cloneNode(true));  
        }

    }

    //#region CHECK VALIDATIONS
    #checkValidations() {
        // Comprobar si hay errores en las filas
        const errorDate = this.$tableBody.querySelectorAll(".filasErronea").length > 0;
        if (errorDate) {
            this.notyf.error("Existen errores en los periodos. Por favor, corríjalos antes de guardar.", 5);
            return false;
        }

        // Comprobar si hay campos vacios
        const fiels = this.$tableBody.querySelectorAll("date-picker");
        let emptyFields = false;
        fiels.forEach(dp => {
            if (dp.getValue() === "" || dp.getValue() === null) {
                emptyFields = true;
            }
        });

        if (emptyFields) {
            this.notyf.error("Existen campos vacíos en los periodos. Por favor, complételos antes de guardar.", 5); 
            return false;
        }

        return true;
    }

    async _receiveDatePickerInputEvent(e) {
        // Si el e.detail es dia/mes/año mandamos a _receiveDatePickerMultipleEvent
        if (/\d{2}\/\d{2}\/\d{4}/.test(e.detail)) {
            this._receiveDatePickerMultipleEvent(e);
            return;
        }

        this.getData(e.detail);
    }

    //#region RESTORE
    restore() {
        this.$btnGuardarTodo.disable = true;
        this.tableManager.deselectSelectedRow();
        this.getData(null);
    }

    restoreEffects() {
        this.$btnGuardarTodo.disable = true;
        this.tableManager.deselectSelectedRow();
        this.periodSelected = null;
        this.$btnAñadirPeriodo.disabled = true;
        this.$datePickerYear.disabled();

        if(this.mode !== "consultaRegistro"){
            // Habilitar select
            this.$selectComponent.changeSelectMode(true);
        }

        this.tableManager.emptyTableBody(false);
    }


    //#region  FORMAT DATE
    // Función para formatear fechas a dd/mm/yyyy
    formatFecha(fecha) {
        if (!fecha) return '';
        const d = new Date(fecha);
        if (isNaN(d)) return fecha; // Si no es una fecha válida, retorna el valor original
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const año = d.getFullYear();
        return `${dia}/${mes}/${año}`;
    }

    //#region RENDER TABLE
    renderTable() {
        
        const list = this.data;

        const filas = [];

        this.tableManager.emptyTableBody();
    
        if (list.length === 0 || !list) {
            var row = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeaders.length,
                mensaje: "No hay periodos disponibles para " + this.page + " en el año:  " + this.$datePickerYear.getValue(),
            });
            this.$tableBody.innerHTML = row;
        }else {
            for (let i = 0; i < list.length; i++) {
                const periodo = list[i];
                // Extraer la fecha si viene como objeto
                function getFecha(obj) {
                    if (!obj) return '';
                    if (typeof obj === 'object' && obj.date) return obj.date;
                    return obj;
                }
            
                let fechaHabilitaFormated = this.formatFecha(getFecha(periodo.PERIODO_HABILITA));
                let fechaDeshabilitaFormated = this.formatFecha(getFecha(periodo.PERIODO_DESHABILITA));
                let fechaDesdeFormated = this.formatFecha(getFecha(periodo.PERIODO_DESDE));
            
                const rowHtml = componentTemplate.rowTemplate.stringFormat({
                    fechaHabilita: fechaHabilitaFormated,
                    fechaDeshabilita: fechaDeshabilitaFormated,
                    fechaDesde: fechaDesdeFormated,
                    acciones: this.BTNDelete
                });

                const template = document.createElement('template');
                template.innerHTML = rowHtml;
                const tr = template.content.firstElementChild;
                tr.setAttribute("data-id", periodo.PERIODO_ID);

                filas.push(tr.outerHTML);
            }

            this.$tableBody.innerHTML = filas.join('');

            if(this.mode !== "consultaRegistro"){
                this.shadowRoot.querySelectorAll('.registroPeriodo').forEach(el => el.remove());
            }

            if(this.mode === "consultaRegistro"){
                this.#addDatePickerListeners();
            }
            this.$deletePeriod.forEach(b => { b.addEventListener('click', this.deletePeriodoExistente.bind(this)); });

            this.$deletePeriod.forEach(b => {
                tippy(b, {
                    flip: true,
                    theme: 'custom-tooltip',
                    content: 'Eliminar periodo',
                    placement: 'auto',
                    trigger: 'mouseenter',
                    maxWidth: '650px',
                });
            });
            
            this.$deleteNewPeriod.forEach(b => {
                tippy(b, {
                    flip: true,
                    theme: 'custom-tooltip',
                    content: 'Eliminar periodo',
                    placement: 'auto',
                    trigger: 'mouseenter',
                    maxWidth: '650px',
                });
            });
            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), null);

            // Poner el ultimo id en el contador de nuevos periodos
            this.contNewPeriod = this.periodosCache.reduce( (maxId, p) => Math.max(maxId, p.PERIODO_ID), 0 ) + 1;
        }
        
        this.$btnAñadirPeriodo.disabled = false;
        this.$btnGuardarTodo.disabled = true;
        
        if(this.mode !== "consultaRegistro"){
            this.$selectComponent.changeSelectMode(false);

        }
        this.$datePickerYear.enabled();
    }

    //#region CLICK ROW
    clickRow(tr) {
        
        // Quitar la clase 'td-SinEstilo' solo de la fila seleccionada
        tr.querySelectorAll("date-picker.td-SinEstilo").forEach(el => el.classList.remove("td-SinEstilo"));
            // Agregar la clase 'td-SinEstilo' a los date-picker de las demás filas
            this.$tableBody.querySelectorAll("tr").forEach(row => {
                if (row !== tr) {
                    row.querySelectorAll("date-picker").forEach(dp => {
                        dp.classList.add("td-SinEstilo");
                    });
                }
            });  
            
        this.periodSelected = tr;
    }

    // Nuevo método para agregar listeners a los date-pickers
    #addDatePickerListeners() {
        const datePickers = this.$tableBody.querySelectorAll('date-picker');
        datePickers.forEach(datePicker => {
            // Remover listener anterior si existe para evitar duplicados
            datePicker.removeEventListener('date-picker-input', this._receiveDatePickerInputEvent.bind(this));
            // Agregar listener
            datePicker.addEventListener('date-picker-input', this._receiveDatePickerInputEvent.bind(this));
        });
    }

    //#region ADD PERIOD
    _AddPeriodo() {

        // Si hay una fila con la clase statusRow se elimina
        const statusRow = this.$tableBody.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        }
        
        // Mostrar botón guardar todo
        this.$btnGuardarTodo.disabled = false;
        // Crear un nuevo periodo con todas las fechas, ponemos hoy para evitar errores en el date picker
        let rowHtml;

        const year = this.$datePickerYear.getValue();
        const fechaHabilita = this.formatFecha(year ? new Date(year, 0, 1) : new Date());
        const fechaDeshabilita = this.formatFecha(year ? new Date(year, 11, 31) : new Date());
        
        const rowData = {
            fechaHabilita,
            fechaDeshabilita,
            acciones: this.BTNDeleteNew
        };
        
        if (this.mode === "consultaRegistro") {
            rowData.fechaDesde = fechaHabilita;
        }
        
        rowHtml = componentTemplate.rowTemplate.stringFormat(rowData);

        const template = document.createElement('template');
        template.innerHTML = rowHtml;
        const tr = template.content.firstElementChild;
        tr.setAttribute("data-id", this.contNewPeriod);
        this.contNewPeriod++;
        tr.setAttribute("new-period", "true");

        // Añadir clase para marcar como no guardada
        tr.classList.add("filasNoGuardadas");
        this.$tableBody.appendChild(tr);

        if(this.mode !== "consultaRegistro"){
            this.shadowRoot.querySelectorAll('.registroPeriodo').forEach(el => el.remove());
        }

        const nuevaFila = this.$tableBody.lastElementChild;
        // Agregar listeners a los date-pickers de la nueva fila
        const datePickersNuevaFila = nuevaFila.querySelectorAll('date-picker');
        datePickersNuevaFila.forEach(datePicker => {
            datePicker.addEventListener('date-picker-input', this._receiveDatePickerInputEvent.bind(this));
        });

        nuevaFila.scrollIntoView({ behavior: "smooth", block: "center" });

        const btnEliminar = nuevaFila.querySelector('.eliminarPeriodoNew');
        if (btnEliminar) {
            btnEliminar.addEventListener('click', this.deletePeriodoNew.bind(this));
        }

        this.tableManager.updateSelectRowCallBackNewRow(nuevaFila);

        this.$divVisibilidadRoles.scrollTop = this.$divVisibilidadRoles.scrollHeight;

        this.tableManager.selectRow(nuevaFila);
        this.periodSelected = nuevaFila;
        tr.querySelectorAll("date-picker").forEach(dp => dp.classList.remove("td-SinEstilo"));


    }

    async _GuardarTodo() {
        // 1. Validaciónes
        if (!this.#checkValidations()) return;

        // 2. Detectar filas con cambios
        const filasNoGuardadas = this.$tableBody.querySelectorAll('.filasNoGuardadas');
        if (!filasNoGuardadas.length) return;

        const { page } = this._getTableAndPage();
        if (!page) return;

        // 3. Normalizar periodos
        const periodosArray = Array.from(filasNoGuardadas).map(fila => {
            const isNew = fila.hasAttribute("new-period");
            return {
                action: isNew ? "new" : "update",
                id: isNew ? null : Number(fila.getAttribute("data-id")), // <-- Cambiado aquí
                fechas: this.mode === "consultaRegistro"
                    ? [
                        this.toSqlDate(fila.querySelector(".datePickerFechaDesde")?.getValue() ?? null),
                        this.toSqlDate(fila.querySelector(".datePickerFechaHabilita")?.getValue() ?? null),
                        this.toSqlDate(fila.querySelector(".datePickerFechaDeshabilita")?.getValue() ?? null)
                    ]
                    : [
                        this.toSqlDate(fila.querySelector(".datePickerFechaHabilita")?.getValue() ?? null),
                        this.toSqlDate(fila.querySelector(".datePickerFechaDeshabilita")?.getValue() ?? null)
                    ]
            };
        });

        const newData = periodosArray.filter(p => p.action === "new");
        const updatedData = periodosArray.filter(p => p.action === "update");

        // 4. Procesar envíos
        let envioOk = true;

        try {
            // Guardar nuevos
            for (const fila of newData) {
                let res;
                if(this.mode === "consultaRegistro"){
                    res = await this.dataManager.saveDataPeriodos(false, fila.fechas);
                    if (res !== true) envioOk = false;
                    continue;
                }else{
                    res = await this.dataManager.saveDataPeriodos(parseInt(this._tipo), fila.fechas);
                }
                if (res !== true) envioOk = false;
            }

            // Actualizar existentes
            for (const fila of updatedData) {
                let res;
                if(this.mode === "consultaRegistro"){
                    res = await this.dataManager.updateDataPeriodos(false, fila.fechas, fila.id);
                    if (res !== true) envioOk = false;
                    continue;
                }else{
                    res = await this.dataManager.updateDataPeriodos(parseInt(this._tipo), fila.fechas, fila.id);
                }
                if (res !== true) envioOk = false;
            }
        } catch (e) {
            envioOk = false;
        }

        // 5. Feedback
        const mensaje = envioOk
            ? `Periodos enviados correctamente para: ${page}`
            : `Error al enviar periodos para: ${page}`;

        envioOk ? this.notyf.success(mensaje, 5) : this.notyf.error(mensaje, 5);

        if (envioOk) {
            this.restore();
        }
    }

     toSqlDate(fecha) {
        // Si ya es un objeto Date, conviértelo a YYYY-MM-DD
        if (fecha instanceof Date) {
            const año = fecha.getFullYear();
            const mes = String(fecha.getMonth() + 1).padStart(2, '0');
            const dia = String(fecha.getDate()).padStart(2, '0');
            return `${año}-${mes}-${dia}`;
        }
        // Si es string tipo DD/MM/YYYY, conviértelo
        if (typeof fecha === 'string' && fecha.includes('/')) {
            const [dia, mes, año] = fecha.split('/');
            return `${año}-${mes}-${dia}`;
        }
        // Si ya está en formato YYYY-MM-DD, lo retorna igual
        return fecha;
    }
}

customElements.define("gestion-periodos", GestionPeriodos);

