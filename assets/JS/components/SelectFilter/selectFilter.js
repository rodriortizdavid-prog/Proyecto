import * as componentTemplate from './selectFilterTemplate.js?v=20260220_1';
import {
  NotyfService
} from '../notyfService.js?v=20260220_1';
import {
  log
} from '../Logger.js?v=20260220_1';
import {
  HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';

export class MySelectFilter extends HTMLElementBase {

  static get observedAttributes() {
    return ['values', 'default', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({
      mode: "open"
    });
    this.allOptions = [];
    this.isOpen = false;
    this.isLoading = false;
    this.highlightedIndex = -1;
    this.selectedValue = undefined;

    // controla si el teclado tiene prioridad
    this._keyboardNavigation = false;

    this.loadTemplate();
  }

  get selectInput() {
    return this.shadowRoot.querySelector('.select-input');
  }

  get dropdown() {
    return this.shadowRoot.querySelector('.dropdown');
  }

  get searchInput() {
    const slot = this.shadowRoot.querySelector('slot[name="selectSearchComponent"]');
    return slot && slot.assignedElements()[0];
  }

  get optionsList() {
    return this.shadowRoot.querySelector('.options-list');
  }

  get selectArrow() {
    return this.shadowRoot.querySelector('.select-arrow');
  }

  get placeHolder() {
    return this.getAttribute('placeholder') || 'Selecciona una opción';
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
      ${componentTemplate.mainTemplate}
      ${componentTemplate.defaultStyles}

      <style>
        /* Evita que el hover sobrescriba el highlight cuando el teclado está activo */
        .options-list.keyboard-mode li:hover {
          background: inherit !important;
          color: inherit !important;
        }
      </style>
    `;
    this.notyf = new NotyfService();
  }

  connectedCallback() {
    this.setupEventListeners();
    this.addEventListener("search-filter-keyup", this.handleSearchFilterKeyup.bind(this));
  }

  handleSearchFilterKeyup(event) {
    const searchValue = event.detail.toLowerCase();
    this.filterOptions(searchValue);
    this.highlightedIndex = 0;
    this.updateHighlight();
  }

  setupEventListeners() {

    this.selectInput.addEventListener("click", () => {
      this.toggleDropdown();
    });

    this.selectInput.addEventListener("keydown", (e) => {
      if (this.isOpen) return; // Solo cuando está cerrado

      if (["ArrowDown", "ArrowUp"].includes(e.key)) {
        e.preventDefault();
    e.stopPropagation();
        // Si no hay opciones, salir
        if (!this.allOptions.length) return;

        // Buscar el índice actual
        let idx = this.allOptions.findIndex(o => o.value === this.selectedValue);

        if (e.key === "ArrowDown") {
          idx = idx < this.allOptions.length - 1 ? idx + 1 : 0;
        } else if (e.key === "ArrowUp") {
          idx = idx > 0 ? idx - 1 : this.allOptions.length - 1;
        }

        // Actualizar selección
        this.setValue(this.allOptions[idx].value);

        // Disparar evento de cambio
        this.dispatchEvent(new CustomEvent('selectFilter-change', {
          bubbles: true,
          cancelable: true,
          detail: {
            selectedOptionCode: this.allOptions[idx].value,
            selectedOptionText: this.allOptions[idx].text
          }
        }));
      }
    });


    /* NAVEGACIÓN POR TECLADO */
    document.addEventListener("keydown", (e) => {
      if (!this.isOpen) return;

      // Solo intercepta ArrowUp, ArrowDown y Enter
      if (["ArrowUp", "ArrowDown", "Enter"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();

        // Teclado toma el control
        this._keyboardNavigation = true;
        if (this.optionsList) this.optionsList.classList.add("keyboard-mode");

        this.handleKeydown(e);
      }

      // Solo cierra con Escape, no previene nada más
      if (e.key === "Escape") {
        this.closeDropdown();
      }
    });

    /* CLICK FUERA */
    document.addEventListener("mousedown", (e) => {
      if (!e.composedPath().includes(this)) {
        this.closeDropdown();
      }
    });

    /* SCROLL DEL BUSCADOR (solo lista interna) */
    if (this.searchInput) {
      this.searchInput.addEventListener("wheel", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (this.optionsList) this.optionsList.scrollTop += e.deltaY;

        this._internalScroll = true;
        setTimeout(() => (this._internalScroll = false), 50);
      }, {
        passive: false
      });
    }

    this.dropdown.addEventListener("wheel", (e) => {
      this._internalScroll = true;
      setTimeout(() => (this._internalScroll = false), 50);
      e.stopPropagation();
    });

    this.dropdown.addEventListener("scroll", () => {
      this._internalScroll = true;
      setTimeout(() => (this._internalScroll = false), 50);
    });

    const handleGlobalScroll = () => {
      if (this.isOpen) {
        if (!this._internalScroll) {
          this.closeDropdown();
        } else {
          this.updateDropdownPosition();
        }
      }
    };

    window.addEventListener("scroll", handleGlobalScroll, true);
    document.addEventListener("wheel", handleGlobalScroll, {
      passive: false
    });

    window.addEventListener("resize", () => {
      if (this.isOpen) this.updateDropdownPosition();
    });
  }

  handleKeydown(e) {
    if (!this.isOpen) return;

    const items = Array.from(this.optionsList.children);
    if (items.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        this.highlightedIndex = Math.min(this.highlightedIndex + 1, items.length - 1);
        this.updateHighlight();
        break;

      case 'ArrowUp':
        this.highlightedIndex = Math.max(this.highlightedIndex - 1, 0);
        this.updateHighlight();
        break;

      case 'Enter':
        items[this.highlightedIndex] ?.click();
        // Limpia el filtro de búsqueda
        if (this.searchInput) this.searchInput.clearSearchs();
        break;
    }
  }

  updateHighlight() {
    const items = Array.from(this.optionsList.children);
    items.forEach((i, idx) => {
      i.classList.remove('highlighted');
      // Oculta el hint en todas las opciones
      const hint = i.querySelector('.hint');
      if (hint) hint.style.display = 'none';
    });

    if (this.highlightedIndex >= 0 && this.highlightedIndex < items.length) {
      items[this.highlightedIndex].classList.add('highlighted');
      // Muestra el hint solo en la opción resaltada
      const hint = items[this.highlightedIndex].querySelector('.hint');
      if (hint) hint.style.display = '';
      items[this.highlightedIndex].scrollIntoView({
        block: "nearest"
      });
    }
  }

  toggleDropdown() {
    this.isOpen ? this.closeDropdown() : this.openDropdown();
  }

  openDropdown() {
    this.selectArrow.classList.add('open');
    this.selectInput.classList.add('open'); // <-- Añade esta línea
    this.setAttribute('dropdown-open', 'true');
    this.updateDropdownPosition();

    setTimeout(() => {
      if (this.searchInput) {
        this.searchInput.setFocus();
      }
    }, 0);

    this.isOpen = true;
    this.dropdown.classList.add('show');

    // Recuperar selección previa
    if (this.allOptions.length) {
      const idx = this.allOptions.findIndex(o => o.value === this.selectedValue);
      this.highlightedIndex = idx >= 0 ? idx : 0;
    } else {
      this.highlightedIndex = -1;
    }

    this.updateHighlight();
  }

  closeDropdown() {
    this.dropdown.classList.remove('show', 'position-above');
    this.selectArrow.classList.remove('open');
    this.selectInput.classList.remove('open'); // <-- Añade esta línea
    this.removeAttribute('dropdown-open');
    this.isOpen = false;
    this.highlightedIndex = -1;

    // Reset de modo teclado
    this._keyboardNavigation = false;
    if (this.optionsList) this.optionsList.classList.remove("keyboard-mode");

    // Limpia el filtro de búsqueda al cerrar
    if (this.searchInput) this.searchInput.clearSearchs();
    this.renderOptions();
  }

  updateDropdownPosition() {
    const rect = this.selectInput.getBoundingClientRect();

    this.dropdown.style.left = `${rect.left}px`;
    this.dropdown.style.width = `${rect.width}px`;

    const dropdownHeight = 300;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const positionAbove = spaceBelow < dropdownHeight && spaceAbove > spaceBelow;

    if (positionAbove) {
      this.dropdown.style.top = "auto";
      this.dropdown.style.bottom = `${window.innerHeight - rect.top}px`;
      this.dropdown.classList.add("position-above");
      this.dropdown.style.maxHeight = `${Math.min(dropdownHeight, spaceAbove - 10)}px`;
    } else {
      this.dropdown.style.top = `${rect.bottom + 2}px`;
      this.dropdown.style.bottom = "auto";
      this.dropdown.classList.remove("position-above");
      this.dropdown.style.maxHeight = `${Math.min(dropdownHeight, spaceBelow - 10)}px`;
    }
  }
  //#region RENDER OPTIONS
  renderOptions(options = this.allOptions) {
    this.optionsList.innerHTML = "";

    if (!options.length) {
      this.optionsList.innerHTML = `<li class="no-options">No se encontraron resultados</li>`;
      return;
    }

    options.forEach((opt, idx) => {
      const li = document.createElement('li');
      li.textContent = opt.text;
      li.dataset.value = opt.value;
      li.dataset.id = opt.id;

      const hint = document.createElement("span");
      hint.classList.add("hint");
      hint.textContent = "Presione para seleccionar";
      li.appendChild(hint);

      if (opt.selectedOption) {
        li.setAttribute('selectedOption', 'true');
      }

      // ───────────────────────────────────────────
      // Correción: ignorar mouseenter si teclado tiene prioridad
      // ───────────────────────────────────────────
      //#region LI MOUSEENTER EVENT
      li.addEventListener('mouseenter', () => {
        if (this._keyboardNavigation) return; // Si el teclado tiene prioridad, no hacer nada

        // El mouse toma el control, quitar el modo teclado
        if (this.optionsList.classList.contains("keyboard-mode")) {
          this.optionsList.classList.remove("keyboard-mode");
        }
        this._keyboardNavigation = false;

        this.highlightedIndex = idx;
        this.updateHighlight();
      });

      // ...existing code...
      this.optionsList.addEventListener('mousemove', () => {
        if (this._keyboardNavigation) {
          this._keyboardNavigation = false;
          this.optionsList.classList.remove("keyboard-mode");
        }
      });

      //#region li CLICK EVENT
      li.addEventListener('click', () => {
        this.selectInput.value = opt.text;
        this.selectedValue = opt.value;

        options.forEach(o => {
          o.selectedOption = (o.value === opt.value);
        });

        // Quitar atributo y clase de todos los hijos
        Array.from(this.optionsList.children).forEach(child => {
          child.removeAttribute('selectedOption');
          child.classList.remove('selectedOption'); // <-- Añade esta línea
        });
        li.setAttribute('selectedOption', 'true');
        li.classList.add('selectedOption');

        // Limpia el filtro de búsqueda
        if (this.searchInput) this.searchInput.clearSearchs();

        this.closeDropdown();
        this.selectInput.focus();

        this.dispatchEvent(new CustomEvent('selectFilter-change', {
          bubbles: true,
          cancelable: true,
          detail: {
            selectedOptionCode: opt.value,
            selectedOptionText: opt.text
          }
        }));
      });

      this.optionsList.appendChild(li);
    });

    // Highlight basado en selección existente
    let selectedIndex = -1;

    if (this.selectedValue !== undefined) {
      selectedIndex = options.findIndex(o => o.value === this.selectedValue);
    }

    if (selectedIndex === -1 && this.selectInput.value) {
      selectedIndex = options.findIndex(o => o.text === this.selectInput.value);
    }

    this.highlightedIndex = selectedIndex >= 0 ? selectedIndex : 0;
    this.updateHighlight();
  }

  //#region RECEIVE OPTIONS
  receiveOptions(options) {
    this.allOptions = options.map(o => ({
      id: o.value,
      value: o.value,
      text: o.text
    }));

    this.renderOptions();

    this.selectInput.placeholder =
      this.placeHolder + ` (${this.allOptions.length} disponibles)`;

    this.dispatchEvent(new CustomEvent('optionsLoaded', {
      detail: {
        count: this.allOptions.length,
        options: this.allOptions
      }
    }));
  }

  filterOptions(text) {
    const filtered = this.allOptions.filter(opt =>
      opt.text.toLowerCase().includes(text)
    );
    this.renderOptions(filtered);
  }

  getValue() {
    return this.selectedValue;
  }

  //#region GET TEXT
  getText() {
    return this.selectInput.value;
  }

  //#region SET VALUE
  setValue(value) {
    const match = this.allOptions.find(o => o.value === value);
    if (match) {
      this.selectInput.value = match.text;
      this.selectedValue = match.value;
      this.allOptions.forEach(o => {
        o.selectedOption = (o.value === value);
      });
      this.renderOptions();
    } else {
      this.selectedValue = undefined;
      this.allOptions.forEach(o => {
        o.selectedOption = false;
      });
      this.renderOptions();
    }
  }

  //#region CLEAR OPTIONS
  clearOptions() {
    this.allOptions = [];
    this.optionsList.innerHTML = '';
    this.selectInput.value = '';
    this.selectInput.placeholder = this.placeHolder;
    this.selectedValue = undefined;
    this.closeDropdown();
    if (this.searchInput) this.searchInput.clearSearchs();
    this.highlightedIndex = -1;
    this.renderOptions();
  }

  //#region SET LOADING
  setLoading(loading) {
    this.isLoading = loading;

    if (loading) {
      this.selectInput.classList.add('loading');
      this.selectInput.value = 'Cargando...';
      this.optionsList.innerHTML = `<li class="no-options">Cargando...</li>`;
    } else {
      this.selectInput.classList.remove('loading');
      this.selectInput.value = '';
      this.selectInput.placeholder = this.placeHolder;
    }
  }

  handleError() {
    this.notyf.error('Ha surgido un error al cargar las opciones.');
  }
}

customElements.define('my-select-filter', MySelectFilter);