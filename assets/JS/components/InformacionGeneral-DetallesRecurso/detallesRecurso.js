import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './detallesRecursoTemplate.js?v=20260220_1';
import { Celulas } from '../InformacionGeneral-Celulas/celulas.js?v=20260220_1';
import { Perfiles } from '../InformacionGeneral-Perfiles/perfiles.js?v=20260220_1';
import { Coste } from '../InformacionGeneral-Coste/coste.js?v=20260220_1';
import { Rentabilidad } from '../InformacionGeneral-Rentabilidad/rentabilidad.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';

export class DetallesRecurso extends HTMLElementBase {
    
    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    /**
     *@type {Celulas}
    */
    get $celulasRecursoComponent() {
        return this.shadowRoot.querySelector('slot[name="celulasComponent"]').assignedElements()[0];
    }

    /**
     *@type {Perfiles}
    */
    get $perfilesRecursoComponent() {
        return this.shadowRoot.querySelector('slot[name="perfilesComponent"]').assignedElements()[0];
    }

    /**
     *@type {Coste}
    */
    get $costeRecursoComponent() {
        return this.shadowRoot.querySelector('slot[name="costeComponent"]').assignedElements()[0];
    }

    /**
     *@type {Rentabilidad}
    */
    get $rentabilidadRecursoComponent() {
        return this.shadowRoot.querySelector('slot[name="rentabilidadComponent"]').assignedElements()[0];
    }

    get $divEquiPerf() {
        return this.shadowRoot.getElementById('divEquiPerf');
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;
    }

    loadDetallesRecurso(codigoRecurso, fechas, componentType) {

        this.$divEquiPerf.classList.add('mostrar');

        this.$celulasRecursoComponent.getData(codigoRecurso, fechas, componentType);
        this.$perfilesRecursoComponent.getData(codigoRecurso, componentType);
        this.$costeRecursoComponent.getData(codigoRecurso);
        this.$rentabilidadRecursoComponent.getData(codigoRecurso);
    }

    resetComponent() {
        this.$divEquiPerf.classList.remove('mostrar');
    }

    async getDataVisibleFromTable(CODES) {
        let dataCelulas = await this.$celulasRecursoComponent.getDataCelulas(CODES);
        let dataPerfiles = await this.$perfilesRecursoComponent.getDataPerfiles(CODES);
    
        // Extraer los arrays de datos de la respuesta
        const arrayDataCelulas = dataCelulas.data || [];
        const arrayDataPerfiles = dataPerfiles.data || [];
    
        // Función para ordenar un array según CODES
        function ordenarPorCodes(array, codes) {
            const grouped = new Map();
            
            // Agrupar por RECUR_COD
            array.forEach(item => {
                const key = item.RECUR_COD.toString();
                if (!grouped.has(key)) grouped.set(key, []);
                grouped.get(key).push(item);
            });
    
            // Reconstruir array siguiendo el orden de codes
            const resultado = [];
            codes.forEach(code => {
                const key = code.toString();
                if (grouped.has(key)) {
                    resultado.push(...grouped.get(key));
                }
            });
    
            return resultado;
        }
    
        // Aplicar ordenamiento
        const celulasOrdenadas = ordenarPorCodes(arrayDataCelulas, CODES);
        const perfilesOrdenados = ordenarPorCodes(arrayDataPerfiles, CODES);
    
        return { 
            "CELULAS": celulasOrdenadas,
            "PERFILES": perfilesOrdenados   
        };
    }

    getTableHeadersWithType() {
        let celulas = this.$celulasRecursoComponent.getTableHeaders();
        let perfiles = this.$perfilesRecursoComponent.getTableHeaders();

        return {
            "CELULAS": celulas,
            "PERFILES": perfiles   
        };
    }
}

customElements.define('detalles-recurso-component', DetallesRecurso);