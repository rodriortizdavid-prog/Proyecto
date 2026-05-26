import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./DataPickerTemplate.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";

import { NotyfService } from '../notyfService.js?v=20260220_1';

export class DataPicker extends HTMLElementBase {
  // #region Class variables:
  /** @type {TableManager} */
  tableManager;

  _modalCargando = false;
  _selectedItems = [];

  /** @type {NotyfService} */
  notyf = new NotyfService();

  // #region Getters and setters for attributes:

  /**
   *@type {SearchFilter}
   */
  get searchFilters() {
    return this.shadowRoot
      .querySelector('slot[name^="search"]')
      .assignedElements();
  }

  get btnCloseModal() {
    return this.shadowRoot.getElementById("closeBtn");
  }

  get modalOverlay() {
    return this.shadowRoot.getElementById("modalOverlay");
  }

  get modalTitle() {
    return this.shadowRoot.getElementById("modalTitle");
  }

  get tableSearch() {
    return this.shadowRoot.getElementById("tablaDataPicker");
  }

  get tableHeaders() {
    return this.tableSearch.getElementsByTagName("th");
  }

  get tableBodySearch() {
    return this.shadowRoot.getElementById("tbodyDataPicker");
  }

  get trSearchFilters() {
    return this.shadowRoot.getElementById("trSearchFilters");
  }

  get clearSearchs() {
    return this.shadowRoot.getElementById("clearSearchs");
  }

  get btnSelectAll() {
    return this.shadowRoot.getElementById("selectAllCheckbox");
  }

  get rowCheckboxes() {
    return this.shadowRoot.querySelectorAll(".row-checkbox");
  }

  get clearSelectionBtn() {
    return this.shadowRoot.getElementById("clearSelectionBtn");
  }

  get btnAplicar() {
    return this.shadowRoot.getElementById("acceptBtn");
  }

  get height30Div() {
    return this.shadowRoot.getElementById("height-30");
  }

  get dateSearchActions() {
    return this.shadowRoot.getElementById("dateSearchActions");
  }

  get tipoSearchActions() {
    return this.shadowRoot.getElementById("tipoSearchActions");
  }

  get btnBuscar() {
    return this.shadowRoot.getElementById("btnBuscar");
  }

  get loadingOverlay() {
    return this.shadowRoot.getElementById("loadingOverlay");
  }

  get ChoiceDynamic() {
    return this.shadowRoot.querySelector('slot[name="choiceComponent"]').assignedElements()[0];
  }

  get DatePickerMultiple() {
    return this.shadowRoot.querySelector('slot[name="datePickerComponent"]').assignedElements()[0];
  }

  get PersonaSelect() {
    return this.shadowRoot.querySelector('slot[name="selectComponent"]').assignedElements()[0];
  }

  get type() {
    return this.dataset.type;
  }

  get source() {
    return this.dataset.source;
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();    
  }

  // #region Event Handlers:

  _closeModalBtnClickHandler(e) {
    e.preventDefault();
    e.stopPropagation();
    this.notyf.confirm(
      "¿Seguro que deseas cerrar el modal? Vas a perder los cambios no guardados",
      () => this.closeModal(),
      () => {}
    );
  }

  // Interno: colapsa los <th> que contienen slots sin contenido asignado
  _collapseEmptyFilterSlots() {
    const tr = this.trSearchFilters;
    if (!tr) return;
    const slots = tr.querySelectorAll('slot');
    const evaluate = (slot, th) => {
      const empty = slot.assignedElements().length === 0 && slot.innerHTML.trim() === '';
      th.classList.toggle('collapsed-slot', empty);
    };
    slots.forEach(slot => {
      const th = slot.closest('th');
      if (!th) return;
      evaluate(slot, th);
      slot.addEventListener('slotchange', () => evaluate(slot, th));
    });
  }

  _resetTableScroll() {
    if (!this.tableSearch) return;
    let container = this.tableSearch.parentElement;
    while (container && container !== this.shadowRoot) {
      if (container.scrollHeight > container.clientHeight) {
        container.scrollTop = 0;
        container.scrollLeft = 0;
        return;
      }
      container = container.parentElement;
    }
  }

  _receiveSearchFilterEvent(e) {
    e.stopPropagation();
    this.tableManager.filterMultiple(
      this.trSearchFilters,
      e.target,
      this.clearSearchs
    );
    // Actualizar estado selección tras filtrar
    this.updateSelectionUI();
  }

  _receiveClearSearchsEvent(e) {
    e.stopPropagation();
    this.tableManager.clearSearchFilterMultiple(
      this.trSearchFilters,
      this.clearSearchs
    );
    this.tableManager.deselectSelectedRow();
    // Actualizar estado selección tras limpiar filtros
    this.updateSelectionUI();
  }

  _selectAllCheckboxChangeHandler(e) {
    this.loadingOverlay.classList.remove("hidden");
    const checked = e.target.checked;
    setTimeout(() => {
      const visibleRows = this.tableManager.$tableRowsVisible;
      const batchIds = [];
      if (checked) {
        visibleRows.forEach(row => {
          this.tableManager.selectMultiRow(row);
          batchIds.push(this.getRowData(row).id);
        });
        if (batchIds.length > 0) {
          this.ChoiceDynamic.addItemsBatch(batchIds);
        }
      } else {
        // Solo desmarca las filas visibles y limpia del ChoiceDynamic los IDs de esas filas
        visibleRows.forEach(row => {
          this.tableManager.unselectRow(row);
          const rowId = this.getRowData(row).id;
          this.ChoiceDynamic.removeItem(rowId);
        });
      }
      this.updateSelectionUI && this.updateSelectionUI();
      setTimeout(() => {
        this.loadingOverlay.classList.add("hidden");
      }, 10);
    }, 10);
  }

  _rowCheckboxChangeHandler(e) {
    this.updateSelectionUI();
  }

  _rowClickHandler(row) {
    const rowData = this.getRowData(row);
    if (row.classList.contains("multi-selected")) {
      this.ChoiceDynamic.addItem(rowData.id)
    } else {
      this.ChoiceDynamic.removeItem(rowData.id);
    }
    this.updateSelectionUI && this.updateSelectionUI();
  }

  _clearSelectionBtnClickHandler(e) {
    this.loadingOverlay.classList.remove("hidden");
    setTimeout(() => {
      this.ChoiceDynamic.clearAll();
      this.clearTableSelections();
      setTimeout(() => {
        this.loadingOverlay.classList.add("hidden");
      }, 10);
    }, 10);
  }

  _applySearchBtnClickHandler(e) {
    let selectedData = [];
    if(this.source === "RegistroIncurridos"){
      selectedData = this._selectedItems;
      if (!selectedData || (Array.isArray(selectedData) && selectedData.length === 0)) return;
    } else {
      selectedData = this.getSelectedData();
      this._selectedItems = [];
      selectedData.forEach(item => {
        const id = item.id;
        if (!this._selectedItems.includes(id)) {
          this._selectedItems.push(id);
        }
      });
    }
    const applyEvent = new CustomEvent('data-picker-apply', {
      detail: {
        selectedData: selectedData,
        type: this.type
      },
      bubbles: true
    });
    
    this.dispatchEvent(applyEvent);
    
    this.closeModal();
  }

  _buscarBtnClickHandler(e) {
    e.stopPropagation();
    const fechaDesde  = ((m)=>m.isValid()?m.format("YYYY-MM-DD"):null)(moment(this.DatePickerMultiple.getFromValue(),"DD/MM/YYYY",true));
    const fechaHasta = ((m)=>m.isValid()?m.format("YYYY-MM-DD"):null)(moment(this.DatePickerMultiple.getToValue(),"DD/MM/YYYY",true));
    const buscarEvent = new CustomEvent('data-picker-reset', {
      detail: {
        type: this.type,
        fechaDesde,
        fechaHasta
      },
      bubbles: true,
      composed: true
    });
    this.dispatchEvent(buscarEvent);
    this.loadingOverlay.classList.remove('hidden');
  }

  _selectPersonaChangeHandler(e) {
    e.stopPropagation();
    const tipoPersona = this.PersonaSelect.getValue();
    const buscarEvent = new CustomEvent('data-picker-reset', {
      detail: {
        type: this.type,
        tipoPersona
      },
      bubbles: true,
      composed: true
    });
    this.dispatchEvent(buscarEvent);
    this.loadingOverlay.classList.remove('hidden');
  }

_handleItemRemoved(e) {
  const id = e.detail.value;
  const rowToDeselect = this.tableBodySearch.querySelector(`tr[data-id="${id}"]`);
  if (rowToDeselect) {
    this.tableManager.unselectRow(rowToDeselect);
    this.updateSelectionUI();
  }
}

  _handleChoiceAllCleared(e) {
    this.loadingOverlay.classList.remove("hidden");
    setTimeout(() => {
      this.clearTableSelections();
      setTimeout(() => {
        this.loadingOverlay.classList.add("hidden");
      }, 10);
    }, 10);
  }

  _handleDatePickerInput(e) {
    e.stopPropagation();
    const { dateInicio, dateFin, error } = e.detail;
    if (error) {
      this.btnBuscar.disabled = true;
    } else {
      this.btnBuscar.disabled = false;
    }
  }

  // #region Class Methods:

  statusSearchFilters(status = false) {
    if (status === false) {
      const thCount = this.trSearchFilters.children.length;
      let values = [];
      
      for (let i = 0; i < thCount; i++) {
        let searchTh = $(this.trSearchFilters).find(`th:eq(${i})`);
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
        this.clearSearchs.classList.add('clearVisibility');
      } else {
        this.clearSearchs.classList.remove('clearVisibility');
      }
    } else {
      const thCount = this.trSearchFilters.children.length;
      for (let i = 0; i < thCount; i++) {
        let searchTh = $(this.trSearchFilters).find(`th:eq(${i})`);
        let slot = searchTh.get(0).querySelector('slot');
        if (slot) {
          let searchFilter = slot.assignedElements()[0];
          if (searchFilter) {
            searchFilter.setDisabled(status);
          }
        }
      }
      this.clearSearchs.classList.add('clearVisibility');
    }
  }

  updateSearchPlaceholdersByHeader() {
    const allHeaders = Array.from(this.tableHeaders);
    if (!allHeaders.length) return;

    const filterHeaders = Array.from(this.trSearchFilters.children);
    const headerHeaders = allHeaders.slice(filterHeaders.length ? filterHeaders.length : 0);

    const toTitleCase = (text) => {
      if (!text) return '';
      text = text.trim();
      if (!text) return '';
      return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    };

    filterHeaders.forEach((searchTh, index) => {
      const slot = searchTh.querySelector('slot');
      if (!slot) return;

      const searchFilter = slot.assignedElements()[0];
      if (!searchFilter || typeof searchFilter.setPlaceholder !== 'function') return;

      const headerTh = headerHeaders[index];
      if (!headerTh) return;

      const article = headerTh.querySelector('article');
      const rawText = (article ? article.textContent : headerTh.textContent) || '';
      const titleText = toTitleCase(rawText);

      let placeholder = '';
      if (!titleText) {
        placeholder = 'Introduzca texto...';
      } else {
        placeholder = `${titleText}...`;
      }

      searchFilter.setPlaceholder(placeholder);
    });
  }

  openModal(data, pendingSelectionId = null) {
    this._pendingSelectionId = pendingSelectionId;
    this.setAttribute('open', '');
    this.modalOverlay.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (!this._modalCargando) {
    this.loadingOverlay.classList.remove("hidden");
    setTimeout(() => {
      this.cargaModalData(data);
      setTimeout(() => {
        this.loadingOverlay.classList.add("hidden");
      }, 10);
    }, 10);
    } else {
      if (this._selectedItems.length > 0) {
        this.ChoiceDynamic.addItemsBatch(this._selectedItems);
        this.tableManager.$tableRows.forEach(row => {
          if (this._selectedItems.includes(this.getRowData(row).id)) {
            this.tableManager.selectMultiRow(row);
          }
        });
        this.updateSelectionUI();
      }
      if (this._pendingSelectionId !== null && this._pendingSelectionId !== undefined) {
        const pendingId = this._pendingSelectionId;
        this._pendingSelectionId = null;
        this.seleccionFila(pendingId);
      } else {
        this._resetTableScroll();
      }
    }
  }

  cargaModalData(data = []) {
    this.modalTitle.textContent = "Selecciona " + this.type;
    
    // Show/hide date search actions based on type
    if (this.type === "Peticion") {
      this.dateSearchActions.classList.remove("hidden");
      this.tipoSearchActions.classList.add("hidden");
    } else if (this.type === "Persona") {
      this.dateSearchActions.classList.add("hidden");
      this.tipoSearchActions.classList.remove("hidden");
    } else if (this.type === "Celula") {
      this.dateSearchActions.classList.add("hidden");
      this.tipoSearchActions.classList.add("hidden");
    }
    
    requestAnimationFrame(() => {
      this.loadTableStructure(data, this.type);
      this.tableManager.updateStatusRowVisibility();
      this.statusSearchFilters(false);
      this.ChoiceDynamic.dataMode = this.type;
      this.ChoiceDynamic.setChoicesData(data);

      if (this._selectedItems.length > 0) {
        this.ChoiceDynamic.addItemsBatch(this._selectedItems);
        this.tableManager.$tableRows.forEach(row => {
          if (this._selectedItems.includes(this.getRowData(row).id)) {
            this.tableManager.selectMultiRow(row);
          }
        });
        this.updateSelectionUI();
      }
    });
    this._modalCargando = true;
  }

  closeModal() {
    this._clearSelectionBtnClickHandler();
    this.clearTableFilter();
    this.resetTableOrden();
    this.resetOrden();
    this.tableManager.deselectSelectedRow();
    this.removeAttribute('open');
    this.modalOverlay.classList.add("hidden");
    document.body.style.overflow = "";
  }

  loadTableStructure(items, type) {
    const thead = this.tableSearch.querySelector("thead");

    const headerRow = this.createHeaderRow(type);
    thead.appendChild(headerRow);
    
    // Set data-col-count attribute for fixed column widths
    // persona has 8 data columns (+ 1 checkbox), peticion has 8 data columns (+ 1 checkbox), celula has 6 data columns (+ 1 checkbox)
    const dataColumnCount = type === "Persona" ? 8 : type === "Peticion" ? 8 : type === "Celula" ? 6 : 0;
    this.tableSearch.setAttribute('data-col-count', dataColumnCount);
    // Hide extra filter slot <th> that exceed the number of data columns
    Array.from(this.trSearchFilters.children).forEach((th, index) => {
      th.style.display = index > dataColumnCount ? 'none' : '';
    });
    // Instanciar TableManager antes de generar contenido para poder enganchar eventos en cada batch
    this.tableManager = new TableManager(this.tableSearch);
    this.tableManager.setRowCheckboxSelector('.row-checkbox');
    this.generateTableContent(items, type, this.tableBodySearch);
    requestAnimationFrame(() => this.updateSearchPlaceholdersByHeader());
  }

  createHeaderRow(type) {
    let header = "";
    if (type === "Persona") {
      header = componentTemplate.personaHeaderTemplate;
    } else if (type === "Peticion") {
      header = componentTemplate.peticionHeaderTemplate;
    } else if (type === "Celula") {
      header = componentTemplate.celulasHeaderTemplate;
    }
    let template = document.createElement('template');
    template.innerHTML = header;
    header = template.content.cloneNode(true);
    return header;
  }

  generateTableContent(items, type, tbody) {
    let template = "";
    if (type === "Persona") {
      template = componentTemplate.personaRowTemplate;
    } else if (type === "Peticion") {
      template = componentTemplate.peticionRowTemplate;
    } else if (type === "Celula") {
      template = componentTemplate.celulasRowTemplate;
    }
    this.generateTableContentDirect(items, template, tbody);
  }

  _isoToDMY(iso) {
    const [y, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
  }

  generateTableContentDirect(items, template, tbody) {
    if (items.length > 1000) {
      this.renderLargeDataset(items, template, tbody);
    } else {
      const htmlStrings = [];

      items.forEach((item) => {
        let rowHtml = template;

        Object.keys(item).forEach((key) => {
          let value = item[key];
          if (value == null) {
            value = '';
          } else if (value instanceof Date) {
            value = this._isoToDMY(value.toISOString());
          } else if (typeof value === 'object' && typeof value.date === 'string') {
            value = this._isoToDMY(value.date);
          } else if (typeof value === 'string') {
            if (/(FEC|FECHA|DATE)/i.test(key) || /^\d{4}-\d{2}-\d{2}/.test(value)) {
              value = this._isoToDMY(value);
            }
          }
          const regex = new RegExp(`{{${key}}}`, 'g');
          rowHtml = rowHtml.replace(regex, value);
        });
        
        htmlStrings.push(rowHtml);
      });

      tbody.innerHTML = htmlStrings.join('');
      // Cache de referencias a checkbox para rendimiento
      Array.from(tbody.querySelectorAll('tr.data-row')).forEach(row => {
        row._checkbox = row.querySelector('.row-checkbox');
      });
      this.bindTableEvents();
      this.tableManager.setToolTip();
    }
  }

  renderLargeDataset(items, template, tbody) {
    const BATCH_SIZE = 200;
    let currentIndex = 0;

    tbody.innerHTML = '<tr><td colspan="100" style="text-align:center;">Cargando...</td></tr>';

    const renderNextBatch = () => {
      const batch = items.slice(currentIndex, currentIndex + BATCH_SIZE);
      const htmlStrings = [];
      
      batch.forEach((item) => {
        let rowHtml = template;
        
        Object.keys(item).forEach((key) => {
          let value = item[key];
          if (value == null) {
            value = '';
          } else if (value instanceof Date) {
            value = this._isoToDMY(value.toISOString());
          } else if (typeof value === 'object' && typeof value.date === 'string') {
            value = this._isoToDMY(value.date);
          } else if (typeof value === 'string') {
            if (/(FEC|FECHA|DATE)/i.test(key) || /^\d{4}-\d{2}-\d{2}/.test(value)) {
              value = this._isoToDMY(value);
            }
          }
          const regex = new RegExp(`{{${key}}}`, 'g');
          rowHtml = rowHtml.replace(regex, value);
        });

        htmlStrings.push(rowHtml);
      });

      if (currentIndex === 0) {
        tbody.innerHTML = htmlStrings.join('');
      } else {
        tbody.insertAdjacentHTML('beforeend', htmlStrings.join(''));
      }

      const startRow = currentIndex;
      const endRow = currentIndex + batch.length;
      const newRows = Array.from(tbody.querySelectorAll('tr.data-row')).slice(startRow, endRow);
      newRows.forEach(row => { 
        if (!row._checkbox) {
          row._checkbox = row.querySelector('.row-checkbox');
        }
      });

      this.tableManager.updateStatusRowVisibility();
      
      currentIndex += BATCH_SIZE;
      
      if (currentIndex < items.length) {
        setTimeout(renderNextBatch, 0);
      } else {
        this.bindTableEvents();
        this.tableManager.setToolTip();
      }
    };
    
    setTimeout(renderNextBatch, 0);
  }

  bindTableEvents() {
    if (this._clickHandler) {
      this.tableBodySearch.removeEventListener('click', this._clickHandler, true);
    }
    if (this._changeHandler) {
      this.tableBodySearch.removeEventListener('change', this._changeHandler);
    }
    if (this._selectAllHandler && this.btnSelectAll) {
      this.btnSelectAll.removeEventListener('change', this._selectAllHandler);
    }

    this._clickHandler = (e) => {
      if (e.target.classList.contains('row-checkbox')) {
        e.stopImmediatePropagation();
        const checkbox = e.target;
        const row = checkbox.closest('tr');
        if (row) {
          const rowId = this.getRowData(row).id;
          requestAnimationFrame(() => {
            if (checkbox.checked) {
              this.tableManager.selectMultiRow(row);
              this.ChoiceDynamic.addItem(rowId);
            } else {
              this.tableManager.unselectRow(row);
              this.ChoiceDynamic.removeItem(rowId);
            }
            this.updateSelectionUI();
          });
        }
      }
    };

    this._changeHandler = (e) => {
      if (e.target.classList.contains('row-checkbox')) {
        this._rowCheckboxChangeHandler(e);
      }
    };

    if(this.source === "RegistroIncurridos"){
        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));
    } else {
      this.tableBodySearch.addEventListener('click', this._clickHandler, true);
      this.tableBodySearch.addEventListener('change', this._changeHandler);

      const selectAllCheckbox = this.btnSelectAll;
      this._selectAllHandler = this._selectAllCheckboxChangeHandler.bind(this);
      selectAllCheckbox.addEventListener('change', this._selectAllHandler);

      this.tableManager.updateMultiSelectRowCallback(this._rowClickHandler.bind(this));
    }

    if (this._pendingSelectionId !== null && this._pendingSelectionId !== undefined) {
      this.seleccionFila(this._pendingSelectionId);
      this._pendingSelectionId = null;
    }
  }

  clickRow(row) {
    this._selectedItems = this.getRowData(row);
    this.btnAplicar.classList.remove('acceptBTNDisabled');
  }

  // Método unificado para actualizar botón de limpiar y estado de "Select All"
  updateSelectionUI() {
    const visibleRows = this.tableManager.$tableRowsVisible;
    let checkedCount = 0;
    const total = visibleRows.length;
    visibleRows.forEach(row => {
      const cb = row._checkbox || row.querySelector('.row-checkbox');
      if (cb && cb.checked) checkedCount++;
    });
    this.clearSelectionBtn.classList.toggle('hidden', checkedCount === 0);
    if (this.btnSelectAll) {
      this.btnSelectAll.checked = checkedCount > 0 && checkedCount === total;
    }

    // Dentro de updateSelectionUI()
    if (this.btnAplicar) {
      if (checkedCount > 0) {
        this.btnAplicar.classList.remove('acceptBTNDisabled');
      } else {
        this.btnAplicar.classList.add('acceptBTNDisabled');
      }
    }
  }

  clearTableSelections(){
      // Obtener filas visibles
      const visibleRows = this.tableManager.$tableRows;
      
      // Deseleccionar cada fila visible individualmente y remover del ChoiceDynamic
      visibleRows.forEach(row => {
        this.tableManager.unselectRow(row);
      });
      
      this.updateSelectionUI && this.updateSelectionUI();
      if (this.btnSelectAll) {
        this.btnSelectAll.checked = false;
      }
      
      // Asegurarse de que el botón de limpiar selección esté oculto
      this.clearSelectionBtn.classList.add("hidden");
  }

  clearTableFilter() {
    this.tableManager.clearSearchFilterMultiple(this.trSearchFilters, this.clearSearchs);
  }

  resetTableOrden() {
    this.tableManager.resetSortFilter(1);
  }

  resetOrden() {
    this.ChoiceDynamic.resetOrden();
  }

  getRowData(row) {
    const rowData = {};
    if (this.type === 'Persona') {
        const cells = row.querySelectorAll('td');
        if (cells.length > 1) {
            rowData.id = row.dataset.id || '';
            rowData.RECUR_DESC = cells[1]?.textContent?.trim() || '';
            rowData.INFRE_ID_ACCENTURE = cells[2]?.textContent?.trim() || '';
            rowData.CELULA = cells[3]?.textContent?.trim() || '';
            rowData.RESPONSABLE = cells[4]?.textContent?.trim() || '';
            rowData.ACTIVO = cells[5]?.textContent?.trim() || '';
            rowData.FECHA_ALTA = cells[6]?.textContent?.trim() || '';
            rowData.FECHA_BAJA = cells[7]?.textContent?.trim() || '';
            rowData.ES_RLS = cells[8]?.textContent?.trim() || '';
        }
    } else if (this.type === 'Peticion') {
        const cells = row.querySelectorAll('td');
        if (cells.length > 1) {
            rowData.id = row.dataset.id || '';
            rowData.PETICION = cells[1]?.textContent?.trim() || '';
            rowData.TITULO = cells[2]?.textContent?.trim() || '';
            rowData.TIPO_PETICION = cells[3]?.textContent?.trim() || '';
            rowData.NIVEL_AGRUPACION = cells[4]?.textContent?.trim() || '';
            rowData.RESPONSABLE = cells[5]?.textContent?.trim() || '';
            rowData.NATURALEZA = cells[6]?.textContent?.trim() || '';
            rowData.ESTAFEC_RECEPCIONDO = cells[7]?.textContent?.trim() || '';
            rowData.INFO_ORIGEN = cells[8]?.textContent?.trim() || '';
        }
    } else if (this.type === 'Celula') {
        const cells = row.querySelectorAll('td');
        if (cells.length > 1) {
            rowData.id = row.dataset.id || '';
            rowData.CEL_DESC = cells[1]?.textContent?.trim() || '';
            rowData.RECUR_DESC = cells[2]?.textContent?.trim() || '';
            rowData.EQU_DESC = cells[3]?.textContent?.trim() || '';
            rowData.CEL_DESDE = cells[4]?.textContent?.trim() || '';
            rowData.CEL_HASTA = cells[5]?.textContent?.trim() || '';
            rowData.ACTIVA = cells[6]?.textContent?.trim() || '';
        }
    }
    rowData.type = this.type;
    return rowData;
  }

  refreshData(newItems = []) {
    this.loadingOverlay.classList.remove('hidden');
    setTimeout(() => {
      this._resetTableScroll();
      const oldRows = this.tableManager.$tableRows;
      if (oldRows) {
        oldRows.forEach(row => {
          if (row._clickRowMultiHandler) {
            row.removeEventListener('click', row._clickRowMultiHandler);
            delete row._clickRowMultiHandler;
          }
        });
      }
      if (this._clickHandler) {
        this.tableBodySearch.removeEventListener('click', this._clickHandler, true);
      }
      if (this._changeHandler) {
        this.tableBodySearch.removeEventListener('change', this._changeHandler);
      }
      if (this._selectAllHandler && this.btnSelectAll) {
        this.btnSelectAll.removeEventListener('change', this._selectAllHandler);
      }

      // Limpiar tabla actual
      this.modalTitle.textContent = "Selecciona " + this.type;
      if (this.type === "Peticion") {
        this.dateSearchActions.classList.remove("hidden");
        this.tipoSearchActions.classList.add("hidden");
      } else if (this.type === "Persona") {
        this.tipoSearchActions.classList.remove("hidden");
        this.dateSearchActions.classList.add("hidden");
      } else if (this.type === "Celula") {
        this.dateSearchActions.classList.add("hidden");
        this.tipoSearchActions.classList.add("hidden");
      }
      const thead = this.tableSearch.querySelector('thead');
      Array.from(thead.querySelectorAll('tr')).forEach(tr => {
        if (tr.id !== 'trSearchFilters') tr.remove();
      });

      // Cargar nueva estructura y datos
      this.tableBodySearch.innerHTML = '';
      this.loadTableStructure(newItems, this.type);
      this._selectedItems = [];
      this.btnAplicar.classList.add('acceptBTNDisabled');

      // Resetear filtros y orden
      this.tableManager.resetSortFilter(1);
      this.tableManager.clearSearchFilterMultiple(
        this.trSearchFilters,
        this.clearSearchs
      );
      this.tableManager.updateStatusRowVisibility();
      this.tableManager.setToolTip();

      // Resetear ChoiceDynamic
      this.ChoiceDynamic.clearAll();
      this.ChoiceDynamic.setChoicesData(newItems);
      this.ChoiceDynamic.resetOrden();
      this.statusSearchFilters(false);

      // Actualizar UI
      this.clearTableSelections();
      this.btnSelectAll.checked = false;
      this.clearSelectionBtn.classList.add('hidden');
      this.updateSelectionUI();
      requestAnimationFrame(() => this._collapseEmptyFilterSlots());

      setTimeout(() => {
        this.loadingOverlay.classList.add('hidden');
      }, 10);
    }, 10);
  }

  clearAllSelections() {
    this.ChoiceDynamic.clearAll();
    this.clearTableSelections();
  }

  deselectRow(){
    this.tableManager.deselectSelectedRow();
  }

  seleccionFila(id){
    const row = this.tableBodySearch.querySelector(`tr[data-id="${id}"]`);
    if(this.source === "RegistroIncurridos"){
      if (row) {
        this.tableManager.selectRow(row, false);
        const scrollContainer = this.tableManager.findScrollContainer(row);
        if (scrollContainer) {
          let offset = 0;
          let el = row;
          while (el && el !== scrollContainer) {
            offset += el.offsetTop || 0;
            el = el.offsetParent;
          }
          const targetScrollTop = offset - (scrollContainer.clientHeight / 2) + (row.clientHeight / 2);
          scrollContainer.scrollTop = Math.max(0, Math.min(targetScrollTop, scrollContainer.scrollHeight - scrollContainer.clientHeight));
        } else {
          row.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
      }
    }
  }

  getSelectedData() {
    const selectedData = [];
    const checkedCheckboxes = this.shadowRoot.querySelectorAll('.row-checkbox:checked');
    
    checkedCheckboxes.forEach(checkbox => {
        const row = checkbox.closest('tr');
        if (row) {
            const rowData = this.getRowData(row);
            selectedData.push(rowData);
        }
    });
    return selectedData;
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;

     if (this.source === "RegistroIncurridos") {
      this.tableSearch.setAttribute("data-no-checkbox", "true");
      this.height30Div.classList.add("d-none");
    } else {
      this.tableSearch.removeAttribute("data-no-checkbox");
    }

    // Bind button events
    this.tableManager = new TableManager(this.tableSearch);
    this.btnCloseModal.addEventListener(
      "click",
      this._closeModalBtnClickHandler.bind(this)
    );
    this.addEventListener(
      "search-filter-keyup",
      this._receiveSearchFilterEvent.bind(this)
    );
    this.clearSearchs.addEventListener(
      "click",
      this._receiveClearSearchsEvent.bind(this)
    );
    this.clearSelectionBtn.addEventListener(
      "click",
      this._clearSelectionBtnClickHandler.bind(this)
    );
    this.btnAplicar.addEventListener(
      "click",
      this._applySearchBtnClickHandler.bind(this)
    );
    this.btnBuscar.addEventListener(
      "click",
      this._buscarBtnClickHandler.bind(this)
    );
    this.addEventListener('date-picker-multiple-input', this._handleDatePickerInput.bind(this));
    this.addEventListener('cambioVista', this._selectPersonaChangeHandler.bind(this));
    this.ChoiceDynamic.addEventListener('item-removed', this._handleItemRemoved.bind(this));
    this.ChoiceDynamic.addEventListener('all-cleared', this._handleChoiceAllCleared.bind(this));
    this.ChoiceDynamic.addEventListener('sorting-start', () => {
      if (this.loadingOverlay) this.loadingOverlay.classList.remove('hidden');
    });
    this.ChoiceDynamic.addEventListener('sorting-end', () => {
      if (this.loadingOverlay) this.loadingOverlay.classList.add('hidden');
    });

    // Colapsar slots vacíos de filtros tras la carga del template
    requestAnimationFrame(() => this._collapseEmptyFilterSlots());
  }
}

customElements.define("data-picker", DataPicker);
