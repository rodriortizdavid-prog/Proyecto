import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './ModalTemplate.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { TextArea } from '../TextArea/TextArea.js?v=20260220_1';
import { DatePicker } from '../DatePicker/DatePicker.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { SearchFilter} from '../SearchFilter/SearchFilter.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';


export class ModalComponent extends HTMLElementBase {


    titulosGadget = [];
    peticionSelected = null;
    peticionSelectedCache = null;
    edicion = false;
    lowDate = null;
    titleCache = '';
    ignoreFirstDateChange = false;


    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

     /**
    *@type {TextArea}
     */
    get $tituloDisponibilidad(){
        return this.shadowRoot.querySelector('slot[name="tituloDisponibilidad"]').assignedElements()[0];
    }

    get $datePickerInput() {
        return this.shadowRoot.querySelector('slot[name="slotDatePicker"]').assignedElements()[0];
    }

    get $modalOverlay() {
        return this.shadowRoot.getElementById("modalOverlay")
    }

    get $tablePeticiones() {
        return this.shadowRoot.getElementById("tablaPeticiones")
    }

    get $tableBodyPeticiones() {
        return this.shadowRoot.getElementById("tbodyPeticiones")
    }

    get $tableHeadersPeticiones() {
        return this.$tablePeticiones.getElementsByTagName('th')
    }

    get $acceptBTN() {
        return this.shadowRoot.getElementById("acceptBtn");
    }

    get $closeBtn() {
        return this.shadowRoot.getElementById("closeBtn");
    }

    get $trSearchFilters() {
        return this.shadowRoot.getElementById("trSearchFilters");
    }

    get $clearSearchs() {
        return this.shadowRoot.getElementById("clearSearchs");
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
    }

    connectedCallback() {
        
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.$tablePeticiones);
        this.notyf = new NotyfService();

        this.$acceptBTN.addEventListener("click", () => {
            this.loadDisponibilidadOnTable();
        });

        this.$closeBtn.addEventListener("click", () => {
            this.closeSearchModal();
        });

        this.addEventListener('text-area-component-keyup', this._receiveTextAreaComponentEvent.bind(this));
        this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
        this.addEventListener('date-picker-input', (e) => {    
            if (this.ignoreFirstDateChange) {
                this.ignoreFirstDateChange = false; // lo consumimos solo una vez
                return;
            }
            this.#checkEdicionChange(undefined, 3);
        });
        this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEvent.bind(this));
    }

    _receiveTextAreaComponentEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

        if(e.detail.sourcePage !== 'modal'){ return ;}

        const value = e.detail.value;

        if(value !== '' || value !== null) {
            this.titleCache = value;
        }


        if(this.edicion && this.peticionSelectedCache) {
            this.#checkEdicionChange(value, 1);
        }else {
            if(value.trim() !== '' && this.peticionSelected) {
                this.$acceptBTN.classList.remove("acceptBTNDisabled");
            } else {
                this.$acceptBTN.classList.add("acceptBTNDisabled");
            }
        }
    }

    _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Ocultar el componente de alegaciones si se está filtrando
        this.tableManager.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);
    }

    _receiveClearSearchsEvent(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes       
       this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs); // Limpiar los filtros de la tabla
    }

    _statusSearchFilters(status) {

        // Cambiar el estado de los searchFilters
        const thCount = this.$trSearchFilters.children.length; // Contar el número de th en la fila de filtros
        let values = []; // Array para almacenar los valores de los searchFilters

        // Cambiar el estado de los searchFilters
        for (let i = 0; i < thCount; i++) {
            let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
            let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
            searchFilter.setDisabled(status); // Cambiar el estado del searchFilter
        }

        // Cambiar el estado del botón de limpiar filtros
        if (status) {
            this.$clearSearchs.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
        } else {
            for (let i = 0; i < thCount; i++) {
                let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
                let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
                values.push(searchFilter.getInputValue());
            }

            if (values.every(value => value === '')) {
                this.$clearSearchs.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
            } else {
                this.$clearSearchs.classList.remove('clearVisibility'); // Mostrar el botón de limpiar filtros
            }
        }

    }

    #checkEdicionChange(value, caseCheck) {

        // Paso 1: declarar variables
        let title = '';
        let peticionCod = '';

        // Paso 2: si no hay cache, salimos
        if (this.peticionSelectedCache === null) { 
            return; 
        }

        // Paso 3: obtener title y peticionCod según el caso
        if (caseCheck === 1) { 
            // Caso 1: cambio desde el TextArea
            title = value; 
            peticionCod = this.peticionSelected?.getAttribute('peticionCod') || '';
        } else if (caseCheck === 2) { 
            // Caso 2: cambio por selección de fila
            title = this.$tituloDisponibilidad.getValue(); 
            peticionCod = value?.getAttribute('peticionCod') || '';
        } else if (caseCheck === 3) {
            // Caso 3: cambio en el DatePicker
            title = this.$tituloDisponibilidad.getValue();
            peticionCod = this.peticionSelected?.getAttribute('peticionCod') || '';
        }

        if(title.trim() === '') {
            this.$acceptBTN.classList.add("acceptBTNDisabled");
            return;
        }

        if(!this.peticionSelected) {
            this.$acceptBTN.classList.add("acceptBTNDisabled");
            return;
        }

        // Paso 4: comparar con valores cacheados
        if (
            // Comparar títulos
            title.trim() !== this.peticionSelectedCache.titulo ||
            // Comparar peticionCod,conviertiendolos a enteros
            parseInt(peticionCod) !== parseInt(this.peticionSelectedCache.peticionCod) ||
            // Comparar fechas, en formato dia/mes/año
            (this.$datePickerInput.getValue() !== this.peticionSelectedCache.fecha)
        ) {
            // Valores distintos → habilitamos botón
            this.$acceptBTN.classList.remove("acceptBTNDisabled");
        } else {
            // Valores iguales → deshabilitamos botón
            this.$acceptBTN.classList.add("acceptBTNDisabled");
        }
    }


    loadData(peticiones, fechas) {
        this.$datePickerInput.setMinMax(fechas)

        // Limpiar el cuerpo de la tabla antes de agregar nuevas filas
        this.$tableBodyPeticiones.innerHTML = "";
    
        if (peticiones.length > 0) {
            peticiones.forEach(peticion => {
                // Generar la fila HTML
                const rowHtml = componentTemplate.rowTemplatePeticiones.stringFormat({
                    modulo: peticion['MODRET_DESCRIPCION'],
                    tipopeticion: peticion['PETRET_TIPO_SEM_FEST'],
                    retenpuntual: peticion['PETRET_TIPO_PUNTUAL_ANUAL'],
                    peticion: peticion['PETRET_CODIGO_DISPONIBILIDAD']
                });

                if(peticion['TITULO']) {
                    this.titulosGadget.push(peticion['TITULO']);
                }

                // Crear el elemento y agregar el atributo tituloGadget al tr
                const template = document.createElement('template');
                template.innerHTML = rowHtml.trim();
                const tr = template.content.querySelector('tr');
                if (tr) {
                    tr.setAttribute('tituloGadget', peticion['TITULO']);
                    tr.setAttribute('tituloCache', peticion['TITULO']);
                    tr.setAttribute('peticionCod', peticion['PETRET_CODIGO']);
                }
                this.$tableBodyPeticiones.appendChild(template.content);
            });
            this._statusSearchFilters(false); // Habilitar los filtros de búsqueda
        } else {
            const template = document.createElement('template');
            template.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeadersPeticiones.length,
                mensaje: "No hay peticiones disponibles",
            });
            this.$tableBodyPeticiones.appendChild(template.content);
        }

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));
    }

    clickRow(peticionTr) {

        // Paso 1 - Quitamos la clase filaResaltada de todas las filas excepto la clicada
        this.$tableBodyPeticiones.querySelectorAll("tr").forEach(row => {
            if (row !== peticionTr) {
                row.classList.remove("filaResaltada");
                row.classList.remove("filasNoGuardadas");
            }
        });

        // Paso 2 - Comprobar si estamos en edición
        if (this.edicion) {
            // Paso 3A - Si es true
            if(peticionTr.getAttribute('tituloGadget') === 'null') {
                this.$tituloDisponibilidad.enableTextArea();
                // Si hay título cacheado, lo ponemos Y habilitamos el botón de aceptar
                this.$tituloDisponibilidad.setValue(this.titleCache);
            }
            this.#checkEdicionChange(peticionTr, 2);
        } else {
            // Paso 3B - Si es false
            const tituloValue = this.$tituloDisponibilidad.getValue();
            if (tituloValue !== '' && !this.titulosGadget.includes(tituloValue)) {
                this.$acceptBTN.classList.remove("acceptBTNDisabled");
            } else {
                this.$acceptBTN.classList.add("acceptBTNDisabled");
            }
        }
        // Paso 4 - Guardar la fila seleccionada
        this.peticionSelected = peticionTr;
        this.peticionSelected.classList.add("filasNoGuardadas");
        // Paso 5 - Extraer datos de la fila seleccionada
        if (peticionTr.getAttribute('tituloGadget') !== 'null') {
            // Deshabilitamos el título y lo sustituimos por el tituloGadget
            this.$tituloDisponibilidad.disabledTextArea();
            this.$tituloDisponibilidad.setValue(peticionTr.getAttribute('tituloGadget'));
            this.$acceptBTN.classList.remove("acceptBTNDisabled");
        } else {
            this.$tituloDisponibilidad.enableTextArea();
            if (this.titleCache === '') {
                // Si no hay título cacheado, dejamos vacío
                this.$tituloDisponibilidad.setValue('');
            } else if(!this.edicion){
                // Si hay título cacheado, lo ponemos Y habilitamos el botón de aceptar
                this.$acceptBTN.classList.remove("acceptBTNDisabled");
                this.$tituloDisponibilidad.setValue(this.titleCache);
            }
        }
    }


    loadDisponibilidadOnTable() {
        if(this.$tituloDisponibilidad.getValue() === '') {
            return;
        }   
        
        this.$acceptBTN.classList.add("acceptBTNDisabled");
        const cells = this.peticionSelected.querySelectorAll('td');

        const peticionData = {
            peticionCod: this.peticionSelected.getAttribute('peticionCod'),
            fecha: this.$datePickerInput.getValue() || '', // Obtener el valor del DatePicker
            modulo: cells[0]?.textContent,
            tipopeticion: cells[1]?.textContent,
            retenpuntual: cells[2]?.textContent === 'PUNTUAL' ? 1 : 0,
            peticion: cells[3]?.textContent,
            titulo: this.$tituloDisponibilidad.getValue() || '', // Obtener el valor del TextArea
        };
        
        const event = new CustomEvent('peticion-selected', {
            detail: peticionData,
            bubbles: true,
            composed: false,
        });
        this.dispatchEvent(event); 
        this.titleCache = '';
        // Ocultar el modal
        this.closeSearchModal();     

    }

    resetValues() {
        // Añadir la clase deshabilitada al botón de selección
        this.$acceptBTN.classList.add("acceptBTNDisabled");
        // Ponemos los valores por defecto en el titulo y en la fecha
        this.$tituloDisponibilidad.setValue('');
        this.$tituloDisponibilidad.enableTextArea();
        this.titleCache = '';
        this.peticionSelectedCache = null;
        this.$datePickerInput.setValue(this.$datePickerInput.getAttribute('data-min-date'));

        this.tableManager.resetSortFilter(1);
        this.tableManager.deselectSelectedRow();
        this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs); // Limpiar los filtros de la tabla

        if (this.peticionSelected) {
            this.peticionSelected.classList.remove("filaResaltada");
            this.peticionSelected.classList.remove("filasNoGuardadas");
            this.peticionSelected = null;
        }
    }

    openSearchModal(valueEdicion) {
        this.peticionSelected = null;
        this.$acceptBTN.classList.add("acceptBTNDisabled");

        
        this.$modalOverlay.classList.remove("d-none");
        this.edicion = valueEdicion;
        if(!valueEdicion){
            // Fila correspondiente es la primera fila del tbody
            let filaCorrespondiente = this.$tableBodyPeticiones.querySelector('tr');
            if (filaCorrespondiente) {
                filaCorrespondiente.scrollIntoView({ behavior: "auto", block: "center" });
            }  
        }
    }

    closeSearchModal() {
        this.resetValues();
        this.$modalOverlay.classList.add("d-none");
    }

    openEditModal(data) {
        
        this.openSearchModal(true);
        // Seleccionamos la fila con el codigo de peticion que corresponde
        const filaCorrespondiente = Array.from(this.$tableBodyPeticiones.querySelectorAll('tr')).find(tr => tr.getAttribute('peticionCod') === data.peticionCod);
                
        if (filaCorrespondiente) {
                filaCorrespondiente.classList.add('filaResaltada');
                // Hacemos scroll a la fila correspondiente
                filaCorrespondiente.scrollIntoView({ behavior: "smooth", block: "center" });
                
                // Comprobar el titulo si es 
                if(filaCorrespondiente.getAttribute('tituloGadget') !== 'null') {
                    // Deshabilitamos el titulo
                    this.$tituloDisponibilidad.disabledTextArea();
                } else {
                    // Habilitamos el titulo
                    this.$tituloDisponibilidad.enableTextArea();
                }    
                
                // Activamos el flag para que ignore el primer evento del datepicker si la fecha es distinta a la que tiene por defecto
                if(data.fecha?.trim() !== this.$datePickerInput.getAttribute('data-default-date')?.trim()){
                    // this.ignoreFirstDateChange = true;
                } 
                
                this.$datePickerInput.setValue(data.fecha || '');
                this.$datePickerInput.setValueWithOutEmit(data.fecha);
                
                this.$tituloDisponibilidad.setValue(data.titulo || '');
                if(!this.titulosGadget.includes(data.titulo)){
                    this.titleCache = data.titulo || '';
                }
                
            // Forzamos el click en la fila correspondiente
            this.peticionSelected = filaCorrespondiente;
            this.peticionSelectedCache = data;
            this.peticionSelected.classList.add("filasNoGuardadas");
        }else{
            this.notyf.error('No se ha encontrado la petición: ' + data.peticion);
        }
    }

}

customElements.define("modal-component", ModalComponent);