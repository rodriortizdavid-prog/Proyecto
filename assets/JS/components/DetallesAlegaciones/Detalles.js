import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './DetallesTemplate.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

export class DetallesComponent extends HTMLElementBase {

    // #region Properties to store references to DOM elements in the component's template:
    detalleSeleccionado = [];
    dataDetalles = [];

    get componentType() {
         return this.dataset.type;
    }

    get fieldsetDetalles() {
        return this.shadowRoot.getElementById("fieldsetDetalles");
    }

    detallesTitle = new Map([
        ["CHECKS_REVISADOS", "Checks Revisados"],
        ["CHECKS_CORRECTOS", "% Checks Correctos"],
        ["VALOR", "Valor"],
        ["CRIT_INCUMPL", "Criterios incumplidos"],
        ["NUM_REQ_CP07", "# Requisitos"],
        ["NUM_REQ_TRAZADOS", "Req Trazado en ALM"],
        ["TRAZABIL_EA", "Trazabilidad EA"],
        ["%_REQ_TRAZA_ALM", "%Req Trazado ALM"],
        ["%_REQ_TRAZA", "% Trazabilidad"],
        ["ALCANCE_REQ", "Alcance Requisitos"],
        ["REQ_CORRECTOS", "Requisitos Correctos"],
        ["%_REQ_CORRECTOS", "% Req Correctos"],
        ["CASOS_UNIT_PLANIF", "Casos Unitarios Planificados"],
        ["CASOS_FUNC_PLANIF", "Casos Funcionales Planificados"],
        ["%_EJECUCION", "% Ejecución"],
        ["CASOS_TOTAL_PLANIF", "Casos Planificados Totales"],
        ["CASOS_UNIT_EJECUT", "Casos Unitarios Ejecutados"],
        ["CASOS_FUNC_EJECUT", "Casos Funcionales Ejecutados"],
        ["CASOS_TOTAL_EJECUT", "Casos Ejecutados Totales"],
        ["%_FQA_EJECUCION", "%FQA Ejecución"],
        ["CP05_CRIT_INCUMPL", "Criterios incumplidos"],
        ["NUM_REQ", "Requisitos"],
        ["NUM_REQ_CUBIERTOS", "Cubiertos en ALM"],
        ["%_REQ_CUBIERTOS", "% Cubiertos en ALM"],
        ["CASOS_PRUEBA", "# Casos de Prueba"],
        ["%_FQA_Definición", "%FQA Definición"],
        ["CP04_CRIT_INCUMPL", "Criterios incumplidos"],
        ["NUM_DEF_CRTI_GRAV", "(P1) Críticos Graves"],
        ["NUM_DEF_MAY", "(P2) Mayores"],
        ["NUM_DEF_MEN", "(P3) Menores"],
        ["NUM_DEF_INFORM", "Informados"],
        ["HOTSPOTS_SIN_REV", "HotSpots SIN Revisar"],
        ["%_COD_DUPLIC", "% Cód. Dup."],
        ["%_M-F_COMPLEJ", "% M/F Complejas"],
        ["%_COD_MUERTO", "% Cod. Muerto"],
        ["%_COBERTURA", "Cobertura"],
        ["LOC_NUEVAS", "LoC nuevas"],
        ["NUM_DEF_BLOQ", "Bloqueantes"],
        ["NUM_DEF_CRTI_GRAV", "Críticos Graves (P1)"],
        ["NUM_DEF_MAY", "Mayores (P2)"],
        ["NUM_DEF_MEN", "Menores (P3)"],
        ["NUM_DEF_INFORM", "Informados"],
        ["Fecha_entrega_TE", "Fecha Entrega Planificada TE"],
        ["Fecha_entrega_real", "Fecha Entrega Real"]
    ]);

      /** @type {TableManager} */
    tableManager;

    get data() {
        return JSON.parse(this._data);
    }
    
    set data(value) {
        this._data = JSON.stringify(value);
    }
    // #endregion

    // #region HTMLElement:

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
      }
    
    
    async connectedCallback() {
        // await this.loadData();
    }
    // #endregion

    // #region Event Handlers:



    // #endregion

    // #region Class Methods:
    loadTemplate() {
        this.shadowRoot.innerHTML = `
          ${defaultTemplate.defaultStyle}
          ${componentTemplate.mainTemplate}
          ${componentTemplate.defaultStyle}
        `;

        if(this.componentType === 'consultaResultados') {
            // this.shadowRoot.querySelector('.contenedorDetalles').classList.add('contenedorDetallesConsulta');
            // this.fieldsetDetalles.classList.add('fieldsetDetallesConsulta');
        }
    }

    setDetallesData(data) {
        this.dataDetalles = data;
    }

    updateDetallesMapValues(claveAntigua, clave) {
         if (parseInt(claveAntigua) !== parseInt(clave)) {        
            // Verificar si la clave antigua existe en dataDetalles
            if (this.dataDetalles.hasOwnProperty(claveAntigua)) {
                try {
                    // Obtener y parsear el valor asociado a la clave antigua
                    const valor = typeof this.dataDetalles[claveAntigua] === 'string' 
                        ? JSON.parse(this.dataDetalles[claveAntigua]) 
                        : this.dataDetalles[claveAntigua];
        
                    // Eliminar la clave antigua y asignar el valor a la nueva clave
                    delete this.dataDetalles[claveAntigua]; // Eliminar la clave antigua
                    this.dataDetalles[clave] = valor; // Insertar el valor con la nueva clave
                } catch (error) {
                    console.error('Error al procesar dataDetalles:', error);
                }
            } else {
                console.warn(`La clave antigua (${claveAntigua}) no existe en dataDetalles.`);
            }
        }
    }

    loadDetallesData(clave) {
          if (!isNaN(clave)) {
              clave = Number(clave);
          }
          
          // Asegurarse de que detalleSeleccionado sea un objeto
          const detalle = this.dataDetalles[clave];
          this.detalleSeleccionado = typeof detalle === 'string' ? JSON.parse(detalle) : detalle;
            
          // Limpiar contenido previo
          const container = this.shadowRoot.querySelector('.contenedorDetalles');
          container.innerHTML = '';
      
          // Crear dinámicamente los divs
            for (const [key, value] of Object.entries(this.detalleSeleccionado)) {
            const campoDiv = document.createElement('div');
            campoDiv.classList.add('campo');
        
            const descripcionDiv = document.createElement('div');
            descripcionDiv.classList.add('descripcion');
            
            // Obtener el texto desde el mapa detallesTitle
            const descripcion = this.detallesTitle.get(key) || key; // Si no existe en el mapa, usar la clave como fallback
            descripcionDiv.textContent = descripcion;
        
            const valorDiv = document.createElement('div');
            valorDiv.classList.add('valor');
            valorDiv.textContent = value ? value : 'No disponible'; // Manejar el caso de valor nulo o indefinido
        
            campoDiv.appendChild(descripcionDiv);
            campoDiv.appendChild(valorDiv);
            container.appendChild(campoDiv);
        }
    }

    getDetallesHeaders() {
        return Array.from(this.detallesTitle.values());
    }

    getDetallesData() {
        const dataMap = new Map();
    
        for (const [key, value] of Object.entries(this.dataDetalles)) {
            let parsedValue = typeof value === 'string' ? JSON.parse(value) : value;
    
            // Crear un nuevo objeto con claves traducidas
            const renamedFields = {};
            for (const [fieldKey, fieldValue] of Object.entries(parsedValue)) {
                const friendlyKey = this.detallesTitle.get(fieldKey) || fieldKey;
                renamedFields[friendlyKey] = fieldValue;
            }
    
            dataMap.set(key, renamedFields);
        }
            return dataMap;
    }
    

    // #endregion
}

customElements.define("detalles-component", DetallesComponent);