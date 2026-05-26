import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './ValidacionRetenesTemplates.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { ValidacionRetenesData } from './ValidacionRetenesData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { Actuaciones } from '../Actuaciones/Actuaciones.js?v=20260220_1';
import { SearchFilter } from '../SearchFilter/SearchFilter.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';

export class ValidacionRetenes extends HTMLElementBase {

  // #region Class variables:

  botoneraPorValidar = `
              <button class="btn btn-secondary btnValidar btnValidarSimple disabled">
                  <span class="text"><i class="fa fa-check" aria-hidden="true"></i></span>
                  <div class="spinner" id="spinnerValidarSimple"></div>
              </button>
              <button class="btn btn-secondary btnValidar btnRechazar">
                  <span class="text"><i class="fa fa-times" aria-hidden="true"></i></span>
                  <div class="spinner" id="spinnerRechazarSimple"></div>
              </button>
          `;

  botoneraValidados = `
              <button class="btn btn-secondary btnValidar btnDesvalidar">
                  <span class="text"><i class="fa fa-rotate-left" aria-hidden="true"></i></span>
                  <div class="spinner" id="spinnerDesvalidarSimple"></div>
              </button>
          `;

  botoneraRechazados = `
              <button class="btn btn-secondary btnValidar btnDesrechazar">
                  <span class="text"><i class="fa fa-rotate-left" aria-hidden="true"></i></span>
                  <div class="spinner" id="spinnerDesRechazarSimple"></div>
              </button>
          `;


  dataManager = new ValidacionRetenesData();


    /**
    * @type {MySelect}
    */
    get $selectComponent() {
        return this.shadowRoot.querySelector('slot[name="selectComponent"]').assignedElements()[0];
    }

  /** @type {TableManager} */
  tableManager;

  
    /** @type {NotyfService} */
    notyf = new NotyfService();

  // #endregion

  // #region Getters and setters for attributes:

  get loading() {
    return this.getAttribute("loading");
  }
  set loading(v) {
    this.setAttribute("loading", v);
  }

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

  // #endregion

  // #region Properties to store references to DOM elements in the component's template:

  /**
  *@type {Actuaciones}
   */
  get $actuacionesComponent() {
    return this.shadowRoot.querySelector('slot[name="actuacionesComponent"]').assignedElements()[0];
  }

  /**
  *@type {SearchFilter}
   */
  get $searchFilter() {
    return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
  }

  /**
  *@type {DatePickerMultiple}
   */
  get $datePickerMultiple() {
    return this.shadowRoot.querySelector('slot[name="datePickerMultipleComponent"]').assignedElements()[0];
  }

  /**
  *@type {Export2Excel}
   */
  get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
  }

  get $table() {
    return this.shadowRoot.getElementById("tablaValidacionDisponibilidades0")
  }

  get $tableBody() {
    return this.shadowRoot.getElementById("tbodyValidacionDisponibilidades0")
  }

  get $tableHeaders() {
    return this.$table.getElementsByTagName('th')
  }

  get $validateButtons() {
    return this.shadowRoot.querySelectorAll('.btnValidarSimple')
  }

  get $botonValidarTodo() {
    return this.shadowRoot.getElementById('botonRegistrarRetenes')
  }

  get $rechazarButtons(){
    return this.shadowRoot.querySelectorAll('.btnRechazar');
  }

  get $desvalidarButtons(){
    return this.shadowRoot.querySelectorAll('.btnDesvalidar');
  }

  get $desrechazarButtons(){
    return this.shadowRoot.querySelectorAll('.btnDesrechazar');
  }

  get $labelRegistrosAValidar() {
    return this.shadowRoot.getElementById("labelRegistrosAValidar")
  }

  get checkboxRetenPuntual() {
    return this.shadowRoot.querySelector('.btnRetenPuntual');
  }

  // #endregion

  // #region HTMLElement:

  // The observedAttributes array 
    static get observedAttributes() { 
        return ["visible", "mode"]; // 
    }


  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
  }

  async connectedCallback() {
    //Solamente se actualizan los datos en el arranque si el componente está visible

      if(this.mode !== "consultaRetenes") {
        document.addEventListener('cambioVista', this._cambioModo.bind(this));
        await this.$selectComponent.setValue(this.mode);
        this.$selectComponent.changeSelectMode(true);
      }


      if (this.mode === "Por Validar") {
        if( this.$rol !== '1') {
          this.$botonValidarTodo.classList.add('disabled');
        }
        await this.loadData();
      } else if (this.mode === "Validados" || this.mode === "Rechazados" || this.mode === "consultaRetenes") {
        var fechaInicio = this.$datePickerMultiple.getFromValue();
        var fechaFin = this.$datePickerMultiple.getToValue();
        await this.loadData(fechaInicio, fechaFin);
      }

      document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

      // document.addEventListener('cambioVistaRetenesConsulta', this._receiveCambioVistaRetenesConsulta.bind(this));
  }

    _cambioModo(event) {
        let type = event.detail.data;
        // Cambiar el atributo en lugar de la propiedad
        this.setAttribute('mode', type);
        this.$selectComponent.changeSelectMode(true);
    }

    attributeChangedCallback(attrName, oldVal, newVal) {
        super.attributeChangedCallback(attrName, oldVal, newVal);
        // Manejar el cambio del atributo mode
        this.dataset.mode = newVal;

        if(this.mode === "Por Validar") {
            this.loadData();
        } else {
            var fechaInicio = this.$datePickerMultiple.getFromValue();
            var fechaFin = this.$datePickerMultiple.getToValue();
            this.loadData(fechaInicio, fechaFin);
        }        
    }

  adoptedCallback() {
  }

  disconnectedCallback() {
    this.remove();
  }

  // #endregion

  // #region Event Handlers:
//#region CLICK VALIDAR
  async _clickButtonValidar(e) {
      e.stopPropagation();
  
      var button = e.target.closest('button');
      button.disabled = true;

      // Deshabilitar el boton de rechazar
      var rechazarButton = button.closest('tr').querySelector('.btnRechazar');

      if (rechazarButton) {
        rechazarButton.disabled = true;
      }
  
      // Mostrar el spinner solo en este botón
      let spinner = button.querySelector('.spinner');
      if (spinner) spinner.style.display = 'inline-block';
  
      button.classList.add('loading');
  
      var row = button.closest('tr');
      var codigoDisponibilidad = row.getAttribute('disponibilidad');
      let disponibilidad = [{ codigoDisponibilidad: codigoDisponibilidad }];
  
      try {
        await this.validarDisponibilidades(disponibilidad, row);
      } finally {
        button.disabled = false;
      }

      // Restaurar el estado del botón
      if (rechazarButton) {
        rechazarButton.disabled = false; // Habilita el botón de rechazar
      }
  
      button.classList.remove('loading');
      if (spinner) spinner.style.display = 'none';
  }

  //#region CLICK VALIDAR TODO
  async _clickButtonValidarTodo(e) {

    //var button = e.target;
    var button = e.target.closest('button');
    
    button.disabled = true;
    button.classList.add('loading'); // Agrega la clase para mostrar el spinner
    button.classList.add('spinnerVisible'); // Muestra el spinner

    this.$validateButtons.forEach(btn => btn.disabled = true);
    this.$rechazarButtons.forEach(btn => btn.disabled = true);

    if (this.tableManager.$tableRowsVisible.length > 0) {
      var codigos = [];
      [...this.tableManager.$tableRowsVisible].forEach(tr => {
        let codigoDisponibilidad = tr.getAttribute('disponibilidad');
        codigos.push({
          codigoDisponibilidad: codigoDisponibilidad
        });
      });

      await this.validarDisponibilidades(codigos);
    }

    this.$validateButtons.forEach(btn => btn.disabled = false);
    this.$rechazarButtons.forEach(btn => btn.disabled = false);

    // Restaurar el estado del botón
    button.disabled = false; // Habilita el botón
    button.classList.remove('spinnerVisible'); // Oculta el spinner
    button.classList.remove('loading'); // Elimina la clase para ocultar el spinner
  }

  //#region CLICK RECHAZAR
  async _clickButtonRechazar(e) {
      e.stopPropagation(); // Evita que el evento suba por el DOM
      var button = e.target.closest('button');
      button.disabled = true;

      // Deshabilitar el botón de validar
      var validarButton = button.closest('tr').querySelector('.btnValidarSimple');

      if (validarButton) {
        validarButton.disabled = true;
      }
  
      // Mostrar el spinner solo en este botón
      let spinner = button.querySelector('.spinner');
      if (spinner) spinner.style.display = 'inline-block';
  
      button.classList.add('loading');
  
      var row = button.closest('tr');
      var codigoDisponibilidad = row.getAttribute('disponibilidad');
      let disponibilidad = [{ codigoDisponibilidad: codigoDisponibilidad }];
  
      try {
        await this.rechazarDisponibilidades(disponibilidad, row);
      } finally {
        button.disabled = false;
        // Ocultar la tabla de actuaciones si se rechaza una disponibilidad
        this.$actuacionesComponent.hideComponent();
      }

      // Restaurar el estado del botón
      if (validarButton) {
        validarButton.disabled = false; // Habilita el botón de validar
      }
  
      button.classList.remove('loading');
      if (spinner) spinner.style.display = 'none';
  }

  //#region CLICK DESRECHAZAR || DESVALIDAR
  async _formateoEstadoDisponibilidad(e) {
      var button = e.target.closest('button');
      button.disabled = true;


      // Mostrar el spinner solo en este botón
      let spinner = button.querySelector('.spinner');
      if (spinner) spinner.style.display = 'inline-block';
  
      button.classList.add('loading');
  
      var row = button.closest('tr');
      var codigoDisponibilidad = row.getAttribute('disponibilidad');
      let disponibilidad = [{ codigoDisponibilidad: codigoDisponibilidad }];
  
      try {
        await this.formateoEstadoDisponibilidad(disponibilidad, row);
      } finally {
        button.disabled = false;
      }
  
      button.classList.remove('loading');
      if (spinner) spinner.style.display = 'none';
  }

  //#region SEARCHFILTER
  _receiveSearchFilterEvent(e) {
    e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

    const mensaje = e.detail; // Obtener el mensaje del detalle del evento

    this.tableManager.deselectSelectedRow();

    var filter = mensaje.toUpperCase();
    this.tableManager.filterBy(filter);
    this.$actuacionesComponent.hideComponent();

    if( this.mode === "Por Validar") {
      this.updateLabelRegistrosAValidar();
    }
  }
//#region EXPORT EXCEL
  _receiveExportToExcelEvent(e) {
      e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
  
      // Comprobar si la tabla/ficha esta visible
      if (!this.isVisible()) {
          return;
      }
  
      if (this.$export2ExcelComponent && typeof this.$export2ExcelComponent.reset === 'function') {
          this.$export2ExcelComponent.reset();
      }
  
      let data = this.getDataVisibleFromTable();
      // Set con los códigos de disponibilidad para búsqueda rápida
      const codigosDisponibilidad = new Set(data.map(d => parseInt(d.disponibilidad)));
      const ordenRetcod = data.map((d, index) => ({ disponibilidad: d.disponibilidad, index }));
      const ordenMap = new Map(ordenRetcod.map(item => [item.disponibilidad, item.index]));
      let dataActuacionesFilter = this.$actuacionesComponent.getDataRows(codigosDisponibilidad, ordenMap);
  
      if (data.length === 0 && dataActuacionesFilter.length === 0) {
        this.notyf.success('No hay datos para exportar.');
        this.$export2ExcelComponent._enableButton();
          return;
      }
  
      // --- Hoja Disponibilidades ---
      this.$export2ExcelComponent.addWorksheet('Disponibilidades');
  
      // Cogemos los headers de la última fila del thead (títulos reales)
      const headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
      const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true' && th.checkVisibility());
      const headers = headerCells.map(th => th.innerText.trim());
      // Detectar tipos de columna desde el atributo "type" de cada <th>
      const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());
      
      data.forEach(row => {
        if (row['RETÉN PUNTUAL'] === true || row['RETÉN PUNTUAL'] === 'true') {
            row['RETÉN PUNTUAL'] = 'Si';
        } else {
            row['RETÉN PUNTUAL'] = 'No';
        }
      });

      this.$export2ExcelComponent.addRowToWorksheet('Disponibilidades', headers);
      this.$export2ExcelComponent.createExcelRows('Disponibilidades', headers, data, columnTypes);
  
      // Aplicar formato según el tipo de columna
      columnTypes.forEach((type, idx) => {
          if (type === 'date') {
              this.$export2ExcelComponent.changeColumnType('Disponibilidades', idx + 1, 'dd/mm/yyyy');
          } else if (type === 'numeric') {
              this.$export2ExcelComponent.changeColumnType('Disponibilidades', idx + 1, '#,##0.00');
          }
      });
  
      // --- Hoja Actuaciones ---
      this.$export2ExcelComponent.addWorksheet('Actuaciones');
      let { headers: headersActuaciones, columnTypes: columnTypesActuaciones } = this.$actuacionesComponent.getHeadersAndTypesForExcel();
      this.$export2ExcelComponent.addRowToWorksheet('Actuaciones', headersActuaciones);
      this.$export2ExcelComponent.createExcelRows('Actuaciones', headersActuaciones, dataActuacionesFilter, columnTypesActuaciones);
  
      columnTypesActuaciones.forEach((type, idx) => {
          if (type === 'date') {
              this.$export2ExcelComponent.changeColumnType('Actuaciones', idx + 1, 'dd/mm/yyyy');
          } else if (type === 'numeric') {
              this.$export2ExcelComponent.changeColumnType('Actuaciones', idx + 1, '#,##0.00');
          }
      });
  
      // --- Escribir fichero ---
      if (this.mode === "consultaRetenes") {
          this.$export2ExcelComponent.write("Consulta_Retenes.xlsx");
      } else {
          this.$export2ExcelComponent.write("Validación_Retenes.xlsx");
      }
  }


//#region DATE PICKER EVENT
  async _receiveDatePickerMultipleEvent(e) {
    e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

    // Limpiar el search filter
    this.$searchFilter.clearInput();

    const mensaje = e.detail; // Obtener el mensaje del detalle del evento
    var fechaInicio = mensaje.dateInicio;
    var fechaFin = mensaje.dateFin;

    await this.loadData(fechaInicio, fechaFin);
  }

  // #endregion

  // #region Class Methods:
//#region LOAD TEMPLATE
  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;

        // Ocultar columnas extra si el tipo NO es consultaRetenes
    if (this.mode !== "consultaRetenes") {
            // Elimina las columnas de eid, tipoDisponibilidad y retenPuntual si existen
            this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.remove());
    }

    if( this.mode === "consultaRetenes") {
      this.$table.classList.add('tablaValidacion');

      if(this.$rol === '1') {
          // Todo lo que tenga la clase consultaRetenes se la quitamos
          this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.classList.remove('consultaRetenes'));
          this.$table.classList.add('adminTable');
      }else {
        this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.remove());
      }

    }

    if (this.mode === "consultaRetenes") {
      this.shadowRoot.querySelector('th:last-child').remove();
      this.shadowRoot.getElementById('botonRegistrarRetenes').remove();
      this.shadowRoot.querySelector('div.divRegistrosValidar').remove();
    }

    if(this.mode === "Validados"  || this.mode === "Rechazados"){
        this.shadowRoot.getElementById('botonRegistrarRetenes').remove();
        this.shadowRoot.querySelector('div.divRegistrosValidar').remove();
    }

    if(this.$rol === '1' && this.mode === "Por Validar") {
      this.shadowRoot.querySelector('th:last-child').remove();
      const botonRegistrarRetenes = this.shadowRoot.getElementById('botonRegistrarRetenes');
      if (botonRegistrarRetenes) {
        botonRegistrarRetenes.remove();
      }
    }

    //Add event listeners:
    this.tableManager = new TableManager(this.$table);
    this.notyf = new NotyfService();

    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    if (this.$botonValidarTodo) {
      this.$botonValidarTodo.addEventListener('click', this._clickButtonValidarTodo.bind(this));
    }
  }


//#region LOAD DATA
async loadData() {

      if(this.mode === "Por Validar") {
        // Ocultar los date picker multiple
        const datePickerSlot = this.shadowRoot.querySelector('slot[name="datePickerMultipleComponent"]');
        if (datePickerSlot) {
          datePickerSlot.style.display = 'none';
        }
        // Mostrar el registros a validar
        const divRegistrosValidar = this.shadowRoot.querySelector('div.divRegistrosValidar');
        if (divRegistrosValidar) {
          divRegistrosValidar.style.display = '';
        }
      } else {
        // Mostrar los date picker multiple
        const datePickerSlot = this.shadowRoot.querySelector('slot[name="datePickerMultipleComponent"]');
        if (datePickerSlot) {
          datePickerSlot.style.display = '';
        }
        // Ocultar el registros a validar
        const divRegistrosValidar = this.shadowRoot.querySelector('div.divRegistrosValidar');
        if (divRegistrosValidar) {
          divRegistrosValidar.style.display = 'none';
        }
      }

      if (this.mode === "Validados" || this.mode === "Rechazados" || this.mode === "consultaRetenes") {
        // Comprobar si existe el event listener para evitar duplicados
        if (!this.hasDatePickerMultipleListener) {
          this.addEventListener('date-picker-multiple-input', this._receiveDatePickerMultipleEvent.bind(this));
          this.hasDatePickerMultipleListener = true;
        }
      } else {
        // Remover el event listener si existe
        if (this.hasDatePickerMultipleListener) {
          this.removeEventListener('date-picker-multiple-input', this._receiveDatePickerMultipleEvent.bind(this));
          this.hasDatePickerMultipleListener = false;
        }
      }

  let fechaInicio, fechaFin;

  if(this.mode !== "Por Validar") {
    fechaInicio = this.$datePickerMultiple.getFromValue();
    fechaFin = this.$datePickerMultiple.getToValue();
  }

  this.tableManager.resetSortFilter(1);
  this.$actuacionesComponent.hideComponent();
  this.tableManager.emptyTableBody();

  // Mapa optimizado de mensajes por modo
  const mensajesPorModo = {
    "Por Validar": "Obteniendo disponibilidades pendientes de validar...",
    "Validados": "Obteniendo disponibilidades validadas...",
    "Rechazados": "Obteniendo disponibilidades rechazadas...",
    "consultaRetenes": "Obteniendo disponibilidades de Retenes..."
  };

  const mensaje = mensajesPorModo[this.mode] || "Cargando datos...";

  // Consolidar la eliminación de elementos en una sola función
  this._removeElementsIfRoleIsAdmin();

  // Mostrar mensaje de carga
  this._showLoadingMessage(mensaje);

  // Cargar datos según el modo
  if (this.mode === "Por Validar") {
    await this.getData();
  } else {
    const fechaInicio = this.$datePickerMultiple.getFromValue();
    const fechaFin = this.$datePickerMultiple.getToValue();
    await this.getData(fechaInicio, fechaFin);
  }
  
  await sleep(1000);

  // Verificar si el período está cerrado
  if(this.data === 3) {
    this._handleClosedPeriod();
  } else {
    this.insertDataTable();
  }
}

// Método auxiliar para eliminar elementos si el rol es admin
_removeElementsIfRoleIsAdmin() {
  if(this.$rol === '1') {
    this.shadowRoot.querySelectorAll('.accionesDisponibilidad').forEach(el => el.remove());
  }
}

// Método auxiliar para mostrar mensaje de carga
_showLoadingMessage(mensaje) {
  const row = defaultTemplate.statusTemplateRow.stringFormat({
    numeroColumnas: this.$tableHeaders.length,
    mensaje: mensaje
  });

  const template = document.createElement('template');
  template.innerHTML = row;
  this.$tableBody.appendChild(template.content.cloneNode(true));
  
  this._removeElementsIfRoleIsAdmin();
}

// Método auxiliar para manejar período cerrado
_handleClosedPeriod() {
  this.tableManager.emptyTableBody();

  const row = defaultTemplate.statusTemplateRow.stringFormat({
    numeroColumnas: this.$tableHeaders.length,
    mensaje: 'El periodo de Validación de Retenes esta cerrado. No se pueden validar disponibilidades.'
  });

  const template = document.createElement('template');
  template.innerHTML = row;
  this.$tableBody.appendChild(template.content.cloneNode(true));

  if(this.mode === "Por Validar") {
    this.$labelRegistrosAValidar.textContent = 0;
  }

  if(this.mode !== "consultaRetenes") {

    this.$selectComponent.changeSelectMode(false);
  }
}

  //#region GETDATA
  async getData(fechaInicio, fechaFin) {


    if (this.mode === "Por Validar") {
      const json = await this.dataManager.obtenerDisponibilidades();
      this.data = json.data;
    }
    else if (this.mode === "Validados") {
      const json = await this.dataManager.obtenerDisponibilidadesValidadas(fechaInicio, fechaFin);
      this.data = json.data;
    } 
    else if (this.mode === "Rechazados") {
      const json = await this.dataManager.obtenerDisponibilidadesRechazadas(fechaInicio, fechaFin);
      this.data = json.data;
    } else if (this.mode === "consultaRetenes") {
      const json = await this.dataManager.obtenerDisponibilidadesRetenes(fechaInicio, fechaFin);
      this.data = json.data;
    }

  if (this.data === 3) return;
    this.$actuacionesComponent.loadData(fechaInicio, fechaFin, this.mode);
  }

//#region INSERT DATA TABLE
insertDataTable() {
  
  this.tableManager.emptyTableBody();
  var listDisponibilidades = this.mode === "Validados" 
    ? this.data.disponibilidadesValidadas 
    : this.data;    

    if(this.$rol === '1'){
      // Eliminar .accionesDisponibilidad
      this.shadowRoot.querySelectorAll('.accionesDisponibilidad').forEach(el => el.remove());
    }

    const filas = [];

  for (let i = 0; i < listDisponibilidades.length; i++) {
    const reten = listDisponibilidades[i];

    // Formateo de fecha
    let fechaReten = reten.FECHA_DISPONIBILIDAD.date.split(" ")[0].split('-').reverse().join('/');
    
    // Formateo de horas de actuación
    let horasActuaciones = reten.HORAS_ACTUACION;
    if (!/^\d/.test(horasActuaciones)) horasActuaciones = '0' + horasActuaciones;
    horasActuaciones = horasActuaciones.replace('.', ',');

    // Render inicial ligero: solo un div con el título
    const tituloDiv = `
      <div class="td-SinEstiloHabilitado divTitleBasic titulo-ligero" 
           data-titulo="${reten.TITULO}" 
           >
        ${reten.TITULO}
      </div>
    `;

    let accionesDisponibilidad = "";
    
    if(this.mode === "Por Validar"){
       accionesDisponibilidad = this.botoneraPorValidar;
    } else if(this.mode === "Validados"){
       accionesDisponibilidad = this.botoneraValidados;
    } else if(this.mode === "Rechazados"){
       accionesDisponibilidad = this.botoneraRechazados;
    }
    
    // Construcción de la fila usando el template
    const rowHtml = componentTemplate.rowTemplate.stringFormat({
      disponibilidad: reten.CODIGO_DISPONIBILIDAD,
      nombre: reten.NOMBRE,
      fechaReten,
      modulo: reten.MODULO,
      peticion: reten.PETICION,
      titulo: tituloDiv,
      horasActuaciones,
      ...(this.mode === "consultaRetenes"
        ? {
            eid: reten.EID,
            tipoDisponibilidad: reten.TIPO_SEM_FES,
            retenPuntual: reten.PUNTUAL_ANUAL === 1
              ? `<div class="form-check form-switch divRetenPuntual" disabled>
                  <input class="form-check-input btnRetenPuntual" disabled type="checkbox" checked>
                </div>`
              : `<div class="form-check form-switch divRetenPuntual" disabled>
                  <input class="form-check-input btnRetenPuntual" disabled type="checkbox">
                </div>`
          }
        : {}),
      ...(this.$rol !== '1' ? { accionesDisponibilidad } : {})
    });
    
    const template = document.createElement('template');
    template.innerHTML = rowHtml;
    const tr = template.content.firstElementChild;

    // Si el tipo es consultaRetenes, eliminamos la ultima columna del tbody
    if (this.mode === "consultaRetenes") {
      tr.querySelector('td:last-child').remove();
    }

    filas.push(tr.outerHTML);
  }

  // Asignar todas las filas al tbody
  this.$tableBody.innerHTML = filas.join('');

  // Evento delegado para reemplazar div por text-area-component al hacer click
  this.$tableBody.addEventListener('click', (e) => {
    const target = e.target.closest('.titulo-ligero');
    
    if (!target) return;

    const titulo = target.dataset.titulo;

    const textareaComponent = document.createElement('text-area-component');
    textareaComponent.className = 'td-SinEstiloHabilitado';
    textareaComponent.setAttribute('name', 'descripcion');
    textareaComponent.setAttribute('data-title', titulo);
    textareaComponent.setAttribute('data-default-Value', titulo);
    textareaComponent.setAttribute('data-editable', 'false');
    textareaComponent.setAttribute('data-button-show', 'false');

    target.replaceWith(textareaComponent);
  });

    if(this.$rol === '1'){
    // Eliminar .accionesDisponibilidad
    this.shadowRoot.querySelectorAll('.accionesDisponibilidad').forEach(el => el.remove());
  }
  
  // Elimina columnas extra según el tipo
  if (this.mode !== "consultaRetenes") {
    this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.remove());
  } else {
    if(this.$rol === '1') {
      this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.classList.remove('consultaRetenes'));
    } else {
      this.shadowRoot.querySelectorAll('.consultaRetenes').forEach(el => el.remove());
    }
  }

  this.tableManager.updateStatusRowVisibility();

  if (this.mode === "Por Validar") {

    
    this.updateLabelRegistrosAValidar();

    // Añadir los tippy a los botones de validar y rechazar
    this.$validateButtons.forEach(b => {
          tippy(b, {
              flip: true,
              theme: 'custom-tooltip',
              content: 'Validar Disponibilidad',
              placement: 'auto',
              trigger: 'mouseenter',
              maxWidth: '650px',
          });
    });
    this.$rechazarButtons.forEach(b => {
        tippy(b, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Rechazar Disponibilidad',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });
    });
    
  }else if (this.mode === "Validados") {
    this.$desvalidarButtons.forEach(b => {
        tippy(b, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Desvalidar Disponibilidad',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });
    });
  } else if (this.mode === "Rechazados") {
    this.$desrechazarButtons.forEach(b => {
        tippy(b, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Desrechazar Disponibilidad',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });
    });
  }

  // botones
  this.$validateButtons.forEach(e => { e.classList.remove('disabled'); e.classList.add('botonGuardar'); });
  if (this.mode === "Por Validar" && this.$rol !== '1') {
    this.$botonValidarTodo.classList.remove('disabled');
    this.$botonValidarTodo.classList.add('botonGuardar');
  }

  // eventos
  this.$validateButtons.forEach(b => { b.addEventListener('click', this._clickButtonValidar.bind(this)); });
  this.$rechazarButtons.forEach(b => { b.addEventListener('click', this._clickButtonRechazar.bind(this)); });
  [...this.$desvalidarButtons, ...this.$desrechazarButtons].forEach(b => {
    b.addEventListener('click', this._formateoEstadoDisponibilidad.bind(this));
  });

  this.tableManager.updateSelectRowCallback(this.selectRowCallback.bind(this));
  this.tableManager.updateDeleteRowCallback(this.updateDeleteRowCallback.bind(this));

  this.loading = false;
  this.tableManager.setToolTip();

  if(this.mode !== "consultaRetenes") {
    // Generamos un evento
    this.$selectComponent.changeSelectMode(false);
  }

}
//#region UPDATE LABEL REGISTROS A VALIDAR
  updateLabelRegistrosAValidar(){
    let count = this.tableManager.getRowsVisiblesCount()
    
    this.$labelRegistrosAValidar.textContent = count;

    return count;
  }

//#region VALIDAR DISPONIBILIDAD
  async validarDisponibilidades(codigos, row) {

    var response = await this.dataManager.validarDisponibilidad(codigos);
    //TODO: BORRAR
    await sleep(3000);
    if (response.message === 'Success') {

      // Eliminar la fila de la tabla [o borrar todas si se hace click desde validar todo]
      // El borrado de filas es asíncrono si tiene animación, la lógica posterior al borrado se ejecuta en updateDeleteRowCallback()
      if (row) {
        this.tableManager.deleteRow(row);
      }
      else {
        // Eliminar todas las filas de la tabla
        //this.tableManager.deleteAllRows();
        this.tableManager.deleteAllVisibleRows();
      }

      if(this.tableManager.getRowsVisiblesCount() === 0){
        this.tableManager.resetSortFilter();
        this.$searchFilter.clearInputTriggeringEvent();
      }

      // Ocultar el componente de actuaciones
      this.$actuacionesComponent.hideComponent();

    }
    else {
      this.notyf.error('Disponibilidad(es) no validada(s)');
    }
  }

  //#region RECHAZAR DISPONIBILIDAD
  async rechazarDisponibilidades(codigos, row) {
    var response = await this.dataManager.rechazarDisponibilidad(codigos);

    await sleep(3000);
    if (response.message === 'Success') {

      // Eliminar la fila de la tabla [o borrar todas si se hace click desde validar todo]
      // El borrado de filas es asíncrono si tiene animación, la lógica posterior al borrado se ejecuta en updateDeleteRowCallback()
      if (row) {
        this.tableManager.deleteRow(row);
      }
      else {
        // Eliminar todas las filas de la tabla
        //this.tableManager.deleteAllRows();
        this.tableManager.deleteAllVisibleRows();
      }

      if(this.tableManager.getRowsVisiblesCount() === 0){
        this.tableManager.resetSortFilter();
        this.$searchFilter.clearInputTriggeringEvent();
      }
    }
    else {
      this.notyf.error('Disponibilidad(es) no rechazada(s)');
    }
  }

  //#region FORMATEO ESTADO DISPONIBILIDAD
  async formateoEstadoDisponibilidad(codigos, row) {
    var response = await this.dataManager.formateoEstadoDisponibilidad(codigos);
    await sleep(3000);
    if (response.message === 'Success') {
      this.tableManager.deleteRow(row);

      if(this.tableManager.getRowsVisiblesCount() === 0){
        this.tableManager.resetSortFilter();
        this.$searchFilter.clearInputTriggeringEvent();
      }

      // Ocultar el componente de actuaciones
      this.$actuacionesComponent.hideComponent();
    }
    else {
      this.notyf.error('Disponibilidad(es) no desvalidada(s)');
    }
  }


  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }

  selectRowCallback(row) {

    var codigoDisponibilidad = -1;
    if (row != null) {
      codigoDisponibilidad = row.getAttribute('disponibilidad');
    }
    
    this.$actuacionesComponent.loadDisponibilidadOnTable(codigoDisponibilidad);
  }

  updateDeleteRowCallback(){
    let count = 0;

    if( this.mode === "Por Validar") {
      count = this.updateLabelRegistrosAValidar();
    } else if (this.mode === "Validados" || this.mode === "Rechazados" || this.mode === "consultaRetenes") {
      count = this.tableManager.getRowsVisiblesCount();
    }

    if(count == 0){
      this.tableManager.resetSortFilter();
      this.$searchFilter.clearInputTriggeringEvent();
    }
  }
  // #endregion

}

customElements.define("validacion-retenes", ValidacionRetenes);