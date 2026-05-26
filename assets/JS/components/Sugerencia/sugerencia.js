import * as defaultTemplate from '../DefaultTemplate.js';
import * as componentTemplate from './sugerenciaTemplate.js';
import { SugerenciaData } from './sugerenciaData.js';
import { NotyfService } from '../notyfService.js';

export class Sugerencia extends HTMLElement {

    notyf = new NotyfService();
    sugerenciaData = new SugerenciaData();
    motivoOptions = [];

    get btnSugerencia() {
        return this.shadowRoot.getElementById("buttonDescargaSugerencia")
    }

    get sugerenciaIcon() {
        return this.shadowRoot.getElementById("sugerenciaIcon")
    }

    get spinnerIcon() {
        return this.shadowRoot.getElementById("spinnerIcon")
    }

    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this.render();
    }

    connectedCallback() {
        this.btnSugerencia.addEventListener('click', this._onClick.bind(this));
        tippy(this.btnSugerencia, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Envíanos tu sugerencia sobre esta página',
            placement: 'bottom',
            trigger: 'mouseenter',
            maxWidth: '300px',
        });

        this.loadMotivos();
    }

    render() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;
        this.spinnerIcon.style.display = "none";
    }

    async _onClick() {
        if (!this.motivosOptions) this.motivosOptions = [];
        if (this.motivosOptions.length === 0) {
            this.notyf.warning('No se pudieron cargar los motivos, inténtalo más tarde.');
            return;
        }

        this.notyf.promptTextAreaWithSelect(
            'Escribe tu sugerencia',
            this.motivosOptions,
            'Describe tu sugerencia aquí...',
            '',
            async (descripcion, idMotivo) => {
                const texto = (descripcion || '').trim();
                if (!texto) return;

                this.showLoading(true);
                try {
                    const result = await this.sugerenciaData.insertSugerencia(texto, idMotivo);
                    if (result.code === 200) {
                        this.notyf.success('Sugerencia enviada correctamente');
                    } else {
                        this.notyf.error(result.message || 'Error al enviar la sugerencia');
                    }
                } catch (err) {
                    console.error('Sugerencia error:', err);
                    this.notyf.error('Error de red al enviar la sugerencia.');
                } finally {
                    this.showLoading(false);
                }
            },
            1000
        );
    }

    async loadMotivos() {
        try {
            const res = await this.sugerenciaData.getMotivos();
            const data = Array.isArray(res) ? res : (res?.data ?? []);
            this.motivosOptions = data.map(m => ({
                id: m.ID ?? m.id ?? m.idMotivo,
                label: m.MOTIVO ?? m.descripcion ?? m.nombre ?? String(m.ID ?? m.id ?? '')
            }));
        } catch (err) {
            console.error('No se pudieron cargar los motivos:', err);
            this.motivosOptions = [];
        }
    }

    showLoading(isLoading) {
        this.btnSugerencia.disabled = isLoading;
        this.btnSugerencia.classList.toggle("disabledSugerencia", isLoading);
        this.sugerenciaIcon.style.display = isLoading ? "none" : "block";
        this.spinnerIcon.style.display    = isLoading ? "block" : "none";
    }
}

customElements.define("sugerencia-component", Sugerencia);