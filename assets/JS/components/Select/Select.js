import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from '../Select/SelectTemplate.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';

export class MySelect extends HTMLElementBase {
      static get observedAttributes(){ return ['values','default','disabled']; }

    // #region Properties to store references to DOM elements in the component's template:

    /** @type {NotyfService} */
    notyf = new NotyfService();

    _values = null;
    _default = null;
    _value = null;
    _isOpen = false;

    _highlightedIndex = -1;

    get $control() { 
        return this.shadowRoot.querySelector('.control'); 
    }
    get $selectedEl() {
        return this.shadowRoot.querySelector('.selected');
    }
    get $arrow() {
        return this.shadowRoot.querySelector('.arrow');
    }
    get $optionsEl() {
        return this.shadowRoot.querySelector('.options');
    }

    get $wrapper() {
        return this.shadowRoot.querySelector('.wrapper');
    }

    get values(){
        const attr=this.getAttribute('values');
        return attr ? attr.split(',').map(s=>s.trim()) : [];
    }

    get onload(){ 
        return this._onload || this.getAttribute('data-onload') === 'true'; 
    }

    set onload(val){
        this._onload = !!val;
    }

    get default(){ 
        return this.getAttribute('default') || ''; 
    }

    get disabled(){ 
        return this.hasAttribute('disabled'); 
    }

    get biSelect(){ 
        return this.hasAttribute('data-biSelect'); 
    }

    set disabled(val){
        if(val) this.setAttribute('disabled','');
        else this.removeAttribute('disabled');
    }

    // #endregion

    // #region HTMLElement

    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.#render();
    }

connectedCallback() {
    if(this.onload){
        this._renderOptions();
    }

    this.$control.addEventListener('click', ()=>{ if(!this.disabled) this.toggle(); });
    this.$control.addEventListener('keydown', (e) => this._handleKeyDown(e))

    document.addEventListener('click', (e)=>{ if(!this.contains(e.target)) this.close(); });

    // Cerrar el select si se abre el menú lateral (offcanvas)
    const offcanvasNavbar = document.getElementById('offcanvasNavbar');
    if (offcanvasNavbar) {
        offcanvasNavbar.addEventListener('show.bs.offcanvas', () => {
            if (this._isOpen) this.close();
        });
    }
}

    attributeChangedCallback(name){
        if(name==='disabled'){
        if(this.disabled) this.$control.classList.add('disabled');
            else this.$control.classList.remove('disabled');
        }

    }

    // #endregion

    // #region Event Handlers

    setByName(name) {
        const valuesToCheck = this._values || this.values;
        let idx = -1;

        if (!valuesToCheck || valuesToCheck.length === 0) return;

        for (let i = 0; i < valuesToCheck.length; i++) {
            const item = valuesToCheck[i];
            const text = typeof item === 'object' ? item.SEL_NOMBRE : item;
            if (String(text).toLowerCase() === String(name).toLowerCase()) {
                idx = i;
                break;
            }
        }

        if (idx >= 0) this._selectOption(idx, false); 
    }

    setValue(val){        
        const idx = this.values.indexOf(val);
        if(idx>=0) this._selectOption(idx);
    }

    getValue(){ 
        return this._value; 
    }

    toggle(){ this._isOpen ? this.close() : this.open(); }

    open(){
        if(!this.disabled){
            this._isOpen=true;
            const rect = this.$control.getBoundingClientRect();
            const opts = this.$optionsEl;
            opts.style.top   = (rect.bottom + 4) + 'px';
            opts.style.left  = rect.left + 'px';
            opts.style.width = rect.width + 'px';
            opts.classList.add('open');
            this.$arrow.classList.add('open');
        }
    }

    close(){ 
        this._isOpen=false; this.$optionsEl.classList.remove('open'); this.$arrow.classList.remove('open'); this._clearHighlight();}
        
    _renderOptions() {
        const valuesToRender = this._values || this.values;
        this.$optionsEl.innerHTML = '';
    
        // Buscar el índice del valor por defecto
        let defaultIndex = 0;
        const defaultValue = this.default;
        for (let i = 0; i < valuesToRender.length; i++) {
            const value = typeof valuesToRender[i] === 'object' ? valuesToRender[i].SEL_COD : valuesToRender[i];
            if (value == defaultValue) {
                defaultIndex = i;
                break;
            }
        }
        
        valuesToRender.forEach((v, i) => {
            const li = document.createElement('li');
            li.className = 'option';
            li.textContent = typeof v === 'object' ? v.SEL_NOMBRE : v;
            li.setAttribute('data-Tipo', typeof v === 'object' && v.TIPO !== undefined ? v.TIPO : '');
    
            const value = typeof v === 'object' ? v.SEL_COD : v;
            if (i === defaultIndex) {
                li.setAttribute('aria-selected', 'true');
            } else {
                li.setAttribute('aria-selected', 'false');
            }
    
            li.addEventListener('click', () => {
                if (!this.disabled) this._selectOption(i);
            });
            this.$optionsEl.appendChild(li);
        });
    
        // Actualizar el valor seleccionado y el texto mostrado
        const selectedValue = valuesToRender[defaultIndex];
        this._value = typeof selectedValue === 'object' ? selectedValue.SEL_COD : selectedValue;
        this.$selectedEl.textContent = typeof selectedValue === 'object' ? selectedValue.SEL_NOMBRE : selectedValue;
    }

    _handleKeyDown(e) {
        const nodes = Array.from(this.$optionsEl.children);
        if (nodes.length === 0) return;

        const currentIndex = this._highlightedIndex >= 0 
            ? this._highlightedIndex 
            : nodes.findIndex(n => n.getAttribute('aria-selected') === 'true');

        switch (e.key) {
            case 'Enter':
            case ' ':
                e.preventDefault();
                if (this._isOpen && this._highlightedIndex >= 0) {
                    this._selectOption(this._highlightedIndex);
                    this._highlightedIndex = -1;
                } else if (!this._isOpen) {
                    this.open();
                    this._highlightOption(currentIndex >= 0 ? currentIndex : 0);
                }
                break;
            case 'Escape':
                e.preventDefault();
                this._clearHighlight();
                this.close();
                break;
            case 'ArrowDown':
                e.preventDefault();
                if (!this._isOpen) {
                    this.open();
                    this._highlightOption(currentIndex >= 0 ? currentIndex : 0);
                } else {
                    this._highlightOption((currentIndex + 1) % nodes.length);
                }
                break;
            case 'ArrowUp':
                e.preventDefault();
                if (!this._isOpen) {
                    this.open();
                    this._highlightOption(currentIndex >= 0 ? currentIndex : nodes.length - 1);
                } else {
                    this._highlightOption((currentIndex - 1 + nodes.length) % nodes.length);
                }
                break;
            case 'Tab':
                // Cerrar al perder foco con Tab
                this._clearHighlight();
                this.close();
                break;
            default:
                // Salto por letra: buscar primera opción que empiece con la tecla
                if (e.key.length === 1 && /[a-zA-Z0-9áéíóúñÁÉÍÓÚÑ]/.test(e.key)) {
                    e.preventDefault();
                    this._jumpToLetter(e.key.toLowerCase(), currentIndex);
                }
        }
    }

    _highlightOption(index) {
        const nodes = Array.from(this.$optionsEl.children);
        this._clearHighlight();
        
        if (nodes[index]) {
            nodes[index].classList.add('highlighted');
            nodes[index].scrollIntoView({ block: 'nearest' });
            this._highlightedIndex = index;
        }
    }

    _clearHighlight() {
        const nodes = Array.from(this.$optionsEl.children);
        nodes.forEach(n => n.classList.remove('highlighted'));
        this._highlightedIndex = -1;
    }

    _jumpToLetter(letter, startIndex) {
        const nodes = Array.from(this.$optionsEl.children);
        // Buscar desde el índice actual + 1
        const searchStart = (startIndex + 1) % nodes.length;
        
        for (let i = 0; i < nodes.length; i++) {
            const idx = (searchStart + i) % nodes.length;
            if (nodes[idx].textContent.toLowerCase().startsWith(letter)) {
                if (!this._isOpen) this.open();
                this._highlightOption(idx);
                return;
            }
        }
    }

    _selectOption(index, mode){
        const nodes = Array.from(this.$optionsEl.children);
        nodes.forEach(n=>n.setAttribute('aria-selected','false'));
        const li = nodes[index];
        if(li){
            li.setAttribute('aria-selected','true');
            let data = [];
            // Coger los valores de data si existen
            if(li.dataset.tipo){
                data = [
                    {'tipo': li.dataset.tipo},
                    {'text': li.textContent}
                ]
            } else {
            data = (Array.isArray(this._values) && this._values[index] !== undefined)
                ? this._values[index]
                : (this.values[index] || null);
        }
    
            // Obtener el valor real seleccionado
            const value = typeof this._values?.[index] === 'object' ? this._values[index].SEL_COD : (this._values ? this._values[index] : this.values[index]);
    
            this.$selectedEl.textContent = li.textContent;
            this.setAttribute('default', value); // Guardar el valor real
    
            this._value = value;
    
            this.close();
            if(!mode){
                let event = 'cambioVista';
                if(this.biSelect){
                    event = 'cambioVistaBiSelect';
                }

                this.dispatchEvent(
                    new CustomEvent(event, {
                        detail: { data },
                        bubbles: true,
                        composed: true
                    })
                );
            }
        }
    }

    // #endregion

    // #region Private Methods

        #render() {
            this.shadowRoot.innerHTML = `
                ${defaultTemplate.defaultStyle}
                ${componentTemplate.mainTemplate}
                ${componentTemplate.componentStyle}
            `;

            this.notyf = new NotyfService();

            if (!this.onload) {
                this.shadowRoot.querySelector('.selected').textContent = 'Cargando...';
            }

        }

        setValuesPages(valuesArray){
            this._values = valuesArray;
            this.onload = true;
            this.shadowRoot.querySelector('.control').style.display = '';
            this._renderOptions();
        }

        changeSelectMode(mode){
            this.disabled = mode;
            if(this.disabled){
                this.$wrapper.classList.add('disabled');
                this.close();
            } else {
                this.$wrapper.classList.remove('disabled');
            }
        }


    // #endregion
    }

    customElements.define('my-select', MySelect);