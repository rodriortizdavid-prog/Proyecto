import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./ChoiceDynamicTemplate.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";

import {
    NotyfService
} from '../notyfService.js?v=20260220_1';


export class ChoiceDynamic extends HTMLElementBase {
  // #region Class variables:
  data = [];
  choices = null;
  selectedItems = [];
  sortMode = 'insertion';
  originalSelectedItems = [];
  mode = null;
  _isSorting = false;
  _isProgrammaticRemoval = false;

  // #region Getters and setters for attributes:
  get statusText() {
    return this.shadowRoot.getElementById('statusText');
  }

  get choicesSelect() {
    return this.shadowRoot.getElementById('choicesSelect');
  }

  get clearAllBtn() {
    return this.shadowRoot.getElementById('clearAllBtn');
  }

  get sortInsertionBtn() {
    return this.shadowRoot.getElementById('sortInsertionBtn');
  }

  get sortAlphabeticalBtn() {
    return this.shadowRoot.getElementById('sortAlphabeticalBtn');
  }

  get selectedTags() {
    return this.shadowRoot.querySelectorAll('.choices__list--multiple .choices__item');
  }

  set dataMode(mode) {
    this.mode = mode;
    this.updateStatusText();
  }

  get dataMode() {
    return this.mode;
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
  }

  // #region Event Handlers:
  _sortButtonHandler(e) {
    const button = e.target;
    if (button.classList.contains('active')) return;
    this.dispatchEvent(new CustomEvent('sorting-start', { bubbles: true }));
    setTimeout(() => {
        if (button.dataset.sort === 'insertion') {
        button.classList.add('active');
        this.sortAlphabeticalBtn.classList.remove('active');
        this.sortMode = 'insertion';
      } else if (button.dataset.sort === 'alphabetical') {
        button.classList.add('active');
        this.sortInsertionBtn.classList.remove('active');
        this.sortMode = 'alphabetical';
      }
      this.sortSelectedItems();
      this.applyTypeStyles();
      setTimeout(() => {
        this.dispatchEvent(new CustomEvent('sorting-end', { bubbles: true }));
      }, 50);
    }, 10);
  }

  _clearAllHandler() {
    this.clearAll();
    this.dispatchEvent(new CustomEvent('all-cleared', {
      bubbles: true
    }));
  }


  // #region Class Methods:
  initChoices() {
    this.choices = new Choices(this.choicesSelect, {
      // Options for Choices.js
      removeItemButton: true,
      searchEnabled: false,
      addItems: false,
      noChoicesText: '',
      itemSelectText: '',
      duplicateItemsAllowed: false,
      removeItemIconText: () => `X`,
      placeholderValue: 'Tag Seleccionado'
    });

    this.choices.passedElement.element.addEventListener('removeItem', (event) => {
      if (this._isSorting) return;
      const removedValue = event.detail.value;
      this.selectedItems = this.selectedItems.filter(item => item !== removedValue);
      this.originalSelectedItems = this.originalSelectedItems.filter(item => item !== removedValue);
      // Solo eliminar el choice cuando es el usuario quien lo quita (clic en X del tag),
      // no cuando se elimina programáticamente desde removeItem(), para evitar cascadas en Choices.js
      if (!this._isProgrammaticRemoval) {
        this.choices.removeChoice(removedValue);
      }
      this.updateStatusText();
      this.applyTypeStyles();
      this.updateControls();
      this.dispatchEvent(new CustomEvent('item-removed', {
        detail: { value: removedValue },
        bubbles: true
      }));
    });
  }

  //#region ADD ITEM
  addItem(id) {
    if (id && !this.selectedItems.includes(id)) {
      const choices = this.data;
      const itemToAdd = choices.find(choice => choice.value == id);
      if (itemToAdd) {
        this.selectedItems.push(id);
        if (!this.originalSelectedItems.includes(id)) {
          this.originalSelectedItems.push(id);
        }
        this.choices.setValue([{value: id, label: itemToAdd.label, selected: true}]);
        if (this.sortMode === 'alphabetical') {
          this.sortSelectedItems();
        }

        this.updateStatusText();
        this.updateControls();
        this.applyTypeStyles();
      }
    }
  }

  addItemsBatch(ids) {
    if (!ids || ids.length === 0) return;
    
    const choices = this.data;
    const itemsToAdd = [];
    const selectedSet = new Set(this.selectedItems);
    
    ids.forEach(id => {
      const idStr = String(id);
      if (!selectedSet.has(idStr)) {
        const itemToAdd = choices.find(choice => String(choice.value) === idStr);
        if (itemToAdd) {
          this.selectedItems.push(idStr);
          selectedSet.add(idStr);
          if (!this.originalSelectedItems.includes(idStr)) {
            this.originalSelectedItems.push(idStr);
          }
          itemsToAdd.push({
            value: idStr, 
            label: itemToAdd.label, 
            selected: true
          });
        }
      }
    });
    
    if (itemsToAdd.length > 0) {
      this.choices.setValue(itemsToAdd);
      
      if (this.sortMode === 'alphabetical') {
        this.sortSelectedItems();
      }
      
      this.updateStatusText();
      this.updateControls();
      this.applyTypeStyles();
    }
  }

  removeItem(id) {
    if (id) {
      const idStr = String(id);
      this.choices.removeActiveItemsByValue(idStr);

      this.selectedItems = this.selectedItems.filter(item => item !== idStr);
      this.originalSelectedItems = this.originalSelectedItems.filter(item => item !== idStr);

      this.updateStatusText();
      this.updateControls();
      this.applyTypeStyles();
    }
  }

  removeItemsBatch(ids) {
    if (!ids || ids.length === 0) return;
    const idsSet = new Set(ids.map(String));
    const itemsToKeep = this.selectedItems.filter(item => !idsSet.has(item));

    // Limpiar todo de una vez (una sola operación DOM en lugar de N)
    this._isSorting = true;
    this.choices.removeActiveItems();
    this._isSorting = false;
    this.choices.clearChoices();

    if (itemsToKeep.length > 0) {
      const valuesToSet = itemsToKeep.map(id => {
        const itemData = this.data.find(d => String(d.value) === id);
        return { value: id, label: itemData?.label ?? id, selected: true };
      });
      this.choices.setValue(valuesToSet);
    }

    this.selectedItems = itemsToKeep;
    this.originalSelectedItems = this.originalSelectedItems.filter(item => !idsSet.has(item));
    this.updateStatusText();
    this.updateControls();
    this.applyTypeStyles();
  }

  getSelectedItems() {
    return this.selectedItems;
  }

  clearAll() {
    this._isSorting = true;
    this.choices.removeActiveItems();
    this._isSorting = false;
    this.choices.clearChoices();
    this.selectedItems = [];
    this.originalSelectedItems = [];
    this.updateStatusText();
    this.updateControls();
    this.applyTypeStyles();
  }

  applyTypeStyles() {
    if (!this.mode) return;

    if(this.mode === 'consultaGS') {
      // Metodo para asignar el tipo a cada tag basado en el valor seleccionado y la data original (JIRA, GADGET, OTRO) para el color de fondo
      this.selectedTags.forEach(item => {
        const itemData = this.data.find(d => String(d.value) === item.dataset.value);
        const type = itemData ? 'consultaGS-' + itemData.type : '';
        item.setAttribute('data-type', type);  
      });
    } else {    
      // Aplicar estilos específicos según el tipo
      this.selectedTags.forEach(item => {
        item.setAttribute('data-type', this.mode);
      });
    }
  }

  updateStatusText() {
    this.statusText.textContent = `Seleccionados: ${this.selectedItems.length}`;
  }

  updateControls() {
    if (this.selectedItems.length === 0) {
      this.clearAllBtn.classList.add('hidden');
      this.clearAllBtn.disabled = true;
    } else {
      this.clearAllBtn.classList.remove('hidden');
      this.clearAllBtn.disabled = false;
      this.sortInsertionBtn.disabled = false;
      this.sortAlphabeticalBtn.disabled = false;
    }
  }

  setChoicesData(data) {
    let choicesData = [];
    if (this.mode === 'Persona') {
      choicesData = data.map(item => ({
        value: item.RECUR_COD,
        label: item.RECUR_DESC
      }));
    } else if (this.mode === 'Peticion') {
      choicesData = data.map(item => ({
        value: item.PETICION,
        label: item.PETICION
      }));
    } else if (this.mode === 'Celula') {
      choicesData = data.map(item => ({
        value: item.CEL_COD,
        label: item.CEL_DESC
      }));
    } else if(this.mode === 'consultaGS') {
      choicesData = data.map(item => ({
        value: item.label,
        label: item.label,
        type: item.type
      }));
    }

    this.data = choicesData;
    this.updateStatusText();
  }

  sortSelectedItems() {
    if (!this.choices || this.selectedItems.length <= 1) return;
    
    const currentItems = [];
    this.selectedTags.forEach(item => {
      const label = item.textContent.replace(/\s*X\s*$/, '').trim();
      currentItems.push({
        value: item.dataset.value,
        label: label
      });
    });

    let sortedItems;
    
    if (this.sortMode === 'alphabetical') {
      if (this.mode === 'Peticion') {
        sortedItems = currentItems.sort((a, b) => {
          const regex = /^S-(\d+)-(\d+|DIS|SEM|FEST|[A-Z]+)(.*)$/;
          
          const parseValue = (value) => {
            const match = value.match(regex);
            if (!match) return [value];
            return [parseInt(match[1]), match[2], match[3]];
          };
          
          const [aYear, aType, aRest] = parseValue(a.label);
          const [bYear, bType, bRest] = parseValue(b.label);
          
          if (aYear !== bYear) return aYear - bYear;
          
          if (!isNaN(aType) && !isNaN(bType)) {
            const aNum = parseInt(aType);
            const bNum = parseInt(bType);
            if (aNum !== bNum) return aNum - bNum;
          } else if (aType !== bType) {
            return aType.localeCompare(bType);
          }
          
          if (aRest !== bRest) {
            const aNum = parseInt(aRest);
            const bNum = parseInt(bRest);
            if (!isNaN(aNum) && !isNaN(bNum)) {
              return aNum - bNum;
            }
            return aRest.localeCompare(bRest);
          }
          
          return 0;
        });
      } else {
        sortedItems = currentItems.sort((a, b) => a.label.localeCompare(b.label));
      }
    } else {
      sortedItems = [];
      for (const id of this.originalSelectedItems) {
        if (this.selectedItems.includes(id)) {
          const item = currentItems.find(i => i.value === id);
          if (item) sortedItems.push(item);
        }
      }
    }
    this._isSorting = true;
    this.choices.removeActiveItems();
    this._isSorting = false;
    this.choices.clearChoices();
    
    const valuesToSet = sortedItems.map(item => ({ 
      value: item.value, 
      label: item.label, 
      selected: true 
    }));
    this.choices.setValue(valuesToSet);
    
    if (this.sortMode === 'alphabetical') {
      this.selectedItems = sortedItems.map(item => item.value);
    }
  }



  resetOrden() {
    // Poner el orden a Inserción
    if (this.sortMode !== 'insertion') {
      this.sortMode = 'insertion';
      this.sortInsertionBtn.classList.add('active');
      this.sortAlphabeticalBtn.classList.remove('active');
      this.sortSelectedItems();
      this.applyTypeStyles();
    }
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;

    this.initChoices();
    this.sortInsertionBtn.addEventListener('click', this._sortButtonHandler.bind(this));
    this.sortAlphabeticalBtn.addEventListener('click', this._sortButtonHandler.bind(this));
    this.clearAllBtn.addEventListener('click', this._clearAllHandler.bind(this));
    this.notyf = new NotyfService();

    this.updateStatusText();
    this.updateControls();
  }
}

customElements.define("choice-dynamic", ChoiceDynamic);