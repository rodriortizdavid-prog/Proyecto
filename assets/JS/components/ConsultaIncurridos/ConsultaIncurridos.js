import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./ConsultaIncurridosTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { ConsultaIncurridoData } from "./ConsultaIncurridosData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';
import { log } from "../Logger.js?v=20260220_1";

export class ConsultaIncurridos extends HTMLElementBase {

  // #region Class variables:
  dataManager = new ConsultaIncurridoData();

  incurridosDataLoaded = false;

  get incurrido() {
    return this.shadowRoot.querySelector('slot[name="incurridosComponent"]').assignedElements()[0];
  }

  /** @type {TableManager} */
  tableManagerConsulta;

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

  get data() {
    return JSON.parse(this._data);
  }

  set data(v) {
    this._data = JSON.stringify(v);
  }

  get type() {
    return this.dataset.type;
  }

  /**
  *@type {SearchFilter}
   */
  get $searchFilters() {
    return this.shadowRoot.querySelector('slot[name^="search"]').assignedElements();
  }

  get $divtablaIncurrido() {
    return this.shadowRoot.getElementById("divtablaIncurrido");
  }

  get $tablaSearchFilters() {
    return this.shadowRoot.getElementById("tablaConsulta0");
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

  get $trSearchFilters() {
      return this.shadowRoot.getElementById("trSearchFilters");
  }
  
  get $clearSearchs() {
      return this.shadowRoot.getElementById("clearSearchs");
  }


  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
    this.loadData();
  }

  // #region Event Handlers:

  // Este método se llama cuando se recibe un evento de filtro de búsqueda
  _receiveSearchFilterEvent(e) {
    e.stopPropagation();
    this.tableManagerConsulta.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);
    this.incurrido.ocultarTabla();
  }

  _receiveClearSearchsEvent(e) {
    e.stopPropagation();
    this.tableManagerConsulta.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
    this.tableManagerConsulta.deselectSelectedRow();
    this.incurrido.ocultarTabla();

  }

  _receiveExportToExcelEvent(e) {
    e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

    var ConsultaData = this.getDataVisibleFromTable();
    
    if (this.export2ExcelComponent && this.export2ExcelComponent.initWorkbook) {
        this.export2ExcelComponent.initWorkbook();
    }
    // Añade la cabecera a la primera fila
    this.export2ExcelComponent.addWorksheet('Consulta');
    let headers = ['PETICIÓN', 'TÍTULO', 'TIPO PETICIÓN', 'NIVEL AGRUPACIÓN', 'RESPONSABLE'];
    this.export2ExcelComponent.addRowToWorksheet('Consulta', headers);
    let peticiones = [];
    
    for (let i = 0; i < ConsultaData.length; i++) {
      const consulta = ConsultaData[i];
      let peticion = consulta["Petición"];
      peticiones.push(peticion);
      let titulo = consulta["Título"];
      let tipoPeticion = consulta["Tipo Petición"];
      let nivelAgrupacion = consulta["Nivel Agrupación"];
      let responsable = consulta["Responsable"];
      let rowData = [peticion, titulo, tipoPeticion, nivelAgrupacion, responsable];
      this.export2ExcelComponent.addRowToWorksheet('Consulta', rowData);
    }

    let datosInrurridos = this.incurrido.getDatosConPeticiones(peticiones);
    this.export2ExcelComponent.addWorksheet('Incurridos');
    let headersIncurridos = ['PETICIÓN', 'PERSONA', 'EXPENDIENTE', 'INCURRIDO', 'TOTAL'];
    this.export2ExcelComponent.addRowToWorksheet('Incurridos', headersIncurridos);
    for (let i = 0; i < datosInrurridos.length; i++) {
      const incurrido = datosInrurridos[i];
      let peticion = incurrido["Codigo"];
      let persona = incurrido["Persona"];
      let expediente = incurrido["Expendiente"];
      let incurridoValue = incurrido["Incurrido"];
      let total = incurrido["TotalEuros"];
      let rowData = [peticion, persona, expediente, incurridoValue, total];
      this.export2ExcelComponent.addRowToWorksheet('Incurridos', rowData);
    }
    this.export2ExcelComponent.changeColumnType('Incurridos', 4, '#,##0.00');
    this.export2ExcelComponent.changeColumnType('Incurridos', 5, '"$"#,##0.00');

    this.export2ExcelComponent.write("Consulta_Incurridos.xlsx");
  }

  // Este método se llama cuando se hace clic en una fila de la tabla
  registerRowClickEvent(row) {
    if (!this.incurridosDataLoaded) {
      return;
    }

    const clickedRow = row;
    if (!clickedRow) return;

    // Get the text content of the first column
    const peticion = clickedRow.cells[0]?.textContent;

    this.incurrido.monstrarTabla(peticion);
  }

  // #region Class Methods:
  async getData(){
    const json = await this.dataManager.obtenerConsultaIncurridos();
    this.data = json.data;
  }

  async loadData(){

    var row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.$tableHeaders.length,
      mensaje: "Obteniendo Resultados..."
    })
    var template = document.createElement('template');
    template.innerHTML = row;
    var tr = template.content.cloneNode(true);
    this.$tableBodyConsulta.appendChild(tr);

    await this.getData();
    await sleep(1000);
    this.tableManagerConsulta.emptyTableBody();
    
    for (let i = 0; i < this.data.length; i++) {
      const process = this.data[i];
      let row = componentTemplate.ConsultarowTemplate.stringFormat({
        peticion: process.Peticion,
        titulo: process.Titulo,
        tipoPeticion: process.TipoPeticion,
        nivelAgrupacion: process.NivelAgrupacion,
        responsable: process.Responsable
      })
      var template = document.createElement('template');
      template.innerHTML = row;
      var tr = template.content.cloneNode(true);
      this.$tableBodyConsulta.appendChild(tr);
    }

    this.tableManagerConsulta.updateStatusRowVisibility();
    this.statusSearchFilters(false);
    await this.incurrido.getData();
    this.incurridosDataLoaded = true;
    this.tableManagerConsulta.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
    this.tableManagerConsulta.setToolTip();
  }

  // Este método sincroniza los anchos de las cabeceras de la tabla y los filtros de búsqueda
  statusSearchFilters(status = false) {
    if (status === false) {
      const thCount = this.$trSearchFilters.children.length;
      let values = [];
      
      for (let i = 0; i < thCount; i++) {
        let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
        let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
        searchFilter.setDisabled(status);
        values.push(searchFilter.getInputValue());
      }
      
      if (values.every(value => value === '')) {
        this.$clearSearchs.classList.add('clearVisibility');
      } else {
        this.$clearSearchs.classList.remove('clearVisibility');
      }
    } else {
      const thCount = this.$trSearchFilters.children.length;
      for (let i = 0; i < thCount; i++) {
        let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
        let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
        searchFilter.setDisabled(status);
      }
      this.$clearSearchs.classList.add('clearVisibility');
    }
  }

  getDataVisibleFromTable() {
    return this.tableManagerConsulta.getDataVisibleFromTable();
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManagerConsulta = new TableManager(this.$tableConsulta);
    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEvent.bind(this));
    document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
  }
}

customElements.define("consulta-incurridos-component", ConsultaIncurridos);