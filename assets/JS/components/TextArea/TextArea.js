import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './TextAreaTemplate.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';

export class TextArea extends HTMLElementBase {
    maxLength = 5000;
    // #region Getters and setters for attributes:
    get defaultValue() {
        return this.dataset.defaultValue;
    }

    set defaultValue(value) {
        this.dataset.defaultValue = value;
    }
    
    get editable(){
        return this.dataset.editable;
    }

    get buttonShow(){
        return this.dataset.buttonShow;
    }

    get placeholder(){
        return this.dataset.placeholder;
    }

    get maxArea(){
        return this.dataset.maxArea;
    }

    get multiline(){
        return this.dataset.multiline;
    }

    get hideTooltip(){
        return this.dataset.hideTooltip;
    }

    get sourcePage(){
        return this.dataset.sourcePage;
    }

    get name(){
        return this.dataset.name;
    }

    get placeholderActive(){
        return this.dataset.placeholderActive;
    }

    // #endregion

    // #region Properties to store references to DOM elements in the component's template:
    get $container() {
        return this.shadowRoot.getElementById('textAreaContainer');
    }

    get $textContainer() {
        return this.shadowRoot.getElementById('text-container');
    }

    get $inputText(){
        return this.shadowRoot.getElementById('editable-input');
    }

    get $textArea(){
        return this.shadowRoot.getElementById('editable-textarea');
    }

    get $editableLayer(){
        return this.shadowRoot.getElementById('editable-layer');
    }

    get $editButton(){
        return this.shadowRoot.getElementById('edit-button');
    }

    get $maxTextArea(){
        return this.shadowRoot.getElementById('editable-max-textarea');
    }


    // #endregion

    // #region HTMLElement:
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        this.#render();

        this.currentElement = this.maxArea === "true" ? this.$maxTextArea : this.$inputText;
        
        if (this.currentElement) {
            this.#initTextArea();
            this.currentElement.addEventListener('input', this._inputChanged.bind(this));
        }

        if (this.$textArea) {
            this.$textArea.addEventListener('input', this._inputChanged.bind(this));
            this.$textArea.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowUp') {
                    this.scrollTop -= 20;
                } else if (e.key === 'ArrowDown') {
                    this.scrollTop += 20;
                }
                // Evitar salto de línea si multiline es false
            });
            this.$textArea.addEventListener('keydown', (e) => {
                if (this.multiline === "false" && e.key === "Enter") {
                    e.preventDefault();
                }
            });
        }

        if(this.hideTooltip !== "true"){
            this.#updateTooltip(this.defaultValue);
        }

        // Escuchar eventos globales solo si este componente está activo
        if (this.currentElement) {
            this.currentElement.addEventListener('keydown', this.#handleGlobalKeydown.bind(this));
        }

        if (this.$textArea) {
            this.$textArea.addEventListener('keydown', this.#handleGlobalKeydown.bind(this));
        }
    }
    
    #handleGlobalKeydown(event) {   
        if (event.key === 'Escape') {
            this.#closeEditor(); // Renombrado desde #closeEditor
        }
    
        if (event.key === 'Tab' && !this.$editableLayer.classList.contains('hidden')) {
            event.preventDefault();
            return;
        }
       
    }

    // #endregion

    // #region Event Handlers:   
    _inputChanged(e) {
        var inputValue = e.target.value;
    
        if (this.maxLength > 0 && inputValue.length > this.maxLength) {
            inputValue = inputValue.substring(0, this.maxLength);
        }
    
        if (this.currentElement) {
            this.currentElement.value = inputValue;
        }
    
        if (this.$textArea) {
            this.$textArea.value = inputValue;
        }
    
        if(this.emit || this.emit === undefined || this.emit === null) {
            const event = new CustomEvent('text-area-component-keyup', {
                detail: {
                    value: inputValue,
                    sourcePage: this.sourcePage ? this.sourcePage : '',
                    name: this.name ? this.name : '',
                },
                bubbles: true,
                composed: true,
            });
            this.dispatchEvent(event);
        }

        if (this.hideTooltip !== "true") {
            this.#updateTooltip(inputValue); // Renombrado desde #tippy
        }
    }

      // #endregion

    // #region Private Methods:
    /**
     * Método para renderizar el contenido del componente.
    **/
    #render() {
        var mainTemplate = componentTemplate.mainTemplate;

        if(this.maxArea === "true"){
            mainTemplate = mainTemplate.replace(/<input id="editable-input"[^>]*>/, '');
        }else{
            mainTemplate = mainTemplate.replace(/<textarea id="editable-max-textarea"[^>]*>/, '');
        }

        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle2}
            ${componentTemplate.componentStyle}
        `;

        var template = document.createElement('template');
        template.innerHTML = mainTemplate;
        var div = template.content.cloneNode(true);

        this.shadowRoot.appendChild(div);
    }

    /**
     * Método para inicializar el componente.
    **/

    #initTextArea() {

        // Asignar el valor por defecto al input
        this.currentElement.placeholder = this.placeholder;  
        this.currentElement.value = this.defaultValue;

        // Si el atributo editable es false, se deshabilita el input
        if(this.editable === "false"){
            this.currentElement.readOnly = true;
            this.$textArea.readOnly = true;
            this.currentElement.classList.add('readOnlyTextArea');
            this.$textArea.classList.add('readOnlyTextArea');
        }

        // Si el atributo buttonShow es false, se oculta el botón
        if(this.buttonShow === "false"){
            this.$editButton.style.display = "none";
        }

        if(this.maxArea === "true"){
            this.$editableLayer.classList.add('max-textarea-layer');
        }

        // Agrega un evento al input para abrir el editor al hacer doble clic
        this.currentElement.addEventListener('dblclick', (event) => {
            event.preventDefault(); // Evita la selección de texto
            this.#openEditor();
        });

        // Agrega un evento al botón de edición para abrir el editor al hacer clic
        this.$editButton.addEventListener('click', () => this.#openEditor());
        // Agrega un evento a la capa editable para cerrar el editor si se hace clic fuera del área de edición
        this.$editableLayer.addEventListener('click', (event) => {
            // Verifica si el clic ocurrió directamente en la capa editable (no en sus hijos)
            if (event.target === this.$editableLayer) {
                this.#closeEditor(); // Cierra el editor
            }
        });
        if (this.currentElement === this.$inputText ) {
            this.currentElement.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault(); // Evita el salto de línea
                    this.#openEditor(); // Renombrado desde #closeEditor
                }
            });
        }     
    }

    /** Muestra la capa editable, sincroniza el valor del área de texto con el input y enfoca el área de texto.*/
    #openEditor() { // Renombrado desde #openEditor
        this.$editableLayer.classList.remove('hidden');
        this.$textArea.value = this.currentElement.value;
        this.$textArea.focus();
    }
    
    /** Sincroniza el valor del input con el área de texto, actualiza el título y oculta la capa editable.*/
    #closeEditor() { // Renombrado desde #closeEditor
        this.currentElement.value = this.$textArea.value;
        if (this.hideTooltip !== "true") {
            this.#updateTooltip(this.$textArea.value); // Renombrado desde #tippy
        }
        this.$editableLayer.classList.add('hidden');
    }

    #updateTooltip(value) {
        // Destruir el tooltip anterior si existe sobre el elemento actual
        if (this.currentElement && this.currentElement._tippy) {
            this.currentElement._tippy.destroy();
        }
    
        const el = this.currentElement;
        if (el && el.offsetWidth < el.scrollWidth && value && value.trim() !== "") {
            tippy(el, {
                flip: true,
                theme: 'custom-tooltip',
                content: value,
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        }
    }
    
    // #endregion

    // #region Public Methods:

    getValue() {
        return this.currentElement ? this.currentElement.value : "";
    }

    setValue(value) {
        if (this.currentElement) {
            this.currentElement.value = value;
        }
    }

    setDefaultValue(value, tipo) {
        this.defaultValue = value;
        if (this.currentElement) {
            this.currentElement.value = value === 'N/A' ? '' : value;
        }

        // Poner el placeholder en el input
        if (this.currentElement && this.placeholderActive !== 'false') {
            this.currentElement.placeholder = 'Introduzca Alegación ' + tipo;
        }
    }

    ReadOnly(applyReadOnly) {    
        if (this.currentElement) {
            this.currentElement.readOnly = applyReadOnly;
        }
        if (this.$textArea) {
            this.$textArea.readOnly = applyReadOnly;
        }
    }

    disabledTextArea(){
            this.currentElement.readOnly = true;
            this.$textArea.readOnly = true;
            this.currentElement.classList.add('readOnlyTextArea');
            this.$textArea.classList.add('readOnlyTextArea');
    }

    enableTextArea(){
        if(this.editable === "false"){
            return;
        }

            this.currentElement.readOnly = false;
            this.$textArea.readOnly = false;
            this.currentElement.classList.remove('readOnlyTextArea');
            this.$textArea.classList.remove('readOnlyTextArea');
    }
}

customElements.define("text-area-component", TextArea);
