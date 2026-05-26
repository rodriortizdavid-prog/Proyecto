import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './rentabilidadTemplate.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { RentabilidadData } from './rentabilidadData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';

export class Rentabilidad extends HTMLElementBase {
    
        dataManager = new RentabilidadData();
        
        /** @type {TableManager} */
        tableManager;
    
        get $table() {
            return this.shadowRoot.getElementById("tablaDinamicaRenta");
        }
    
        get $tableBody() {
            return this.shadowRoot.getElementById("myTableRenta");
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

    renderData(rentabilidad) {
        this.tableManager.emptyTableBody();

        if(rentabilidad.length === 0) {
            this.tableManager.showStatusMessage('No hay rentabilidad para este recurso');
            return;
        } 
            rentabilidad.forEach(renta => {
                // Aplicar el formato una sola vez con todos los datos
                let rowHTML = componentTemplate.rowTemplateRentabilidad.stringFormat({
                    rentabilidad: renta.RENTABILIDAD,
                });
                // Crear el elemento template y añadir al tbody
                const template = document.createElement('template');
                template.innerHTML = rowHTML;
                const trFragment = template.content.cloneNode(true);
                this.$tableBody.appendChild(trFragment);
            });
        
    }

    async getData(codigoRecurso) {
        this.tableManager.emptyTableBody();
        const rentabilidad = await this.dataManager.obtenerRentabilidad(parseInt(codigoRecurso));
        this.renderData(rentabilidad.data);
    }

}

customElements.define('rentabilidad-component', Rentabilidad);