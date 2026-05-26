import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './RegistroRetenesTemplate.js?v=20260220_1';
import { RegistroRetenesData } from './RegistroRetenesData.js?v=20260220_1';
import { ModalComponent} from '../RegistroRetenes-Modal/Modal.js?v=20260220_1';
import { Actuaciones } from '../Actuaciones/Actuaciones.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';
import { Export2Documents } from '../Export2Documents/Export2Documents.js?v=20260220_1';


export class RegistroRetenesComponent extends HTMLElementBase {

    dataManager = new RegistroRetenesData();

    edicion = false;
    contNews = 0;
    disponibilidadesCache = [];
    disponibilidadSelected = null;
    BTNDelete = '<button type="button" class="btn botonEspecial eliminarRetenExistente"><img  src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';
    BTNDeleteNew = '<button type="button" class="btn botonEspecial eliminarRetenNew"><img  src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';
    BTNCopy = '<button type="button" class="btn botonEspecial copiarDisponibilidades"><img src="../assets/IMG/iconCopiar.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';


        /**
    *@type {Export2Excel}
    */
   get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
   }

   /**
    *@type {Export2Documents}
    */
   get $export2DocumentsComponent() {
        return document.getElementById("Export2DocumentsSlot");
   }
         /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

        /** @type {ModalComponent} */
    get modal() {
        return this.shadowRoot.querySelector('slot[name="ModalSlot"]').assignedElements()[0];
    }

        /**
     *@type {Actuaciones}
    */
    get $actuacionesComponent() {
        return this.shadowRoot.querySelector('slot[name="actuacionesComponent"]').assignedElements()[0];
    }

    get $tableDisponibilidades() {
        return this.shadowRoot.getElementById("tablaDisponibilidades")
    }
    
    get $tableBodyDisponibilidades() {
        return this.shadowRoot.getElementById("tbodyDisponibilidades")
    }

    get $tableHeadersDisponibilidades() {
        return this.$tableDisponibilidades.getElementsByTagName('th')
    }

    get $abrirBuscadorBtn() {
        return this.shadowRoot.getElementById("abrirBuscadorBtn")
    }

    get $botonRegistrarRetenes() {
        return this.shadowRoot.getElementById("botonRegistrarRetenes")
    }

    get $loadingOverlay(){
       return this.shadowRoot.getElementById('loadingOverlay')
    }

    get $periodo() {
        return this.shadowRoot.getElementById("periodo")
    }

    get $containerActuaciones() {
        return this.shadowRoot.querySelector('.containerActuaciones');
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();

        this.$botonRegistrarRetenes.addEventListener("click", () => {
            this.#saveChanges();
        });
    }

    connectedCallback() {
        // Peticion seleccionada en el modal
        this.addEventListener('peticion-selected', this.handlePeticionSelected.bind(this));
        this.addEventListener('actuacion-created', this.handleActuacionCreated.bind(this));
        this.addEventListener('actuacion-updated', this.handleActuacionUpdated.bind(this));
        this.addEventListener('actuaciones-check', this.handleRemoveNoSaved.bind(this));
        // Cambio de horas en las actuaciones
        this.addEventListener('horas-update', this.handleHorasUpdate.bind(this));

        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
        document.addEventListener('export-to-document', this._receiveExportToDocumentEvent.bind(this));

    }

    _receiveExportToExcelEvent(e) {

        const dataDisponibilidades = this.tableManager.getDataVisibleFromTable();
        let dataActuaciones = this.$actuacionesComponent.getDataVisibleFromTable();

        // Crear un mapa de orden por DISPONIBILIDAD_COD
        const ordenRetcod = dataDisponibilidades.map((d, index) => ({ retcod: d['disponibilidadcod'], index }));
        const ordenMap = new Map(ordenRetcod.map(item => [item.retcod, item.index]));

        // Ordenar las actuaciones según el orden de disponibilidades
        dataActuaciones = dataActuaciones.sort((a, b) => {
            const indexA = ordenMap.get(a['disponibilidadcodigo']);
            const indexB = ordenMap.get(b['disponibilidadcodigo']);
            return (indexA !== undefined ? indexA : Infinity) - (indexB !== undefined ? indexB : Infinity);
        });

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        // Añadir hoja de Células
        this.$export2ExcelComponent.addWorksheet('Disponibilidades');
        // Cogemos los headers de la última fila del thead (títulos reales)
        let headerRow = this.$tableDisponibilidades.tHead.rows[this.$tableDisponibilidades.tHead.rows.length - 1];
        let headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        let headersDisponibilidades = headerCells.map(th => th.innerText.trim());

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        let columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());      
        
        // En dataDisponibilidades, los RETÉN PUNTUAL que sean false ponemos "NO" y los que sean true ponemos "SI", y los que sean null o undefined ponemos "NO"
        dataDisponibilidades.forEach(row => {
            if (row['RETÉN PUNTUAL'] === true || row['RETÉN PUNTUAL'] === 'true') {
                row['RETÉN PUNTUAL'] = 'Si';
            } else {
                row['RETÉN PUNTUAL'] = 'No';
            }
        });

        this.$export2ExcelComponent.addRowToWorksheet('Disponibilidades', headersDisponibilidades);
        this.$export2ExcelComponent.createExcelRows('Disponibilidades', headersDisponibilidades, dataDisponibilidades, columnTypes);
        
        // Aplicar formato según el tipo de columna
        columnTypes.forEach((type, idx) => {
        if (type === 'date') {
            this.$export2ExcelComponent.changeColumnType('Disponibilidades', idx + 1, 'dd/mm/yyyy');
        } else if (type === 'numeric') {
            this.$export2ExcelComponent.changeColumnType('Disponibilidades', idx + 1, '#,##0.00');
        }
        });

        this.$export2ExcelComponent.addWorksheet('Actuaciones');
        let { headers: headersActuaciones, columnTypes: columnTypesActuaciones } = this.$actuacionesComponent.getHeadersAndTypesForExcel();
        this.$export2ExcelComponent.addRowToWorksheet('Actuaciones', headersActuaciones);
        this.$export2ExcelComponent.createExcelRows('Actuaciones', headersActuaciones, dataActuaciones, columnTypesActuaciones);

        columnTypesActuaciones.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Actuaciones', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Actuaciones', idx + 1, '#,##0.00');
            }
        });

        // Exportar el archivo Excel
        this.$export2ExcelComponent.write('Registro de Retenes.xlsx');
    }

    _receiveExportToDocumentEvent(e) {
        const filePath = "../assets/Documents/Manual de Usuario - Registro de Retenes.pdf";
        this.$export2DocumentsComponent.setFilePath(filePath); // Establecer la ruta del archivo en el componente de exportación a documentos
    }

    //#region SAVE DATA
    async #saveChanges() {

        // Checkeo de campos vacios en actuaciones
        let EmptyFields = await this.$actuacionesComponent.checkEmptyFields();
        
        if(EmptyFields){
            this.notyf.error('Hay actuaciones con campos vacíos. Por favor, rellenelos antes de guardar.');
            return;
        }
        let duplicateDate = await this.checkDuplicateDates();

        if(duplicateDate.value){
            this.notyf.error(`La fecha ${duplicateDate.fechas} esta duplicada.`);
            return;
        }

        const disponibilidadesLinesNoSaved = this.$tableBodyDisponibilidades.querySelectorAll('.filasNoGuardadas');
        const actuacionesLinesNoSaved = await this.$actuacionesComponent.getLinesNoSaved();
    
        if (disponibilidadesLinesNoSaved.length === 0 && actuacionesLinesNoSaved.length === 0) return;
    
        const disponibilidadesArray = Array.from(disponibilidadesLinesNoSaved).map(row => ({
            fecha: row.querySelector('td[name="fecha"]')?.innerText,
            peticionCod: row.getAttribute('peticionCod'),
            titulo: row.querySelector('td[name="titulo"]')?.innerText,
            update: row.getAttribute('update') || null,
            newRow: row.getAttribute('newRow') || null,
            disponibilidadCod: row.getAttribute('disponibilidadCod') || null
        }));
    
        const newData = disponibilidadesArray.filter(item => item.newRow);
        const updatedData = disponibilidadesArray.filter(item => item.update);
    
        let mensajeDisp = '';
        let mensajeAct = '';
        let newCodes = [];
        let resultadoDisp = true;
        let resultadoAct = true;
        this._loadingOverlay(true);

        // Guardar disponibilidades
        if (newData.length || updatedData.length) {
            let envioDisponibilidades = true;
            if (newData.length) {
                envioDisponibilidades = await this.dataManager.saveDataDisponibilidades(newData);
                newCodes = envioDisponibilidades.data;
            }
            if (updatedData.length) {
                envioDisponibilidades = envioDisponibilidades && await this.dataManager.updateDataDisponibilidades(updatedData);
            }
            mensajeDisp = envioDisponibilidades ? 'Disponibilidades enviadas correctamente' : 'Error al enviar disponibilidades';
            resultadoDisp = envioDisponibilidades;
        }
    
        // Guardar actuaciones
        if (actuacionesLinesNoSaved === true) {
            let envioActuaciones = await this.$actuacionesComponent.enviarActuaciones(newCodes);
            mensajeAct = envioActuaciones ? 'Actuaciones enviadas correctamente' : 'Error al enviar actuaciones';
            resultadoAct = envioActuaciones;
        }
    
        let mensaje = mensajeDisp + '<br>' + mensajeAct;
    
            if (resultadoDisp || resultadoAct) {
                this.#restore();
                this.$actuacionesComponent.restore();
            }

            if(resultadoDisp && resultadoAct) {
                this.notyf.success(mensaje);
            } else {
                this.notyf.error(mensaje);
            }
        this._loadingOverlay(false);

    }

    _loadingOverlay(e) {
        if(e.detail === true || e === true){
            this.$loadingOverlay.style.visibility = 'visible' 
        }else{
            this.$loadingOverlay.style.visibility = 'hidden';
        }
    }

    async checkDuplicateDates(){
        // Obtener todas las fechas de la tabla
        const fechasExistentes = Array.from(
            this.$tableBodyDisponibilidades.querySelectorAll('tr td[name="fecha"]')
        ).map(td => td.innerText.trim());
        
        // Buscar duplicados
        const fechasDuplicadas = fechasExistentes.filter((fecha, idx, arr) => arr.indexOf(fecha) !== idx);
        // Comprobar
        if (fechasDuplicadas.length > 0) {
            return {
                fechas: fechasDuplicadas[0],
                value: true
            };
        }
        return {
            value: false
        };
    }

    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.$tableDisponibilidades);
        this.notyf = new NotyfService();

        this.getData();

        this.$abrirBuscadorBtn.addEventListener("click", () => {
            this.edicion = false;
            this.modal.openSearchModal(false);
        });

        // AddEventlistener doble click en fila
        this.$tableBodyDisponibilidades.addEventListener("dblclick", (event) => {
            const row = event.target.closest("tr");
            if (row) {
                this.openEditModal(event);
            }
        });

        // Evento de copiar disponibilidades cuando se clica el boton
        this.$tableBodyDisponibilidades.addEventListener("click", (event) => {
            const button = event.target.closest(".copiarDisponibilidades");
            if (button) {
                this.copyDisponibilidad(event);
            }
        });

        this.$tableBodyDisponibilidades.addEventListener("click", (event) => {
            event.stopPropagation(); // Evita que el evento se propague y active otros manejadores
            const button = event.target.closest(".eliminarRetenExistente");
            if (button) {
                this.deleteDisponibilidadExistente(event);
            }
        });

        this.$tableBodyDisponibilidades.addEventListener("click", (event) => {
            const button = event.target.closest(".eliminarRetenNew");
            if (button) {
                const row = event.target.closest("tr");
                if (!row) return;

                // Comprobar si hay actuaciones asociadas
                const code = row.getAttribute('disponibilidadCod');
                let count = this.$actuacionesComponent.getActuacionesCount(code);

                let fecha = row.querySelector('td[name="fecha"]').innerText;

                if(count > 0) {
                    this.notyf.error('No se puede eliminar la disponibilidad con fecha: ' + fecha + ' porque tiene actuaciones asociadas');
                    return;
                }else{
                    // Eliminar la fila del DOM
                    this.notyf.success('Disponibilidad con fecha: ' + fecha + ' eliminada correctamente');
                    row.remove();
                    this.$actuacionesComponent.hideComponent();
                    this.tableManager.deselectSelectedRow();
                    this.#checkFilasNoGuardadas(true);
                    this.#checkLineExist();
                }
            }
        });
    }


    //#region GET DATA
    async getData() {

        // Vaciar la tabla
        this.tableManager.emptyTableBody();

        // Vaciar la tabla antes de llenarla
        var row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: this.$tableHeadersDisponibilidades.length,
            mensaje: "Obteniendo Disponibilidades",
        });
                
        var template = document.createElement('template');
        template.innerHTML = row;
        var tr = template.content.cloneNode(true);
        this.$tableBodyDisponibilidades.appendChild(tr);

        const [respuestaFechas] = await Promise.all([
            this.dataManager.obtenerFechasServidor()
        ]);

        
        if(respuestaFechas.data === 5){
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage('El periodo no esta habilitado. No se pueden registrar retenes en este momento.');
            this.$abrirBuscadorBtn.disabled = true;
            this.$abrirBuscadorBtn.classList.add('abrirBuscadorDisabled');
            this.$periodo.innerText = 'Periodo: No habilitado';
            return;
        }
        

        // Obtener las peticiones
        const [respuestaPeticiones] = await Promise.all([
            this.dataManager.obtenerPeticiones()
        ]);

        // Obtener las disponibilidades
        const [respuestaDisponibilidades] = await Promise.all([
            this.dataManager.obtenerDisponibilidades()
        ]);

        const [respuestaActuaciones] = await Promise.all([
            this.$actuacionesComponent.loadData(null, null)
        ]);

        this.$periodo.innerText = 'Periodo: ' + respuestaDisponibilidades.data[1] ; // Asignar el valor al input de periodo
        this.$abrirBuscadorBtn.classList.remove('abrirBuscadorDisabled');
        this.loadData(respuestaDisponibilidades.data[0]);
        this.modal.loadData(respuestaPeticiones.data, respuestaFechas.data);
    }

    //#region CUSTOM EVENTS
    handlePeticionSelected(event) {
        const peticion = event.detail;
        // Si hay fila seleccionada
        if (this.disponibilidadSelected && this.edicion === true) {
            // Actualizar la fila existente
            this.updateData(peticion);
        } else {
            // addRow
            this.addRow(peticion);
        }
    }

    handleActuacionCreated(event) {
        const code = event.detail;

        // A la fila con codigo de disponibilidad de code, le ponemos la flasNoGuardadas
        const fila = this.$tableBodyDisponibilidades.querySelector(`tr[disponibilidadCod="${code}"]`);
        if (fila) {
            fila.classList.add('filasNoGuardadas');
        }

        // Significa que se ha creado una nueva actuación, por lo tanto mostramos el boton guardar
        this.$botonRegistrarRetenes.classList.remove('btnOculto');
    }

    handleActuacionUpdated(event){
        const cambio = event.detail.hayFilasCambiadas;
        const disponibilidad = event.detail.disponibilidadCodigo;
        const hayFilasNoGuardadas = event.detail.hayFilasNoGuardadas;

        // A la fila con codigo de disponibilidad de code, le ponemos o quitamos la flasNoGuardadas
        const fila = this.$tableBodyDisponibilidades.querySelector(`tr[disponibilidadCod="${disponibilidad}"]`);
        // Si la fila existe y no tiene el atributo update (no es una fila editada) le ponemos o quitamos la clase filasNoGuardadas
        if (fila && !fila.hasAttribute('update')) {
            fila.classList.toggle('filasNoGuardadas', !!cambio);
        }
        
        if (cambio || hayFilasNoGuardadas) {
            this.$botonRegistrarRetenes.classList.remove('btnOculto');
        } else {
            this.#checkFilasNoGuardadas();  
        }
    }

    handleRemoveNoSaved(event){
        const disponibilidadCodigo = event.detail.disponibilidadCodigo;

        // Si la fila con el mismo codigo tiene el atributo newRow, hacemos return
        if(this.disponibilidadSelected && this.disponibilidadSelected.hasAttribute('newRow') && this.disponibilidadSelected.getAttribute('disponibilidadCod') == disponibilidadCodigo){
            return;
        }

        if(!this.disponibilidadSelected.hasAttribute('update') && this.disponibilidadSelected.getAttribute('disponibilidadCod') == disponibilidadCodigo){
            this.disponibilidadSelected.classList.remove('filasNoGuardadas');
        }

        // Actualizar el estado del botón de guardar
        this.#checkFilasNoGuardadas();
    }

    handleHorasUpdate(event) {
        let horas = event.detail;
        if (!isNaN(horas)) { horas = Number(horas).toFixed(2); }
        // Actualizar la UI o realizar acciones con las horas recibidas
        this.disponibilidadSelected.querySelector('td[name="horasactuacion"]').textContent = horas;
    }

    getRetenPuntualSwitchHtml(valor) {
        const checked = valor === 1 ? 'checked' : '';
        const value = valor === 1 ? 'true' : 'false';
        return `<div class="form-check form-switch divRetenPuntual" disabled id="divRetenPuntual">
                    <input class="form-check-input btnRetenPuntual" disabled type="checkbox" role="switch" name="btnRetenPuntual" value="${value}" ${checked}>
                </div>`;
    }
    //#region ADD ROW
    addRow(peticion) {

        // Si hay una fila con clase statusRow, la eliminamos
        const statusRow = this.$tableBodyDisponibilidades.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        }

        const rowHtml = componentTemplate.rowTemplateDisponibilidades.stringFormat({
            fecha: peticion.fecha,
            modulo: peticion['modulo'],
            tipopeticion: peticion['tipopeticion'],
            retenpuntual: this.getRetenPuntualSwitchHtml(peticion['retenpuntual']),
            peticion: peticion['peticion'],
            titulo: peticion['titulo'],
            horasactuacion: '0.00',
            acciones: this.BTNCopy + ' ' + this.BTNDeleteNew
        });

        const template = document.createElement('template');
        template.innerHTML = rowHtml.trim();

        // A la fila le ponemos la clase filasNoGuardadas
        const tr = template.content.querySelector('tr');
        if (tr) {
            tr.setAttribute('disponibilidadCod', 'N'+this.contNews);
            this.contNews++;
            tr.setAttribute('peticionCod', peticion['peticionCod']);
            tr.setAttribute('newRow', true);
            tr.classList.add('filasNoGuardadas');
        }

        this.$tableBodyDisponibilidades.appendChild(template.content);

        this.tableManager.deselectSelectedRow();

        const nuevaFila = this.$tableBodyDisponibilidades.lastElementChild;
        nuevaFila.scrollIntoView({ behavior: "smooth", block: "center" });

        this.tableManager.updateSelectRowCallBackNewRow(nuevaFila);
        this.shadowRoot.getElementById('divtablaDisponibilidades')?.focus({ preventScroll: true });

        // Mostrar el botón de guardar
        this.$botonRegistrarRetenes.classList.remove('btnOculto');

        this.initTippyButtons();
    }

    //#region RESTORE
    #restore() {
        this.edicion = false;
        this.$containerActuaciones.classList.add('d-none');
        const disponibilidadesLinesNoSaved = this.$tableBodyDisponibilidades.querySelectorAll('.filasNoGuardadas');
        // Quitamos el indicador de filas no guardadas
        disponibilidadesLinesNoSaved.forEach(row => {
            row.classList.remove('filasNoGuardadas');
        });
        // Quitamos el indicador de fila resaltada
        this.tableManager.deselectSelectedRow();
        // Ocultamos el boton de guardar
        this.$botonRegistrarRetenes.classList.add('btnOculto');
        this.tableManager.resetSortFilter(0);
        this.getData();
        this.disponibilidadSelected = null;
    }
    //#region CHECK FILAS
    #checkFilasNoGuardadas(value) {
        // Verifica si hay filas no guardadas y realiza alguna acción si es necesario
        const filasNoGuardadas = this.$tableBodyDisponibilidades.querySelectorAll('.filasNoGuardadas');

        // Si hay filas no guardadas, habilitar el botón de registrar
        if (filasNoGuardadas.length > 0) {
            this.$botonRegistrarRetenes.classList.remove('btnOculto');

            if(value === true){
                this.tableManager.deselectSelectedRow();
            }
        } else {
            this.$botonRegistrarRetenes.classList.add('btnOculto');
        }

    }

    #checkLineExist() {

        if (this.$tableBodyDisponibilidades.children.length === 0) {
            const template = document.createElement('template');
            template.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeadersDisponibilidades.length,
                mensaje: "No hay disponibilidades disponibles",
            });
            this.$tableBodyDisponibilidades.appendChild(template.content);
        }
    }

    //#region UPDATE LINE CHECK
    updateData(peticion) {
        // Si no hay fila seleccionada, salir
        if (!this.disponibilidadSelected) return;
    
        // Obtener el código de disponibilidad de la fila seleccionada
        const disponibilidadCod = parseInt(this.disponibilidadSelected.getAttribute('disponibilidadCod'));
    
        // Buscar en el cache la disponibilidad correspondiente
        const disponibilidadCache = this.disponibilidadesCache.find(
            item => item['DISPONIBILIDAD_COD'] === disponibilidadCod
        );
    
        // Si no existe en el cache, simplemente actualiza la fila
        if (!disponibilidadCache) {
            this.updateRow(peticion);
            return;
        }
    
        // Definir los campos a comparar entre cache y petición
        const campos = [
            ['FECHA_DISPONIBILIDAD', 'fecha'],
            ['PETICION_COD', 'peticionCod'],
            ['TITULO', 'titulo']
        ];
    
        const peticionValues = [
            {
                ['fecha']: peticion['fecha'],
                ['peticionCod']: parseInt(peticion['peticionCod']),
                ['titulo']: peticion['titulo']
            }
        ]

        // Verificar si hay algún cambio en los campos
        const hayCambios = campos.some(
            ([cacheKey, peticionKey]) => {
                return disponibilidadCache[cacheKey] !== peticionValues[0][peticionKey];
            }
        );
    
        // Si hay cambios, actualizar la fila
        if (hayCambios) {
            this.updateRow(peticion, true);
            this.disponibilidadSelected.setAttribute('update', true);
        } else {
            this.updateRow(peticion, false);
            this.disponibilidadSelected.classList.remove('filasNoGuardadas');
            this.disponibilidadSelected.removeAttribute('update');
        }

        this.#checkFilasNoGuardadas();

    }
    //#region SAVE ROW
    updateRow(peticion, updated) {
        // Si no hay fila seleccionada, salir
        if (!this.disponibilidadSelected) return;
        // Obtener las celdas de la fila seleccionada
        const cells = this.disponibilidadSelected.querySelectorAll("td");
        // Si la fila no tiene suficientes celdas, salir
        if (cells.length < 6) return;
        
        // Array con los valores a actualizar en cada celda
        const valores = [
            peticion['fecha'],
            peticion['modulo'],
            peticion['tipopeticion'],
            this.getRetenPuntualSwitchHtml(peticion['retenpuntual']), // HTML para el switch
            peticion['peticion'],
            peticion['titulo'],
            '0.00'
        ];
    
        // Actualizar cada celda con el valor correspondiente
        valores.forEach((valor, i) => {
            // La celda 3 contiene HTML, el resto solo texto
            if (i === 3) {
                cells[i].innerHTML = valor;
            } else {
                cells[i].textContent = valor;
            }
        });

        this.disponibilidadSelected.setAttribute('peticionCod', peticion['peticionCod']);
        if (updated) {
            this.disponibilidadSelected.classList.add('filasNoGuardadas');
        }
    }

    //#region OPEN MODAL
    openEditModal(event) {
        this.edicion = true;
        // Cogemos los datos de la fila clicada
        const row = event?.target?.closest("tr");
        if (!row) return;
    
        // Ejemplo: obtener los valores de las celdas
        const cells = row.querySelectorAll("td");
        const datosFila = {
            fecha: cells[0]?.textContent,
            modulo: cells[1]?.textContent,
            tipopeticion: cells[2]?.textContent,
            retenpuntual: cells[3]?.textContent,
            peticion: cells[4]?.textContent,
            titulo: cells[5]?.textContent,
            horasactuacion: cells[6]?.textContent,
            disponibilidadCod: row.getAttribute('disponibilidadCod'),
            peticionCod: row.getAttribute('peticionCod')
        };
        // Puedes pasar estos datos al modal si lo necesitas
        this.modal.openEditModal(datosFila);
    }
    //#region LOAD DATA
    loadData(disponibilidades) {

        this.disponibilidadesCache = disponibilidades;
    
        this.tableManager.emptyTableBody();
    
        if (disponibilidades.length > 0) {
            disponibilidades.forEach(disponibilidad => {
                let horasActuaciones = disponibilidad['HORAS_ACTUACION'];
                if (!/^\d/.test(horasActuaciones)) {
                    horasActuaciones = '0' + horasActuaciones;
                }

                // Generar la fila usando el template
                const rowHtml = componentTemplate.rowTemplateDisponibilidades.stringFormat({
                    fecha: disponibilidad['FECHA_DISPONIBILIDAD'],
                    modulo: disponibilidad['MODULO_DESC'],
                    tipopeticion: disponibilidad['TIPO_SEM_FES'],
                    retenpuntual: this.getRetenPuntualSwitchHtml(disponibilidad['PUNTUAL_ANUAL']),
                    peticion: disponibilidad['CODIGO_DISPONIBILIDAD'],
                    titulo: disponibilidad['TITULO'],
                    horasactuacion: horasActuaciones,
                    acciones: this.BTNCopy + ' ' + this.BTNDelete
                });

                // Crear el elemento y agregar el atributo dispCod al tr
                const template = document.createElement('template');
                template.innerHTML = rowHtml.trim();
                const tr = template.content.querySelector('tr');
                if (tr) {
                    tr.setAttribute('disponibilidadCod', disponibilidad['DISPONIBILIDAD_COD']);
                    tr.setAttribute('peticionCod', disponibilidad['PETICION_COD']);
                }
                this.$tableBodyDisponibilidades.appendChild(template.content);

                this.initTippyButtons();
            });
        } else {
            const template = document.createElement('template');
            template.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeadersDisponibilidades.length,
                mensaje: "No hay disponibilidades disponibles",
            });
            this.$tableBodyDisponibilidades.appendChild(template.content);
        }

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this) );
        this.$containerActuaciones.classList.remove('d-none');
    }

    //#region CLICK ROW
    clickRow(peticionTr) {
        this.disponibilidadSelected = peticionTr;
        // Coger el codigo de disponibilidad
        const disponibilidadCod = peticionTr.getAttribute('disponibilidadCod');
        this.$actuacionesComponent.filtrarPorDisponibilidad(disponibilidadCod);
    }

    //#region COPY ROW
    copyDisponibilidad(event) {
        this.tableManager.deselectSelectedRow();
        const row = event.target.closest("tr");
        if (!row) return;
        const nuevaFila = row.cloneNode(true);
    
        // Modificamos el atributo disponibilidadCod
        nuevaFila.setAttribute('disponibilidadCod', this.contNews);
        this.contNews++;
    
        // Cambiamos el botón de eliminar por BTNDeleteNew
        const accionesCell = nuevaFila.querySelector('td[name="acciones"]');
        if (accionesCell) {
            accionesCell.innerHTML = this.BTNCopy + ' ' + this.BTNDeleteNew;
        }
    
        nuevaFila.classList.add('filasNoGuardadas');
        this.$tableBodyDisponibilidades.appendChild(nuevaFila);

        nuevaFila.setAttribute('newRow', true);
    
        let fecha = row.querySelector('td[name="fecha"]').innerText;
        this.notyf.success('Disponibilidad con fecha: ' + fecha + ' copiada correctamente');
    
        nuevaFila.focus({ preventScroll: true });
        this.tableManager.updateSelectRowCallBackNewRow(nuevaFila);
        this.$botonRegistrarRetenes.classList.remove('btnOculto');

        this.initTippyButtons();
    }

    //#region DELETE ROW  
    async deleteDisponibilidadExistente(event){
        event.stopPropagation(); // Evita que el evento se propague y active otros manejadores
        const row = event.target.closest("tr");
        if (!row) return;

        const code = row.getAttribute('disponibilidadCod');
        let count = this.$actuacionesComponent.getActuacionesCount(code)
        const fecha = row.querySelector('td[name="fecha"]').innerText;

        if(count === 0) {
            // Si no hay actuaciones, eliminar la fila
            this.$actuacionesComponent.hideComponent();
            row.remove();
            await this.dataManager.deleteDisponibilidad(row.getAttribute('disponibilidadCod'));
            this.notyf.success('Disponibilidad con fecha: ' + fecha + ' eliminada correctamente');
            this.#checkFilasNoGuardadas(true);
            this.tableManager.deselectSelectedRow();
            this.#checkLineExist();
        } else {
            // Mensaje de advertencia
            this.notyf.error('No se puede eliminar la disponibilidad con fecha: ' + fecha + ' porque tiene actuaciones asociadas');
        }
    }

    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const copyBtns = this.shadowRoot.querySelectorAll('.copiarDisponibilidades');
        const deleteBtns = this.shadowRoot.querySelectorAll('.eliminarRetenExistente');
        [...copyBtns, ...deleteBtns].forEach(btn => {
            tippy(btn, {
                    flip: true,
                    theme: 'custom-tooltip',
                    content: btn.classList.contains('copiarDisponibilidades') ? 'Copiar Disponibilidad' : 'Eliminar Disponibilidad',
                    placement: 'auto',
                    trigger: 'mouseenter',
                    maxWidth: '650px',
            });
        });
    }
    
}

customElements.define("registro-retenes-component", RegistroRetenesComponent);
