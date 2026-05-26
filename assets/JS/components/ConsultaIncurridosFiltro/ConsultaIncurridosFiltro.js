import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./ConsultaIncurridosFiltroTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { ConsultaIncurridoData } from "./ConsultaIncurridosFiltroData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';
import { Pagination } from '../Pagination/pagination.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { log } from "../Logger.js?v=20260220_1";

export class ConsultaIncurridosFiltro extends HTMLElementBase {

  // #region Class variables:
  dataManager = new ConsultaIncurridoData();

  /** @type {TableManager} */
  tableManager;

  /** @type {NotyfService} */
  notyf = new NotyfService();

  _pageSize = 10;
  _currentPage = 1;
  _totalItems = null;
  _currentToken = null;
  _nextToken = null;
  _lastQuery = null;
  _tokenStack = [];
  _isInvertedMode = false;
  _prevTokenInverted = null;
  _currentTokenInverted = null;
  _tokenStackInverted = [];
  _fechaInicioLastQuery = null;
  _fechaFinLastQuery = null;
  ultimaEjecucion = null;
  origenConsulta = null;
  currentRowTemplate = null;
  PermisosVisibilidad;
  /**
  *@type {Export2Excel}
  */
  get export2ExcelComponent() {
    return document.getElementById("Export2ExcelSlot");  
  }

  // #region Getters and setters for attributes:
  get loading() {
    return this.getAttribute("loading");
  }

  set loading(v) {
    this.setAttribute("loading", v);
  }

  get peticion() {
    return JSON.parse(this._peticion);
  }

  set peticion(v) {
    this._peticion = JSON.stringify(v);
  }

  get personas() {
    return JSON.parse(this._personas);
  }

  set personas(v) {
    this._personas = JSON.stringify(v);
  }

  get celulas() {
    return JSON.parse(this._celulas);
  }

  set celulas(v) {
    this._celulas = JSON.stringify(v);
  }

  get type() {
    return this.dataset.type;
  }

  get pageAction() {
      return this.dataset.pageAction;
  }

  /**
  *@type {SearchFilter}
   */
  get $searchFilters() {
    return this.shadowRoot.querySelector('slot[name^="search"]').assignedElements();
  }

    /** @type {Pagination | null} */
    get $paginationComponent() {
        // Valida que el slot exista antes de acceder a sus elementos asignados.
        const paginationSlot = this.shadowRoot ?.querySelector('slot[name="paginationComponent"]');
        if (!(paginationSlot instanceof HTMLSlotElement)) return null;

        const [paginationElement] = paginationSlot.assignedElements({
            flatten: true
        });
        return /** @type {Pagination | null} */ (paginationElement ?? null);
    }

  get $searchComponent() {
    return this.shadowRoot.querySelector('slot[name="consultaIncurridosSearchComponent"]').assignedElements()[0];
  }

  get $tableConsulta() {
    return this.shadowRoot.getElementById("tablaConsulta1")
  }

  get $tableHeaders() {
    return this.$tableConsulta.getElementsByTagName('th')
  }

  get $tableBodyConsulta() {
    return this.shadowRoot.getElementById("tbodyConsulta")
  }

  get $exportExcelBtn() {
    return this.shadowRoot.getElementById("exportExcel")
  }

  get $cargarAlmaBtn() {
    return this.shadowRoot.getElementById("cargarAlma")
  }

  get $fileInputAlma() {
    return this.shadowRoot.getElementById("fileInputAlma");
  }

  get $spinnerIcon() {
    return this.shadowRoot.querySelector(".spinnerIcon");
  }

  get $trSearchFilters() {
      return this.shadowRoot.getElementById("trSearchFilters");
  }

  get $fechaActual() {
      return this.shadowRoot.getElementById("fechaactual");
  }
  
  get $clearSearchs() {
      return this.shadowRoot.getElementById("clearSearchs");
  }

  get $infoMessage() {
    return this.shadowRoot.getElementById("infoMessage");
  }



  get role() {
      return this.dataset.role;
  }

  /** Obtiene los parámetros de la última consulta */
  get _queryParams() {
    if (!this._lastQuery) return null;
    const { codigos, personas, celulas, tipoHora, fechaDesde, fechaHasta, agrupar } = this._lastQuery;
    return { codigos, personas, celulas, tipoHora, fechaDesde, fechaHasta, agrupar };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
    this.loadData();
  }

  connectedCallback() {
  }

  // #region Utility Methods (métodos auxiliares reutilizables):

  /**
   * Muestra una fila de estado en la tabla
   * @param {string} mensaje - Mensaje a mostrar
   */
  _getHeaderColumnCount() {
    const headerRows = this.$tableConsulta?.tHead?.rows;
    if (!headerRows || headerRows.length === 0) return 1;
    return headerRows[headerRows.length - 1].cells.length; // última fila del thead (títulos)
  }

  /**
   * Muestra una fila de estado en la tabla
   * @param {string} mensaje - Mensaje a mostrar
   */
  _showStatusRow(mensaje) {

    let numeroColumnas = 1; // valor por defecto

    if(this.type === 'consultaGS' || this.type === 'incumplimientoIncurridos' || this.type === 'verificarIncurridos') {
      numeroColumnas = this._getHeaderColumnCount();
    } else {
       numeroColumnas = this.$tableHeaders.length;
    }
  
    this.tableManager.emptyTableBody();
    const row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: numeroColumnas,
      mensaje: mensaje,
    });
    const template = document.createElement('template');
    template.innerHTML = row;
    this.$tableBodyConsulta.appendChild(template.content.cloneNode(true));
  }
  

  /**
   * Muestra mensaje de error
   * @param {string} mensaje - Mensaje de error
   */
  _showError(mensaje) {
    this._showStatusRow(mensaje);
  }

  /**
   * Prepara la UI para una operación de carga (paginación)
   */
  _setLoadingState() {
    this._showStatusRow("Obteniendo Incurridos...");
    if (this.$paginationComponent) {
      this.$paginationComponent.disabledPaginationButtons(true);
      this.$paginationComponent.setCharging();
    }
  }

  /**
   * Finaliza la operación de carga y actualiza la UI
   */
  _finishLoadingState() {
    this._updatePaginationUI();
    this.$searchComponent.changeApplySearchBtnState();
  }

  /**
   * Procesa la respuesta exitosa de paginación
   * @param {Object} payload - Datos de respuesta
   * @returns {Array} items - Array de datos
   */
  _parsePayload(payload) {
    return Array.isArray(payload) ? payload : (payload?.items ?? []);
  }

  /**
   * Realiza una petición de paginación
   * @param {Object} options - Opciones de la petición
   * @returns {Promise<Object>} Resultado de la petición
   */
  async _fetchPage({ token = null, calcularTotal = false, invertirOrden = false }) {
    const params = this._queryParams;
    if (!params) return { code: 500 };

    return await this.dataManager.obtenerIncurridosPag(
      params.codigos,
      params.personas,
      params.celulas,
      params.tipoHora,
      params.fechaDesde,
      params.fechaHasta,
      params.agrupar,
      this._pageSize,
      token,
      calcularTotal,
      invertirOrden
    );
  }

  /**
   * Reinicia todos los estados de paginación
   */
  _resetPaginationState() {
    this._currentPage = 1;
    this._currentToken = null;
    this._nextToken = null;
    this._totalItems = null;
    this._tokenStack = [];
    this._isInvertedMode = false;
    this._prevTokenInverted = null;
    this._currentTokenInverted = null;
    this._tokenStackInverted = [];
  }

  _executeExportALMA(visibleData) {
    const fechaDesdeFormatted = moment(this._fechaInicioLastQuery, 'YYYY-MM-DD').format('YYYYMMDD');
    const fechaHastaFormatted = moment(this._fechaFinLastQuery, 'YYYY-MM-DD').format('YYYYMMDD');
    const fileName = `IBERDROLA - Template incurridos (${fechaDesdeFormatted}-${fechaHastaFormatted}).xlsx`;

    const mergedMap = new Map();
    for (const row of visibleData) {
      const eid = (row['EID'] ?? '').trim();
      const fecha = (row['FECHA'] ?? '').trim();
      const idAlma = (row['ID ALMA'] ?? '').trim();
      const traceability = (row['TRACEABILITY'] ?? '').trim();

      let tipoIncRaw = (row['TIPO INC'] ?? '').toString().trim();
      let tipoInc = '';
      if (tipoIncRaw === '1') {
        tipoInc = 'Normal';
      } else if (tipoIncRaw === '2') {
        tipoInc = 'Extra';
      } else {
        tipoInc = tipoIncRaw;
      }

      const horasRaw = (row['HORAS'] ?? '0').toString().replace(',', '.');
      const horas = parseFloat(horasRaw) || 0;

      const key = `${eid}||${fecha}||${idAlma}||${traceability}`;

      if (!mergedMap.has(key)) {
        mergedMap.set(key, {
          enterpriseId: eid,
          dia: fecha,
          idWorkProductAlma: idAlma,
          traceability: traceability,
          horas: 0,
          overtime: 0
        });
      }

      const entry = mergedMap.get(key);
      if (tipoInc === 'Normal') {
        entry.horas += horas;
      } else if (tipoInc === 'Extra') {
        entry.overtime += horas;
      }
    }

    this.export2ExcelComponent.initWorkbook();
    const sheetName = 'Incurridos';
    this.export2ExcelComponent.addWorksheet(sheetName);
    const headers = ['Enterprise ID', 'Día', 'ID WorkProduct ALMA', 'Traceability', 'Horas', 'Overtime'];
    this.export2ExcelComponent.addRowToWorksheet(sheetName, headers);

    for (const entry of mergedMap.values()) {
      const rowData = [
        entry.enterpriseId,
        entry.dia,
        entry.idWorkProductAlma,
        entry.traceability,
        entry.horas === 0 ? '' : entry.horas,
        entry.overtime === 0 ? '' : entry.overtime
      ];
      this.export2ExcelComponent.addRowToWorksheet(sheetName, rowData);
    }

    this.export2ExcelComponent.changeColumnType(sheetName, 2, 'dd/mm/yyyy');
    this.export2ExcelComponent.changeColumnType(sheetName, 5, '#,##0.00');
    this.export2ExcelComponent.changeColumnType(sheetName, 6, '#,##0.00');

    this.export2ExcelComponent.write(fileName);
  }

  async _uploadFileAlma(file) {
    const uploadRes = await this.dataManager.subirArchivo(file);
    if (uploadRes.code !== 200) {
        this.notyf.error(uploadRes.message || 'Error al subir el archivo');
        return;
    }

    const subcarpeta = uploadRes.data.codigo;
    if (!subcarpeta) {
        this.notyf.error('No se obtuvo el código de subcarpeta');
        return;
    }

    const cargaRes = await this.dataManager.ejecutarCarga(subcarpeta);
    if (cargaRes.code !== 200) {
        this.notyf.error(cargaRes.message || 'Error al ejecutar la carga ALMA');
        return;
    }

    this.notyf.success(`Carga ALMA completada. Correo enviado (CC: ${cargaRes.data?.cc || ''})`, 5);
  }

  async _validateExcelAlma(file) {
    const workbook = new ExcelJS.Workbook();
    const buf = await file.arrayBuffer();
    await workbook.xlsx.load(buf);

    const sheet = workbook.worksheets[0];
    if (!sheet || sheet.rowCount === 0) {
        return { valid: false, error: 'El archivo Excel está vacío.' };
    }

    // Buscar índices de las columnas requeridas en la primera fila
    const headerRow = sheet.getRow(1);
    let colIdAlma = null;
    let colTraceability = null;

    headerRow.eachCell({ includeEmpty: true }, (cell, colIdx) => {
        const name = String(cell.value || '').trim();
        if (name === 'ID WorkProduct ALMA') colIdAlma = colIdx;
        if (name === 'Traceability') colTraceability = colIdx;
    });

    if (colIdAlma === null || colTraceability === null) {
        const missing = [];
        if (colIdAlma === null) missing.push('ID WorkProduct ALMA');
        if (colTraceability === null) missing.push('Traceability');
        return { valid: false, error: `Faltan columnas obligatorias en la primera fila: ${missing.join(', ')}` };
    }

    // Validar que todas las filas de datos tengan valores en ambas columnas
    const filasVacias = [];
    for (let i = 2; i <= sheet.rowCount; i++) {
        const row = sheet.getRow(i);
        const valIdAlma = String(row.getCell(colIdAlma).value || '').trim();
        const valTraceability = String(row.getCell(colTraceability).value || '').trim();

        if (!valIdAlma || !valTraceability) {
            filasVacias.push(i);
        }
    }

    if (filasVacias.length > 0) {
        return { valid: false, error: `Hay ${filasVacias.length} fila(s) con "ID WorkProduct ALMA" o "Traceability" vacíos` };
    }

    return { valid: true };
  }

  async _loadSavedSearches(selectId = null) {
      if (!this.pageAction) return;
      
      const result = await this.dataManager.obtenerBusquedasGuardadas(this.pageAction);
      if (result.code === 200) {
          this.$searchComponent.setSavedSearchOptions(result.data, selectId);
      }
  }

  async _handleGuardarBusqueda(e) {
      const { busquedaId, nombre, filter } = e.detail;
      const result = await this.dataManager.guardarBusquedaGuardada(
          this.pageAction, nombre, filter, busquedaId
      );
      if (result.code === 200) {
          this.notyf.success('Búsqueda guardada correctamente');
          const newId = result.data?.busquedaId ?? busquedaId ?? null;
          await this._loadSavedSearches(newId);
      } else {
          this.notyf.error('Error al guardar la búsqueda');
      }
      this.$searchComponent.setSavesDisabled(false);
  }

  async _handleEliminarBusqueda(e) {
      const { busquedaId } = e.detail;
      const result = await this.dataManager.eliminarBusquedaGuardada(busquedaId);
      if (result.code === 200) {
          this.notyf.success('Búsqueda eliminada correctamente.');
          await this._loadSavedSearches();
      } else {
          this.notyf.error(result.message || 'Error al eliminar la búsqueda.');
      }
  }

  _syncSearchFilterPlaceholders() {
      const filterRow = this.$trSearchFilters;
      if (!filterRow) return;
      const titleRow = filterRow.nextElementSibling;
      if (!titleRow) return;

      Array.from(filterRow.children).forEach((th, idx) => {
          const slot = th.querySelector('slot');
          const filter = slot?.assignedElements?.()[0];
          if (!filter) return;
          if (filter.hasAttribute('data-placeholder')) return;

          const titleTh = titleRow.children[idx];
          const rawText = (titleTh?.querySelector('article')?.textContent
                          ?? titleTh?.textContent ?? '').trim();
          if (!rawText) return;

          const sentenceCase = rawText.charAt(0).toLocaleUpperCase('es-ES')
                            + rawText.slice(1).toLocaleLowerCase('es-ES');

          filter.setPlaceholder?.(`${sentenceCase}...`);
      });
  }

  // #region Event Handlers:
  //#region FILTER BY
  _receiveSearchFilterEvent(e) {
    e.stopPropagation();
    this.tableManager.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);

    if(this.type !== 'consultaAlma') {

      if(this.type === 'incumplimientoIncurridos') {
        this.renderIncumplimientoIncurridosTable(true);
      } else if(this.type === 'verificarIncurridos') {
        this.renderverificarIncurridosTable(true);
      } else if(this.origenConsulta === 'ALMA') {
        this.renderConsultaIncurridosGSAlmaTable(true);
      } else {
        this.renderGSTable(true);
      }
        this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
        // Obtener el valor desde e.detail en lugar de e.target.value
        this._currentPage = 1; // Reiniciar a la primera página si el filtro está vacío
        this._totalItems = this.tableManager._filtered.length; // Actualizar el total de items al número de filas filtradas
        this.tableManager.goToPage(this._currentPage);
        this._updatePaginationUI();
        
      return;
    } else {
      this._updateFilteredPaginationDisplay();
    }
  }

  _receiveClearSearchsEvent(e) {
    e.stopPropagation();
    this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
    this._currentPage = 1;
    this._totalItems = this.tableManager._filtered.length;

    if(this.type !== 'consultaAlma') {
      if(this.type === 'incumplimientoIncurridos') {
        this.renderIncumplimientoIncurridosTable(true);
      } else if(this.type === 'verificarIncurridos') {
        this.renderverificarIncurridosTable(true);
      } else if(this.origenConsulta === 'ALMA') {
        this.renderConsultaIncurridosGSAlmaTable(true);
      } else {
        this.renderGSTable(true);
      }
      this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
      this.tableManager.goToPage(this._currentPage);
    }

    this._updatePaginationUI();
  }


  _receiveExportToExcelEvent(e) {
    e.stopPropagation();

    const fileNames = {
      consultaGS: 'Consulta_Incurridos_GS.xlsx',
      incumplimientoIncurridos: 'Consulta_Incumplimiento_Incurridos.xlsx',
      verificarIncurridos: 'Consulta_Verificacion_Incurridos.xlsx',
    };

    const fileName = fileNames[this.type] ?? 'Consulta_Incurridos_Alma.xlsx';
    let data = this.getDataVisibleFromTable();

    if (this.tableManager.hasPagination()) {

      // Si solo hay una página, exportamos lo visible sin preguntar
      if (this.tableManager.getTotalPages() === 1) {
        this._exportToExcel(fileName, data);
        return;
      }

      this.notyf.promptRadioButtons(
        '¿Qué datos desea exportar?',
        'Todas las páginas',
        'Página actual',
        (selected) => {
          if (selected === 'Página actual') {
            this._exportToExcel(fileName, data);
          } else {
            const allData = this.tableManager.getAllDataFormatted();
            this._exportToExcel(fileName, allData);
          }
        }, () => {
          // Si cancela, reestablecemos el botón de exportar para que pueda intentarlo de nuevo
          this.export2ExcelComponent._enableButton();
        }
      );
      return;
    }

    this._exportToExcel(fileName, data);
  }

  /**
   * Método genérico de exportación a Excel.
   * @param {string} fileName - Nombre del archivo Excel a generar.
   * @param {Array} data - Datos a exportar.
   */
  _exportToExcel(fileName, data) {
    const consultaData = data;

    if (this.export2ExcelComponent && this.export2ExcelComponent.initWorkbook) {
      this.export2ExcelComponent.initWorkbook();
    }

    const pageNames = {
      consultaGS: 'Consulta de Incurridos',
      incumplimientoIncurridos: 'Incumplimiento Incurridos',
    };
    
    const page = pageNames[this.type] ?? 'Consulta de Incurridos Alma';
    
    this.export2ExcelComponent.addWorksheet(page);

    // Cogemos los headers de la última fila del thead (títulos reales)
    const headerRow = this.$tableConsulta.tHead.rows[this.$tableConsulta.tHead.rows.length - 1];
    const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
    const headers = headerCells.map(th => th.innerText.trim());
    // Detectar tipos de columna desde el atributo "type" de cada <th>
    const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

    this.export2ExcelComponent.addRowToWorksheet(page, headers);
    this.export2ExcelComponent.createExcelRows(page, headers, consultaData, columnTypes);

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

  _exportToExcelALMA(e) {
   if (this.tableManager.hasPagination()) {
      this.notyf.promptRadioButtons(
        '¿Qué datos desea exportar?',
        'Visibles',
        'Todos',
        (selected) => {
          if (selected === 'Visibles') {
            this.checkAndExportAlma('Visibles');
          } else {
            this.checkAndExportAlma('Todos');
          }
        }
      );
      return;
    }
  }

  checkAndExportAlma(tipoExportacion) {
    const visibleData = this.getDataVisibleFromTable();
    const allData = this.tableManager.getAllDataFormatted();
  
    if(tipoExportacion === 'Visibles' && (!visibleData || visibleData.length === 0)) {
      this.notyf.error("No hay datos visibles disponibles para descargar.");
      return;
    } else if(tipoExportacion === 'Todos' && (!allData || allData.length === 0)) {
      this.notyf.error("No hay datos disponibles para descargar.");
      return;
    }

    const data = tipoExportacion === 'Visibles' ? visibleData : allData;

    // Buscar filas con ID ALMA o TRACEABILITY vacíos
    const tareasConDatosVacios = [];
    for (const row of data) {
      const idAlma = (row['ID ALMA'] ?? '').trim();
      const traceability = (row['TRACEABILITY'] ?? '').trim();
      
      if (!idAlma || !traceability) {
        const tarea = (row['TAREA'] ?? '').trim();
        if (tarea && !tareasConDatosVacios.includes(tarea)) {
          tareasConDatosVacios.push(tarea);
        }
      }
    }

if (tareasConDatosVacios.length > 0) {
  const tareasTexto = tareasConDatosVacios.join('\n');
  
  // Espera 400 ms antes de mostrar el prompt para evitar solapamiento
  setTimeout(() => {
    this.notyf.promptTextArea(
      'Hay tareas con ID ALMA o TRACEABILITY vacíos son los siguientes. ¿Desea continuar de todos modos?',
      'Tareas con ID ALMA o TRACEABILITY vacíos:',
      tareasTexto,
      () => {
        // Si confirma, ejecutar la exportación
        this._executeExportALMA(data);
      }
    );
  }, 400);
  return;
}
    // Si no hay problemas, exportar directamente
    this._executeExportALMA(data);
  }

  _handleCargarAlma(e) {
    e.stopPropagation();
    const fileInput = this.$fileInputAlma;
    if (!fileInput) return;

    const restoreBtn = () => {
      this.$cargarAlmaBtn.disabled = false;
      this.$spinnerIcon.classList.add('d-none');
    };

    const handler = async (event) => {
      event.stopPropagation();
      cleanup();
      const file = event.target.files[0];
      fileInput.value = "";
      if (!file) { restoreBtn(); return; }

      if (!/\.(xls|xlsx)$/i.test(file.name)) {
        this.notyf.error("El archivo seleccionado no es un Excel válido.");
        restoreBtn();
        return;
      }

      try {
        // Validar contenido del Excel antes de subir
        const validation = await this._validateExcelAlma(file);
        if (!validation.valid) {
            this.notyf.error(validation.error);
            return;
        }
        await this._uploadFileAlma(file);
      } finally {
        restoreBtn();
      }
    };

    const cancelHandler = () => {
      cleanup();
      restoreBtn();
    };

    const cleanup = () => {
      fileInput.removeEventListener("change", handler);
      fileInput.removeEventListener("cancel", cancelHandler);
    };

    fileInput.addEventListener("change", handler);
    fileInput.addEventListener("cancel", cancelHandler);

    this.$cargarAlmaBtn.disabled = true;
    this.$spinnerIcon.classList.remove('d-none');
    fileInput.click();
  }

  _handleDataPickerRequest(e) {
    e.stopPropagation();
    const {type} = e.detail;
    if (type === 'Persona') {
      const {tipoPersona} = e.detail;
      this.dataManager.obtenerRecursos(tipoPersona.toUpperCase()).then(response => {
        if (response.code === 200) {
          this.$searchComponent.resetDataPicker(type, response.data);
        }
      });
    } else if (type === 'Peticion') {
      const {fechaDesde, fechaHasta} = e.detail;
      this.dataManager.obtenerConsulta(fechaDesde, fechaHasta).then(response => {
        if (response.code === 200) {
          this.$searchComponent.resetDataPicker(type, response.data);
        }
      });
    } else if (type === 'Celula') {
      this.dataManager.obtenerCelulas().then(response => {
        if (response.code === 200) {
          this.$searchComponent.resetDataPicker(type, response.data);
        }
      });
    }
  }

  _updateFechaActualLabel() {
      if (!this.$fechaActual || (this.type !== 'incumplimientoIncurridos' && this.type !== 'verificarIncurridos')) return;
      const desde = this.$searchComponent.DatePickerMultiple.getFromValue();
      const hasta = this.$searchComponent.DatePickerMultiple.getToValue();
      this.$fechaActual.textContent = (desde && hasta) ? `${desde} - ${hasta}` : '';
  }

  registerRowClickEvent(row) {
  }

  //#region APLICAR BUSQUEDA
  async _aplicarBusquedaHandler(e) {
      this.tableManager.deselectSelectedRow();
      
      if(this.$paginationComponent && this.type !== 'consultaAlma') {
        this._currentPage = 1;
        this.$paginationComponent.setPaginationData(0, this._pageSize, this._currentPage);
        this.$paginationComponent.disabledPaginationButtons(true);
        this._updateFechaActualLabel();
      }
    const detail = e?.detail ?? {};
    let {
      codigos = [],
      personas = [],
      celulas = [],
      fechaDesde = null,
      fechaHasta = null,
      tipoHora = '',
      agrupar = '',
      tipoConsulta = 0,
      peticionesJira = [],
      peticionesGadget = [],
      peticionesOtros = [],
      origenConsulta = ''
    } =  detail;

    let tareas = [];
    if(origenConsulta === 'ALMA') {
      tareas = detail.tareasConsultaAlma;
    }

    if (this.type !== 'consultaGS') {
      peticionesJira = [];
      peticionesGadget = [];
      peticionesOtros = [];
    }

    codigos = codigos[0] === '' ? [] : codigos;
    personas = personas[0] === '' ? [] : personas;
    celulas = celulas[0] === '' ? [] : celulas;

    if (tipoHora === '') tipoHora = null;
    else if (tipoHora === 'normal') tipoHora = 1;
    else if (tipoHora === 'extra') tipoHora = 2;

    agrupar = agrupar === '' ? 'NINGUNO' : agrupar;

    if (this.type === 'incumplimientoIncurridos' && fechaDesde && fechaHasta && fechaHasta < fechaDesde) {
      this.notyf.error('La fecha fin debe ser posterior a la fecha inicio.');
      if (this.$paginationComponent) {
        this.$paginationComponent.disabledPaginationButtons(false);
      }
      this.$searchComponent.changeApplySearchBtnState();
      return;
    }

    this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);

    if(this.type === 'consultaGS') {
        await this.setView(origenConsulta);
    }

    if(this.type === 'incumplimientoIncurridos' || this.type === 'consultaGS' || this.type === 'verificarIncurridos') {
        this.$infoMessage.textContent = '';
    }

    this.tableManager.resetSortFilter(1);
    this.statusSearchFilters(true);
    if(this.type === 'incumplimientoIncurridos') {
      this._showStatusRow("Obteniendo Incumplimientos del periodo seleccionado...");
      this.origenConsulta = origenConsulta;
    } else if(this.type === 'verificarIncurridos') {
      this._showStatusRow("Obteniendo Verificación de Incurridos...");
    } else {
      this._showStatusRow("Obteniendo Incurridos...");
    }
    
    this._lastQuery = { codigos, personas, celulas, tipoHora, fechaDesde, fechaHasta, agrupar, tipoConsulta, peticionesJira, peticionesGadget, peticionesOtros, origenConsulta};
  
    this._resetPaginationState();
    
    await this.loadResults(codigos, personas, celulas, tipoHora, fechaDesde, fechaHasta, agrupar, tipoConsulta, peticionesJira, peticionesGadget, peticionesOtros, origenConsulta, tareas);
    this._fechaInicioLastQuery = fechaDesde;
    this._fechaFinLastQuery = fechaHasta;
  }

  _updateFilteredPaginationDisplay() {
    if (!this.$paginationComponent) return;
    
    const visibleRows = this.tableManager.getRowsVisiblesCount();
    
    if (visibleRows < this.tableManager.$numRows) {
      this.$paginationComponent.setFilteredRowsDisplay(visibleRows, this._totalItems || 0);
    } else {
      this._updatePaginationUI();
    }
  }

  //#region Pagination UI Update
  _updatePaginationUI(saltar = false) {
    if (!this.$paginationComponent) return;
    if(!saltar) {
      if (typeof this._totalItems === 'number') {
        this.$paginationComponent.setPaginationData(this._totalItems, this._pageSize, this._currentPage);
      } else {
        this.$paginationComponent.setCharging();
      }
    }

    const isFirstPage = this._currentPage <= 1;
    let isLastPage = false;
    if (this._totalItems !== null && this._totalItems >= 0) {
        const totalPages = Math.max(1, Math.ceil(this._totalItems / this._pageSize));
        isLastPage = this._currentPage >= totalPages;
    } else {
        isLastPage = this._isInvertedMode 
          ? (!this._tokenStackInverted || this._tokenStackInverted.length === 0)
          : !this._nextToken;
    }

    this.$paginationComponent.disabledPaginationButtons(false);
    this.$paginationComponent.firstButton.disabled = isFirstPage;
    this.$paginationComponent.prevButton.disabled = isFirstPage;
    this.$paginationComponent.nextButton.disabled = isLastPage;
    this.$paginationComponent.lastButton.disabled = isLastPage;
  }

  //#region Next Page
  async _handleNextPage() {
    if (!this._lastQuery) return;

    this._setLoadingState();
    
    if(this.type !== 'consultaAlma') {
        this._currentPage += 1;
        this.tableManager.goToPage(this._currentPage);

        if(this.type === 'incumplimientoIncurridos') {
          await this.renderIncumplimientoIncurridosTable();
        } else if(this.type === 'verificarIncurridos') {
          await this.renderverificarIncurridosTable();
        } else if(this.origenConsulta === 'ALMA') {
          await this.renderConsultaIncurridosGSAlmaTable();
        } else {
          await this.renderGSTable();
        }

        this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
        this._updatePaginationUI(true); // <-- Añade esto
        this.$searchComponent.changeApplySearchBtnState();
        return;
    }


    if (!this._isInvertedMode) {
      if (!this._nextToken) {
        this._finishLoadingState();
        return;
      }

      this._tokenStack.push(this._currentToken);
      const resultData = await this._fetchPage({ token: this._nextToken, invertirOrden: false });

      if (resultData.code === 200) {
        const items = this._parsePayload(resultData.data);
        this._currentPage += 1;
        this._currentToken = this._nextToken;
        this._nextToken = resultData.data?.nextToken ?? null;
        this.setTableData(items);
      } else {
        this._tokenStack.pop();
        this._showError("Error al obtener los incurridos (siguiente página).");
      }
    } else {
      if (!this._tokenStackInverted || this._tokenStackInverted.length === 0) {
        this._finishLoadingState();
        return;
      }

      const nextTokenInverted = this._tokenStackInverted.pop();
      const resultData = await this._fetchPage({ token: nextTokenInverted, invertirOrden: true });

      if (resultData.code === 200) {
        const items = this._parsePayload(resultData.data);
        this._currentPage += 1;
        this._prevTokenInverted = this._currentTokenInverted;
        this._currentTokenInverted = nextTokenInverted;
        this.setTableData(items);
      } else {
        this._tokenStackInverted.push(nextTokenInverted);
        this._showError("Error al obtener los incurridos (siguiente página).");
      }
    }

    this._finishLoadingState();
  }

  //#region Previous Page
  async _handlePrevPage() {
    if (!this._lastQuery || this._currentPage <= 1) return;

    this._setLoadingState();

        
    if(this.type !== 'consultaAlma') {
        this._currentPage -= 1;
        this.tableManager.goToPage(this._currentPage);
        
        if(this.type === 'incumplimientoIncurridos') {
          this.renderIncumplimientoIncurridosTable();
        } else if(this.type === 'verificarIncurridos') {
          this.renderverificarIncurridosTable();
        } else if(this.origenConsulta === 'ALMA') {
          this.renderConsultaIncurridosGSAlmaTable();
        } else {
          this.renderGSTable();
        }

        this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
        this._updatePaginationUI(true); // <-- Añade esto
        this.$searchComponent.changeApplySearchBtnState();
        return;
    }

    if (!this._isInvertedMode && this._tokenStack.length > 0) {
      const prevToken = this._tokenStack.pop();
      const resultData = await this._fetchPage({ token: prevToken, invertirOrden: false });

      if (resultData.code === 200) {
        const items = this._parsePayload(resultData.data);
        this._currentPage -= 1;
        this._currentToken = prevToken;
        this._nextToken = resultData.data?.nextToken ?? null;
        this.setTableData(items);
      } else {
        this._tokenStack.push(prevToken);
        this._showError("Error al obtener los incurridos (página anterior).");
      }
    } else if (this._isInvertedMode) {
      this._tokenStackInverted.push(this._currentTokenInverted);
      const resultData = await this._fetchPage({ token: this._prevTokenInverted, invertirOrden: true });

      if (resultData.code === 200) {
        const items = this._parsePayload(resultData.data);
        this._currentPage -= 1;
        this._currentTokenInverted = this._prevTokenInverted;
        this._prevTokenInverted = resultData.data?.nextToken ?? null;

        if (!this._prevTokenInverted) {
          this._isInvertedMode = false;
          this._tokenStackInverted = [];
        }
        this.setTableData(items);
      } else {
        this._tokenStackInverted.pop();
        this._showError("Error al obtener los incurridos (página anterior).");
      }
    } else {
      await this._handleFirstPage();
      return;
    }

    this._finishLoadingState();
  }

  //#region First Page
  async _handleFirstPage() {
    if (!this._lastQuery || this._currentPage <= 1) return;

    if (this.type !== 'consultaAlma') {
        this._currentPage = 1;
        this.tableManager.goToPage(this._currentPage);
        
        if(this.type === 'incumplimientoIncurridos') {
           this.renderIncumplimientoIncurridosTable();
        } else if(this.type === 'verificarIncurridos') {
           this.renderverificarIncurridosTable();
        } else if(this.origenConsulta === 'ALMA') {
           this.renderConsultaIncurridosGSAlmaTable();
        } else {
           this.renderGSTable();
        }

        this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
        this._updatePaginationUI(true); // <-- Añade esto
        this.$searchComponent.changeApplySearchBtnState();
        return;
    }

    this._setLoadingState();

    const resultData = await this._fetchPage({ token: null, invertirOrden: false });

    if (resultData.code === 200) {
      const items = this._parsePayload(resultData.data);
      const savedTotal = this._totalItems;
      this._resetPaginationState();
      this._totalItems = savedTotal;
      this._nextToken = resultData.data?.nextToken ?? null;
      this.setTableData(items);
    } else {
      this._showError("Error al obtener los incurridos (primera página).");
    }

    this._finishLoadingState();
  }

//#region Last Page 
  async _handleLastPage() {
    
    if (this.type !== 'consultaAlma') {
      this._setLoadingState();
      this._currentPage = this.tableManager.totalPages;
      this.tableManager.goToPage(this._currentPage);
      
      if(this.type === 'incumplimientoIncurridos') {
         this.renderIncumplimientoIncurridosTable();
      } else if(this.type === 'verificarIncurridos') {
         this.renderverificarIncurridosTable();
      } else if(this.origenConsulta === 'ALMA') {
         this.renderConsultaIncurridosGSAlmaTable();
      } else {
         this.renderGSTable();
      }

      this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
      this._updatePaginationUI(true); // <-- Añade esto
      this.$searchComponent.changeApplySearchBtnState();
      return;
    }

    if (!this._lastQuery || !this._nextToken) return;

    this._setLoadingState();

    const resultData = await this._fetchPage({ token: null, invertirOrden: true });

    if (resultData.code === 200) {
      const items = this._parsePayload(resultData.data);
      const totalPages = Math.ceil(this._totalItems / this._pageSize);

      this._currentPage = totalPages > 0 ? totalPages : 1;
      this._currentToken = null;
      this._nextToken = null;
      this._tokenStack = [];
      this._isInvertedMode = true;
      this._currentTokenInverted = null;
      this._prevTokenInverted = resultData.data?.nextToken ?? null;
      this._tokenStackInverted = [];

      this.setTableData(items);
    } else {
      this._showError("Error al obtener los incurridos (última página).");
    }

    this._finishLoadingState();
  }

  //#region PAGE SIZE CHANGE
  async _handlePageSizeChange(e) {
    const newPageSize = e.detail.pageSize;    
    
    if (newPageSize === this._pageSize) return;
    
    this._pageSize = newPageSize;
    
    if (!this._lastQuery) return;
    
    this._setLoadingState();

    if(this.type !== 'consultaAlma') {
      // Recalcular paginación para el nuevo pageSize manteniendo la posición relativa
      const prevFirstIndex = (this._currentPage - 1) * (e.detail.prevPageSize ?? this._pageSize);
      this.tableManager.setPageLength(this._pageSize);
    
      // Calcula la nueva página para que el primer elemento anterior siga visible
      this._currentPage = Math.floor(prevFirstIndex / this._pageSize) + 1;
      this.tableManager.goToPage(this._currentPage);
      
      if(this.type === 'incumplimientoIncurridos') {
        await this.renderIncumplimientoIncurridosTable();
      } else if(this.type === 'verificarIncurridos') {
        await this.renderverificarIncurridosTable();
      } else if(this.origenConsulta === 'ALMA') {
        await this.renderConsultaIncurridosGSAlmaTable();
      } else {
        await this.renderGSTable();
      }

      this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
      this._updatePaginationUI(true);
      this.$searchComponent.changeApplySearchBtnState();
      return;
    }

    const resultData = await this._fetchPage({ token: null, calcularTotal: true, invertirOrden: false });

    if (resultData.code === 200) {
      const items = this._parsePayload(resultData.data);
      this._resetPaginationState();
      this._nextToken = resultData.data?.nextToken ?? null;
      
      const total = resultData.data?.totalRegistros;
      this._totalItems = (typeof total === 'number') ? total : (total != null ? Number(total) : null);
      
      this.setTableData(items);
    } else {
      this._showError("Error al obtener los incurridos.");
    }

    this._finishLoadingState();
  }

  // #region Class Methods:
  //#region GET DATA
  async getData(){
    const firstDayOfYear = moment().startOf('year').format('YYYY-MM-DD');
    const peticion = await this.dataManager.obtenerConsulta(firstDayOfYear, null);
    const personas = await this.dataManager.obtenerRecursos();
    const celulas = await this.dataManager.obtenerCelulas();
    this.peticion = peticion.data;
    this.personas = personas.data;
    this.celulas = celulas.data;

    await this.$searchComponent.getTarjetasPeticionesConsultaGS();
  }

  //#region LOAD RESULTS
  async loadResults(codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor, tipoConsulta, peticionesJira, peticionesGadget, peticionesOtros, origenConsulta, tareas) {
    if(this.type === 'consultaGS') {
      this.origenConsulta = origenConsulta;
        if(origenConsulta === 'ALMA') {
          this.loadConsultaIncurridosGSAlma(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, tipoConsulta, tareas);
        } else if(origenConsulta === 'GS') {
          this.loadConsultaIncurridosGS(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, peticionesJira, peticionesGadget, peticionesOtros, tipoConsulta, origenConsulta);
        }
    } else if(this.type === 'incumplimientoIncurridos') {
      this.loadIncumplimientoIncurridos(codigos, celulas, fechaInicio, fechaFin, tipoConsulta, origenConsulta);
    } else if(this.type === 'verificarIncurridos') {
      this.loadverificarIncurridos(codigos, fechaInicio, fechaFin, tipoConsulta);
    } else {
      this.loadConsultaIncurridosAlma(codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor, tipoConsulta);
    }
  }

  // Incurridos GS ALMA
  async loadConsultaIncurridosGSAlma(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, tipoConsulta, tareas) {

    this.$exportExcelBtn.disabled = true;
    try {
      const resultData = await this.dataManager.obtenerIncurridosGSAlma(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, tipoConsulta, tareas);
      if (resultData.code === 200) {
        const data = resultData.data;
        const dataIncurridosAlma = data.incurridos;
        this.ultimaEjecucion = data.ultimaEjecucion;
        this.tableManager.setData(dataIncurridosAlma);
        this.setTableData();
        // Actualiza paginación
        this._totalItems = Array.isArray(dataIncurridosAlma) ? dataIncurridosAlma.length : 0;
        this._currentPage = 1;
        this.$exportExcelBtn.disabled = false;
      } else {
          const mensaje = resultData?.message || "Error al obtener los incurridos.";
      this.notyf.error("Error al obtener los incurridos.");
      }
    } catch (error) {
      this.notyf.error("Error al obtener los incurridos.");
    }
    this._finishLoadingState();

  }

  // Incurridos GS
  async loadConsultaIncurridosGS(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, peticionesJira, peticionesGadget, peticionesOtros, tipoConsulta, origenConsulta) {
    this.$exportExcelBtn.disabled = true;
    try {
      const resultData = await this.dataManager.obtenerIncurridosGS(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, peticionesJira, peticionesGadget, peticionesOtros, tipoConsulta, origenConsulta);

      if (resultData.code === 200) {
        const data = resultData.data;
        this.tableManager.setData(data);
        this.setTableData();
        // Actualiza paginación
        this._totalItems = Array.isArray(data) ? data.length : 0;
        this._currentPage = 1;

        this.$exportExcelBtn.disabled = false;
      } else {
        const mensaje = resultData?.message || "Error al obtener los incurridos.";
      this.notyf.error("Error al obtener los incurridos.");
     }
    } catch (error) {
      this.notyf.error("Error al obtener los incurridos.");
    }

    this._finishLoadingState();
  }

  async handleTableSorted(event) {
       if (this.tableManager.pagination) {
           if (this.type !== 'consultaAlma') {
               // sortWithPagination ya re-renderizó la tabla; solo re-adjuntamos callbacks sin resetear el orden
               this.tableManager.updateStatusRowVisibility();
               this.statusSearchFilters(false);
               this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
               this.tableManager.setToolTip();
           } else {
               await this.setTableData(this.tableManager._filtered);
           }
       }
   }

async _aplicarBusquedaPrincipalHandler(e) {
    const detail = e?.detail ?? {};
    this._lastQuery = detail;
    const resultData = await this.dataManager.obtenerIncumplimientoIncurridosPrincipal();
   
    if (resultData.code === 200) {
      const data = resultData.data;
      this.tableManager.setData(data);
      this.setTableData();
      // Actualiza paginación
      this._totalItems = Array.isArray(data) ? data.length : 0;
      this._currentPage = 1;
      this._updateFechaActualLabel();
      this.$searchComponent.setDatas(this.peticion, this.personas, this.celulas);
    } else {
      this._showError("Error al obtener los incurridos.");
    }
      this._finishLoadingState();
  }

  //#region LOAD INCUMPLIMIENTO
  async loadIncumplimientoIncurridos(codigos, celulas, fechaInicio, fechaFin, tipoConsulta, origenConsulta) {    
      this._lastQuery = { codigos, celulas, fechaDesde: fechaInicio, fechaHasta: fechaFin, tipoConsulta, origenConsulta };
      const resultData = await this.dataManager.obtenerIncumplimientoIncurridos(codigos, celulas, fechaInicio, fechaFin, tipoConsulta, origenConsulta);

      if (resultData.code === 200) {
        const data = resultData.data;
        let dataIncurridos;
       
        if(origenConsulta === 'ALMA') {
          this.ultimaEjecucion = data.ultimaEjecucion;
          dataIncurridos = data.incurridos;
        } else {
          dataIncurridos = data;
        }
        
        this.tableManager.setData(dataIncurridos);
        this.setTableData();
        // Actualiza paginación
        this._totalItems = Array.isArray(dataIncurridos) ? dataIncurridos.length : 0;
        this._currentPage = 1;
      } else {
        this._showError("Error al obtener los incurridos.");
      }
      this._finishLoadingState();
  }
    

  // Incurridos Alma
  async loadConsultaIncurridosAlma(codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor, tipoConsulta) {
    const resultData = await this.dataManager.obtenerIncurridosPag(
      codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor,
      this._pageSize, null, true, false, tipoConsulta
    );
    if (resultData.code === 200) {
      const payload = resultData.data;
      const items = this._parsePayload(payload);
      this._nextToken = payload?.nextToken ?? null;
      const total = payload?.totalRegistros;
      this._totalItems = (typeof total === 'number') ? total : (total != null ? Number(total) : null);
      this.setTableData(items);
    } else {
      this._showError("Error al obtener los incurridos.");
    }

    this._finishLoadingState();
  }

  async loadverificarIncurridos(codigos, fechaInicio, fechaFin, tipoConsulta) {
    this._lastQuery = { codigos, fechaDesde: fechaInicio, fechaHasta: fechaFin, tipoConsulta };
    const resultData = await this.dataManager.consultaVerificarIncurridos(codigos, fechaInicio, fechaFin, tipoConsulta);
    if (resultData.code === 200) {
      const data = resultData.data;
      console.log(data);
      
      this.tableManager.setData(data);
      this.setTableData();
      this._totalItems = Array.isArray(data) ? data.length : 0;
      this._currentPage = 1;
    } else {
      this._showError("Error al obtener los incurridos.");
    }
    this._finishLoadingState();
  }

  async loadData(){

    let message = "Obteniendo datos...";

    if(this.type === 'incumplimientoIncurridos') { 
      message = "Obteniendo Incumplimientos de la semana actual...";
    }

    this._showStatusRow(message);
    await this.getData();
    await sleep(1000);
    if (this.type === 'consultaGS' || this.type === 'verificarIncurridos' || this.type === 'incumplimientoIncurridos') {
        await this._loadSavedSearches();
    }
    if(this.type === 'incumplimientoIncurridos') {
      this.$searchComponent.setLoadPrincipalCharge();
      return;
    }
    this._showStatusRow("Utilice los filtros de búsqueda para obtener resultados.");
    this.$searchComponent.setDatas(this.peticion, this.personas, this.celulas);
  }
  
  setLoadMessage() {
    this._showStatusRow("Obteniendo Incurridos...");
  }

  //#region SET TABLE DATA
  async setTableData(data) {
    if(this.type === 'consultaGS') {
      this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
      this.tableManager.resetSortFilter();
      if(this.origenConsulta === 'ALMA') {
        await this.renderConsultaIncurridosGSAlmaTable();
      } else if(this.origenConsulta === 'GS') {
        await this.renderGSTable();
      }
    } else if(this.type === 'incumplimientoIncurridos') {
      this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
      this.tableManager.resetSortFilter();
      await this.renderIncumplimientoIncurridosTable();
    } else if(this.type === 'verificarIncurridos') {
      this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
      this.tableManager.resetSortFilter();
      await this.renderverificarIncurridosTable();
    } else {
      await this.renderAlmaTable(data);
    }

    this.tableManager.updateStatusRowVisibility();
    this.statusSearchFilters(false);
    this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
    this.tableManager.setToolTip();
  }

  async setView(viewKey) {
        const view = componentTemplate.VIEWS[viewKey];
        if (!view) return;

        // Cambiar columnas
        this.shadowRoot.getElementById("tablaConsultaHeaders").innerHTML = view.headers;

        // Cambiar clase tabla
        this.$tableConsulta.className = view.tableClass;

        // Inicializar TableManager
        this.tableManager = new TableManager(this.$tableConsulta);

        // Restaurar paginación en el nuevo TableManager (se pierde al recrearlo)
        if (this.type !== 'consultaAlma') {
            this.tableManager.pagination = this.$paginationComponent;
            this.tableManager.setPageLength(this._pageSize);
        }

        // Eliminar el event listener del boton clearSearchs para evitar que se acumulen múltiples listeners al cambiar de vista
        this.$clearSearchs.removeEventListener('click', this._receiveClearSearchsEventBound);
        this._receiveClearSearchsEventBound = this._receiveClearSearchsEvent.bind(this);
        this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEventBound);

        this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);

        // Row template actual
        this.currentRowTemplate = view.rowTemplate;

        // Reset tabla
        this.tableManager.resetTableOrder();
        this.tableManager.emptyTableBody();
        this._syncSearchFilterPlaceholders();
    }

  //#region Render Consulta Incurridos GS ALMA
  async renderConsultaIncurridosGSAlmaTable(clear = false) {
    let pageData = this.tableManager.getPageData();

      if(!clear || pageData.length === 0) {
        this.tableManager.emptyTableBody();
        if(!pageData || pageData.length === 0) {
             if (this.tableManager.pagination) {
                  this.$paginationComponent.setPaginationData(
                      this.tableManager._filtered.length,
                      this.tableManager.pageLength,
                      this.tableManager.currentPage
                  );
              }
          this.$infoMessage.textContent = `Última actualización de datos de ALMA: ${this.ultimaEjecucion ? moment(this.ultimaEjecucion.FechaUltimaEjecucion.date).format('DD/MM/YYYY HH:mm:ss') : 'Desconocida'}`;
          this._showStatusRow("No se han encontrado incurridos en el periodo seleccionado.");
          return;
        }
      }

      this.tableManager.renderTableBody(
          pageData,
          (rowData) => this.currentRowTemplate.stringFormat({
              persona: rowData['Recurso'] ?? '',
              eid: rowData['EID'] ?? '',
              expediente: rowData['Expediente'] ?? '',
              celula: rowData['Celulas'] ?? '',
              responsable: rowData['Responsable'] ?? '',
              codigo: rowData['Codigo'] ?? '',
              titulo: rowData['Titulo'] ?? '',
              nivelAgrupacion: rowData['NivelAgrupacion'] ?? '',
              fecha: rowData.Fecha && rowData.Fecha.date ? moment(rowData.Fecha.date).format('DD/MM/YYYY') : '',
              horas: rowData['Horas'] ?? '',
              tipoDeHora: rowData['TipoDeHora'] ?? '',
              infoOrigen: rowData['INFO_ORIGEN'] ?? '',
              idAlma: rowData['ID_ALMA'] ?? '',
              traceability: rowData['TRACEABILITY'] ?? '',
          }),
          (rowData) => ({
              'data-paginationId': `${rowData['Recurso'] ?? ''}_${rowData['Expediente'] ?? ''}_${rowData['Fecha'] ?? ''}`
          })
      );

      this.$infoMessage.textContent = `Última actualización de datos de ALMA: ${this.ultimaEjecucion ? moment(this.ultimaEjecucion.FechaUltimaEjecucion.date).format('DD/MM/YYYY HH:mm:ss') : 'Desconocida'}`;

        if (this.tableManager.pagination) {
            this.$paginationComponent.setPaginationData(
                this.tableManager._filtered.length,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
        }
  }

  //#region Render GS
  async renderGSTable(clear = false) {    
      let pageData = this.tableManager.getPageData();

      if(!clear || pageData.length === 0) {
        this.tableManager.emptyTableBody();
      
        if(!pageData || pageData.length === 0) {
             if (this.tableManager.pagination) {
                  this.$paginationComponent.setPaginationData(
                      this.tableManager._filtered.length,
                      this.tableManager.pageLength,
                      this.tableManager.currentPage
                  );
              }
          this._showStatusRow("No se han encontrado incurridos en el periodo seleccionado.");
          return;
        }
      }


      this.tableManager.renderTableBody(
          pageData,
          (rowData) => this.currentRowTemplate.stringFormat({
              tipo: rowData['TIPO_PETICION'] ?? '',
              persona: rowData['RECUR_DESC'] ?? '',
              eid: rowData['INFRE_ID_ACCENTURE'] ?? '',
              expedienteIbd: rowData['INFRE_EXPED_IBD'] ?? '',
              celula: rowData['CELULA'] ?? '',
              tipoTrabajo: rowData['WORK_TYPE'] ?? '',
              proyectoJira: rowData['PROYECTO_JIRA'] ?? '',
              padre: rowData['PARENT'] ?? '',
              tarea: rowData['WORK_ITEM_KEY'] ?? '',
              tecnologia: rowData['TECNOLOGIA_DESCRIPCION'] ?? '',
              gadgetNoFact: rowData['GADGET_NO_FACTURABLE'] ?? '',
              gadgetFact: rowData['GADGET_FACTURABLE'] ?? '',
              fecha: rowData.FECHA && rowData.FECHA.date ? moment(rowData.FECHA.date).format('DD/MM/YYYY') : '',
              horas: this._formatHoursValue(rowData['HORAS']) ?? '',
              tipoIncurrido: rowData['TIPO'] ?? '',
              idAlma: rowData['ID_ALMA'] ?? '',
              traceability: rowData['TRACEABILITY'] ?? '',
          }),
          (rowData) => ({
              'data-paginationId': `${rowData['INFRE_ID_ACCENTURE'] ?? ''}_${rowData['INFRE_EXPED_IBD'] ?? ''}_${rowData.FECHA?.date ?? ''}`
          })
      );

        if (this.tableManager.pagination) {

            this.$paginationComponent.setPaginationData(
                this.tableManager._filtered.length,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
        }
  }

  //#region Render Incumplimiento
  async renderIncumplimientoIncurridosTable(clear = false) {      
      let pageData = this.tableManager.getPageData();

      if(!clear || pageData.length === 0) {
        this.tableManager.emptyTableBody();
      
        if(!pageData || pageData.length === 0) {
             if (this.tableManager.pagination) {
                  this.$paginationComponent.setPaginationData(
                      this.tableManager._filtered.length,
                      this.tableManager.pageLength,
                      this.tableManager.currentPage
                  );
              }
          this._showStatusRow("No se han encontrado incumplimientos en el periodo seleccionado.");
          return;
        }
      }

      this.tableManager.renderTableBody(
          pageData,
          (rowData) => componentTemplate.ConsultarowIncumplimientoTemplate.stringFormat({
              eid: rowData['INFRE_ID_ACCENTURE'] ?? '',
              persona: rowData['RECUR_DESC'] ?? '',
              expediente: rowData['INFRE_EXPED_IBD'] ?? '',
              celula: rowData['CELULA'] ?? '',
              fecha: rowData.FECHA && rowData.FECHA.date ? moment(rowData.FECHA.date).format('DD/MM/YYYY') : '',
              calendario: rowData['CALEN_DESC'] ?? '',
              horasEsperadas: this._formatHoursValue(rowData['HORAS_ESPERADAS']) ?? '',
              horasReales: this._formatHoursValue(rowData['HORAS_REALES']) ?? '',
              diferenciasHoras: this._formatHoursValue(rowData['DIFERENCIA_HORAS']) ?? '',
              estado: rowData['Estado'] ?? '',
          }),
          (rowData) => ({
              'data-paginationId': `${rowData['INFRE_ID_ACCENTURE'] ?? ''}_${rowData['INFRE_EXPED_IBD'] ?? ''}_${rowData.FECHA?.date ?? ''}`
          })
      );

      if(this.origenConsulta === 'ALMA') {
      this.$infoMessage.textContent = `Última actualización de datos de ALMA: ${this.ultimaEjecucion ? moment(this.ultimaEjecucion.FechaUltimaEjecucion.date).format('DD/MM/YYYY HH:mm:ss') : 'Desconocida'}`;
      }

        if (this.tableManager.pagination) {

            this.$paginationComponent.setPaginationData(
                this.tableManager._filtered.length,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
        }
  }

  //#region Render Alma
  async renderAlmaTable(data) {
     const sorted = [...data].sort((a, b) => {
      const collator = new Intl.Collator('es-ES', { sensitivity: 'base', ignorePunctuation: true });
      const nameA = (a.Recurso || '').trim();
      const nameB = (b.Recurso || '').trim();
      return collator.compare(nameA, nameB);
    });

    this.tableManager.emptyTableBody();
    this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
    this.tableManager.resetSortFilter(1);

    for (let i = 0; i < sorted.length; i++) {
      const rowData = sorted[i];
      let row = componentTemplate.ConsultarowTemplate.stringFormat({
        persona: rowData.Recurso ?? '',
        expediente: rowData.Expediente ?? '',
        nivelAgrupacion: rowData.NivelAgrupacion ?? '',
        responsable: rowData.Responsable ?? '',
        fecha: rowData.Fecha,
        incurridos: rowData.Horas ?? '',
        tipoIncurrido: rowData.TipoDeHora ?? '',
        peticion: rowData.Codigo ? `${rowData.Codigo}-${rowData.Version}` : '',
        titulo: rowData.Titulo ?? '',
        infoOrigen: rowData.INFO_ORIGEN ?? '',
        celula: rowData.Celulas ?? ''
      });
      const template = document.createElement('template');
      template.innerHTML = row;
      this.$tableBodyConsulta.appendChild(template.content.cloneNode(true));
    }
  }

  async renderverificarIncurridosTable(clear = false) {
      let pageData = this.tableManager.getPageData();
      if(!clear || pageData.length === 0) {
        this.tableManager.emptyTableBody();
        if(!pageData || pageData.length === 0) {
             if (this.tableManager.pagination) {
                  this.$paginationComponent.setPaginationData(
                      this.tableManager._filtered.length,
                      this.tableManager.pageLength,
                      this.tableManager.currentPage
                  );
              }
          this._showStatusRow("No se han encontrado incurridos en el periodo seleccionado.");
          return;
        }
      }
      this.tableManager.renderTableBody(
        pageData,
        (rowData) => componentTemplate.ConsultarowVerificarTemplate.stringFormat({
            eid: rowData['Enterprise ID'] ?? '',
            fecha: rowData.Día && rowData.Día.date ? moment(rowData.Día.date).format('DD/MM/YYYY') : '',
            idWorkProductAlma: rowData['ID WorkProduct ALMA'] ?? '',
            traceability: rowData['Traceability'] ?? '',
            persona: rowData['RECUR_DESC'] ?? '',
            expediente: rowData['INFRE_EXPED_IBD'] ?? '',
            celula: rowData['CELULAS_DIA'] ?? '',
            gsHoras: rowData['GS_HORAS'] == '.00' ? '0.00' : rowData['GS_HORAS'] ?? '',
            gsOvertime: rowData['GS_OVERTIME'] == '.00' ? '0.00' : rowData['GS_OVERTIME'] ?? '',
            almaHoras: rowData['ALMA_HORAS'] == '.00' ? '0.00' : rowData['ALMA_HORAS'] ?? '',
            almaOvertime: rowData['ALMA_OVERTIME'] == '.00' ? '0.00' : rowData['ALMA_OVERTIME'] ?? '',
            difHoras: rowData['DIF_HORAS'] == '.00' ? '0.00' : rowData['DIF_HORAS'] ?? '',
            difOvertime: rowData['DIF_OVERTIME'] == '.00' ? '0.00' : rowData['DIF_OVERTIME'] ?? '',
            estado: rowData['ESTADO'] ?? '',
            gsDetalleKeys: rowData['GS_DETALLE_KEYS'] ?? '',
            gsDetalleTareas: rowData['GS_DETALLE_TAREAS'] ?? '',
        }),
        (rowData) => ({
            'data-paginationId': `${rowData['RECUR_DESC'] ?? ''}_${rowData['INFRE_EXPED_IBD'] ?? ''}_${rowData.FECHA?.date ?? ''}`
        })
    );

    if (this.tableManager.pagination) {
        this.$paginationComponent.setPaginationData(
            this.tableManager._filtered.length,
            this.tableManager.pageLength,
            this.tableManager.currentPage
        );
    }
  }

    _formatHoursValue(value) {
      let formatted = value ?? '';

      if (typeof formatted === 'number') {
        formatted = formatted.toString();
      }

      if (typeof formatted !== 'string') {
        return '';
      }

      formatted = formatted.trim().replace('.', ',');
      formatted = formatted.replace(/^,/, '0,');
      formatted = formatted.replace(/,(\d*?)0+$/, (_, decimales) =>
        decimales ? `,${decimales}` : ''
      );

      return formatted;
    }

  statusSearchFilters(status = false) {
    const thCount = this.$trSearchFilters.children.length;
    let values = [];

    for (let i = 0; i < thCount; i++) {
      let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
      let searchFilter = searchTh.get(0).querySelector('slot')?.assignedElements()[0];
      if (!searchFilter) continue;
      searchFilter.setDisabled(status);
      if (!status) {
        values.push(searchFilter.getInputValue());
      }
    }

    if (status || values.every(value => value === '')) {
      this.$clearSearchs.classList.add('clearVisibility');
    } else {
      this.$clearSearchs.classList.remove('clearVisibility');
    }
  }

  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }

    // #region Private Methods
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
    let templateToPut;
    if(this.type === 'consultaGS') {
      templateToPut = componentTemplate.mainGsTemplate;
    } else if(this.type === 'incumplimientoIncurridos') {
      templateToPut = componentTemplate.mainIncumplimientosTemplate;
    } else if(this.type === 'verificarIncurridos') {
      templateToPut = componentTemplate.mainVerificarTemplate;
    } else {
      templateToPut = componentTemplate.mainTemplate;
    }

    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${templateToPut}
      `;

      if(this.type === 'consultaGS') {
        this.setView('GS');
      }

      if(this.$paginationComponent) {
        this.$paginationComponent.disabledPaginationButtons(true);
      }

    if(this.PermisosVisibilidad && !this.PermisosVisibilidad.includes('carga-incurridos-alma')) {
        if(this.$exportExcelBtn) {
          this.$exportExcelBtn.style.display = 'none';
        }

        if( this.$cargarAlmaBtn) {
          this.$cargarAlmaBtn.style.display = 'none';
        }
    } else {
        if(this.type === 'consultaGS') {
          this.$exportExcelBtn.addEventListener('click', this._exportToExcelALMA.bind(this));
          this.$cargarAlmaBtn.addEventListener('click', this._handleCargarAlma.bind(this));
        }
    }

    this.tableManager = new TableManager(this.$tableConsulta);

    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    this.addEventListener('aplicar-busqueda', this._aplicarBusquedaHandler.bind(this));
    this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEvent.bind(this));
    document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
    this.addEventListener('data-picker-reset', this._handleDataPickerRequest.bind(this));
    this.addEventListener('aplicar-busqueda-principal', this._aplicarBusquedaPrincipalHandler.bind(this));
    this.addEventListener('tableSorted', this.handleTableSorted.bind(this));

    // Configuración inicial de paginación
      this.tableManager.pagination = this.$paginationComponent;
      this._pageSize = 500;
      this.$paginationComponent.setDefaultPageSize(this._pageSize);
      this.tableManager.setPageLength(this._pageSize);
      this.$paginationComponent.showPageSizeSelect(true);
    

    this.addEventListener('next-page', this._handleNextPage.bind(this));
    this.addEventListener('prev-page', this._handlePrevPage.bind(this));
    this.addEventListener('first-page', this._handleFirstPage.bind(this));
    this.addEventListener('last-page', this._handleLastPage.bind(this));
    this.addEventListener('page-size-changed', this._handlePageSizeChange.bind(this));
    

    if(this.type === 'consultaGS') {
      this.$exportExcelBtn.addEventListener('click', this._exportToExcelALMA.bind(this));
      this.$cargarAlmaBtn.addEventListener('click', this._handleCargarAlma.bind(this));
    }
    if (this.type === 'incumplimientoIncurridos' || this.type === 'verificarIncurridos' || this.type === 'consultaGS') {
      this.addEventListener('guardar-busqueda', this._handleGuardarBusqueda.bind(this));
      this.addEventListener('eliminar-busqueda', this._handleEliminarBusqueda.bind(this));
    }
    queueMicrotask(() => this._syncSearchFilterPlaceholders());
  }
}

customElements.define("consulta-incurridos-filtro-component", ConsultaIncurridosFiltro);