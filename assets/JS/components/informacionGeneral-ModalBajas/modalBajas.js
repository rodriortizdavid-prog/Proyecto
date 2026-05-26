import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './modalBajasTemplate.js?v=20260220_1';
import {
    ModalBajasData
} from './modalBajasData.js?v=20260220_1'; // Cambiar esta línea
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

export class ModalBajas extends HTMLElementBase {

    modalBajasData = new ModalBajasData();


    /** @type {NotyfService} */
    notyf = new NotyfService();


    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
        this.setupEventListeners();
    }

    get ModalBajas() {
        return this.shadowRoot.getElementById('modalBajas');
    }

    get modalRecurso() {
        return this.shadowRoot.getElementById('nav-recurso');
    }

    get modalMedica() {
        return this.shadowRoot.getElementById('nav-medica');
    }

    get modalOtros() {
        return this.shadowRoot.getElementById('nav-otros');
    }

    get saveBtn() {
        return this.shadowRoot.getElementsByClassName('saveBtn');
    }

    get datePickerBajaRecurso() {
        return this.shadowRoot.querySelector('slot[name="datePickerBajaRecurso"]').assignedElements()[0];
    }

    get datePickerBajaMedica() {
        return this.shadowRoot.querySelector('slot[name="datePickerBajaMedica"]').assignedElements()[0];
    }

    get textAreaOtros() {
        return this.shadowRoot.querySelector('slot[name="textAreaOtros"]').assignedElements()[0];
    }

    get idRecursoOtros() {
        return this.shadowRoot.getElementById('idRecursoOtros');
    }

    get idRecursoBajaR() {
        return this.shadowRoot.getElementById('idRecursoBajaR');
    }

    get idRecursoBajaM() {
        return this.shadowRoot.getElementById('idRecursoBajaM');
    }

    get largaDuracionCheckbox() {
        return this.shadowRoot.getElementById('checkBajaLargaM');
    }

    get recursoNameBajas() {
        return this.shadowRoot.getElementById('recursoNameBajas');
    }

    get btnRegistrar() {
        return this.shadowRoot.getElementById('btnRegistrar'); 
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;

        this.notyf = new NotyfService();

        this.largaDuracionCheckbox.addEventListener('change', (event) => {
            if (event.target.checked) {
                this.datePickerBajaMedica.setToValue('31/12/9999');
                this.datePickerBajaMedica.disabledToDate();
            } else {
                this.datePickerBajaMedica.setToValueOnDefault();
                this.datePickerBajaMedica.enabledToDate();
            }
        });
    }

    connectedCallback() {
        document.addEventListener('cambioVistaBiSelect', this._cambioModoBaja.bind(this));
        document.addEventListener('date-picker-multiple-input', this._datePickerMultiple.bind(this));
    }

    _cambioModoBaja(event) {
        const modoBaja = event.detail.data;
        // Validar que el modo de baja sea válido - corregir los valores válidos
        const modesValidos = ['Baja Recurso', 'Baja Medica', 'Otra Baja'];
        if (!modesValidos.includes(modoBaja)) {
            return;
        }

        // Mapeo de modos a elementos del DOM
        const modalElements = {
            'Baja Recurso': this.modalRecurso,
            'Baja Medica': this.modalMedica,
            'Otra Baja': this.modalOtros
        };

        // Ocultar todos los modales
        Object.values(modalElements).forEach(modal => {
            if (modal) {
                modal.classList.add('fade');
                modal.classList.remove('show', 'active');
            }
        });

        // Mostrar el modal correspondiente
        const modalActivo = modalElements[modoBaja];
        if (modalActivo) {
            modalActivo.classList.remove('fade');
            modalActivo.classList.add('show', 'active');
        }
    }

    _datePickerMultiple(event) {
        let error = event.detail.error;
        
        const btnRegistrar = this.btnRegistrar;
        if (btnRegistrar) {
            if(error){
                btnRegistrar.disabled = true;
            } else {
                btnRegistrar.disabled = false;
            }
        }
    }

    setupEventListeners() {
        this.shadowRoot.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn-close')) {
                this.hideModal();
            }
        });

        // Agregar verificación de null antes de añadir el event listener
        const btnRegistrar = this.btnRegistrar;
        if (btnRegistrar) {
            btnRegistrar.addEventListener('click', this.saveData.bind(this));
        } else {
            console.error('btnRegistrar no encontrado en el DOM');
        }
    }

    showModal(recursoCod, recursoName) {
        const modal = this.ModalBajas;
        if (modal) {
            // Establecer los valores en los campos del modal
            this.idRecursoBajaR.value = recursoCod || '';
            this.idRecursoBajaM.value = recursoCod || '';
            this.idRecursoOtros.value = recursoCod || '';

            // Activar por defecto el modal de recurso
            this._activarModalRecurso();

            // Remover aria-hidden cuando el modal está activo
            modal.removeAttribute('aria-hidden');

            // Mostrar el modal
            modal.style.display = "flex";
            modal.classList.add('show', 'active');
            document.body.style.overflow = 'hidden'; // Prevenir scroll del body

            this.recursoNameBajas.innerHTML = 'Recurso: <strong> ' + recursoName + '</strong>' || '';
            // Establecer foco en el modal para accesibilidad
            modal.focus();
        }
    }

    _activarModalRecurso() {
        // Ocultar todos los modales
        const modales = [this.modalRecurso, this.modalMedica, this.modalOtros];
        modales.forEach(modal => {
            if (modal) {
                modal.classList.add('fade');
                modal.classList.remove('show', 'active');
            }
        });

        // Mostrar solo el modal de recurso
        if (this.modalRecurso) {
            this.modalRecurso.classList.remove('fade');
            this.modalRecurso.classList.add('show', 'active');
        }

        // En el select, establecer el valor por defecto a "Baja Recurso"
        const selectComponent = this.shadowRoot.querySelector('slot[name="selectComponentBajas"]').assignedElements()[0];
        if (selectComponent) {
            selectComponent.setValue('Baja Recurso');
        }
    }

    hideModal() {
        const modal = this.ModalBajas;
        if (modal) {
            // Restaurar aria-hidden cuando el modal se oculta
            modal.setAttribute('aria-hidden', 'true');

            modal.style.display = "none";
            modal.classList.remove('show', 'active');
            document.body.style.overflow = ''; // Restaurar scroll del body
            // Resetear campos al abrir el modal
            this.datePickerBajaRecurso.setValueOnDefault();

            this.datePickerBajaMedica.setFromValueOnDefaultWithOutEmit();
            this.datePickerBajaMedica.setToValueOnDefaultWithOutEmit();
            this.textAreaOtros.setValue('');
            this.largaDuracionCheckbox.checked = false;
        }
    }

    saveData(event) {
        // Determinar qué modal está activo
        const modalRecursoActivo = this.modalRecurso ?.classList.contains('show');
        const modalMedicaActivo = this.modalMedica ?.classList.contains('show');
        const modalOtrosActivo = this.modalOtros ?.classList.contains('show');

        let data = {};

        try {
            if (modalRecursoActivo) {
                // Baja Recurso
                const idRecurso = this.idRecursoBajaR ?.value;
                const fechaBaja = this.datePickerBajaRecurso.getValue();

                if (!idRecurso || !fechaBaja) {
                    this.notyf.error('Por favor, complete todos los campos requeridos para Baja Recurso');
                    return;
                }

                data = {
                    type: 'BajaRecurso',
                    idRecurso: idRecurso,
                    fechainicioBaja: fechaBaja
                };
            } else if (modalMedicaActivo) {
                // Baja Medica
                const idRecurso = this.idRecursoBajaM ?.value;
                const fechaInicio = this.datePickerBajaMedica.getFromValue();
                const fechaFin = this.datePickerBajaMedica.getToValue();
                const checkBajaLarga = this.largaDuracionCheckbox ?.checked ? 1 : 0;

                if (!idRecurso || !fechaInicio) {
                    this.notyf.error('Por favor, complete todos los campos requeridos para Baja Médica');
                    return;
                }

                // Si es baja larga, no se requiere fecha fin
                if (checkBajaLarga === 0 && !fechaFin) {
                    this.notyf.error('Para baja médica de corta duración, debe especificar la fecha de fin');
                    return;
                }
                data = {
                    type: 'BajaMedica',
                    idRecurso: idRecurso,
                    fechainicioBaja: fechaInicio,
                    fechaFinBaja: fechaFin || null,
                    checkBajaLarga: checkBajaLarga
                };
            } else if (modalOtrosActivo) {
                // Otros
                const idRecurso = this.idRecursoOtros ?.value;
                const textoRazon = this.textAreaOtros.getValue();

                if (!idRecurso || !textoRazon) {
                    this.notyf.error('Por favor, complete todos los campos requeridos para Otros');
                    return;
                }

                data = {
                    type: 'Otros',
                    idRecurso: idRecurso,
                    textoRazón: textoRazon
                };
            } else {
                this.notyf.error('No se ha seleccionado un tipo de baja válido');
                return;
            }

            // Si hay campos vacios, mostrar error
            for (const key in data) {
                if (data[key] === '' || data[key] === null || data[key] === undefined) {
                    this.notyf.error('Por favor, complete todos los campos requeridos');
                    return;
                }
            }

            // Enviar los datos
            this._sendData(data);

        } catch (error) {
            this.notyf.error('Error al procesar los datos');
        }
    }

    async _sendData(data) {
        const json = await this.modalBajasData.sendBaja(data)
        if(json.code === 200){
            this.notyf.success('Baja registrada con éxito');
            this.hideModal();
        } else {
            this.notyf.error('Error al registrar la baja');
        }

    }


}

customElements.define('modal-bajas-component', ModalBajas);