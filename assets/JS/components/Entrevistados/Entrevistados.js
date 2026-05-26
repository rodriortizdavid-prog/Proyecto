import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./EntrevistadosTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { EntrevistadosData } from "./EntrevistadosData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { Export2Excel } from "../Export2Excel/Export2Excel.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

export class Entrevistados extends HTMLElementBase {

  // #region Class variables:
  dataManager = new EntrevistadosData();

  /** @type {TableManager} */
  tableManager;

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

  get $tableEntrevistado() {
    return this.shadowRoot.getElementById("tablaEntrevistado");
  }

  get $tableBodyEntrevistado() {
    return this.shadowRoot.getElementById("tbodyEntrevistado");
  }

  get $tableHeaders() {
    return this.$tableEntrevistado.getElementsByTagName('th');
  }

  get $trSearchFilters() {
      return this.shadowRoot.getElementById("trSearchFilters");
  }
  
  get $clearSearchs() {
      return this.shadowRoot.getElementById("clearSearchs");
  }
  
  get $addEntrevistado() {
    return this.shadowRoot.getElementById("btnAñadirEntrevistado");
  }

  get $modalEntrevistados() {
    return this.shadowRoot.querySelector('slot[name="modalEntrevistadosComponent"]').assignedElements()[0];
  }

  get $getEditButtons() {
    return this.shadowRoot.querySelectorAll('.btnEditar');
  }

  get $getDeleteButtons() {
    return this.shadowRoot.querySelectorAll('.btnEliminar');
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
    this.tableManager.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);
  }

  _receiveClearSearchsEvent(e) {
    e.stopPropagation();
    this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
    this.tableManager.deselectSelectedRow();
  }

  _addEntrevistadoEventHandler() {
    this.$modalEntrevistados.openModal();
  }

  _editEntrevistadoEventHandler(e) {
    e.stopPropagation();
    const btn = e.target;
    const row = btn.closest('tr');
    const id = row.dataset.id;
    const [personaEntrevistada, tecnologia, personaEntrevistadores, comentarios, localidad, fecha] = Array.from(row.querySelectorAll('td'))
    .map(td => td.textContent.trim());
    this.$modalEntrevistados.openModal(id, personaEntrevistada, tecnologia, personaEntrevistadores, comentarios, fecha, localidad);
  }

  _deleteRowEventHandler(e) {
    e.stopPropagation();
    const btn = e.target;
    const row = btn.closest('tr');
    const id = row.dataset.id;

            this.notyf.confirm(
            `¿Está seguro de querer borrar la fila?`,
            async () => {
                    this.deleteData(id, row)         
                },
                () => {
                    // Acción al cancelar (opcional)
                }
        );
  }

  _saveEntrevistadoEventHandler(e) {
    e.stopPropagation();
    const formData = e.detail;
    
    if (formData.isEdit) {
      this.updateEntrevistado(formData);
    } else {
      this.createEntrevistado(formData);
    }
  }

  _receiveExportToExcelEvent(e) {
    e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

    var EntrevistadoData = this.getDataVisibleFromTable();
    this.export2ExcelComponent.initWorkbook();

    let page = 'Entrevistados';
    this.export2ExcelComponent.addWorksheet(page);

    // Cogemos los headers de la última fila del thead (títulos reales)
    const headerRow = this.$tableEntrevistado.tHead.rows[this.$tableEntrevistado.tHead.rows.length - 1];
    const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
    const headers = headerCells.map(th => th.innerText.trim());
    // Detectar tipos de columna desde el atributo "type" de cada <th>
    const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

    this.export2ExcelComponent.addRowToWorksheet(page, headers);
    this.export2ExcelComponent.createExcelRows(page, headers, EntrevistadoData, columnTypes);

    // Aplicar formato según el tipo de columna
    columnTypes.forEach((type, idx) => {
      if (type === 'date') {
        this.export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
      } else if (type === 'numeric') {
        this.export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
      }
    });

    this.export2ExcelComponent.write(page + ".xlsx");
  }
  
  // Este método se llama cuando se hace clic en una fila de la tabla
  registerRowClickEvent(row) {

  }

  // #region Class Methods:
  async getData(){
    const json = await this.dataManager.getEntrevistados();
    this.data = json.data;
  }

  async loadData(){

    this.tableManager.emptyTableBody();
    var row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.$tableHeaders.length,
      mensaje: "Obteniendo Resultados..."
    })
    var template = document.createElement('template');
    template.innerHTML = row;
    var tr = template.content.cloneNode(true);
    this.$tableBodyEntrevistado.appendChild(tr);

    await this.getData();
    await sleep(1000);
    this.tableManager.emptyTableBody();

    const sortData = this.data.sort((a, b) => a.PERSONAS_ENTREVISTADAS.localeCompare(b.PERSONAS_ENTREVISTADAS));
    for (let i = 0; i < sortData.length; i++) {
      const process = sortData[i];
      let row = componentTemplate.ConsultarowTemplate.stringFormat({
        id: process.ID,
        PersonasEntrevistadas: process.PERSONAS_ENTREVISTADAS,
        Tecnologia: process.TECNOLOGIAS,
        PersonasEntrevistadores: process.PERSONAS_ENTREVISTADORES,
        Comentarios: process.COMENTARIOS,
        Localidad: process.LOCALIDAD,
        Fecha: moment(process.FECHA.date, "YYYY-MM-DD HH:mm:ss.SSSSSS").format("DD/MM/YYYY")
      })
      var template = document.createElement('template');
      template.innerHTML = row;
      var tr = template.content.cloneNode(true);
      this.$tableBodyEntrevistado.appendChild(tr);
    }

    this.$getEditButtons.forEach(btn => {
      btn.addEventListener("click", this._editEntrevistadoEventHandler.bind(this));
    });
    this.$getDeleteButtons.forEach(btn => {
      btn.addEventListener("click", this._deleteRowEventHandler.bind(this));
    });

    this.tableManager.updateStatusRowVisibility();
    this.statusSearchFilters(false);
    this.tableManager.updateSelectRowCallback(this.registerRowClickEvent.bind(this));
    this.tableManager.setToolTip();
  }

  async deleteData(id, row) {
    const response = await this.dataManager.deleteEntrevistado(id);
    if (response.data) {
      this.notyf.success('Fila eliminada correctamente');
      row.remove();
    }else {
      this.notyf.error('Error al eliminar la fila');
    }
    this.tableManager.updateStatusRowVisibility();
  }

  async createEntrevistado(formData) {
    const response = await this.dataManager.insertEntrevistado(
      formData.personaEntrevistada,
      formData.tecnologia,
      formData.personaEntrevistadores,
      formData.comentarios,
      formData.localidad,
      formData.fecha
    );
    if (response.data) {
      this.$modalEntrevistados.closeModal();
      this.notyf.success('Entrevistado creado correctamente');
      let row = componentTemplate.ConsultarowTemplate.stringFormat({
        id: response.data,
        PersonasEntrevistadas: formData.personaEntrevistada,
        Tecnologia: formData.tecnologia,
        PersonasEntrevistadores: formData.personaEntrevistadores,
        Comentarios: formData.comentarios,
        Localidad: formData.localidad,
        Fecha: moment(formData.fecha, "YYYY-MM-DD").format("DD/MM/YYYY")
      })
      var template = document.createElement('template');
      template.innerHTML = row;
      var tr = template.content.cloneNode(true);
      this.$tableBodyEntrevistado.appendChild(tr);
      const appendedTr = this.$tableBodyEntrevistado.lastElementChild;
      this.$getEditButtons.forEach(btn => {
        btn.addEventListener("click", this._editEntrevistadoEventHandler.bind(this));
      });
      this.$getDeleteButtons.forEach(btn => {
        btn.addEventListener("click", this._deleteRowEventHandler.bind(this));
      });
      appendedTr.focus({ preventScroll: true });
      this.tableManager.updateSelectRowCallBackNewRow(appendedTr);
    } else {
      this.$modalEntrevistados.closeModal();
      this.notyf.error('Error al crear el entrevistado');
    }
    this.tableManager.updateStatusRowVisibility();
  }

  async updateEntrevistado(formData) {
    const response = await this.dataManager.updateEntrevistado(
      formData.id,
      formData.personaEntrevistada,
      formData.tecnologia,
      formData.personaEntrevistadores,
      formData.comentarios,
      formData.localidad,
      formData.fecha
    );
    if (response.data) {
      this.$modalEntrevistados.closeModal();
      this.notyf.success('Entrevistado actualizado correctamente');
      let row = this.$tableBodyEntrevistado.querySelector(`tr[data-id="${formData.id}"]`);
      row.querySelector('td:nth-child(1)').textContent = formData.personaEntrevistada;
      row.querySelector('td:nth-child(2)').textContent = formData.tecnologia;
      row.querySelector('td:nth-child(3)').textContent = formData.personaEntrevistadores;
      row.querySelector('td:nth-child(4)').textContent = formData.comentarios;
      row.querySelector('td:nth-child(5)').textContent = formData.localidad;
      row.querySelector('td:nth-child(6)').textContent = moment(formData.fecha, "YYYY-MM-DD").format("DD/MM/YYYY");
      
    } else {
      this.$modalEntrevistados.closeModal();
      this.notyf.error('Error al actualizar el entrevistado');}
  }

  // Este método sincroniza los anchos de las cabeceras de la tabla y los filtros de búsqueda
  statusSearchFilters(status = false) {
    if (status === false) {
      const thCount = this.$trSearchFilters.children.length;
      let values = [];
      
      for (let i = 0; i < thCount; i++) {
        let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
        let slot = searchTh.get(0).querySelector('slot');
        if (slot) {
          let searchFilter = slot.assignedElements()[0];
          if (searchFilter) {
            searchFilter.setDisabled(status);
            values.push(searchFilter.getInputValue());
          }
        }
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
        let slot = searchTh.get(0).querySelector('slot');
        if (slot) {
          let searchFilter = slot.assignedElements()[0];
          if (searchFilter) {
            searchFilter.setDisabled(status);
          }
        }
      }
      this.$clearSearchs.classList.add('clearVisibility');
    }
  }

  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManager = new TableManager(this.$tableEntrevistado);
    this.notyf = new NotyfService();
    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    this.addEventListener('modal-entrevistado-save', this._saveEntrevistadoEventHandler.bind(this));
    document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
    this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEvent.bind(this));
    this.$addEntrevistado.addEventListener("click", this._addEntrevistadoEventHandler.bind(this));
  }
}

customElements.define("entrevistados-component", Entrevistados);
