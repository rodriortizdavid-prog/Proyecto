import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./IncurridosTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { IncurridoData } from "./IncurridosData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";

export class Incurridos extends HTMLElementBase {
  // #region Class variables:

  dataManager = new IncurridoData();

  /** @type {TableManager} */
  tableManagerIncurrido;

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

  get $divTablaIncurrido() {
    return this.shadowRoot.getElementById("divtablaIncurrido")
  }

  get $tableIncurrido() {
    return this.shadowRoot.getElementById("tablaIncurrido")
  }

  get $tableHeaders() {
    return this.$tableIncurrido.getElementsByTagName('th')
  }

  get $tableBodyIncurrido() {
    return this.shadowRoot.getElementById("tbodyIncurrido")
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });
    this.loadTemplate();
  }

  // #region Event Handlers:

  // #region Class Methods:
  async getData(){    
    const json = await this.dataManager.obtenerIncurridos();
    this.data = json.data;
  }

  ocultarTabla() {
    // Ocultar la tabla de incurridos
    if (this.$divTablaIncurrido.classList.contains("visible-fade")) {
      this.$divTablaIncurrido.classList.remove("visible-fade");
      this.$divTablaIncurrido.classList.add("hidden-fade");
    }
  }

  monstrarTabla(peticion){    
    // Ensure the incurrido table div is visible
    if (this.$divTablaIncurrido.classList.contains("hidden-fade")) {
      this.$divTablaIncurrido.classList.remove("hidden-fade");
      this.$divTablaIncurrido.classList.add("visible-fade");
    }

    // Remove the last two characters from peticion
    const searchKey = peticion.slice(0, -2);

    // Efficiently loop through data to get matching rows based on codigo
    const matchedRows = [];
    const dataRows = this.data; // assuming this.data is an array with more than 2000 items
    for (let i = 0, len = dataRows.length; i < len; i++) {
      // Check if the codigo property of the current row matches the searchKey
      if (dataRows[i].Codigo === searchKey) {
        matchedRows.push(dataRows[i]);
      }
    }
    
    matchedRows.sort((a, b) => a.Persona.localeCompare(b.Persona));

    // Load the matched rows to the table
    this.loadData(matchedRows);
  }


  getDatosConPeticiones(peticiones) {
    let datosConPeticiones = [];
    const dataRows = this.data;
    
    // Loop through peticiones instead of dataRows
    for (let i = 0, len = peticiones.length; i < len; i++) {
      const peticion = peticiones[i];
      // Remove the last two characters from peticion
      const searchKey = peticion.slice(0, -2);
      
      // Find matching rows in dataRows
      for (let j = 0, dataLen = dataRows.length; j < dataLen; j++) {
        const rowData = dataRows[j];
        // Check if the codigo property matches the searchKey
        if (rowData.Codigo === searchKey) {
          // Create a copy of rowData to avoid modifying the original data
          const modifiedRowData = {...rowData};
          let totalFloat = parseFloat(modifiedRowData.TotalEuros);
          let totalText = totalFloat.toFixed(2);
          modifiedRowData.TotalEuros = totalText.replace('.', ',') + '€';
          // Set the Codigo to the original peticion (not the sliced version)
          modifiedRowData.Codigo = peticion;
          modifiedRowData.Incurrido = modifiedRowData.Incurrido.replace('.', ',');
          datosConPeticiones.push(modifiedRowData);
        }
      }
    }
    
    return datosConPeticiones;
  }

  loadData(rows){
    // Clear the table body first
    this.tableManagerIncurrido.emptyTableBody();

    // Iterate over the rows and add them to the table
    for (let i = 0, len = rows.length; i < len; i++) {
      const rowData = rows[i];

      let totalFloat = parseFloat(rowData.TotalEuros);
      let totalText = totalFloat.toFixed(2);
      
      let rowHTML = componentTemplate.IncurridorowTemplate.stringFormat({
        persona: rowData.Persona,
        expendiente: rowData.Expendiente,
        incurrido: rowData.Incurrido.replace('.', ','),
        total: totalText.replace('.', ',') + '€'
      });
      const template = document.createElement('template');
      template.innerHTML = rowHTML;
      const tr = template.content.cloneNode(true);
      
      this.$tableBodyIncurrido.appendChild(tr);
    }
    // Update table status if applicable
    this.tableManagerIncurrido.updateStatusRowVisibility();
    this.tableManagerIncurrido.resetSortFilter(1);
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManagerIncurrido = new TableManager(this.$tableIncurrido);
  }
}

customElements.define("incurridos-component", Incurridos);