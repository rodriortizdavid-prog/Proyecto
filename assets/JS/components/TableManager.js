import {
    log
} from './Logger.js?v=20260220_1';
import {
    convertirStringAFecha
} from './Utils.js?v=20260220_1';
import * as defaultTemplate from './DefaultTemplate.js?v=20260220_1';

export class TableManager {
    
    selectedRowPaginationId = null;
    pagination = null;
    rowTemplateFn = null;
    resetFilter = true;
    globalFilter = null;
    multiplesFilters = null;
    // #region Class variables:

    /** @type {function} */
    selectRowCallback;

    /** @type {function} */
    deleteRowCallback;

    /** @type {Object} */
    columnFilters = {};

    /** @type {Set} */
    selectedRows = new Set();

    /** @type {function} */
    multiSelectRowCallback;

    /** @type {Map} */
    _rowIndexCache = new Map();

    /** @type {string|null} */
    rowCheckboxSelector = '.row-checkbox';

    // #endregion


    // #region Getters and setters for attributes:

    get table() {
        return this._table;
    }

    set table(table) {
        this._table = table;
    }

    get sortableClass() {
        let sortableAttribute = this.table.getAttribute('sortableClass');

        if (sortableAttribute !== null && sortableAttribute !== '') {
            return "." + sortableAttribute;
        } else {
            return null;
        }
    }

    // #endregion

    // #region Properties to store references to DOM elements in the component's template:

    get $tableBody() {
        return this.table.querySelector('tbody');
    }

    get $tableHeaders() {
        return Array.from(this.table.getElementsByTagName('th')).filter(th => {
            // Buscar el tr padre del th
            const tr = th.closest('tr');
            // Filtrar si el th NO está oculto y el tr NO tiene los atributos indicados
            return !th.classList.contains('d-none') && tr && !tr.hasAttribute('data-NotGetHeaders')
        });
    }

    get $tableRows() {
        return this.$tableBody.querySelectorAll('tr:not(.statusRow)');
    }

    get $tableRowsAll() {
        return this.$tableBody.querySelectorAll('tr');
    }

    get $tableRowsVisible() {
        return this.$tableBody.querySelectorAll('tr:not(.d-none):not(.statusRow)');
    }

    get $numRows() {
        return this.$tableRows.length;
    }

    get $numRowsDataVisibles() {
        return this.$tableRowsVisible.length;
    }

    get $selectedRow() {
        var selectedRow = null;
        var rowsDataVisibles = this.$tableBody.querySelectorAll('tr.filaResaltada:not(.d-none):not(.statusRow)');
        if (rowsDataVisibles) {
            selectedRow = rowsDataVisibles[0]
        }
        return selectedRow;
    }

    get $statusRow() {
        return this.$tableBody.querySelector('tr.statusRow');
    }

    get $sortButtons() {
        return this.table.querySelectorAll(this.sortableClass);
    }

    get $container() {
        return this.table.closest('div');
    }

    get $selectedRows() {
        return Array.from(this.selectedRows);
    }

    get $selectedRowElements() {
        return this.$selectedRows.map(index => this.$tableRows[index]).filter(row => row !== undefined);
    }

    // #endregion

    // #region Constructor:

    constructor(table) {
        this.table = table;

        // Inicialización de propiedades internas
        this.data = []; // Datos originales
        this._filtered = []; // Datos filtrados (por búsqueda)
        this.columns = []; // Definición de columnas
        this.pageLength = 10; // Filas por página
        this.currentPage = 1; // Página actual
        this.columnsToRemove = true;

        this._buildRowIndexCache();

        if (this.sortableClass) {
            this.$sortButtons.forEach(b => {
                b.addEventListener('click', this._clickButtonOrdenar.bind(this));
            });
        }

        if (this.table.getAttribute("keys") === "on") {

            this.$container.addEventListener('keydown', function (event) {
                // Permitir copiar, cortar y pegar
                if ((event.ctrlKey || event.metaKey) && ['c', 'v', 'x', 'a'].includes(event.key.toLowerCase())) {
                    return; // No bloquear estos atajos
                }

                // --- NUEVO: Si el foco está en un <select> o dentro de un <my-select-filter>, NO bloquear flechas ---
                let isSelect = false;
                let isMySelectFilter = false; // Nueva variable para especificar si es un my-select-filter
                const active = document.activeElement;
                if (
                    active && (
                        (active.tagName && active.tagName.toLowerCase() === 'select') ||
                        (typeof active.closest === 'function' && active.closest('my-select-filter'))
                    )
                ) {
                    isSelect = true;
                    if (typeof active.closest === 'function' && active.closest('my-select-filter')) {
                        isMySelectFilter = true;
                    }
                } else if (
                    active && active.shadowRoot && active.shadowRoot.activeElement && (
                        (active.shadowRoot.activeElement.tagName && active.shadowRoot.activeElement.tagName.toLowerCase() === 'select') ||
                        (typeof active.shadowRoot.activeElement.closest === 'function' && active.shadowRoot.activeElement.closest('my-select-filter'))
                    )
                ) {
                    isSelect = true;
                    if (typeof active.shadowRoot.activeElement.closest === 'function' && active.shadowRoot.activeElement.closest('my-select-filter')) {
                        isMySelectFilter = true;
                    }
                }

                // Si el foco está en un select o filtro, no bloquear flechas
                if (isSelect){
                    if(isMySelectFilter && (event.key === "ArrowDown" || event.key === "ArrowUp")){
                        event.preventDefault(); // Evitar que el my-select-filter cambie de opción con las flechas arriba/abajo
                    }
                    return;
                };
                // --- FIN NUEVO ---

                // Ignorar si el foco está en un input, textarea o text-area-component
                const isInShadowInput = event.target.shadowRoot ?.activeElement ?.tagName === 'INPUT' ||
                    event.composedPath().some(el => el.tagName === 'SEARCH-FILTER');

                const tag = event.target.tagName ?.toLowerCase();
                const isEditableField = tag === 'input' || tag === 'textarea' || tag === 'text-area-component';

                if (isEditableField || event.target.closest('text-area-component') || isInShadowInput) {
                    return;
                }

                // Solo bloquear si NO estamos en un campo editable
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
                    event.preventDefault();
                }
            });

            this.$container.addEventListener('keyup', this._keyDown.bind(this));
            //Autofoco al poner el ratón sobre la tabla
            this.$container.addEventListener('mouseover', this._focus.bind(this));
        }
    }

    //#region PAGINACIÓN
    resetTableOrder() {
        // Reordenar datos a su estado original
        this._filtered = [...this.data];
        this.currentPage = 1;
        // Volver a renderizar la tabla
        this.renderTableBody(this.getPageData(), this.rowTemplateFn, this.rowAttrsFn);
    }
    
    // 1. Carga datos en la tabla
    setData(array) {
        this.data = array.map(item => ({ ...item }));

        if (this.columns.length === 0 && this.$tableHeaders.length) {
            if(!this.columnsToRemove) {
            this.columns = Array.from(this.$tableHeaders)
                .map(th => ({
                    key: th.getAttribute('data-key'),
                    label: th.textContent.trim()
                }))
            } else {
            this.columns = Array.from(this.$tableHeaders)
                .map(th => ({
                    key: th.getAttribute('data-key'),
                    label: th.textContent.trim()
                }))
                .filter(col => col.key !== null && col.key !== undefined && col.key !== '');
            }
        }

        this._filtered = [...this.data];
        this.currentPage = 1;
    }

    // 3. Cambia a una página específica
    goToPage(n) {
        const p = Math.max(1, Math.min(this.totalPages, parseInt(n, 10) || 1));
        if (p === this.currentPage) return;
        this.currentPage = p;
    }

    // 4. Página siguiente
    nextPage() {
        this.goToPage(this.currentPage + 1);
    }
    // 5. Página anterior
    prevPage() {
        this.goToPage(this.currentPage - 1);
    }
    // 6. Cambia la cantidad de filas por página
    setPageLength(n) {
        this.pageLength = parseInt(n, 10) || this.pageLength;
        this.currentPage = 1;
    }

    // 7. Obtiene el total de páginas
    get totalPages() {
        return Math.max(1, Math.ceil((this._filtered ?.length || 0) / this.pageLength));
    }

    // 8. Renderiza el cuerpo de la tabla (filas visibles)
   async renderTableBody(data, rowTemplateFn, rowAttrsFn) {
       this.rowTemplateFn = rowTemplateFn;
       this.rowAttrsFn = rowAttrsFn ?? this.rowAttrsFn;
       rowAttrsFn = this.rowAttrsFn;

        // Comprobar si hay una fila seleccionada actualmente para intentar mantener la selección después de renderizar
        const selectedRow = this.$tableBody.querySelector('.filaResaltada');       
 
        this.emptyTableBody();

        if (data.length === 0) {
            // Verificar si rowTemplateFn es una función antes de usarla
            if (typeof rowTemplateFn === 'function') {
                this.showStatusMessage(rowTemplateFn);
            } else {
                // Si es un string, usarlo directamente como mensaje
                this.showStatusMessage(rowTemplateFn || "No se encontraron datos");
            }
            return;
        }

        data.forEach((item, idx) => {
            const template = document.createElement('template');
            
            // Verificar que rowTemplateFn es una función antes de ejecutarla
            if (typeof rowTemplateFn !== 'function') {
                return;
            }
            
            try {
                template.innerHTML = rowTemplateFn(item, idx).trim();
            } catch (error) {
                return;
            }
            
            const tr = template.content.firstElementChild;

            // Si hay función de atributos, añadirlos al <tr>
            if (typeof rowAttrsFn === 'function') {
                const attrs = rowAttrsFn(item, idx);
                if (attrs && typeof attrs === 'object') {
                    Object.entries(attrs).forEach(([key, value]) => {
                        if (value !== undefined && value !== null) {
                            tr.setAttribute(key, value);
                        }
                    });
                }
            }

            if(this.columnsToRemove) {
                // Lo que tenga columnToRemove como clase lo borramos
                const columnsToRemove = tr.querySelectorAll('.columnToRemove');
                columnsToRemove.forEach(el => el.remove());
            }

            this.$tableBody.appendChild(tr);
        });

        if (this.selectedRowPaginationId !== null) {
            const rows = this.$tableRows;
            for (let i = 0; i < rows.length; i++) {
                if (rows[i].getAttribute('data-paginationId') === this.selectedRowPaginationId) {
                    this.selectRow(rows[i], false);
                    this.selectRow(rows[i], false);
                    // Hacer scroll a la fila seleccionada
                        rows[i].scrollIntoView({
                        behavior: 'auto',
                        block: 'center',
                        inline: 'nearest'
                    });
                    break;
                }
            }
        }

        if(selectedRow) {
            const paginationId = selectedRow.getAttribute('data-paginationId');
            if (paginationId !== null) {
                const rows = this.$tableRows;
                for (let i = 0; i < rows.length; i++) {
                    if (rows[i].getAttribute('data-paginationId') === paginationId) {
                        this.selectRow(rows[i], false);
                        // Hacer scroll a la fila seleccionada
                            rows[i].scrollIntoView({
                            behavior: 'auto',
                            block: 'center',
                            inline: 'nearest'
                        });
                        break;
                    }
                }
            }
        }
    }

    getPageData() {
        const start = (this.currentPage - 1) * this.pageLength;
        const end = start + this.pageLength;
        return this._filtered.slice(start, end);
    }

    // 9. Filtra los datos según el texto de búsqueda
    _normalizeCellValue(value) {
        if (value && typeof value === 'object') {
            if (value.date) {
                const [year, month, day] = value.date.split(' ')[0].split('-');
                return `${day}/${month}/${year}`;
            }
            return JSON.stringify(value);
        }
        return (value ?? '').toString();
    }

    _applyAllFilters() {
        let filtered = this.data;

        // 1. Aplicar filtro global
        if (this.globalFilter && this.globalFilter !== '') {
            const gf = this.globalFilter.toLowerCase();
            filtered = filtered.filter(row =>
                Object.values(row).some(val =>
                    this._normalizeCellValue(val).toLowerCase().includes(gf)
                )
            );
        }

        // 2. Aplicar filtros de columna sobre el resultado anterior
        if (Object.keys(this.columnFilters).length > 0) {
            filtered = filtered.filter(row => {
                for (const [key, value] of Object.entries(this.columnFilters)) {
                    const cellValue = this._normalizeCellValue(row[key]);
                    if (cellValue.toUpperCase().indexOf(value) === -1) return false;
                }
                return true;
            });
        }

        this._filtered = filtered;
    }

    filterByWithPagination(q) {
        q = (q || '').trim().toLowerCase();
        this.globalFilter = q;
        this._applyAllFilters();
        this.currentPage = 1;

        const order = this.getCurrentOrderColumn();
        if (order) {
            const th = this.$tableHeaders[order.columnIndex];
            const type = th.getAttribute('type');
            this.sortWithPagination(order.columnIndex, order.sortOrder, type);
        }
    }

    goToPageWithSpaceOrCreate() {
        const pageLength = this.pageLength;
        const currentPage = this.currentPage;
        const filteredLength = this._filtered.length;

        // Calcular filas en la página actual
        const startIdx = (currentPage - 1) * pageLength;
        const endIdx = Math.min(startIdx + pageLength, filteredLength);
        const rowsInCurrentPage = endIdx - startIdx;

        if (rowsInCurrentPage < pageLength) {
            // Ya hay espacio en la página actual, no hace falta cambiar de página ni crear una nueva
            return false;
        }

        // Si la página actual está llena, buscar la última página con espacio
        const totalPages = this.totalPages;
        const lastPage = totalPages;
        const lastPageStartIdx = (lastPage - 1) * pageLength;
        const lastPageEndIdx = Math.min(lastPageStartIdx + pageLength, filteredLength);
        const rowsInLastPage = lastPageEndIdx - lastPageStartIdx;

        if (rowsInLastPage < pageLength) {
            this.goToPage(lastPage);
            return true;
        } else {
            // Crear una nueva página (agregando un placeholder temporal)
            this._filtered.push({});
            this.data.push({});
            this.goToPage(this.totalPages);
            this._filtered.pop();
            this.data.pop();
            return true;
        }
    }



    // #endregion

    // #region Event Handlers:

    _focus() {
        // this.$container.focus()
    }

    _clickRow(e) {
        // Coger la fila seleccionada
        var row = e.target.closest('tr');
        this.selectRow(row, false);
    }

    _resaltRow(e) {
        // Coger la fila seleccionada
        this.deselectSelectedRow();
        var row = e.target.closest('tr');

        // Verificar que la fila existe antes de manipular su classList
        if (!row) {
            return; // Salir si no se encuentra una fila válida
        }

        row.classList.add('filaResaltada');
        var newRowIndex = [...this.$tableRows].indexOf(row);
        this.table.setAttribute("selected-row", newRowIndex);
    }
    _dbClickRow(e) {
        var row = e.target.closest('tr');

        // Evitar selección de texto al hacer doble clic
        if (document.getSelection) {
            document.getSelection().removeAllRanges();
        } else if (window.getSelection) {
            window.getSelection().removeAllRanges();
        }

        // Seleccionar la fila y ejecutar el callback
        this.selectRow(row, false);

        // Asegurar que se ejecute el callback para doble clic
        if (this.selectRowCallback) {
            this.selectRowCallback(row);
        }
    }

    _clickRowMulti(e) {
        // Coger la fila seleccionada
        var row = e.target.closest('tr');
        this.toggleSelectRow(row);
    }

    activeElement() {
        if (document.activeElement) {
            this.$container.focus({
                preventScroll: true
            });
        }
    }


    _keyDown(e) {
        // Si el tbody tiene el atributo 'clickDisabledTable', no se ejecuta el evento
        if (this.$tableBody.hasAttribute('data-click-disabled')) {
            return;
        }

        // Verificar si hay algún select-filter abierto
        let openSelectFilters = Array.from(this.$container.querySelectorAll('my-select-filter'))
            .filter(el => el.getAttribute('dropdown-open') === 'true');
        if (openSelectFilters.length > 0) {
            return;
        }

        // Evitar mover filas si hay un text-area-component con el editor abierto
        const openedTextAreas = Array.from(document.querySelectorAll('text-area-component')).filter(comp => {
            const layer = comp.shadowRoot.getElementById('editable-layer');
            return layer && !layer.classList.contains('hidden');
        });
        if (openedTextAreas.length > 0) return;

        // Unificar comprobación de isSelect con la del constructor
        let isSelect = false;
        const active = document.activeElement;
        if (
            active && (
                (active.tagName && active.tagName.toLowerCase() === 'select') ||
                (typeof active.closest === 'function' && active.closest('my-select-filter'))
            )
        ) {
            isSelect = true;
        } else if (
            active && active.shadowRoot && active.shadowRoot.activeElement && (
                (active.shadowRoot.activeElement.tagName && active.shadowRoot.activeElement.tagName.toLowerCase() === 'select') ||
                (typeof active.shadowRoot.activeElement.closest === 'function' && active.shadowRoot.activeElement.closest('my-select-filter'))
            )
        ) {
            isSelect = true;
        }
        if (isSelect) {
            return;
        }

        var selectedRowIndex = parseInt(this.table.getAttribute('selected-row'));

        if (isFinite(selectedRowIndex)) {
            let nextRowIndex = -1;
            if (e.key === 'ArrowDown') {
                for (let i = selectedRowIndex + 1; i < this.$numRows; i++) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        nextRowIndex = i;
                        break;
                    }
                }
                this.activeElement()
            } else if (e.key === 'PageDown') {
                let num = 5; //TODO: cfg
                let count = 0;
                for (let i = selectedRowIndex + 1; i < this.$numRows; i++) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        count++;
                        nextRowIndex = i;
                        if (count == num) {
                            break;
                        }
                    }
                }
                this.activeElement()
            } else if (e.key === 'End') {
                for (let i = selectedRowIndex + 1; i < this.$numRows; i++) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        nextRowIndex = i;
                    }
                }
            } else if (e.key === 'ArrowUp') {
                for (let i = selectedRowIndex - 1; i >= 0; i--) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        nextRowIndex = i;
                        break;
                    }
                }
            } else if (e.key === 'PageUp') {
                let num = 5; //TODO: cfg
                let count = 0;
                for (let i = selectedRowIndex - 1; i >= 0; i--) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        count++;
                        nextRowIndex = i;
                        if (count == num) {
                            break;
                        }
                    }
                }
            } else if (e.key === 'Home') {
                for (let i = selectedRowIndex - 1; i >= 0; i--) {
                    if (!this.$tableRows[i].classList.contains('d-none')) {
                        nextRowIndex = i;
                    }
                }
            }

            if (nextRowIndex != -1) {
                this.selectRow(this.$tableRows[nextRowIndex], true);
                // Evento para que el usuario pueda reaccionar al cambio de selección con teclado
                const event = new CustomEvent('rowSelectionChanged', {
                    detail: this.$tableRows[nextRowIndex], //Mandar la fila seleccionada en el detalle del evento
                    bubbles: true,
                    composed: true
                });
                this.table.dispatchEvent(event);
            }
        }
    }


    _keyUp(e) {
        // Solo funciona con filas visibles y seleccionadas que no tengan d-none
        const visibleRows = Array.from(this.$tableRowsVisible);
        const selectedRow = this.$selectedRow;
        const selectedRowIndex = visibleRows.indexOf(selectedRow);

        // Solo hace scroll si la fila seleccionada está visible (no tiene d-none)
        if (
            isFinite(selectedRowIndex) &&
            selectedRowIndex !== -1 &&
            !selectedRow.classList.contains('d-none')
        ) {
            visibleRows[selectedRowIndex].scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }
    }

    _clickButtonOrdenar(e) {
        const th = e.target.closest('th');
        if (th.getAttribute('data-sort-disabled') && th.getAttribute('data-sort-disabled') === 'true') return;

        this.sortBy(e.target);
    }

    // #endregion

    // #region Class Methods:

    /**
     * Construir la caché de índices de filas
     * @private
     */
    _buildRowIndexCache() {
        this._rowIndexCache.clear();
        const rows = this.$tableRows;
        for (let i = 0; i < rows.length; i++) {
            this._rowIndexCache.set(rows[i], i);
        }
    }

    /**
     * Obtener el índice de una fila (usando caché)
     * @param {HTMLElement} row
     * @returns {number}
     * @private
     */
    _getRowIndex(row) {
        const cachedIndex = this._rowIndexCache.get(row);
        if (cachedIndex === undefined || this.$tableRows[cachedIndex] !== row) {
            this._buildRowIndexCache();
        }
        return this._rowIndexCache.get(row) ?? -1;
    }

    setRowCheckboxSelector(selector) {
        if (typeof selector === 'string' && selector.trim() !== '') {
            this.rowCheckboxSelector = selector.trim();
        } else {
            this.rowCheckboxSelector = null;
        }
    }

    _getRowCheckbox(row) {
        if (!row || !this.rowCheckboxSelector) {
            return null;
        }

        const cached = row._checkbox;
        if (cached && typeof cached.matches === 'function' && cached.matches(this.rowCheckboxSelector)) {
            return cached;
        }

        const checkbox = row.querySelector(this.rowCheckboxSelector);
        if (checkbox) {
            row._checkbox = checkbox;
        }
        return checkbox || null;
    }

    _syncRowCheckboxState(row, isSelected) {
        const checkbox = this._getRowCheckbox(row);
        if (checkbox && checkbox.checked !== isSelected) {
            checkbox.checked = isSelected;
        }
    }

    updateSelectRowCallBackNewRow(row, typeClick) {
        // Añadir nueva fila y actualizar caché
        this._buildRowIndexCache();

        if (typeClick === undefined || typeClick === null) {
            typeClick = 0;
        }

        if (this.selectRowCallback) {
            // Si typeClick es 0, se usa el click, si es 1 se usa el dblclick
            if (typeClick === 0 || typeClick === undefined || typeClick === null) {
                row.addEventListener('click', this._clickRow.bind(this));
            } else if (typeClick === 1) {
                row.addEventListener('click', this._resaltRow.bind(this));
                row.addEventListener('dblclick', this._dbClickRow.bind(this));
            }
            this.selectRow(row, true);
            this.activeElement();
        } else if (this.multiSelectRowCallback) {
            row.addEventListener('click', this._clickRow.bind(this));
        }
    }

    updateSelectRowCallback(selectRowCallback, typeClick) {
        this.selectRowCallback = selectRowCallback;

        if (typeClick === undefined || typeClick === null) {
            typeClick = 0;
        }

        if (this.selectRowCallback) {
            [...this.$tableRows].forEach(b => {
                // Si typeClick es 0, se usa el click, si es 1 se usa el dblclick
                if (typeClick === 0 || typeClick === undefined || typeClick === null) {
                    b.addEventListener('click', this._clickRow.bind(this));
                } else if (parseInt(typeClick) === 1) {
                    b.addEventListener('click', this._resaltRow.bind(this));
                    b.addEventListener('dblclick', this._dbClickRow.bind(this));
                }
            });
        }
    }

    updateMultiSelectRowCallback(multiSelectRowCallback) {
        this.multiSelectRowCallback = multiSelectRowCallback;

        if (this.multiSelectRowCallback) {
            [...this.$tableRows].forEach(row => { 
                 if (row._clickRowMultiHandler) {
                    row.removeEventListener('click', row._clickRowMultiHandler);
                }
                // Eliminar el antiguo evento de clic
                row.removeEventListener('click', this._clickRow.bind(this));
                // Añadir un nuevo evento de clic para la multiselección
                row._clickRowMultiHandler = this._clickRowMulti.bind(this);
                row.addEventListener('click', row._clickRowMultiHandler); 
            });
        }
    }

    updateDeleteRowCallback(deleteRowCallback) {
        this.deleteRowCallback = deleteRowCallback;
    }

    hideTable() {
        this.table.classList.add('d-none')
    }

    showTable() {
        this.table.classList.remove('d-none')
    }

    emptyTableBody() {

        if(this.resetFilter) {
            this.resetSortFilter();
        }

        [...this.$tableRowsAll].forEach(tr => tr.remove());
        this.table.removeAttribute("selected-row");
        this.clearAllSelections(); // Eliminar selección
        this._buildRowIndexCache(); // Reconstruir caché
    }

    selectRow(row, scroll) {
        // Fila actualmente seleccionada
        var selectedRowIndex = parseInt(this.table.getAttribute('selected-row'));

        if(this.hasPagination() && row) {
            this.selectedRowPaginationId = row.getAttribute('data-paginationId');
        } else {
            this.selectedRowPaginationId = null;
        }

        // Índice de nueva fila a seleccionar
        var newRowIndex = row ? this._getRowIndex(row) : -1;

        // Si hay un cambio de fila
        if (newRowIndex !== selectedRowIndex) {
            if (isFinite(selectedRowIndex) && selectedRowIndex >= 0 && selectedRowIndex < this.$tableRows.length) {
                const prevRow = this.$tableRows[selectedRowIndex];
                if (prevRow) {
                    prevRow.classList.remove('filaResaltada');
                }
            }

            if (newRowIndex !== -1) {
                const newRow = this.$tableRows[newRowIndex];

                if (!newRow) return;
                newRow.classList.add('filaResaltada');
                this.table.setAttribute("selected-row", newRowIndex);

                if (scroll && !newRow.classList.contains('d-none')) {
                    const scrollContainer = this.findScrollContainer(newRow);

                    if (scrollContainer && newRow) {
                        // calcular posición relativa de la fila respecto al contenedor desplazable
                        // offsetTop relativo: sumar offsets hasta llegar al contenedor
                        let offset = 0;
                        let el = newRow;
                        while (el && el !== scrollContainer) {
                            offset += el.offsetTop || 0;
                            el = el.offsetParent;
                        }

                        // centrar la fila en el contenedor
                        const targetScrollTop = offset - (scrollContainer.clientHeight / 2) + (newRow.clientHeight / 2);

                        scrollContainer.scrollTo({
                            top: Math.max(0, Math.min(targetScrollTop, scrollContainer.scrollHeight - scrollContainer.clientHeight)),
                            behavior: 'smooth'
                        });
                    } else {
                        // fallback: si no encontramos contenedor, usar scrollIntoView (esto puede afectar al ancestor superior)
                        newRow.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center',
                            inline: 'nearest'
                        });
                    }
                }


            } else {
                this.table.removeAttribute("selected-row");
                this.$tableRows.forEach(r => {
                    if (!r.classList.contains('multi-selected')) {
                        r.classList.remove('filaResaltada');
                    }
                });
            }

            if (this.selectRowCallback && row !== null && !this.table.getAttribute('data-keydown-event')) {
                this.selectRowCallback(row);
            }
        }
    }

    // Método auxiliar para encontrar el contenedor con scroll real (incluye .table-wrapper)
    findScrollContainer(element) {
        // Subir por los ancestros buscando el primero que sea desplazable verticalmente
        let el = element.parentElement;
        while (el) {
            const style = window.getComputedStyle(el);
            const overflowY = style.overflowY;
            const isScrollableY = (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay');
            if (isScrollableY && el.scrollHeight > el.clientHeight) {
                return el;
            }
            // soporte explícito para contenedores con clase .table-wrapper
            if (el.classList && el.classList.contains('table-wrapper')) {
                return el;
            }
            el = el.parentElement;
        }
        // Si no encontramos ninguno, devolver null (se usará scrollIntoView como fallback)
        return null;
    }


    /**
     * Cambiar el estado de selección de una fila
     * @param {HTMLElement} row - La fila a la que se le cambiará el estado de selección
     */
    toggleSelectRow(row) {
        // Si la fila es nula, es una fila de estado o está oculta, no hacer nada
        if (!row || row.classList.contains('statusRow') || row.classList.contains('d-none') ||
            (row.style && row.style.display === 'none')) {
            return;
        }

        const rowIndex = this._getRowIndex(row);
        if (rowIndex === -1) return;

        if (this.selectedRows.has(rowIndex)) {
            // Si ya está seleccionado, deseleccionarlo
            this.unselectRow(row, rowIndex);
        } else {
            // Si no está seleccionado, seleccionarlo
            this.selectMultiRow(row, rowIndex);
        }

        // Disparar la función de callback
        if (this.multiSelectRowCallback) {
            this.multiSelectRowCallback(row);
        }
    }

    /**
     * Seleccionar una fila (modo multiselección)
     * @param {HTMLElement} row - La fila a seleccionar
     * @param {number} rowIndex - El índice de la fila (opcional, para optimización)
     */
    selectMultiRow(row, rowIndex) {
        if (rowIndex === undefined) {
            rowIndex = this._getRowIndex(row);
        }
        if (!row || this.selectedRows.has(rowIndex)) return;
        row.classList.add('filaResaltada','multi-selected');
        this._syncRowCheckboxState(row, true);
        this.selectedRows.add(rowIndex);
    }

    /**
     * Cancelar la selección de una fila (modo multiselección)
     * @param {HTMLElement} row - La fila a deseleccionar
     * @param {number} rowIndex - El índice de la fila (opcional, para optimización)
     */
    unselectRow(row, rowIndex) {
        if (rowIndex === undefined) {
            rowIndex = this._getRowIndex(row);
        }
        if (!row || !this.selectedRows.has(rowIndex)) return;
        row.classList.remove('filaResaltada','multi-selected');
        this._syncRowCheckboxState(row, false);
        this.selectedRows.delete(rowIndex);
    }

    /**
     * Seleccionar todas las filas visibles
     */
    selectAllVisiblesRows() {
        const visibleRows = this.$tableRowsVisible;

        // Añadir las clases de selección a las filas visibles
        [...visibleRows].forEach(row => {
            const rowIndex = this._getRowIndex(row);
            if (rowIndex !== -1 && !this.selectedRows.has(rowIndex)) {
                row.classList.add('filaResaltada', 'multi-selected');
                this._syncRowCheckboxState(row, true);
                this.selectedRows.add(rowIndex);
            }
        });
    }


    /**
     * Cancelar la selección de todas las filas
     */
    clearAllSelections() {
        // Seleccionar solo las filas visibles que están seleccionadas
        const selectedRowElements = this.$selectedRowElements;

        // Remover las clases de selección de las filas visibles
        selectedRowElements.forEach(row => {
            if (row) {
                row.classList.remove('filaResaltada', 'multi-selected');
                this._syncRowCheckboxState(row, false);
            }
        });
        this.selectedRows.clear();
    }

    /**
     * Obtener los datos de las filas seleccionadas
     * @returns {Array} Array de datos de las filas seleccionadas
     */
    getSelectedRowsData() {
        const selectedRowElements = this.$selectedRowElements;
        return this.#getDataFromRows(selectedRowElements);
    }

    /**
     * Comprobar si hay filas seleccionadas
     * @returns {boolean} Si hay filas seleccionadas
     */
    hasSelectedRows() {
        return this.selectedRows.size > 0;
    }

    /**
     * Obtener el número de filas seleccionadas
     * @returns {number} El número de filas seleccionadas
     */
    getSelectedRowsCount() {
        return this.selectedRows.size;
    }


    getIndexRow(row) {
        var index = Array.from(this.$tableRows).indexOf(row);
        return index;
    }

    deleteRow(row) {
        var indexRowToDelete = this.getIndexRow(row);

        // Si la fila a eliminar está en la lista de selección múltiple, primero eliminarla de la lista de selección múltiple
        if (this.selectedRows.has(indexRowToDelete)) {
            this.unselectRow(row, indexRowToDelete);
        }

        // Actualizar los índices de las otras filas seleccionadas (después de eliminar la fila, los índices de las filas posteriores se reducirán en 1)
        const newSelectedRows = new Set();
        this.selectedRows.forEach(index => {
            if (index > indexRowToDelete) {
                newSelectedRows.add(index - 1);
            } else if (index < indexRowToDelete) {
                newSelectedRows.add(index);
            }
            // index === indexRowToDelete 
        });
        this.selectedRows = newSelectedRows;

        // Lógica de selección única original
        var selectedRowIndex = this.table.getAttribute("selected-row");
        var selectedRow = null;
        if (selectedRowIndex != null) {
            selectedRow = [...this.$tableRows][selectedRowIndex];
        }

        if (row === selectedRow) {
            this.selectRow(null, false);
            this.removeRowAnimated(row);
        } else {
            this.removeRowAnimated(row);

            if (selectedRow != null) {
                var selectedRowIndex = parseInt(this.table.getAttribute('selected-row'));
                if (indexRowToDelete < selectedRowIndex) {
                    this.table.setAttribute("selected-row", selectedRowIndex - 1);
                }
            }
        }

        // Reconstruir caché (porque se eliminó una fila)
        this._buildRowIndexCache();
    }

    removeRowAnimated(row) {
        row.classList.add('fade-out'); // Animación de desvanecimiento hacia la derecha

        row.addEventListener('animationend', function () {
            row.remove(); // Eliminar la fila del DOM una vez termine la animación

            //callback de borrado
            if (this.deleteRowCallback) {
                this.deleteRowCallback(row);
            }
        }.bind(this));

    }

    deleteAllRows() {
        this.deselectSelectedRow();
        this.clearAllSelections(); // Limpiar todas las selecciones

        this.resetSortFilter();

        [...this.$tableRows].forEach(tr => {
            tr.remove();
        })

        this.updateStatusRowVisibility();
        this._buildRowIndexCache(); // Reconstruir caché
    }

    deleteAllVisibleRows() {
        this.deselectSelectedRow();
        this.clearAllSelections(); // Limpiar todas las selecciones


        [...this.$tableRowsVisible].forEach(tr => {
            //tr.remove();
            this.removeRowAnimated(tr);
        })

        this.updateStatusRowVisibility();
        this._buildRowIndexCache(); // Reconstruir caché
    }

    deselectSelectedRow() {
        this.table.removeAttribute("selected-row");
        this.selectRow(null, false);
        this.selectedRowPaginationId = null;
    }

    getCellByHeaderIndex(row, headerIndex) {
        let currentIndex = 0;
        for (let cell of row.cells) {
            let span = cell.colSpan || 1;
            if (headerIndex < currentIndex + span) {
                return cell; // <-- aquí está la celda real
            }
            currentIndex += span;
        }
        return null;
    }

    hasPagination() {
        return !!this.pagination;
    }
    
        //#region SORT WITH PAGINATION
        sortWithPagination(element, sortOrder, sortType) {
            if (element === null || element === undefined) return;
    
            let th = null;
            let type = null;
            let orderBy = null;
    
            // Si element es un número (índice de columna), obtener el th correspondiente
            if (typeof element === 'number') {
                const headers = this.$tableHeaders;
                if (element < 0 || element >= headers.length) return;
                th = headers[element];
            } else {
                // Si es un elemento DOM, buscar el th más cercano
                th = element.closest ? element.closest('th') : element;
            }
    
            if (!th) return;
    
            const headerText = (th.textContent || '').trim();
            if (!headerText) return;
    
            const columnaEncontrada = this.columns.find(col => 
                col.label && col.label.toUpperCase() === headerText.toUpperCase()
            );
            const sortKey = columnaEncontrada?.key;
    
            if (!sortKey) return;
    
            orderBy = sortOrder || th.getAttribute("sort") || "asc";
            type = sortType || th.getAttribute('type');
            const dir = orderBy === "asc" ? 1 : -1;
    
            this._filtered.sort((a, b) => {
                let valA = a[sortKey];
                let valB = b[sortKey];
    
                // Normalizar valores de objeto (fechas)
                valA = this._normalizeSortValue(valA);
                valB = this._normalizeSortValue(valB);
    
                // Vacíos al final
                if (!valA && !valB) return 0;
                if (!valA) return 1;
                if (!valB) return -1;
    
                switch (type) {
                    case "numeric":
                        return dir * (this._parseNumeric(valA) - this._parseNumeric(valB));
    
                    case "date":
                        return dir * (convertirStringAFecha(valA) - convertirStringAFecha(valB));
    
                    case "hour": {
                        if (typeof valA !== 'string' || typeof valB !== 'string') return 0;
                        const partsA = valA.split(":");
                        const partsB = valB.split(":");
                        if (partsA.length < 2 || partsB.length < 2) return 0;
                        const [hA, mA] = partsA.map(Number);
                        const [hB, mB] = partsB.map(Number);
                        if (isNaN(hA) || isNaN(mA) || isNaN(hB) || isNaN(mB)) return 0;
                        return dir * ((hA * 60 + mA) - (hB * 60 + mB));
                    }
    
                    case "bit": {
                        const boolA = (valA === true || valA === "true" || valA === "1") ? 1 : 0;
                        const boolB = (valB === true || valB === "true" || valB === "1") ? 1 : 0;
                        return dir * (boolA - boolB);
                    }
    
                    case "numericoTexto": {
                        const sA = String(valA);
                        const sB = String(valB);
                        const partsRegex = /^(.*?)(\d+)/;
                        const mA = sA.match(partsRegex);
                        const mB = sB.match(partsRegex);
                        const prefA = mA ? mA[1].toUpperCase() : sA.toUpperCase();
                        const prefB = mB ? mB[1].toUpperCase() : sB.toUpperCase();
                        const prefCmp = prefA.localeCompare(prefB);
                        if (prefCmp !== 0) return dir * prefCmp;
                        if (mA && mB) return dir * (parseInt(mA[2], 10) - parseInt(mB[2], 10));
                        return dir * sA.toUpperCase().localeCompare(sB.toUpperCase());
                    }
    
                    case "percentOrText": {
                        const sA = String(valA);
                        const sB = String(valB);
                        const pA = /^\d{1,3}%$/.test(sA) ? parseInt(sA) : null;
                        const pB = /^\d{1,3}%$/.test(sB) ? parseInt(sB) : null;
                        if (pA !== null && pB !== null) return dir * (pA - pB);
                        if (pA !== null) return -dir;
                        if (pB !== null) return dir;
                        return dir * sA.localeCompare(sB);
                    }
    
                    case "codeNumeric": {
                        const codeRegex = /^(.+)-(\d+)$/;
                        const sA = String(valA).toUpperCase();
                        const sB = String(valB).toUpperCase();
                        const mA = sA.match(codeRegex);
                        const mB = sB.match(codeRegex);
                        const prefA = mA ? mA[1] : sA;
                        const prefB = mB ? mB[1] : sB;
                        const numA = mA ? parseInt(mA[2], 10) : 0;
                        const numB = mB ? parseInt(mB[2], 10) : 0;
                        const prefCmp = prefA.localeCompare(prefB);
                        if (prefCmp !== 0) return dir * prefCmp;
                        return dir * (numA - numB);
                    }

                    default: // texto
                        return dir * String(valA).toUpperCase().localeCompare(String(valB).toUpperCase());
                }
            });
    
            // Renderizar página actual
            this.resetFilter = false;
            this.renderTableBody(
                this.getPageData(),
                this.rowTemplateFn,
                this.rowAttrsFn
            );
    
        }

    /**
     * Normaliza un valor para ordenación (convierte objetos fecha a string legible)
     * @param {*} val
     * @returns {string}
     */
    _normalizeSortValue(val) {
        if (val && typeof val === 'object') {
            if (val.date) {
                const [year, month, day] = val.date.split(' ')[0].split('-');
                return `${day}/${month}/${year}`;
            }
            return JSON.stringify(val);
        }
        return (val ?? '').toString();
    }

    /**
     * Parsea un valor numérico con soporte para formato contable, comas, etc.
     * @param {string} value
     * @returns {number}
     */
    _parseNumeric(value) {
        value = String(value).trim();
        let isNegative = /^\(.*\)$/.test(value);
        if (isNegative) value = value.replace(/[()]/g, '');
        value = value.replace(/–/g, '-').replace(/[^0-9,.\-]/g, '').replace(/,/g, '.').replace(/\s/g, '');
        let num = parseFloat(value);
        if (isNaN(num)) num = 0;
        return isNegative ? -num : num;
    }

    //#endregion

    //#endregion

    //#region SORT BY 
    sortBy(element) {
        var th = element.closest('th');
        // Sacamos el numero de columna
        var headers = th.parentNode.children; //HTMLCollection(8) --> th
        [...headers].forEach(f => {
            if (f != th) f.removeAttribute("sort")
        })

        var type = th.getAttribute('type')

        var orderBy = th.getAttribute("sort") || "desc";
        orderBy = orderBy === "desc" ? "asc" : "desc";
        var currentImg = th.getElementsByTagName('img')[0];

        th.setAttribute("sort", orderBy);

        [...headers].forEach(f => {
            // var img = f.getElementsByTagName('img')[0];
            var img = f.querySelectorAll('img.arrowUp, img.arrowRight, img.arrowDown')[0];
            if (img) {
                img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                if (img != currentImg) {
                    img.classList.add("arrowRight");
                } else {
                    if (orderBy === "asc") {
                        img.classList.add("arrowUp");
                    } else {
                        img.classList.add("arrowDown");
                    }
                }
            }
        })

        
        // Obtener el índice de la columna a ordenar
        var idx = [].slice.call(th.parentNode.children).indexOf(th)

        if(this.hasPagination()){
            // Si tiene paginación, ordenar desde otra funcion
            this.sortWithPagination(element);
            // Notificar al componente padre para que re-adjunte los callbacks de click tras el re-render
            this.table.dispatchEvent(new CustomEvent('tableSorted', { bubbles: true, composed: true }));
            return;
        }
        
        // Obtener los datos de la columna a ordenar
        var rows = Array.from(this.$tableRows).filter(row => !row.hasAttribute('notOrderable'));
        var columnData = rows.map(row => {

            // let cell = row.cells[idx];   
            let cell = this.getCellByHeaderIndex(row, idx);

            if (!cell) return "";

            let inputValue = cell.querySelector('input') ?.value.trim();
            let selectValue = cell.querySelector('select') ?.selectedOptions[0] ?.text.trim();
            let datePickerValue = cell.querySelector('date-picker') ?.getValue() ?.trim();
            let textAreaValue = cell.querySelector('text-area-component') ?.getValue() ?.trim();

            let value = cell.innerText.trim() || cell.textContent.trim() || inputValue || selectValue || datePickerValue || textAreaValue || "";
            return value;
        });

        // Verificar si todas las celdas están vacías
        var allEmpty = columnData.every(value => value === "");
        // Si todas las celdas están vacías, se cancela la ordenación
        if (allEmpty) {
            console.warn("🚫 La columna está vacía. Se cancela la ordenación.");
            return; // Detiene la ejecución de la función
        }

        if (type === "hour") {
            rows.sort((a, b) => {
                // Obtener el texto de la celda que contiene la hora
                let cellA = this.getCellByHeaderIndex(a, idx);
                let cellB = this.getCellByHeaderIndex(b, idx);

                let timeA = cellA ?.innerText.trim() || cellA ?.textContent.trim() || cellA ?.querySelector('input') ?.value.trim() || "";
                let timeB = cellB ?.innerText.trim() || cellB ?.textContent.trim() || cellB ?.querySelector('input') ?.value.trim() || "";

                // Convertir las horas a minutos totales para facilitar la comparación
                let minutesA = parseInt(timeA.split(":")[0]) * 60 + parseInt(timeA.split(":")[1]);
                let minutesB = parseInt(timeB.split(":")[0]) * 60 + parseInt(timeB.split(":")[1]);

                return orderBy === 'asc' ? minutesA - minutesB : minutesB - minutesA;
            });
        } else if (type === "date") {
            rows.sort((a, b) => {
                var fechaA = "";
                var fechaB = "";

                let cellA = this.getCellByHeaderIndex(a, idx);
                let cellB = this.getCellByHeaderIndex(b, idx);

                if (cellA ?.querySelector('date-picker')) {
                    fechaA = cellA.querySelector('date-picker').getValue();
                } else {
                    fechaA = (cellA ?.innerText.trim() || cellA ?.textContent.trim() ||
                        cellA ?.querySelector('input') ?.value ?.trim() || "");
                }

                if (cellB ?.querySelector('date-picker')) {
                    fechaB = cellB.querySelector('date-picker').getValue();
                } else {
                    fechaB = (cellB ?.innerText.trim() || cellB ?.textContent.trim() ||
                        cellB ?.querySelector('input') ?.value ?.trim() || "");
                }

                // Verificar si las fechas están vacías
                if (!fechaA) return orderBy == "asc" ? -1 : 1;
                if (!fechaB) return orderBy == "asc" ? 1 : -1;
                // Convertir las cadenas de fecha a objetos de fecha
                var dateA = convertirStringAFecha(fechaA);
                var dateB = convertirStringAFecha(fechaB);
                // Comparar las fechas y devolver el resultado
                return orderBy == "asc" ? dateA - dateB : dateB - dateA;
            });
        } else if (type === "multipleDate") {
            rows.sort((a, b) => {
                let getFecha = (row) => {
                    const cell = this.getCellByHeaderIndex(row, idx);
                    const multiple = cell ?.querySelector("date-picker-multiple");
                    if (!multiple) return "";

                    // Coger todos los <date-picker> hijos dentro del multiple
                    const pickers = multiple.querySelectorAll("date-picker");

                    // Buscar el índice de la columna th dentro de los headers visibles
                    const headers = Array.from(th.parentNode.children);

                    // Si es la primera columna multipleDate => usar primer picker
                    // Si es la segunda => usar segundo picker
                    // etc.
                    const pickerIndex = [...headers]
                        .filter(h => h.getAttribute("type") === "multipleDate")
                        .indexOf(th);

                    return pickers[pickerIndex] ?.getValue() || "";
                };

                let fechaA = getFecha(a);
                let fechaB = getFecha(b);

                if (!fechaA) return orderBy === "asc" ? -1 : 1;
                if (!fechaB) return orderBy === "asc" ? 1 : -1;

                const dateA = convertirStringAFecha(fechaA);
                const dateB = convertirStringAFecha(fechaB);

                return orderBy === "asc" ? dateA - dateB : dateB - dateA;
            });
        }else if (type === "numeric") {
            rows.sort((a, b) => {

                function getNumericValue(cell) {
                    let value = "";
                    const input = cell.querySelector('input');

                    if (input) {
                        value = input.value.trim();
                    } else {
                        value = cell.innerText.trim() || cell.textContent.trim();
                    }

                    // Detectar formato contable (123)
                    let isNegative = false;
                    if (/^\(.*\)$/.test(value)) {
                        isNegative = true;
                        value = value.replace(/[()]/g, '');
                    }

                    // Normalizar signo menos raro (–)
                    value = value.replace(/–/g, '-');
                    // Eliminar símbolos que no sean números, punto, coma o menos
                    value = value.replace(/[^0-9,.\-]/g, '');

                    // Cambiar coma por punto y eliminar espacios
                    value = value.replace(/,/g, '.').replace(/\s/g, '');

                    let number = parseFloat(value);

                    if (isNaN(number)) number = 0;

                    if (isNegative) number = -number;

                    return number;
                }

                const cellA = this.getCellByHeaderIndex(a, idx);
                const cellB = this.getCellByHeaderIndex(b, idx);

                const numA = getNumericValue(cellA);
                const numB = getNumericValue(cellB);

                return orderBy === "asc" ? numA - numB : numB - numA;
            });
        } else if (type === "numericoTexto") {
            function obtenerValorCategoria(categoria) {
                var match = categoria ?.match(/\d+/);
                return match ? parseInt(match[0], 10) : null; // Devuelve null si no hay número
            }

            // Función para ordenar las filas según las categorías
            rows.sort((a, b) => {
                let cellA = this.getCellByHeaderIndex(a, idx);
                let cellB = this.getCellByHeaderIndex(b, idx);

                var categoriaA = (cellA ?.innerText.trim() || cellA ?.textContent.trim() || cellA ?.querySelector('input') ?.value ?.trim()) || null;
                var categoriaB = (cellB ?.innerText.trim() || cellB ?.textContent.trim() || cellB ?.querySelector('input') ?.value ?.trim()) || null;

                var valorA = obtenerValorCategoria(categoriaA);
                var valorB = obtenerValorCategoria(categoriaB);

                if (valorA !== null && valorB !== null) {
                    // Ambos tienen número, ordenar numéricamente
                    return orderBy === "asc" ? valorA - valorB : valorB - valorA;
                } else if (valorA === null && valorB === null) {
                    // Ambos son null, ordenarlos por texto (alfabéticamente si tienen texto)
                    if (categoriaA && categoriaB) {
                        return orderBy === "asc" ? categoriaA.localeCompare(categoriaB) : categoriaB.localeCompare(categoriaA);
                    }
                    // Si ambos son realmente null, se mantienen en su lugar
                    return 0;
                } else {
                    // Uno es null y el otro no, mandar los null al final si es ascendente, al inicio si es descendente
                    return orderBy === "asc" ? (valorA === null ? 1 : -1) : (valorA === null ? -1 : 1);
                }
            });
        } else if (type === "percentOrText") {
            function parsePercentOrText(value) {
                value = value.trim();
                if (/^\d{1,3}%$/.test(value)) {
                    return {
                        type: 'number',
                        value: parseInt(value.replace('%', ''))
                    };
                }
                return {
                    type: 'text',
                    value: value
                };
            }
            rows.sort((a, b) => {
                const cellA = this.getCellByHeaderIndex(a, idx);
                const cellB = this.getCellByHeaderIndex(b, idx);
                const valA = parsePercentOrText(cellA ?.innerText.trim() || "");
                const valB = parsePercentOrText(cellB ?.innerText.trim() || "");

                if (valA.type === 'number' && valB.type === 'number') {
                    return orderBy === "asc" ? valA.value - valB.value : valB.value - valA.value;
                } else if (valA.type === 'number') {
                    return orderBy === "asc" ? -1 : 1;
                } else if (valB.type === 'number') {
                    return orderBy === "asc" ? 1 : -1;
                } else {
                    return orderBy === "asc" ? valA.value.localeCompare(valB.value) : valB.value.localeCompare(valA.value);
                }
            });
        } else if (type === "alfanumerico") {
            rows.sort((a, b) => {
                const regex = /^S-(\d+)-(\d+|DIS|SEM|FEST|[A-Z]+)(.*)$/;

                const getValue = (cell) => {
                    // Si hay input, usar el valor del input
                    const input = cell?.querySelector('input');
                    if (input && input.value) return input.value.trim();
                    return cell?.innerText.trim() || cell?.textContent.trim() || "";
                };

                const cellA = this.getCellByHeaderIndex(a, idx);
                const cellB = this.getCellByHeaderIndex(b, idx);

                const aValue = getValue(cellA);
                const bValue = getValue(cellB);

                const matchA = aValue.match(regex);
                const matchB = bValue.match(regex);

                // Si no hay match, comparar como string normal
                if (!matchA || !matchB) {
                    return orderBy === "asc" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
                }

                const [ , aYear, aType, aRest ] = matchA;
                const [ , bYear, bType, bRest ] = matchB;

                if (aYear !== bYear) return orderBy === "asc" ? aYear - bYear : bYear - aYear;
                if (aType !== bType) return orderBy === "asc" ? aType.localeCompare(bType) : bType.localeCompare(aType);
                return orderBy === "asc" ? (aRest || "").localeCompare(bRest || "") : (bRest || "").localeCompare(aRest || "");
            });
        } else if (type === "codeNumeric") {
            const codeRegex = /^(.+)-(\d+)$/;

            function parseCode(cell, idx, context) {
                const input = cell.querySelector('input');
                const raw = (cell.innerText.trim() || cell.textContent.trim() || (input ? input.value.trim() : '')).toUpperCase();
                const match = raw.match(codeRegex);
                if (match) {
                    return { prefix: match[1], num: parseInt(match[2], 10), raw };
                }
                return { prefix: raw, num: 0, raw };
            }

            rows.sort((a, b) => {
                const cellA = this.getCellByHeaderIndex(a, idx);
                const cellB = this.getCellByHeaderIndex(b, idx);
                const codeA = parseCode(cellA);
                const codeB = parseCode(cellB);

                // First compare prefix alphabetically
                const prefixCmp = codeA.prefix.localeCompare(codeB.prefix);
                if (prefixCmp !== 0) {
                    return orderBy === "asc" ? prefixCmp : -prefixCmp;
                }
                // Then compare numeric suffix
                return orderBy === "asc" ? codeA.num - codeB.num : codeB.num - codeA.num;
            });
        } else if (type === "bit") {
            // Son checkboxes marcados o no marcados
            rows.sort((a, b) => {
                let cellA = this.getCellByHeaderIndex(a, idx);
                let cellB = this.getCellByHeaderIndex(b, idx);

                let isCheckedA = cellA ?.querySelector('input[type="checkbox"]') ?.checked ? 1 : 0;
                let isCheckedB = cellB ?.querySelector('input[type="checkbox"]') ?.checked ? 1 : 0;

                return orderBy === "asc" ? isCheckedA - isCheckedB : isCheckedB - isCheckedA;
            });
        } else {
            rows.sort((a, b) => {
                let cellA = this.getCellByHeaderIndex(a, idx);
                let cellB = this.getCellByHeaderIndex(b, idx);

                var textA, textB;
                // Si es un text-area-component se obtiene el valor con el método getValue()
                if (cellA ?.querySelector('text-area-component') && cellB ?.querySelector('text-area-component')) {
                    textA = cellA.querySelector('text-area-component').getValue();
                    textB = cellB.querySelector('text-area-component').getValue();
                    // Si es un select se obtiene el texto seleccionado
                } else if (cellA ?.querySelector('select') && cellB ?.querySelector('select')) {
                    textA = cellA.querySelector('select').selectedOptions[0].text.trim().toUpperCase();
                    textB = cellB.querySelector('select').selectedOptions[0].text.trim().toUpperCase();
                    // Si es un input normal se obtiene el valor del input
                } else {
                    var inputA = cellA ?.querySelector('input');
                    var inputB = cellB ?.querySelector('input');
                    textA = (cellA ?.innerText.trim() || cellA ?.textContent.trim() || (inputA ? inputA.value.trim() : '')).toUpperCase();
                    textB = (cellB ?.innerText.trim() || cellB ?.textContent.trim() || (inputB ? inputB.value.trim() : '')).toUpperCase();
                }

                return orderBy === "asc" ? textA.localeCompare(textB) : textB.localeCompare(textA);
            });
        }

        var tableBody = this.$tableBody;
        const firstNotOrderableRow = Array.from(tableBody.children).find(tr => tr.hasAttribute('notOrderable'));
        [].slice.call(rows).forEach(function (val) {
        
            // Copiar los valores actuales de los elementos de entrada
            const inputs = val.querySelectorAll('input, select, date-picker, text-area-component');
            const values = Array.from(inputs).map(input => {
                if (input.tagName === 'SELECT') {
                    return input.selectedIndex;
                } else if (input.tagName === 'DATE-PICKER') {
                    return input.getValue();
                } else if (input.tagName === 'TEXT-AREA-COMPONENT') {
                    return input.getValue();
                } else if (input.type === 'checkbox') {
                    return input.checked; // ✅ guardar estado del checkbox
                } else {
                    return input.value;
                }
            });
        
            // Mover la fila
            if (firstNotOrderableRow) {
                tableBody.insertBefore(val, firstNotOrderableRow);
            } else {
                tableBody.appendChild(val);
            }
        
            // Restaurar los valores de los elementos de entrada
            inputs.forEach((input, index) => {
                if (input.tagName === 'SELECT') {
                    input.selectedIndex = values[index];
                } else if (input.tagName === 'DATE-PICKER') {
                    input.setValueWithOutEmit(values[index]);
                } else if (input.tagName === 'TEXT-AREA-COMPONENT') {
                    input.setValue(values[index]);
                } else if (input.type === 'checkbox') {
                    input.checked = values[index]; // ✅ restaurar correctamente el check
                } else {
                    input.value = values[index];
                }
            });
        
        });
        // Reconstruir caché de índices de filas
        this._buildRowIndexCache();

        //Actualizar índice de fila seleccionada:
        var selectedRow = this.$selectedRow;
        if (selectedRow != null) {
            // Índice real de fila actualmente seleccionada
            var newRowIndex = this._getRowIndex(selectedRow);

            // Índice en el atributo de la tabla
            var selectedRowIndex = parseInt(this.table.getAttribute("selected-row"));

            // Si hay un cambio como consecuencia de la ordenación actualizo el índice en la tabla
            this.table.setAttribute("selected-row", newRowIndex);
        }

        // Actualizar filas seleccionadas
        if (this.selectedRows.size > 0) {
            const newSelectedRows = new Set();
            this.$selectedRowElements.forEach(row => {
                if (row) {
                    const newIndex = this._getRowIndex(row);
                    if (newIndex !== -1) {
                        newSelectedRows.add(newIndex);
                    }
                }
            });
            this.selectedRows = newSelectedRows;
        }
    }

    resetSortFilter() {
        // Cogemos el th que teng el atributo defaultSort
        var defaultSortedTh = Array.from(this.$tableHeaders).find(node => node.hasAttribute('defaultSort'));

        // Si no existe un th con defualtSort, ponemos todos hacia la derecha, y quitamos atributo sort
        if (!defaultSortedTh) {
            [...this.$tableHeaders].forEach(f => {
                var img = f.querySelectorAll('img.arrowUp, img.arrowDown, img.arrowRight')[0];
                if (img) {
                    img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                    img.classList.add("arrowRight");
                }
                f.removeAttribute("sort");
            });
        } else {
            // Si existe, miramos si es asc o desc
            var sortAttribute = defaultSortedTh.getAttribute("defaultSort");
            // Si es asc
            if (sortAttribute === "asc") {
                // Ponemos todas las flechas hacia la derecha y eliminamos el atributo 'sort' de todos los encabezados
                [...this.$tableHeaders].forEach(f => {
                    var img = f.querySelectorAll('img.arrowUp, img.arrowDown, img.arrowRight')[0];
                    if (img) {
                        img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                        img.classList.add("arrowRight");
                    }
                    f.removeAttribute("sort");
                });
                // Ponemos la flecha hacia arriba en el th por defecto
                var img = defaultSortedTh.getElementsByTagName('img')[0];
                if (img) {
                    img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                    img.classList.add("arrowUp");
                    defaultSortedTh.setAttribute("sort", "asc");
                }
            } else if (sortAttribute === "desc") {
                // Ponemos todas las flechas hacia la derecha y eliminamos el atributo 'sort' de todos los encabezados
                [...this.$tableHeaders].forEach(f => {
                    var img = f.querySelectorAll('img.arrowUp, img.arrowDown, img.arrowRight')[0];
                    if (img) {
                        img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                        img.classList.add("arrowRight");
                    }
                    f.removeAttribute("sort");
                });
                // Ponemos la flecha hacia abajo en el th por defecto
                var img = defaultSortedTh.getElementsByTagName('img')[0];
                if (img) {
                    img.classList.remove(...["arrowUp", "arrowDown", "arrowRight"]);
                    img.classList.add("arrowDown");
                    defaultSortedTh.setAttribute("sort", "desc");
                }
            }
        }

    }

    showStatusMessage(message) {
        var row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: this.$tableHeaders.length,
            mensaje: message
        });

        var template = document.createElement('template');
        template.innerHTML = row;
        var tr = template.content.cloneNode(true);
        this.$tableBody.appendChild(tr);
    }

    getFilterTextFromCell(td) {
        let values = [];

        // Intentamos obtener el valor de un elemento <select>
        const select = td.querySelector('select');
        if (select) {
            const selText = select.selectedOptions[0] ?.text;
            if (selText) {
                values.push(selText);
            }
        }

        // Intentamos obtener el valor de un elemento <input> de tipo texto
        const input = td.querySelector('input[type="text"]');
        if (input && input.value) {
            values.push(input.value);
        }

        // Intentamos obtener el valor de un elemento <input> de tipo número
        const inputNumber = td.querySelector('input[type="number"]');
        if (inputNumber && inputNumber.value) {
            values.push(inputNumber.value);
        }

        // Intentamos obtener el valor de un elemento <input> de tipo fecha
        const textArea = td.querySelector('text-area-component');
        if (textArea && typeof textArea.getValue === 'function') {
            values.push(textArea.getValue());
        }

        // Si no hay nada, intentamos obtener el texto directamente
        if (!select && !input && !inputNumber && !textArea) {
            const text = (td.textContent || "").trim();
            if (text) {
                values.push(text);
            }
        }

        return values.join(" ").toUpperCase();
    }

    filterBy(filter, element) {

        let rows2Show = [];
        let rows2Hide = [];

        [...this.$tableRows].forEach(tr => {
            if (tr.classList.contains('statusRow')) {
                return;
            }

            // Obtener los índices de las columnas donde el <th> NO tiene el atributo 'filter'
            let allowedIndexes = [...this.$tableHeaders]
                .map((th, index) => th.hasAttribute('filter') ? -1 : index) // Si tiene "filter", lo marcamos como -1
                .filter(index => index !== -1); // Eliminamos los -1

            let match = false;
            let cells = tr.getElementsByTagName("td");

            [...cells].forEach((td, index) => {
                if (match) return;

                // Si la columna NO está en los índices permitidos, la ignoramos
                if (!allowedIndexes.includes(index)) return;
                let txtValue = this.getFilterTextFromCell(td);
                if (txtValue.indexOf(filter.toUpperCase()) > -1) {
                    match = true;
                }
            });

            if (match) {
                //Si la celda se tiene que mostrar y está oculta se guarda para mostrar
                if (tr.classList.contains('d-none')) {
                    rows2Show.push(tr);
                }
            } else {
                //Si la celda no se tiene que mostrar y está visible se guarda para ocultar
                if (!tr.classList.contains('d-none')) {
                    rows2Hide.push(tr);
                }
            }
        });

        //Mostrar filas
        for (let i = 0; i < rows2Show.length; i++) {
            rows2Show[i].classList.remove('d-none');
        }

        //Ocultar filas
        for (let i = 0; i < rows2Hide.length; i++) {
            rows2Hide[i].classList.add('d-none');
        }

        this.globalFilter = filter;

        this.filterByColumn(null, null, true); // Aplicar filtro por columna sin actualizar los filtros de columna (porque el que ha cambiado es el global)
    }

   #getSearchFiltersColumnIndex(trSearchFilters, rootElement, clearFiltersButton) {

        let values = [];

        const ths = trSearchFilters.children; // Obtener todos los th de la fila de filtros
        const thCount = trSearchFilters.children.length; // Contar el número de th en la fila de filtros

        const slotMap = Array.from(ths)
            .map((th, index) => {
                const slot = th.querySelector('slot');
                const slotName = slot ? (th.getAttribute('slot') || slot.name) : null;
                return [slotName, index]; // Par [slotName, index]
            })
            .filter(([slotName]) => slotName !== null) // Filtrar elementos sin slot
            .sort((a, b) => a[1] - b[1]) // Ordenar por el índice
            .reduce((acc, [slotName, index]) => {
                acc[slotName] = index;
                return acc;
            }, {});

        const slotName = rootElement.slot || rootElement.getAttribute('slot');
        const columnIndex = slotMap[slotName];

        for (let i = 0; i < thCount; i++) {
            let searchTh = $(trSearchFilters).find(`th:eq(${i})`);
            let slot = searchTh.get(0).querySelector('slot');
            if (slot) {
                let searchFilter = slot.assignedElements()[0];
                if (searchFilter) {
                    values.push(searchFilter.getInputValue());
                }
            }
        }

        // Si values es vacio significa que no hay filtros activos, si tiene valores significa que hay filtros activos
        if (values.every(value => value === "")) {
            clearFiltersButton.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
        } else {
            clearFiltersButton.classList.remove('clearVisibility'); // Mostrar el botón de limpiar filtros
        }
        return columnIndex;

    }

    filterByColumn(columnIndex, filterValue, nothingToDo = false) {
        if(!nothingToDo) {
            // Añadir o actualizar el filtro para la columna especificada
            if (filterValue && filterValue.trim() !== '') {
                this.columnFilters[columnIndex] = filterValue.trim().toUpperCase();
            } else {
                delete this.columnFilters[columnIndex];
            }
        }

        let rows2Show = [];
        let rows2Hide = [];

        let rowsToFilter = null;

        // Si GLOBALFILTER tiene valor, se filtra primero por el filtro global y luego se aplica el filtro por columna solo a las filas que han pasado el filtro global
        if (this.globalFilter && this.globalFilter !== '') {
            rowsToFilter = [...this.$tableRows].filter(tr => {
                if (tr.classList.contains('statusRow')) return false;
                const cells = tr.getElementsByTagName("td");
                return [...cells].some(td => {
                    const cellText = this.getFilterTextFromCell(td);
                    return cellText.indexOf(this.globalFilter.toUpperCase()) > -1;
                });
            });
        } else {
            // Si no hay filtro global, usar todas las filas
            rowsToFilter = [...this.$tableRows];
        }

        // Recorrer todas las filas de la tabla en cada columna coge los matchs por orden
        [...rowsToFilter].forEach(tr => {
            if (tr.classList.contains('statusRow')) return;

            let matchesAll = true;
            const cells = tr.getElementsByTagName("td");

            for (const colIdx in this.columnFilters) {
                if (colIdx >= cells.length) continue;

                const cellText = this.getFilterTextFromCell(cells[colIdx]);
                if (cellText.indexOf(this.columnFilters[colIdx]) === -1) {
                    matchesAll = false;
                    break;
                }
            }

            if (matchesAll) {
                if (tr.classList.contains('d-none')) {
                    rows2Show.push(tr);
                }
            } else {
                if (!tr.classList.contains('d-none')) {
                    rows2Hide.push(tr);
                }
            }
        });

        rows2Show.forEach(row => row.classList.remove('d-none'));
        rows2Hide.forEach(row => row.classList.add('d-none'));
        this.updateStatusRowVisibility();
    }


    async filterByColumnWithPagination(trSearchFilters, rootElement, clearFiltersButton, nothingToDo) {
        // Comprobar si hay search filter multiples (trSearchFilters) y si tiene columnas de filtro (th con slot de search filter)
        if(trSearchFilters && trSearchFilters.children.length !== 0) {
            // Coger el índice de la columna del filtro que ha cambiado
            let columnIndex = this.#getSearchFiltersColumnIndex(trSearchFilters, rootElement, clearFiltersButton);
            // Coger el valor del filtro que ha cambiado
            let filterValue = rootElement.getInputValue();
                
            // Coger la key de la columna a filtrar a partir del índice de la columna
            let columnKey = this.columns[columnIndex] ?.key;

            // Insertamos en columnFilters el filtro nuevo o actualizado con su key de columna correspondiente
            if(!nothingToDo) {
                if (filterValue && filterValue.trim() !== '') {
                    this.columnFilters[columnKey] = filterValue.trim().toUpperCase();
                } else {
                    delete this.columnFilters[columnKey];
                }
            }

        }

        this._applyAllFilters();

        // Reiniciar a la primera página al aplicar un filtro nuevo
        this.currentPage = 1;
        // Aplicar el orden actual si existe
        const order = this.getCurrentOrderColumn();
        if (order) {
            const th = this.$tableHeaders[order.columnIndex];
            const type = th.getAttribute('type');
            this.sortWithPagination(order.columnIndex, order.sortOrder, type);
        } 
    }


    filterMultiple(trSearchFilters, rootElement, clearFiltersButton) {

        let searchValue = rootElement.getInputValue();

        let columIndex = this.#getSearchFiltersColumnIndex(trSearchFilters, rootElement, clearFiltersButton);

        if (columIndex == null) return;

        // Si tiene paginacion, el filtrado se hace desde otra función para mantener la paginación
        if(this.hasPagination()){
            this.filterByColumnWithPagination(trSearchFilters, rootElement, clearFiltersButton);
            return;
        } else {
            this.filterByColumn(columIndex, searchValue, false);
        }
    }

    clearSearchFilterMultiple(trSearchFilters, clearButton) {
        clearButton.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
        const thCount = trSearchFilters.children.length; // Contar el número de th en la fila de filtros

        // Limpiar los inputs de cada searchFilter
        for (let i = 0; i < thCount; i++) {
            let searchTh = $(trSearchFilters).find(`th:eq(${i})`);
            let slot = searchTh.get(0).querySelector('slot');
            if (slot) {
                let searchFilter = slot.assignedElements()[0];
                if (searchFilter) {
                    searchFilter.clearSearchs(); // Limpiar el input del searchFilter
                }
            }
        }

      
        if(this.hasPagination()){
            this.clearSearchMultiplePagination();
        } else {

            // La fila StatusRow se oculta
                if(this.$statusRow){
                    this.$statusRow.classList.add('d-none');
                }

            // Si globalFilter tiene valor, se vuelve a aplicar el filtro global para mostrar solo las filas que coincidan con el filtro global
            let rowsToFilter = null;
            // Si GLOBALFILTER tiene valor, se filtra primero por el filtro global y luego se aplica el filtro por columna solo a las filas que han pasado el filtro global
            if (this.globalFilter && this.globalFilter !== '') {
                rowsToFilter = [...this.$tableRows].filter(tr => {
                    if (tr.classList.contains('statusRow')) return false;
                    const cells = tr.getElementsByTagName("td");
                    return [...cells].some(td => {
                        const cellText = this.getFilterTextFromCell(td);
                        return cellText.indexOf(this.globalFilter.toUpperCase()) > -1;
                    });
                });

                // Mostrar solo las filas que coincidan con el filtro global
                rowsToFilter.forEach(tr => tr.classList.remove('d-none'));
                
            } else {
                this.clearColumnFilters(); // Limpiar los filtros de la tabla
            }

 
        }
    }

    clearSearchMultiplePagination(){
        this.columnFilters = {};
        this._applyAllFilters();
        this.currentPage = 1;
        // Aplicar el orden actual si existe
        const order = this.getCurrentOrderColumn();
        if (order) {
            const th = this.$tableHeaders[order.columnIndex];
            const type = th.getAttribute('type');
            this.sortWithPagination(order.columnIndex, order.sortOrder, type);
        }
    }


    updateStatusRowVisibility() {
        var statusRow = this.$statusRow;
        if (this.$numRowsDataVisibles == 0) {

            if (statusRow == null) {
                var row = defaultTemplate.statusTemplateRow.stringFormat({
                    numeroColumnas: this.$tableHeaders.length,
                    mensaje: "No se han encontrado coincidencias"
                });

                var template = document.createElement('template');
                template.innerHTML = row;
                var tr = template.content.cloneNode(true);
                this.$tableBody.appendChild(tr);
            } else {
                statusRow.classList.remove('d-none');
            }
        } else if (statusRow != null) {
            statusRow.classList.add('d-none');
        }
    }

    getTotalPages() {
        return this.totalPages;
    }

    getRowsVisiblesCount() {
        return this.$numRowsDataVisibles;
    }

    getCurrentOrderColumn() {
        // Devuelve el numero de columna que tiene el atributo sort y como valor asc o desc
        let sortedTh = Array.from(this.$tableHeaders).find(th => th.hasAttribute('sort'));
        if (!sortedTh) return null;
        let sortValue = sortedTh.getAttribute('sort');
        let columnIndex = Array.from(this.$tableHeaders).indexOf(sortedTh);
        return {
            columnIndex: columnIndex,
            sortOrder: sortValue
        };
    }

    getDataFromTable() {
        return this.#getDataFromRows(this.$tableRows);
    }

    getDataFromTableVisibleAndNotVisible() {
        return this.#getDataFromRowsVisibleAndNotVisible(this.$tableRows, true);
    }

    getAllData() {
        return this._filtered;
    }

    getAllDataFormatted() {
        if (!this.columns || this.columns.length === 0) return this._filtered;

        return this._filtered.map(row => {
            const formatted = {};
            this.columns.forEach(col => {
                if (col.key && col.label) {
                    formatted[col.label] = this._normalizeCellValue(row[col.key]);
                }
            });

            return formatted;
        });
    }

    getFilterTextFromCell(td) {
        let values = [];

        // Intentamos obtener el valor de un elemento <select>
        const select = td.querySelector('select');
        if (select) {
            const selText = select.selectedOptions[0] ?.text;
            if (selText) {
                values.push(selText);
            }
        }

        // Intentamos obtener el valor de un elemento <input> de tipo texto
        const input = td.querySelector('input[type="text"]');
        if (input && input.value) {
            values.push(input.value);
        }

        // Intentamos obtener el valor de un elemento <input> de tipo número
        const inputNumber = td.querySelector('input[type="number"]');
        if (inputNumber && inputNumber.value) {
            values.push(inputNumber.value);
        }

        // Intentamos obtener el valor de un elemento <input> de tipo fecha
        const textArea = td.querySelector('text-area-component');
        if (textArea && typeof textArea.getValue === 'function') {
            values.push(textArea.getValue());
        }

        // Si no hay nada, intentamos obtener el texto directamente
        if (!select && !input && !inputNumber && !textArea) {
            const text = (td.textContent || "").trim();
            if (text) {
                values.push(text);
            }
        }

        return values.join(" ").toUpperCase();
    }


  

    clearColumnFilters() {
        // Limpiar los filtros de columna
        this.columnFilters = {};
        // Mostrar todas las filas de la tabla
        [...this.$tableRows].forEach(tr => {
            if (tr.classList.contains('statusRow')) return;
            tr.classList.remove('d-none');
        });
        // Actualizar la visibilidad de la fila de estado
        this.updateStatusRowVisibility();
    }

    getDataVisibleFromTable() {
        var visibleRows = this.$tableBody.querySelectorAll('tr:not(.d-none):not(.statusRow)');
        return this.#getDataFromRows(visibleRows);
    }

    getDataHeadersAndAttributesList() {
        let names = [];

        [...this.$tableHeaders].forEach(th => {
            names.push(th.textContent.trim());
        });

        //Los atributos se obtienen después de las columnas porque puede haber tablas sin atributos
        const attributes = new Set();
        [...this.$tableRows].forEach(fila => {
            Array.from(fila.attributes).forEach(attr => {
                attributes.add(attr.name);
            });
        });

        names.push(...attributes);

        return names;
    }

    disableTableBodyClick() {
        this.$tableBody.classList.add('clickDisabledTable');
        this.$tableBody.setAttribute('data-click-disabled', 'true');
    }

    enableTableBodyClick() {
        this.$tableBody.classList.remove('clickDisabledTable');
        this.$tableBody.removeAttribute('data-click-disabled');
    }

    disabledSort() {
        this.$tableHeaders.forEach(th => {
            th.setAttribute('data-sort-disabled', 'true');
            th.classList.add('sortDisabledTable');
        });
    }

    enableSort() {
        this.$tableHeaders.forEach(th => {
            th.removeAttribute('data-sort-disabled');
            th.classList.remove('sortDisabledTable');
        });
    }

    setToolTip() {
        const rows = this.$tableRows;

        [...rows].forEach(row => {
            // Recorre las celdas de la fila
            Array.from(row.cells).forEach(cell => {

                // Si la celda es tipo input time, no poner tooltip
                if (cell.querySelector('input[type="time"]')) return;
                if (cell.querySelector('button')) return;

                // Si la celda tiene el atributo data-tooltip
                if (cell.hasAttribute('data-tooltip')) {
                    const value = cell.getAttribute('data-tooltipInfo');
                    tippy(cell, {
                        flip: true,
                        theme: 'custom-tooltip',
                        content: value,
                        placement: 'auto',
                        trigger: 'mouseenter',
                        maxWidth: '650px',
                    });
                } else if (this._isTextTruncated(cell)) {
                    // Celdas truncadas (ellipsis)
                    const value = cell.textContent || cell.innerText;
                    tippy(cell, {
                        flip: true,
                        theme: 'custom-tooltip',
                        content: value,
                        placement: 'auto',
                        trigger: 'mouseenter',
                        maxWidth: '650px',
                    });
                }
            });
        });
    }

    _isTextTruncated(el) {
        return el.offsetWidth < el.scrollWidth &&
            getComputedStyle(el).whiteSpace === 'nowrap' &&
            getComputedStyle(el).overflow === 'hidden' &&
            getComputedStyle(el).textOverflow === 'ellipsis';
    }

    #getDataFromRows(rows) {
        const cabecera = this.$tableHeaders;
    
        // Crear un array para almacenar el resultado
        let listadoDeDatos = [];
    
        // Recorrer las filas del cuerpo de la tabla
        rows.forEach((fila) => {
            let filaData = {}; // Este será el diccionario para la fila actual
    
            // Recorrer las celdas de la fila
            const celdas = fila.querySelectorAll('td');
            let headerIndex = 0; // Índice actual en los headers
    
            celdas.forEach((celda) => {
                // Obtener el colspan de la celda (por defecto 1)
                const colspan = parseInt(celda.getAttribute('colspan')) || 1;
    
                // Verificar que hay cabecera disponible
                if (headerIndex >= cabecera.length) {
                    return; // Saltar si nos pasamos de las cabeceras disponibles
                }
    
                const columna = cabecera[headerIndex].textContent.trim();
    
                // Verificar si la celda contiene imágenes y omitirla si es así
                if (celda.querySelector('img')) {
                    headerIndex += colspan; // Avanzar según el colspan
                    return; // Saltar esta celda si contiene una imagen
                }
    
                let content;
    
                // Extraer el contenido según el tipo de elemento
                if (celda.querySelector('select')) {
                    content = celda.querySelector('select').selectedOptions[0]?.text.trim() || "";
                } else if (celda.querySelector('input[type="checkbox"]')) {
                    content = celda.querySelector('input[type="checkbox"]').checked ? "true" : "false";
                } else if (celda.querySelector('date-picker-multiple')) {
                    const desde = celda.querySelector('date-picker-multiple').getFromValue() || "";
                    const hasta = celda.querySelector('date-picker-multiple').getToValue() || "";
                    content = {
                        desde,
                        hasta
                    };
                } else if (celda.querySelector('date-picker')) {
                    content = celda.querySelector('date-picker').getValue() || "";
                } else if (celda.querySelector('text-area-component')) {
                    content = celda.querySelector('text-area-component').getValue() || "";
                } else if (celda.querySelector('my-select-filter')) {
                    content = celda.querySelector('my-select-filter').getText() || "";
                } else {
                    content = (celda.innerText.trim() || celda.textContent.trim() || celda.querySelector('input')?.value || "").trim();
                }
    
                // Asignar el valor solo a la primera columna del colspan
                filaData[columna] = content;
    
                // Si el colspan es mayor que 1, rellenar las columnas siguientes con vacío o null
                for (let i = 1; i < colspan && (headerIndex + i) < cabecera.length; i++) {
                    const siguienteColumna = cabecera[headerIndex + i].textContent.trim();
                    filaData[siguienteColumna] = ""; // O null según preferencia
                }
    
                // Avanzar el índice según el colspan
                headerIndex += colspan;
            });
    
            // Obtener todos los nombres de los atributos del elemento
            const atributos = fila.getAttributeNames();
            atributos.forEach(attr => {
                filaData[attr] = fila.getAttribute(attr);
            });
    
            // Añadir el diccionario (filaData) al array
            listadoDeDatos.push(filaData);
        });
    
        return listadoDeDatos;
    }

    // #endregion

    //#region getDataFromRowsVisibleAndNotVisible
    #getDataFromRowsVisibleAndNotVisible(rows, includeHidden) {
        const cabecera = Array.from(this.table.getElementsByTagName('th')).filter(th => {
            const tr = th.closest('tr');
            return tr && !tr.hasAttribute('data-NotGetHeaders');
        });
    
        // Crear un array para almacenar el resultado
        let listadoDeDatos = [];

        // Recorrer las filas del cuerpo de la tabla
        rows.forEach((fila) => {
            let filaData = {}; // Este será el diccionario para la fila actual
            // Recorrer las celdas de la fila
            const celdas = fila.querySelectorAll('td');
            let headerIndex = 0; // Índice actual en los headers
            celdas.forEach((celda) => {
                // Obtener el colspan de la celda (por defecto 1)
                const colspan = parseInt(celda.getAttribute('colspan')) || 1;
                // Verificar que hay cabecera disponible
                if (headerIndex >= cabecera.length) {
                    return; // Saltar si nos pasamos de las cabeceras disponibles
                }
                const columna = cabecera[headerIndex].textContent.trim();
                // Verificar si la celda contiene imágenes y omitirla si es así
                if (celda.querySelector('img')) {
                    headerIndex += colspan; // Avanzar según el colspan
                    return; // Saltar esta celda si contiene una imagen
                }
                let content;
                // Extraer el contenido según el tipo de elemento
                if (celda.querySelector('select')) {
                    content = celda.querySelector('select').selectedOptions[0]?.text.trim() || "";
                } else if (celda.querySelector('input[type="checkbox"]')) {
                    content = celda.querySelector('input[type="checkbox"]').checked ? "true" : "false";
                } else if (celda.querySelector('date-picker-multiple')) {
                    const desde = celda.querySelector('date-picker-multiple').getFromValue() || "";
                    const hasta = celda.querySelector('date-picker-multiple').getToValue() || "";
                    content = {
                        desde,
                        hasta
                    };
                } else if (celda.querySelector('date-picker')) {
                    content = celda.querySelector('date-picker').getValue() || "";
                } else if (celda.querySelector('text-area-component')) {
                    content = celda.querySelector('text-area-component').getValue() || "";
                }
                else if (celda.querySelector('my-select-filter')) {
                    content = celda.querySelector('my-select-filter').getText() || "";
                }
                else {
                    content = (celda.innerText.trim() || celda.textContent.trim() || celda.querySelector('input')?.value || "").trim();
                }
                // Asignar el valor solo a la primera columna del colspan
                filaData[columna] = content;
                // Si el colspan es mayor que 1, rellenar las columnas siguientes con vacío o null
                for (let i = 1; i < colspan && (headerIndex + i) < cabecera.length; i++) {
                    const siguienteColumna = cabecera[headerIndex + i].textContent.trim();
                    filaData[siguienteColumna] = ""; // O null según preferencia
                }
                // Avanzar el índice según el colspan
                headerIndex += colspan;
            });
            // Obtener todos los nombres de los atributos del elemento
            const atributos = fila.getAttributeNames();
            atributos.forEach(attr => {
                filaData[attr] = fila.getAttribute(attr);
            });
            // Añadir el diccionario (filaData) al array
            listadoDeDatos.push(filaData);
        }
        );
    
        return listadoDeDatos;
    }
}