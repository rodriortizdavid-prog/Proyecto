import * as componentTemplate from './SearchFilterTemplate.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
export class SearchFilter extends HTMLElement {

    // #region Properties to store references to DOM elements in the component's template:

    get $input() {
        return this.shadowRoot.getElementById("myInput")
    }

    get loadDisabled(){
        return this.dataset.loaddisabled;
    }

    get iconChanged(){
        return this.dataset.iconchanged;
    }

    // #endregion

    // #region HTMLElement:

    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.#render();
    }

    connectedCallback() {
        this.$input.addEventListener('input', this._inputChanged.bind(this));
    }

    // #endregion

    // #region Event Handlers:

    _inputChanged(e) {
        var filter = e.target.value.toUpperCase();

        // Emitir evento personalizado
        const event = new CustomEvent('search-filter-keyup', {
            detail: filter, // Enviar el mensaje en el detalle del evento
            bubbles: true, // Permitir que el evento suba por el DOM
            composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
        });
        this.dispatchEvent(event);
    }

    // #endregion

    // #region Private Methods:

    #render() {
        this.shadowRoot.innerHTML = `
            ${componentTemplate.componentStyle}
        `;

        let mainTemplate = componentTemplate.mainTemplate.stringFormat({
            placeholder: this.dataset.placeholder ? this.dataset.placeholder : "Introduzca texto..",
            title: this.dataset.title ? this.dataset.title : "Introduzca filtro.."
        });

        var template = document.createElement('template');
        template.innerHTML = mainTemplate;
        var mainContent = template.content.cloneNode(true);

        this.shadowRoot.appendChild(mainContent);

        // Ahora sí puedes acceder a $input
        if(this.iconChanged === "true" && this.$input) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 50 50" aria-hidden="true" focusable="false"><path fill="currentColor" d="M 21 4 C 11.082241 4 3 12.082241 3 22 C 3 31.917759 11.082241 40 21 40 C 24.62177 40 27.99231 38.91393 30.820312 37.0625 L 43.378906 49.621094 L 47.621094 45.378906 L 35.224609 32.982422 C 37.581469 29.938384 39 26.13473 39 22 C 39 12.082241 30.917759 4 21 4 z M 21 8 C 28.756241 8 35 14.243759 35 22 C 35 29.756241 28.756241 36 21 36 C 13.243759 36 7 29.756241 7 22 C 7 14.243759 13.243759 8 21 8 z"></path></svg>`;
            const encoded = encodeURIComponent(svg).replace(/'/g, "%27").replace(/"/g, "%22");
            this.$input.style.backgroundImage = `url("data:image/svg+xml,${encoded}")`;
        }

        if(this.loadDisabled === "true") {
            this.setDisabled(true);
        }
    }

    // #endregion

    // #region Public Methods:

    clearInput() {
        this.$input.removeEventListener('input', this._inputChanged.bind(this));
        this.$input.value = '';
        this.$input.addEventListener('input', this._inputChanged.bind(this));
    }

    clearInputTriggeringEvent() {
        this.$input.value = '';
        let event = new Event('input');
        this.$input.dispatchEvent(event);
    }

    setPlaceholder(newPlaceholder) {
        if (!this.$input) return;
        this.$input.placeholder = newPlaceholder || '';
        this.dataset.placeholder = newPlaceholder || '';
    }

    setDisabled(disabled) {
        let actionClass = disabled ? 'add' : 'remove';
    
        this.$input.disabled = disabled;
        this.$input.classList[actionClass]('disabledFilter'); // Cambiado a usar la notación correcta
    }

    getInputValue() {
        return this.$input.value;
    }

    changeInputWidth() {
        this.$input.style.width = "99%";
    }

    clearSearchs() {
        this.$input.value = '';
    }

    setFocus() {
        this.$input.focus();
    }


    // #endregion
}

customElements.define("search-filter", SearchFilter);