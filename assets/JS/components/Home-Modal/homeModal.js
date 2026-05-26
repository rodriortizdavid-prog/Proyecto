import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './homeModalTemplate.js?v=20260220_1';
import {
    HomeModalData
} from './homeModalData.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    TextArea
} from '../TextArea/TextArea.js?v=20260220_1';

export class HomeModalComponent extends HTMLElement {

    dataManager = new HomeModalData();
    eventoCache = null;

    /**
     *@type {DatePickerMultiple}
     */
    get $datePickerMultiple() {
        return this.shadowRoot.querySelector('slot[name="datePickerMultipleSlot"]').assignedElements()[0];
    }

    /**
     *@type {TextArea}
     */
    get descripcionEvento() {
        return this.shadowRoot.querySelector('slot[name="descripcionEvento"]').assignedElements()[0];
    }

    // Getters para elementos del modal
    get modal() {
        return this.shadowRoot.getElementById('addEventModal');
    }

    get modalTitulo() {
        return this.shadowRoot.getElementById('addEventModalLabel');
    }

    get cerrarEvento() {
        return this.shadowRoot.querySelector('.close-btn');
    }

    get tituloEvento() {
        return this.shadowRoot.getElementById('eventoTitulo');
    }

    get colorEvento() {
        return this.shadowRoot.getElementById('eventoApariencia');
    }

    get eventId() {
        return this.shadowRoot.getElementById('eventoID');
    }

    get btnGuardarEvento() {
        return this.shadowRoot.getElementById('btnGuardarEvento');
    }

    get dialogActions() {
        return this.shadowRoot.querySelector('.dialog-actions');
    }

    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
    }

    async connectedCallback() {
        await this.loadTemplate();
        this.addEventListeners();
    }
    //#region LOAD TEMPLATE
    async loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

        this.notyf = new NotyfService();
    }
    //#region EVENT LISTENERS
    addEventListeners() {
        // Cerrar el modal al hacer clic en el botón de cerrar o cancelar
        const closeBtn = this.cerrarEvento;
        const saveBtn = this.btnGuardarEvento;

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideModal());
        }

        if (saveBtn) {
            saveBtn.addEventListener('click', this.handleSaveEvent.bind(this));
        }

        this.addEventListener('date-picker-multiple-input', this.handleDatePickerMultipleInput.bind(this));
    }
    //#region DATE PICKER MULTIPLE
    handleDatePickerMultipleInput(e) {
        e.stopPropagation(); // Evitar que el evento suba por el DOM
        const mensaje = e.detail; // Obtener el mensaje del detalle del evento

        if (mensaje.error === true) {
            this.btnGuardarEvento.disabled = true;
        } else {
            this.btnGuardarEvento.disabled = false;
        }

    }
    //#region HIDE MODAL
    hideModal() {
        const modal = this.modal;
        if (modal) {
            modal.classList.remove('show');
            this.removeAttribute('modal-visible'); // Remover atributo del host
            // Limpiar los campos del modal al cerrarlo
            this.tituloEvento.value = '';
            this.$datePickerMultiple.setFromValueOnDefaultWithOutEmit();
            this.$datePickerMultiple.setToValueOnDefaultWithOutEmit();
            this.descripcionEvento.setValue('');
            this.colorEvento.value = '#a615e3'; // Cambiar a formato hexadecimal
            this.eventId.value = '';
            this.btnGuardarEvento.removeAttribute('editando');
        }

        this.eventoCache = null;
    }
    showModal() {
        const modal = this.modal;
        if (modal) {

            if (!this.btnGuardarEvento.hasAttribute('editando')) {
                this.dialogActions.classList.remove('separateButtons');
                this.dialogActions.classList.add('endButton');
                this.descripcionEvento.setValue('');
                this.colorEvento.value = '#a615e3'; // Cambiar a formato hexadecimal1

                const btnEliminar = this.shadowRoot.querySelector('.btnEliminarEvento');
                if (btnEliminar) {
                    btnEliminar.remove();
                }
            } else {
                this.dialogActions.classList.remove('endButton');
                this.dialogActions.classList.add('separateButtons');
            }

            this.setAttribute('modal-visible', ''); // Añadir atributo al host

            modal.classList.add('show');
        }
    }

    //#region EDIT EVENT
    editEvent(eventData, rol) {

        if (parseInt(rol) === 1 || parseInt(rol) === 5) {
            this.modalTitulo.textContent = 'Editar Evento';

            // Verificar si el botón ya existe
            let btnEliminar = this.shadowRoot.querySelector('.btnEliminarEvento');

            this.btnGuardarEvento.setAttribute('editando', 'true');
            if (!btnEliminar) {
                btnEliminar = document.createElement('button');
                btnEliminar.classList.add('btn', 'btn-danger', 'btnEliminarEvento');
                btnEliminar.textContent = 'Eliminar';
                this.btnGuardarEvento.insertAdjacentElement('beforebegin', btnEliminar);
                btnEliminar.addEventListener('click', this.handleDeleteEvent.bind(this));
            }

            this.mostrarObjetos();
        } else {
            this.ocultarObjetos();
            this.modalTitulo.textContent = 'Información del Evento';
        }

        // Restar un día a la fecha de fin para que coincida con lo que se muestra en el modal
        const fechaFinObj = new Date(eventData._instance.range.end);
        fechaFinObj.setDate(fechaFinObj.getDate() - 1);

        this.eventoCache = {
            id: parseInt(eventData.id),
            titulo: eventData.title,
            inicio: this.parseDateToISO(this.formatDateToLocal(new Date(eventData._instance.range.start))),
            fin: this.parseDateToISO(this.formatDateToLocal(fechaFinObj)),
            descripcion: eventData.extendedProps.description || '',
            color: eventData.extendedProps.originalEvent.COLOR || ''
        };

        // Convertir las fechas a formato dd/mm/yyyy usando la función optimizada
        const fechaInicio = this.formatDateToLocal(new Date(eventData._instance.range.start));
        const fechaFin = this.formatDateToLocal(fechaFinObj);

        // Rellenar los campos del modal con los datos del evento seleccionado
        this.tituloEvento.value = eventData.title || '';
        this.$datePickerMultiple.setFromValue(fechaInicio);
        this.$datePickerMultiple.setToValue(fechaFin);
        this.descripcionEvento.setValue(eventData.extendedProps.description || '');
        this.colorEvento.value = eventData.extendedProps.originalEvent.COLOR || '';
        this.eventId.value = eventData.id || '';



        this.showModal();

    }

    //#region SAVE EVENT
    async handleSaveEvent() {
        // Lógica para guardar el evento (crear o editar)
        const titulo = this.tituloEvento.value.trim();
        const fechaInicio = this.$datePickerMultiple.getFromValue();
        const fechaFin = this.$datePickerMultiple.getToValue();
        const descripcion = this.descripcionEvento.getValue().trim();
        const color = this.colorEvento.value;
        const eventId = this.eventId.value;

        if (!titulo) {
            this.notyf.error('El título del evento es obligatorio.');
            return;
        }

        const datos = {
            titulo,
            inicio: this.parseDateToISO(fechaInicio),
            fin: this.parseDateToISO(fechaFin),
            descripcion,
            color,
            id: eventId ? parseInt(eventId) : null
        };

        if (this.eventoCache) {
            // Si los datos no han cambiado, mostramos mensaje y salimos
            if (
                this.eventoCache.titulo === datos.titulo &&
                this.eventoCache.inicio === datos.inicio &&
                this.eventoCache.fin === datos.fin &&
                this.eventoCache.descripcion === datos.descripcion &&
                this.eventoCache.color === datos.color
            ) {
                this.notyf.warning('No se han realizado cambios en el evento.');
                return;
            }
        }

        let method;
        switch (this.btnGuardarEvento.hasAttribute('editando')) {
            case true:
                method = 'PUT';
                break;
            case false:
                method = 'POST';
                break;
        }

        this.sendEventData(method, datos);
    }

    //#region SEND EVENT DATA
    async sendEventData(method, datos) {
    console.log("🚀 ~ HomeModalComponent ~ sendEventData ~ datos:", datos)

        const jsonSendData = await this.dataManager.saveEventoCalendario(method, datos);

        if (jsonSendData.code !== 200) {
            this.notyf.error('Error al guardar el evento del calendario.');
            return;
        }

        this.notyf.success('Evento guardado correctamente.');

        const Event = new CustomEvent('evento-change', {
            detail: `Evento ${datos.titulo} guardado correctamente.`,
            bubbles: true, // Permitir que el evento suba por el DOM
            composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
        });
        this.dispatchEvent(Event);
    }

    // Función optimizada que combina parseDate y toISOStringWithTimezone
    parseDateToISO(dateString) {
        const [day, month, year] = dateString.split('/');
        const date = new Date(year, month - 1, day);
        return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString();
    }

    // Función optimizada para formatear fechas
    formatDateToLocal(date) {
        return date.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }


    //#region OCULTAR OBJETOS
    ocultarObjetos() {
        // Ocultar botones y elementos usando querySelector del shadowRoot
        const elementosOcultar = this.shadowRoot.querySelectorAll('#btnGuardarEvento, .aparienciaDiv, .spanEdit');
        elementosOcultar.forEach(el => el.style.display = 'none');

        // Cerrar el modal
        const btnCerrarModal = this.cerrarEvento;
        if (btnCerrarModal) {
            btnCerrarModal.style.display = 'none';
        }

        // Deshabilitar campos de entrada
        this.tituloEvento.disabled = true;
        this.descripcionEvento.disabledTextArea(true);
        this.colorEvento.disabled = true;

        // Deshabilitar el date picker
        this.$datePickerMultiple.disabledFromDate();
        this.$datePickerMultiple.disabledToDate();
    }

    //#region MOSTRAR OBJETOS
    mostrarObjetos() {
        // Mostrar botones y elementos usando querySelector del shadowRoot
        const elementosMostrar = this.shadowRoot.querySelectorAll('#btnGuardarEvento, .aparienciaDiv, .spanEdit');
        elementosMostrar.forEach(el => el.style.display = 'inline-block');
        // Habilitar campos de entrada
        this.tituloEvento.disabled = false;
        this.descripcionEvento.enableTextArea();
        this.colorEvento.disabled = false;
        // Habilitar el date picker
        this.$datePickerMultiple.enabledFromDate();
        this.$datePickerMultiple.enabledToDate();
    }
    //#region DELETE EVENT
    async handleDeleteEvent() {

        const eventId = this.eventoCache.id;
        const eventName = this.eventoCache.titulo;

        this.notyf.confirm(
            `¿Confirma que desea eliminar el evento "${eventName}" ?`,
            async () => {
                    const json = await this.dataManager.deleteEventoCalendario(eventId);
                    if (json.code === 200) {
                        const Event = new CustomEvent('evento-change', {
                            detail: `Evento ${eventName} eliminado correctamente.`,
                            bubbles: true, // Permitir que el evento suba por el DOM
                            composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
                        });
                        this.dispatchEvent(Event);
                    } else {
                        this.notyf.error(json.message || 'Error al eliminar el evento.');
                    }
                },
                () => {
                    // Acción al cancelar (opcional)
                }
        );
    }

}

customElements.define("home-modal-component", HomeModalComponent);