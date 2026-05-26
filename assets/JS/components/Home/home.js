// calendar-component.js
import * as componentTemplate from './homeTemplate.js?v=20260220_1';
import {
    HomeData
} from './homeData.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    HomeModalComponent
} from '../Home-Modal/homeModal.js?v=20260220_1';


export class HomeComponent extends HTMLElement {

    dataManager = new HomeData();
    calendar;
    events = [];

    /** @type {HomeModalComponent} */
    get modalComponent() {
        return this.shadowRoot.querySelector('slot[name="HomeModalComponentSlot"]').assignedElements()[0];
    }

    get role() {
        return this.dataset.role
    }

    get userProject() {
        return this.dataset.userProjectValue
    }


    constructor() {
        super();
        this.attachShadow({
            mode: 'open'
        });
        // Eliminar los eventos estáticos
        this.events = [];
    }

    get isReadOnly() {
        return this.userProject === '2';
    }

    //#region connectedCallback
    async connectedCallback() {
        this.loadTemplate();
        await this.initCalendar();

            this.addEventListener('evento-change', this.initCalendar.bind(this));
        
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

        this.notyf = new NotyfService();
    }

    //#region Initialization
    async initCalendar() {
        try {

            // Obtener los eventos del dataManager
            let rawEvents = [];
                let response = await this.dataManager.getEventosCalendario();
                rawEvents = response.data || response;
            

            // Si el calendario ya existe, solo actualizar eventos
            if (this.calendar) {
                const calendarEvents = this.transformEventsToCalendar(rawEvents);
                this.calendar.removeAllEvents();
                this.calendar.addEventSource(calendarEvents);
                this.modalComponent.hideModal();
                return;
            }

            // Solo crear el calendario la primera vez
            const calendarEvents = this.transformEventsToCalendar(rawEvents);

            const customButtons = {
                btnPrevMonth: {
                    text: '< Anterior',
                    className: 'btn',
                    click: () => {
                        this.calendar.prev();
                    }
                },
                btnToday: {
                    text: 'Hoy',
                    className: 'btn',
                    click: () => {
                        this.calendar.today();
                    }
                },
                btnNextMonth: {
                    text: 'Siguiente >',
                    className: 'btn',
                    click: () => {
                        this.calendar.next();
                    }
                },
            };

            const canAdd = this.role === '1' || this.role === '5';

            if (canAdd) {
                customButtons.AddEventButton = {
                    text: 'Añadir Evento',
                    className: 'btn',
                    click: () => {
                        this.addEvent();
                    }
                };
            }

            const calendarEl = this.shadowRoot.getElementById('calendar');
            this.calendar = new FullCalendar.Calendar(calendarEl, {
                initialView: 'dayGridMonth',
                locale: 'es',
                firstDay: 1,
                headerToolbar: {
                    left: 'btnPrevMonth,btnToday,btnNextMonth',
                    center: 'title',
                    right: canAdd ? 'AddEventButton' : ''
                },
                customButtons,
                dayMaxEventRows: 3,
                moreLinkClick: 'popover',
                moreLinkText: 'más',
                eventDisplay: 'block',
                events: calendarEvents,
                eventDidMount: function (info) {
                    $(info.el).popover({
                        title: info.event.title,
                        content: info.event.extendedProps.description,
                        trigger: 'hover',
                        placement: 'top',
                        container: 'body',
                        html: true,
                        template: '<div class="popover custom-popover" role="tooltip"><div class="arrow"></div><h3 class="popover-header"></h3><div class="popover-body"></div></div>'
                    });
                },
                eventClick: (info) => this.editEvent(info.event)
            });

            this.calendar.render();

            // Aplicar estilos solo en la primera inicialización
            setTimeout(() => {
                this.styleButtons();
            }, 100);

            this.modalComponent.hideModal();

        } catch (error) {
            console.error("Error al cargar los eventos del calendario:", error);
            this.notyf.error("Error al cargar los eventos del calendario");
        }
    }

    //#region Helpers
    // Método para transformar eventos al formato de FullCalendar
    transformEventsToCalendar(rawEvents) {
        return rawEvents.map(event => {
            const startDate = this.extractDateString(event.FECHA_INICIO);
            let endDate = this.extractDateString(event.FECHA_FIN);

            // Sumar un día a la fecha de fin si existe
            if (endDate) {
                const end = new Date(endDate);
                end.setDate(end.getDate() + 1);
                endDate = end.toISOString().split('T')[0];
            }

            return {
                id: event.ID_EVENTO,
                title: event.TITULO,
                start: startDate,
                end: endDate,
                backgroundColor: event.COLOR,
                borderColor: event.COLOR,
                extendedProps: {
                    description: event.DESCRIPCION,
                    originalEvent: event
                }
            };
        });
    }

    // Método para extraer la fecha del formato complejo
    extractDateString(dateObj) {
        if (!dateObj || !dateObj.date) {
            return null;
        }

        // Extraer solo la fecha (YYYY-MM-DD) del string "2025-01-21 00:00:00.000000"
        return dateObj.date.split(' ')[0];
    }

    //#region Styling
    styleButtons() {
        // Buscar botones por las clases que FullCalendar realmente genera
        const buttons = this.shadowRoot.querySelectorAll('.fc-button, .fc-btnPrevMonth-button, .fc-btnToday-button, .fc-btnNextMonth-button, .fc-AddEventButton-button');

        buttons.forEach(button => {
            // Simplemente añadir la clase CSS
            button.classList.add('custom-calendar-button');
        });
    }

    //#region Helper method for popover management
    hidePopover() {
        const popover = this.shadowRoot.querySelector('.fc-popover');
        if (popover) {
            popover.style.display = 'none';
        }
    }

    //#region ADD EVENT
    addEvent() {
        this.hidePopover();
        this.modalComponent.showModal();
    }

    //#region EDIT EVENT
    editEvent(event) {
        this.hidePopover();
        this.modalComponent.editEvent(event, this.role);
    }

}

customElements.define("home-component", HomeComponent);