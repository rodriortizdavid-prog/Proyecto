import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './costeTemplate.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    CosteData
} from './costeData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';

export class Coste extends HTMLElementBase {

    dataManager = new CosteData();

    /** @type {TableManager} */
    tableManager;

    get $table() {
        return this.shadowRoot.getElementById("tablaDinamicaCoste");
    }

    get $tableBody() {
        return this.shadowRoot.getElementById("myTableCoste");
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;
        this.tableManager = new TableManager(this.$table);
    }

    renderData(costes) {
        this.tableManager.emptyTableBody();

        if (costes.length === 0) {
            this.tableManager.showStatusMessage('No hay costes para este recurso');
            return;
        }

        costes.forEach(coste => {
            // Manejar las fechas como strings y verificar valores null
            const costeDesde = coste.COSREC_DESDE ? this.formatFecha(new Date(coste.COSREC_DESDE)) : '';
            const costeHasta = coste.COSREC_HASTA ? this.formatFecha(new Date(coste.COSREC_HASTA)) : '';

            // Aplicar el formato una sola vez con todos los datos
            let rowHTML = componentTemplate.rowTemplateCoste.stringFormat({
                costeTotal: coste.COSTE.toFixed(2),
                costeDesde: costeDesde,
                costeHasta: costeHasta,
            });

            // Crear el elemento template y añadir al tbody
            const template = document.createElement('template');
            template.innerHTML = rowHTML;
            const trFragment = template.content.cloneNode(true);
            this.$tableBody.appendChild(trFragment);
        });

    }

    formatFecha(fecha) {
        return `${fecha.getDate().toString().padStart(2, '0')}/${(fecha.getMonth() + 1).toString().padStart(2, '0')}/${fecha.getFullYear()}`;
    }

    async getData(codigoRecurso) {
        this.tableManager.emptyTableBody();
        const costes = await this.dataManager.obtenerCostes(parseInt(codigoRecurso));
        this.renderData(costes.data);
    }

}

customElements.define('coste-component', Coste);