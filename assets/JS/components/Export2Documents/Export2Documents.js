import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './Export2DocumentsTemplate.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';

export class Export2Documents extends HTMLElement {

    #workbook;
    #worksheet;
    #unlockTimeoutPassed = false;
    #downloadFinished = false;
    inicioTimeout = 0;
    finTimeout = 0;

    get $buttonDescargaDocuments() {
        return this.shadowRoot.getElementById("buttonDescargaDocuments")
    }

    get $documentoIcon() {
        return this.shadowRoot.getElementById("documentoIcon")
    }

    get $spinnerIcon() {
        return this.shadowRoot.getElementById("spinnerIcon")
    }

    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.render();
    }

    connectedCallback() {
        this.$buttonDescargaDocuments.addEventListener('click', this._clickedButtonExport.bind(this));
    }

    _clickedButtonExport(e) {    
        this.#unlockTimeoutPassed = false;
        this.#downloadFinished = false;
    
        this.$buttonDescargaDocuments.disabled = true;
        this.$buttonDescargaDocuments.classList.add("disabledDocuments");
        this.$documentoIcon.style.display = "none";
        this.$spinnerIcon.style.display = "block";
    

        this.inicioTimeout = performance.now();
    
        const event = new CustomEvent('export-to-document', {
            detail: "",
            bubbles: true,
            composed: false,
        });
        document.dispatchEvent(event);
    }

    _enableButton() {
        this.$buttonDescargaDocuments.disabled = false;
        this.$buttonDescargaDocuments.classList.remove("disabledDocuments");
        this.$documentoIcon.style.display = "block";
        this.$spinnerIcon.style.display = "none";
    }
       

    render() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;
        this.$spinnerIcon.style.display = "none";

    }
    
async setFilePath(ruta) {
    try {
        const response = await fetch(ruta);
        const blob = await response.blob();

        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');

        this._enableButton();

    } catch (error) {
        console.error('Error al abrir el archivo:', error);
    }
}

}

customElements.define("export-to-documents", Export2Documents);