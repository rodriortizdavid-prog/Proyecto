import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './paginationTemplate.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

export class Pagination extends HTMLElement {

    get numeroPaginasSpan() {
        return this.shadowRoot.getElementById('numeroPaginasSpan');
    }

    get numeroFilas() {
        return this.shadowRoot.getElementById('numeroFilas');
    }

    get prevButton() {
        return this.shadowRoot.querySelector('.prev');
    }

    get nextButton() {
        return this.shadowRoot.querySelector('.next');
    }

    get firstButton() {
        return this.shadowRoot.querySelector('.first');
    }

    get lastButton() {
        return this.shadowRoot.querySelector('.last');
    }

    get pageSizeSelect() {
        return this.shadowRoot.getElementById('pageSizeSelect');
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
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

        this.firstButton.addEventListener('click', this.handleFirstClick.bind(this));
        this.prevButton.addEventListener('click', this.handlePrevClick.bind(this));
        this.nextButton.addEventListener('click', this.handleNextClick.bind(this));
        this.lastButton.addEventListener('click', this.handleLastClick.bind(this));
        this.pageSizeSelect.addEventListener('change', this.handlePageSizeChange.bind(this));

        this.initTippyButtons();
    }

    handleFirstClick() {
        this.dispatchEvent(new CustomEvent('first-page', {
            bubbles: true,
            composed: true
        }));
    }
    handleLastClick() {
        this.dispatchEvent(new CustomEvent('last-page', {
            bubbles: true,
            composed: true
        }));
    }

    handlePrevClick() {
        this.dispatchEvent(new CustomEvent('prev-page', {
            bubbles: true,
            composed: true
        }));
    }

    handleNextClick() {
        this.dispatchEvent(new CustomEvent('next-page', {
            bubbles: true,
            composed: true
        }));
    }

    handlePageSizeChange(event) {
        const newPageSize = parseInt(event.target.value, 10);        
        this.dispatchEvent(new CustomEvent('page-size-changed', {
            bubbles: true,
            composed: true,
            detail: { pageSize: newPageSize }
        }));
    }

    //#region Tippy Buttons
    initTippyButtons() {
        const buttons = [{
                selector: '.first',
                content: 'Primera página'
            },
            {
                selector: '.prev',
                content: 'Página anterior'
            },
            {
                selector: '.next',
                content: 'Siguiente página'
            },
            {
                selector: '.last',
                content: 'Última página'
            }
        ];

        buttons.forEach(({
            selector,
            content
        }) => {
            this.shadowRoot.querySelectorAll(selector).forEach(btn => {
                tippy(btn, {
                    flip: true,
                    theme: 'custom-tooltip',
                    content,
                    placement: 'top',
                    trigger: 'mouseenter',
                    maxWidth: '650px',
                });
            });
        });
    }

    setPaginationData(totalItems, pageSize, currentPage) {
        const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
        const start = totalItems === 0 ? 0 : ((currentPage - 1) * pageSize) + 1;
        let end = currentPage * pageSize;
        if (end > totalItems) end = totalItems;
        this.numeroPaginasSpan.textContent = `Página ${currentPage} de ${totalPages}`;
        this.numeroFilas.textContent = `Mostrando registros del ${start} al ${end} (${totalItems} en total)`;
    }

    setFilteredRowsDisplay(visibleRows, totalItems) {
        const start = visibleRows === 0 ? 0 : 1;
        const end = visibleRows;
        this.numeroFilas.textContent = `Mostrando registros del ${start} al ${end} (${totalItems} en total)`;
    }

    setCharging() {

        // Vaciar todo el texto 
        this.numeroPaginasSpan.textContent = '';
        this.numeroFilas.textContent = '';
    }

    disabledPaginationButtons(boolean) {
        this.firstButton.disabled = boolean;
        this.prevButton.disabled = boolean;
        this.nextButton.disabled = boolean;
        this.lastButton.disabled = boolean;
        this.pageSizeSelect.disabled = boolean;
    }

    showPageSizeSelect() {
        this.pageSizeSelect.style.display = 'block';
    }

    hidePageSizeSelect() {
        this.pageSizeSelect.style.display = 'none';
    }

    setPageSize(size) {
        this.pageSizeSelect.value = size;
    }

    getPageSize() {
        return parseInt(this.pageSizeSelect.value, 10);
    }

    setDefaultPageSize(size) {
        this.pageSizeSelect.removeEventListener('change', this.handlePageSizeChange.bind(this));
        this.pageSizeSelect.value = size;
        this.pageSizeSelect.addEventListener('change', this.handlePageSizeChange.bind(this));

    }
}

customElements.define("pagination-component", Pagination);