import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './DatePickerMultipleTemplate.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';

export class DatePickerMultiple extends HTMLElementBase {

    // #region Properties to store references to DOM elements in the component's template:

    emit = true;
    fecha_invalida = false;
    /**
     *@type {DatePicker}
    */
    get $datePickerDesdeComponent() {
        return this.shadowRoot.querySelector('slot[name="datePickerComponent1"]').assignedElements()[0];
    }

    /**
     *@type {DatePicker}
     */
    get $datePickerHastaComponent() {
        return this.shadowRoot.querySelector('slot[name="datePickerComponent2"]').assignedElements()[0];
    }

    /** @type {NotyfService} */
    notyf = new NotyfService();

    // #endregion

    // #region HTMLElement

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.#render();
        this._eventListenerAdded = false; // <-- bandera
    }
    
    connectedCallback() {
        if (!this._eventListenerAdded) {
            this.addEventListener('date-picker-input', this._receiveDatePickerEvent.bind(this));
            this._eventListenerAdded = true;
        }
    }

    // #endregion

    // #region Event Handlers



    // _receiveDatePickerEvent(e) {
    //     e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes

    //     const mensaje = e.detail; // Obtener el mensaje del detalle del evento

    //     let dateInicio = this.$datePickerDesdeComponent.getValue();
    //     console.log("🚀 ~ DatePickerMultiple ~ _receiveDatePickerEvent ~ dateInicio:", dateInicio)
    //     let dateFin = this.$datePickerHastaComponent.getValue();
    //     console.log("🚀 ~ DatePickerMultiple ~ _receiveDatePickerEvent ~ dateFin:", dateFin)
        
    //     // Convertir fechas a objetos Date (formato DD/MM/YYYY)
    //     function parseDate(str) {
    //         const [d, m, y] = str.split('/');
    //         return new Date(`${y}-${m}-${d}`);
    //     }
    //     const dateObjInicio = parseDate(dateInicio);
    //     const dateObjFin = parseDate(dateFin);
        
    //     if (this.emit) {
    //         let detail = {
    //             focusedElement: e.target.id,
    //             dateInicio : dateInicio,
    //             dateFin : dateFin,
    //             error : false
                
    //         };
            
    //         if(this.emit){
    //             console.log("🚀 ~ DatePickerMultiple ~ _receiveDatePickerEvent ~ dateObjInicio:", dateObjInicio)
    //             console.log("🚀 ~ DatePickerMultiple ~ _receiveDatePickerEvent ~ dateObjFin:", dateObjFin)
    //             if (dateObjInicio > dateObjFin) {
    //                 console.log('La fecha de inicio no puede ser mayor que la fecha de fin.');
    //                 this.notyf.error('La fecha de inicio no puede ser mayor que la fecha de fin.');
    //                 detail.error = true;
    //             }
    //         }
            
    //         // Emitir evento personalizado
    //         const event = new CustomEvent('date-picker-multiple-input', {
    //             detail: detail, // Enviar el mensaje en el detalle del evento
    //             bubbles: true, // Permitir que el evento suba por el DOM
    //             composed: true, // Asegurarse de que atraviese los límites de Shadow DOM
    //         });
    //         this.dispatchEvent(event);
    //     }
    // }

        _receiveDatePickerEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
    
        const mensaje = e.detail; // Obtener el mensaje del detalle del evento
    
        // Asegurarse de que los componentes están completamente cargados antes de obtener sus valores
        setTimeout(() => {
            let dateInicio = this.$datePickerDesdeComponent?.getValue() || '';
            let dateFin = this.$datePickerHastaComponent?.getValue() || '';
            
            // Verificar que ambas fechas existen antes de proceder
            if (!dateInicio || !dateFin) {
                console.warn('Una o ambas fechas están vacías:', { dateInicio, dateFin });
                return;
            }
            
            // Convertir fechas a objetos Date (formato DD/MM/YYYY)
            function parseDate(str) {
                if (!str || typeof str !== 'string') return null;
                const [d, m, y] = str.split('/');
                return new Date(`${y}-${m}-${d}`);
            }
            
            const dateObjInicio = parseDate(dateInicio);
            const dateObjFin = parseDate(dateFin);
            
            // Verificar que las fechas se parsearon correctamente
            if (!dateObjInicio || !dateObjFin || isNaN(dateObjInicio.getTime()) || isNaN(dateObjFin.getTime())) {
                console.error('Error al parsear las fechas:', { dateInicio, dateFin });
                return;
            }
            if (this.emit) {
                let detail = {
                    focusedElement: (e.target && e.target.id) ? e.target.id : '',
                    dateInicio : dateInicio,
                    dateFin : dateFin,
                    error : false
                };
                if(this.emit){
                    if (dateObjInicio > dateObjFin) {
                        this.notyf.error('La fecha de inicio no puede ser mayor que la fecha de fin.');
                        detail.error = true;
                        this.fecha_invalida = true;
                    } else {
                        this.fecha_invalida = false;
                    }
                }
                
                // Emitir evento personalizado
                const event = new CustomEvent('date-picker-multiple-input', {
                    detail: detail, // Enviar el mensaje en el detalle del evento
                    bubbles: true, // Permitir que el evento suba por el DOM
                    composed: true, // Asegurarse de que atraviese los límites de Shadow DOM
                });
                this.dispatchEvent(event);
            }
        }, 0);
    }

    // #endregion

    // #region Private Methods

    #render() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle2}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;

        this.notyf = new NotyfService();

    }

    // #endregion

    // #region Public Methods

    getFromValue() {
        return this.$datePickerDesdeComponent.getValue();
    }

    getToValue() {
        return this.$datePickerHastaComponent.getValue();
    }

    // Recoger valor de Desde y Hasta en formato YYYY-MM-DD
    getFromValueBBDD() {
        return this.$datePickerDesdeComponent.getValueFormatBBDD();
    }
    
    getToValueBBDD() {
        return this.$datePickerHastaComponent.getValueFormatBBDD();
    }
        
    // Asignar Valor a Desde y Hasta
    setFromValue(value) {
        this.$datePickerDesdeComponent.setValue(value);
    }

    setToValue(value) {
        this.$datePickerHastaComponent.setValue(value);
    }

    setFromValueOnDefault() {
        this.$datePickerDesdeComponent.setValueOnDefault();
    }

    setToValueOnDefault() {
        this.$datePickerHastaComponent.setValueOnDefault();
    }

    setFromValueOnDefaultWithOutEmit() {
        this.emit = false;
        this.$datePickerDesdeComponent.setValueOnDefault();
        this.emit = true;
    }

    setToValueOnDefaultWithOutEmit() {
        this.emit = false;
        this.$datePickerHastaComponent.setValueOnDefault();
        this.emit = true;
    }


    focusFrom() {
        this.$datePickerDesdeComponent.focus();
    }

    focusTo() {
        this.$datePickerHastaComponent.focus();
    }

    disabledFromDate() {
        this.$datePickerDesdeComponent.disabled();
    }

    enabledFromDate() {
        this.$datePickerDesdeComponent.enabled();
    }

    disabledToDate() {
        this.$datePickerHastaComponent.disabled();
    }

    enabledToDate() {
        this.$datePickerHastaComponent.enabled();
    }

    // #endregion
}

customElements.define("date-picker-multiple", DatePickerMultiple);