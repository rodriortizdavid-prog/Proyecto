import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './AlegacionesTemplate.js?v=20260220_1';
import { TextArea } from '../TextArea/TextArea.js?v=20260220_1';
import * as detalles from '../DetallesAlegaciones/Detalles.js?v=20260220_1';
import * as adjuntos from '../Adjuntos/Adjuntos.js?v=20260220_1';
import { AlegacionesData } from './AlegacionesData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';


export class AlegacionesComponent extends HTMLElementBase {

    // #region Properties to store references to DOM elements in the component's template:
    dataManager = new AlegacionesData();

    alegacionSeleccionada = [];
    dataAlegaciones = [];
    claveAlegacion = null;
    adjuntosChange = false;
    fechaBBDD = null;

    // COMPONENTES QUE CONTIENEN EL TEMPLATE DE ALEGACIONES
    /** @type {detalles} */
    get detallesAlegaciones() {
        return this.shadowRoot.querySelector('slot[name="detalleIncumplimiento"]').assignedElements()[0];
    }

    /** @type {adjuntos} */
    get adjuntosComponent() {
        return this.shadowRoot.querySelector('slot[name="adjuntosComponent"]').assignedElements()[0];
    }

    /**
    *@type {TextArea}
     */
    get $alegacionModuloTextArea(){
        return this.shadowRoot.querySelector('slot[name="alegacionModulo"]').assignedElements()[0];
    }

    get $alegacionGSTextArea(){
        return this.shadowRoot.querySelector('slot[name="alegacionGS"]').assignedElements()[0];
    }

    get $alegacionDefinitivaTextArea(){
        return this.shadowRoot.querySelector('slot[name="alegacionDefinitiva"]').assignedElements()[0];
    }

    get typeComponent(){
        return this.dataset.type;
    }

    // Objetos que contienen el template de alegaciones
    get $vistaAlegaciones(){
        return this.shadowRoot.getElementById('vistaAlegaciones')
    }

    get $guardarButton(){
        return this.shadowRoot.getElementById('botonRegistrarAlegaciones')
    }

    get $cancelarButton(){
        return this.shadowRoot.getElementById('botonCancelarAlegaciones')
    }

    get $moduloRevisada(){
        return this.shadowRoot.getElementById('moduloRevisadaCheckBox')
    }

    get $registradaGadget(){
        return this.shadowRoot.getElementById('registradaGadgetCheckBox')
    }

    get $loadingOverlay(){
        return this.shadowRoot.getElementById('loadingOverlay')
    }

    get $modificacionRecurso(){
        return this.shadowRoot.getElementById('modificacionRecurso');
    }



    get $checkboxGroup(){
        return this.shadowRoot.querySelector('.checkbox-group');
    }

    //#endregion

    // #region Getters and setters for attributes:
    get data() {
        return JSON.parse(this._data);
    }
    
    set data(value) {
        this._data = JSON.stringify(value);
    }

    // Getter removido: dataAlegaciones duplicado - ya existe como propiedad
    // #endregion

    // #region HTMLElement:

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
      }
    
    
    connectedCallback() {
        this.addEventListener('text-area-component-keyup', this._changeAlegacionText.bind(this));
        // Adjuntos
        this.addEventListener('adjuntos-component-fileChange', 
            (e) => {
                this.adjuntosChange = e.detail;
                this._changeAlegacionText(e);
            }
        );

        // CAMBIOS EN LOS CHECKBOXES
        this.$moduloRevisada.addEventListener('click', this._changeAlegacionText.bind(this));
        this.$registradaGadget.addEventListener('click', this._changeAlegacionText.bind(this));
        // GUARDAR ALEGACIONES
        this.$guardarButton.addEventListener('click', this._guardarAlegaciones.bind(this));
        // CANCELAR ALEGACIONES
        this.$cancelarButton.addEventListener('click', this._cancelarAlegaciones.bind(this));
    }
    // #endregion

    // #region Event Handlers:

    async _guardarAlegaciones(e) {
        this.$guardarButton.disabled = true; // Deshabilitar el botón de guardar para evitar múltiples clics
        this.$cancelarButton.disabled = true; // Deshabilitar el botón de cancelar para evitar múltiples clics
        this._loadingEvent(true)
        
        e.stopPropagation(); // Evitar propagación del evento
        let mensajeConfirmacion = isNaN(this.claveAlegacion) ? 'Alegación insertada correctamente' : 'Alegación actualizada correctamente';
        let mensajeError = isNaN(this.claveAlegacion) ? 'Error al insertar la alegación' : 'Error al actualizar la alegación';
        // Recoger los valores de los checkboxes y textareas
        
        // True si el valor ha cambiado, false si no ha cambiado
        let alegacionCambiada = this.$alegacionModuloTextArea.getValue() !== this.alegacionSeleccionada.get('AlegacionModulo') ? true : false;
        
        const data = {
            // Datos del incumplimiento
            Clave: this.claveAlegacion,
            fechaProcedimiento: this.fechaBBDD,
            Indicador: this.alegacionSeleccionada.has('Indicador') && this.alegacionSeleccionada.get('Indicador') !== 'N/A' ? this.alegacionSeleccionada.get('Indicador') : '',
            Peticion: this.alegacionSeleccionada.has('Peticion') && this.alegacionSeleccionada.get('Peticion') !== 'N/A' ? this.alegacionSeleccionada.get('Peticion') : '',
            ModuloAplicacion: this.alegacionSeleccionada.has('ModuloAplicacion') && this.alegacionSeleccionada.get('ModuloAplicacion') !== 'N/A' ? this.alegacionSeleccionada.get('ModuloAplicacion') : '',
            Version: this.alegacionSeleccionada.has('Version') && this.alegacionSeleccionada.get('Version') !== 'N/A' ? parseInt(this.alegacionSeleccionada.get('Version'), 10) : '',
                // Datos de la alegación
                AlegacionModulo: this.$alegacionModuloTextArea.getValue() === 'N/A' ? '' : this.$alegacionModuloTextArea.getValue(),
                AlegacionGS: this.$alegacionGSTextArea.getValue() === 'N/A' ? '' : this.$alegacionGSTextArea.getValue(),
                AlegacionDefinitiva: this.$alegacionDefinitivaTextArea.getValue() === 'N/A' ? '' : this.$alegacionDefinitivaTextArea.getValue(),
                AlegacionesModuloRevisada: this.$moduloRevisada.checked ? 1 : 0,
                AlegacionesRegistradaGadget: this.$registradaGadget.checked ? 1 : 0,
                alegacionCambiada: alegacionCambiada,
            };    
            
            // Determinar si es un nuevo registro o una actualización
            const json = isNaN(this.claveAlegacion) ? await this.dataManager.insertAlegacion(data) : await this.dataManager.updateAlegacion(data);

                await sleep(1000); // Simular un retraso de 4 segundos para la carga de datos
                // Verificar respuesta del servidor
                 if (json?.code === 200) {
                     let newClave = json.data.data;
                     
                const adjuntosSaveResult = await this.adjuntosComponent.executeAdjuntos(newClave);

                    let newFechaMod = null;
                    let newRecurso = null;
                    
                    if ( json?.data?.resHistorico && Array.isArray(json.data.resHistorico) && json.data.resHistorico.length > 0 && Array.isArray(json.data.resHistorico [0]) && json.data.resHistorico[0].length > 0 ) {
                        newFechaMod = json.data.resHistorico[0][0]?.FECHA_MODIFICACION;
                        newRecurso = json.data.resHistorico[0][0]?.RECUR_DESC;
                    }
                    
                    this._updateHistorico(newFechaMod, newRecurso);
                    
                    // Ocultamos los bottones de guardar y cancelar
                    this._loadingEvent(false)

                    if(json?.code === 200 && adjuntosSaveResult === true){
                        
                        this.notyf.success(mensajeConfirmacion);
                    }else {
                        this.notyf.error(mensajeError);
                    }

                    this._changeButtonsStyle('add');
                // Emitir evento personalizado para actualizar el id de la tabla
                this.dispatchEvent(new CustomEvent('alegacion-component-savedData', {
                    detail: newClave,
                    bubbles: true,
                    composed: false
                }));
               
                // Actualizamos el mapa de alegacionesIncumplimientoMap y detallesAlegaciones
                this._updateAlegacionesMapValues(newClave, newFechaMod, newRecurso, data);
                this.detallesAlegaciones.updateDetallesMapValues(this.claveAlegacion, newClave);
                this.adjuntosComponent.updateAdjuntosMapValues(newClave);
              
                // Evento para habilitar la tabla
                const event = new CustomEvent('alegacion-component-changed', {
                    detail: false,
                    bubbles: true,
                    composed: false,
                });
                this.dispatchEvent(event); 
                // Llamamos a loadRowData para cargar los datos de la alegación
                this.loadRowData(newClave);
            } else {
                this._loadingEvent(false)
                this.notyf.error(mensajeError);
            }

            this.$guardarButton.disabled = false; // Habilitar el botón de guardar
            this.$cancelarButton.disabled = false; // Habilitar el botón de cancelar
    }

    _cancelarAlegaciones(e) {
        e.stopPropagation(); // Evitar propagación del evento
        // Evento para habilitar la tabla
        this.dispatchEvent(new CustomEvent('alegacion-component-changed', {
            detail: false,
            bubbles: true,
            composed: false
        }));
        // Ocultamos los bottones de guardar y cancelar
        this._changeButtonsStyle('add');
        // Llamamos a loadRowData para cargar los datos de la alegación
        this.loadRowData(this.claveAlegacion, this.typeComponent);
        this.adjuntosComponent.resetAdjuntosData(this.claveAlegacion);
    }

    _changeAlegacionText(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Para saber si el valor ha cambiado o no, se compara el valor actual con el valor por defecto de todos los textareas
        const defaultValueAlegacionModulo = this.alegacionSeleccionada.get('AlegacionModulo')
        const defaultValueAlegacionGS = this.alegacionSeleccionada.get('AlegacionGS')
        const defaultValueAlegacionDefinitiva = this.alegacionSeleccionada.get('AlegacionDefinitiva')
        // Comprobar si el valor ha cambiado o no
        const defaultValueModuloRevisada = this.alegacionSeleccionada.get('AlegacionesModuloRevisada')
        const defaultValueRegistradaGadget = this.alegacionSeleccionada.get('AlegacionesRegistradaGadget')

        const currentValueAlegacionModulo = this.$alegacionModuloTextArea.getValue();
        const currentValueAlegacionGS = this.$alegacionGSTextArea.getValue();
        const currentValueAlegacionDefinitiva = this.$alegacionDefinitivaTextArea.getValue();
        // Recoger los valores de los checkboxes
        const CurrentregistradaGadget = this.$registradaGadget.checked ? 1 : 0;
        let CurrentmoduloRevisada = this.$moduloRevisada.checked ? 1 : 0;

        // Comprobar si el valor ha cambiado o no
        const changedValue = (defaultValueAlegacionModulo !== currentValueAlegacionModulo) ||
        (defaultValueAlegacionGS !== currentValueAlegacionGS) || 
        (defaultValueAlegacionDefinitiva !== currentValueAlegacionDefinitiva || defaultValueModuloRevisada !== CurrentmoduloRevisada || defaultValueRegistradaGadget !== CurrentregistradaGadget || this.adjuntosChange === true);
        // En caso de que haya cambiado, se añade la clase buttonsVisibility a los botones de guardar y cancelar
        const action = changedValue ? 'remove' : 'add';
        this.$guardarButton.classList[action]('buttonsVisibility');
        this.$cancelarButton.classList[action]('buttonsVisibility');

        // Evento personalizado para habilitar o no la tabla de incumplimientos
        const event = new CustomEvent('alegacion-component-changed', {
            detail: changedValue,
            bubbles: true,
            composed: false,
        });
        this.dispatchEvent(event);
    }

    _updateAlegacionesMapValues(clave, fechaMod, recursoMod, alegacionesMap){
            // Comprobamos si alegacionesMap es un objeto y lo convertimos a un Map si es necesario
            if (!(alegacionesMap instanceof Map)) {
                alegacionesMap = new Map(Object.entries(alegacionesMap));
            }
            
            // Añadimos el nuevo registro al mapa de alegacionesIncumplimientoMap
            this.dataAlegaciones.set(clave, new Map([
                    ['Fecha_Modificacion', fechaMod || ""],
                    ['Recurso', recursoMod || ""],
                    ['AlegacionModulo', alegacionesMap.get('AlegacionModulo') || ""],
                    ['AlegacionGS', alegacionesMap.get('AlegacionGS') || ""],
                    ['AlegacionDefinitiva', alegacionesMap.get('AlegacionDefinitiva') || ""],
                    ['AlegacionesModuloRevisada', alegacionesMap.get('AlegacionesModuloRevisada')],
                    ['AlegacionesRegistradaGadget', alegacionesMap.get('AlegacionesRegistradaGadget')],
            ]));

            // Si AlegacionesModuloRevisada es 1, ejecutamos evento
            const event = new CustomEvent('alegacion-component-revisada', {
                detail: alegacionesMap.get('AlegacionesModuloRevisada'),
                bubbles: true,
                composed: false,
            });
            this.dispatchEvent(event); 
    }

    _loadingEvent(value) {
        this.dispatchEvent(new CustomEvent('adjuntos-component-download', {
            detail: 'a',
            bubbles: true,
            composed: false
        }));
        this._loadingOverlay(value);
    }

    _loadingOverlay(e) {
        if(e.detail === true || e === true){
            this.$loadingOverlay.style.visibility = 'visible' 
        }else{
            this.$loadingOverlay.style.visibility = 'hidden';
        }
    }

    _updateHistorico(fechaMod, recurso) {
        // Actualizar el mensaje de modificación del recurso
        if (fechaMod && recurso) {            
            // Si fechaMod es un objeto con propiedad 'date', convertir a Date
            if (typeof fechaMod === 'object' && fechaMod.date) {
                fechaMod = new Date(fechaMod.date.replace(' ', 'T'));
            } else if (typeof fechaMod === 'string') {
                // Si es string ISO o similar, intentar convertir a Date
                const testDate = new Date(fechaMod);
                if (!isNaN(testDate)) fechaMod = testDate;
            }
            // Si es un objeto Date válido, formatear
            if (fechaMod instanceof Date && !isNaN(fechaMod)) {
                fechaMod = fechaMod.toLocaleString('es-ES', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                });
            }
            this.$modificacionRecurso.innerHTML = ` Última modificación por ${recurso} el ${fechaMod}`;
        } 
    }

    // #endregion

    // #region Class Methods:
    loadTemplate() {
        this.shadowRoot.innerHTML = `
          ${defaultTemplate.defaultStyle}
          ${componentTemplate.mainTemplate}
          ${componentTemplate.defaultStyle}
        `;

        this.notyf = new NotyfService();

        this.addEventListener('adjuntos-component-download', this._loadingOverlay.bind(this));
    }

    // setDetalles
    setDetallesIncumplimiento(data) {
        this.detallesAlegaciones.setDetallesData(Object.fromEntries(data));
    }

    // setAlegaciones
    async setAlegacionesData(alegaciones, fechaBBDD) {
        this.dataAlegaciones = alegaciones;
        this.fechaBBDD = fechaBBDD;        
    }

    loadRowData(clave, componentType){
        this.claveAlegacion = clave;
        this.detallesAlegaciones.loadDetallesData(clave);

        this.$vistaAlegaciones.classList.remove('vistaAlegaciones')
        
        if(componentType === 'registroAlegaciones' || componentType === 'consultaAlegaciones'){

            if(componentType === 'consultaAlegaciones'){
                this.$alegacionModuloTextArea.ReadOnly(true);
                this.$alegacionGSTextArea.ReadOnly(true);
                this.$alegacionDefinitivaTextArea.ReadOnly(true);
            }

            this.adjuntosComponent.loadAdjuntosData(clave, componentType);

            
            // Si clave no contiene letras, convertirlo a número
            if(!isNaN(this.claveAlegacion)){
                this.claveAlegacion = Number(this.claveAlegacion)
            } 
            this.alegacionSeleccionada = this.dataAlegaciones.get(this.claveAlegacion)

            // MODIFICACION DEL RECURSO Y FECHA DE MODIFICACION

            const recurso = this.alegacionSeleccionada.get('Recurso');
            let fechaMod = this.alegacionSeleccionada.get('Fecha_Modificacion');

            if (recurso && fechaMod && fechaMod !== 'N/A') {
                // Si fechaMod es un objeto con propiedad 'date', convertir a Date
                if (typeof fechaMod === 'object' && fechaMod.date) {
                    fechaMod = new Date(fechaMod.date.replace(' ', 'T'));
                } else if (typeof fechaMod === 'string') {
                    // Si es string ISO o similar, intentar convertir a Date
                    const testDate = new Date(fechaMod);
                    if (!isNaN(testDate)) fechaMod = testDate;
                }
                // Si es un objeto Date válido, formatear
                if (fechaMod instanceof Date && !isNaN(fechaMod)) {
                    fechaMod = fechaMod.toLocaleString('es-ES', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                    });
                }
                this.$modificacionRecurso.innerHTML = ` Última modificación por ${recurso} el ${fechaMod}`;
            } else {
                this.$modificacionRecurso.innerHTML = '';
            }
            // Ponemos los valores default
                this.$alegacionModuloTextArea.setDefaultValue(this.alegacionSeleccionada.get('AlegacionModulo'), 'de Módulo')
                this.$alegacionGSTextArea.setDefaultValue(this.alegacionSeleccionada.get('AlegacionGS'), 'GS')
                this.$alegacionDefinitivaTextArea.setDefaultValue(this.alegacionSeleccionada.get('AlegacionDefinitiva'), 'Definitiva')
            // 
            // Coger los valores de los checkboxes y marcarlos o desmarcarlos 
            // CHECKBOX MODULO REVISADA
            this.$moduloRevisada.checked = this.alegacionSeleccionada.get('AlegacionesModuloRevisada') == 1 ? true : false
            // CHECKBOX REGISTRADA GADGET 
            this.$registradaGadget.checked = this.alegacionSeleccionada.get('AlegacionesRegistradaGadget') == 1 ? true : false
        }
    }

    ocultarAlegaciones() {
        this.$vistaAlegaciones.classList.add('vistaAlegaciones')
    }

    // ChangeButtonsStyle
    _changeButtonsStyle(action) {
        this.$guardarButton.classList[action]('buttonsVisibility');
        this.$cancelarButton.classList[action]('buttonsVisibility');
    }

    getValueAlegaciones() {
        return this.dataAlegaciones;
    }

    getDetallesHeaders() {
        return this.detallesAlegaciones.getDetallesHeaders();
    }

    getDetallesIncumplimiento() {
        return this.detallesAlegaciones.getDetallesData();
    }

    obtenerAdjuntos(filtrados) {
        return this.adjuntosComponent.setAdjuntosData(filtrados);
    }

    getAdjuntosIncumplimiento() {
        return this.adjuntosComponent.getAdjuntosData();
    }

    // #endregion
}

customElements.define("alegaciones-component", AlegacionesComponent);