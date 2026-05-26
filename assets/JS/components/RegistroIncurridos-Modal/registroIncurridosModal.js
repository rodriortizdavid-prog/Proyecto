import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './registroIncurridosModalTemplate.js?v=20260220_1';
import {
    RegistroIncurridosModalData
} from './registroIncurridosModalData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Pagination
} from '../Pagination/pagination.js?v=20260220_1';

export class RegistroIncurridosModal extends HTMLElementBase {
    dataManager = new RegistroIncurridosModalData();
    loadHistorias = true;
    selectedHistory = null;
    tarjetasJira = [];
    tarjetasGadget = [];
    tarjetasOtros = []
    tarjetasJiraNonFound = [];
    tarjetasNonFoundToShow = [];
    actualPage = null;
    _selectedItems = [];
    _selectedItemsCache = [];
    _selectedJiraItems = [];

    /**
     *@type {DatePickerMultiple}
     */
    get $datePickerMultiple() {
        return this.shadowRoot.querySelector('slot[name="datePickerMultipleComponent"]').assignedElements()[0];
    }

    get $modalOverlay() {
        return this.shadowRoot.getElementById("modalOverlay")
    }

    /** @type {Pagination} */
    get $paginationComponent() {
        const slot = this.shadowRoot?.querySelector('slot[name="paginationComponent"]');
        if (!(slot instanceof HTMLSlotElement)) return null;
        const [pagination] = slot.assignedElements({ flatten: true });
        return pagination ?? null;
    }

    /** @type {SearchFilter} */
    get $searchFilterComponent() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    /*** @type {MySelect} */
    get $selectComponent() {
        return this.shadowRoot.querySelector('slot[name="selectComponent"]') ?.assignedElements()[0];
    }

    /** @type {ChoiceDynamic | null} */
    get $choiceDynamic() {
        // Valida que el slot exista antes de acceder a sus elementos asignados.
        const choiceSlot = this.shadowRoot ?.querySelector('slot[name="choiceComponent"]');
        if (!(choiceSlot instanceof HTMLSlotElement)) return null;

        const [choiceElement] = choiceSlot.assignedElements({
            flatten: true
        });
        return /** @type {ChoiceDynamic | null} */ (choiceElement ?? null);
    }

    get modalFooter() {
        return this.shadowRoot.getElementById("modalFooter");
    }

    get $tbody() {
        return this.shadowRoot.getElementById("tbodyTarjetas");
    }

    get table() {
        return this.shadowRoot.getElementById("tablaTarjetas");
    }

    get acceptBtn() {
        return this.shadowRoot.getElementById("acceptBtn");
    }

    get closeBtn() {
        return this.shadowRoot.getElementById("closeBtn");
    }

    get btnBuscar() {
        return this.shadowRoot.getElementById("btnBuscar");
    }

    get $trSearchFilters() {
        return this.shadowRoot.getElementById("trSearchFilters");
    }

    get $clearSearchs() {
        return this.shadowRoot.getElementById("clearSearchs");
    }

    get btnSelectAll() {
        return this.shadowRoot.getElementById("selectAllCheckbox");
    }

    get loadingOverlay() {
        return this.shadowRoot.getElementById("loadingOverlay");
    }

    get clearSelectionBtn() {
        return this.shadowRoot.getElementById("clearSelectionBtn");
    }

    get tableSection() {
        return this.shadowRoot.getElementById("tableSection");
    }

    get choiceSection() {
        return this.shadowRoot.getElementById("choiceSection");
    }

    get exclamationIcon() {
        return this.shadowRoot.getElementById("exclamationIcon");
    }

    get type() {
        return this.dataset.type;
    }

    get userProject() {
        return this.dataset.userProject
    }


    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();

    }

    //#region connectedCallback
    async connectedCallback() {
        this.addEventListener("prev-page", this.handlePrevPage.bind(this));
        this.addEventListener("next-page", this.handleNextPage.bind(this));
        this.addEventListener("first-page", this.handleFirstPage.bind(this));
        this.addEventListener("last-page", this.handleLastPage.bind(this));
        this.addEventListener("cambioVista", this.handleCambioVista.bind(this));
        this.addEventListener("search-filter-keyup", this.handleSearchFilterKeyup.bind(this));
        this.addEventListener("date-picker-multiple-input", this.handleDatePickerMultipleInput.bind(this));
        this.addEventListener('tableSorted', this.handleTableSorted.bind(this));

        if (this.type === 'consultaGS') {
            this.addEventListener("item-removed", this._handleItemRemoved.bind(this));
            this.clearSelectionBtn.addEventListener("click",this._clearSelectionBtnClickHandler.bind(this));
            this.addEventListener('all-cleared', this._handleChoiceAllCleared.bind(this));
        }
    }

    disconnectedCallback() {

    }
    //#endregion

    async handleSelectedNotFound(event) {
        const founded = event.detail; // Array de IDs seleccionados

        if (founded) {
            this.acceptBtn.classList.add("acceptBTNDisabled");
        }
    }

    //#region handleDatePickerMultipleInput
    async handleDatePickerMultipleInput(event) {

        let dataDetail = event.detail;
        if (dataDetail.error) {
            this.btnBuscar.disabled = true;
            return;
        } else {
            this.btnBuscar.disabled = false;
        }

    }
    //#endregion

    //#region handleTableSorted
    async handleTableSorted(event) {
        if(this.type !== "consultaGS") {
            // Eliminar columnToRemoves si no estamos en consultaGS, para evitar que se acumulen al cambiar de vista varias veces
            this.removecolumnToRemoves();
        }
        // Re-adjuntar los callbacks de click/selección tras el re-render del sort
        if (this.tableManager.pagination) {
            await this.updateTableAndPagination();
        }
    }

    //#region handleCambioVista
    async handleCambioVista(event) {
        const vista = event.detail.data;
        this._statusSearchFilters(true);

        const selectedData = this.getSelectedData();
           
            selectedData.forEach(item => {        
                const id = item.id;
                if (!this._selectedItems.includes(id)) {
                    this._selectedItems.push(id);
                }
            });
            
        // Verifica que $trSearchFilters exista antes de limpiar filtros
        if (this.$trSearchFilters) {
            this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
        }

        const map = {
            "Jira": "jira",
            "Gadget": "gadget",
            "Otras": "otros"
        };

        this.actualPage = vista;
        this.setView(map[vista]);

        const dataMap = {
            "jira": this.tarjetasJira,
            "gadget": this.tarjetasGadget,
            "otros": this.tarjetasOtros
        };

        const data = dataMap[map[vista]];
        await this.renderData(data);
        this.tableManager.goToPage(1);

        this._statusSearchFilters(false);

        if (this._selectedItems.length > 0) {
            this.$choiceDynamic.addItemsBatch(this._selectedItems);
            this.tableManager.$tableRows.forEach(row => {
            if (this._selectedItems.includes(this.getRowData(row).id)) {
                this.tableManager.selectMultiRow(row);
            }
            });

            if(this.type === "consultaGS") {
                this.updateSelectionUI();
            }
        }
        
        if(this.type === "consultaGS") {
            this.updateSelectionUI && this.updateSelectionUI();
        }

    }
    //#endregion


    //#region SEARCH FILTER KEYUP
    handleSearchFilterKeyup(event) {
        // Comprobar la pagina
        // Estas paginas no tienen paginacion, por lo que tienen otras funciones de filtrado
        if (this.actualPage === "Gadget" || this.actualPage === "Otras" || this.actualPage === "PeticionesFacturablesGadget") {
            // Comprobar si se esta filtrando por el unico, o por los multiples (CABECERAS)
            if (event.target.dataset.globalfilter === 'true') {
                // Filtrado global, por el input general
                let filterTerm = event.detail;
                this.tableManager.filterBy(filterTerm, 0);
            } else {
                // Filtrado por cabeceras, se filtra con la funcion de filtro multiple que comprueba cada input
                this._receiveSearchFilterEvent(event);
            }
        } else if (this.actualPage === "Jira") {
            // Comprobar si se esta filtrando por el unico, o por los multiples (CABECERAS)
            if (event.target.dataset.globalfilter === 'true') {
                let filterTerm = event.detail;
                // Filtrado global, por el input general, en Jira se filtra con la funcion de filtro con paginacion para que funcione junto con esta
                this.tableManager.filterByWithPagination(filterTerm);
            } else {
                // Filtrado por cabeceras, se filtra con la funcion de filtro multiple que comprueba cada input, en Jira se filtra con la funcion de filtro con paginacion para que funcione junto con esta
                this._receiveSearchFilterEvent(event);
            }
            this.updateTableAndPagination();
        }
    }

    //#region MULTIPLE SEARCH FILTER
    _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Ocultar el componente de alegaciones si se está filtrando
        this.tableManager.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);
        
        if(this.type === "consultaGS") {
            this.updateSelectionUI();
        }
    }

    _receiveClearSearchsEvent(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes       
        this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs); // Limpiar los filtros de la tabla

        if (this.tableManager.pagination) {
            this.updateTableAndPagination();
        }
        if(this.type === "consultaGS") {
            this.updateSelectionUI();
        }
    }

    _statusSearchFilters(status) {
        // Generated by GithubCopilot: en modo consultaGS se ignora la primera columna del thead.
        const thElements = Array.from(this.$trSearchFilters ?.children ?? []);
        const startIndex = this.type === 'consultaGS' ? 1 : 0;
        const filterColumns = thElements.slice(startIndex);

        // Si no hay columnas filtrables, ocultar limpiar y salir.
        if (filterColumns.length === 0) {
            this.$clearSearchs.classList.add('clearVisibility');
            return;
        }

        // Cambiar estado habilitado/deshabilitado de filtros.
        for (const th of filterColumns) {
            const searchFilter = th.querySelector('slot') ?.assignedElements ?.()[0];
            if (searchFilter ?.setDisabled) {
                searchFilter.setDisabled(status);
            }
        }

        // Actualizar visibilidad del botón limpiar.
        if (status) {
            this.$clearSearchs.classList.add('clearVisibility');
            return;
        }

        const values = filterColumns.map((th) => {
            const searchFilter = th.querySelector('slot') ?.assignedElements ?.()[0];
            return searchFilter ?.getInputValue ? searchFilter.getInputValue() : '';
        });

        if (values.every(value => value === '')) {
            this.$clearSearchs.classList.add('clearVisibility');
        } else {
            this.$clearSearchs.classList.remove('clearVisibility');
        }
    }
   //#endregion

    //#region handlePrevPage
    handlePrevPage() {
        this.tableManager.prevPage();
        this.updateTableAndPagination();
    }
    //#endregion

    //#region handleNextPage
    handleNextPage() {
        this.tableManager.nextPage();
        this.updateTableAndPagination();
    }
    //#endregion

    //#region handleFirstPage
    handleFirstPage() {
        this.tableManager.goToPage(1);
        this.updateTableAndPagination();
    }
    //#endregion

    //#region handleLastPage
    handleLastPage() {
        this.tableManager.goToPage(this.tableManager.totalPages);
        this.updateTableAndPagination();
    }
    //#endregion

    setView(viewKey) {
        const view = componentTemplate.VIEWS[viewKey];
        if (!view) return;

        // Cambiar columnas
        this.shadowRoot.getElementById("theadTarjetas").innerHTML = view.headers;
        // Deshabilitar el boton confirmar
        this.acceptBtn.classList.add("acceptBTNDisabled");

        // Vacias los search filters

        // Cambiar clase tabla
        this.table.className = view.tableClass;

        if (this.type === 'consultaGS') {
            // Estamos en consultaGS
            if (viewKey === 'jira') {
                this.table.classList.add("tablaConsultaGSJira");
            } else if (viewKey === 'gadget') {
                this.table.classList.add("tablaConsultaGSGadget");
            } else if (viewKey === 'otros') {
                this.table.classList.add("tablaConsultaGSOtras");
            }
        }

        // DatePicker
        this.$datePickerMultiple.classList.toggle(
            "ocultoDatepicker",
            !view.showDatePicker
        );

        this.btnBuscar.style.display = (viewKey === "jira") ? "" : "none";
        // Inicializar TableManager
        this.tableManager = new TableManager(this.table);
        this.projectColumnsToRemove();

        if(this.type === "consultaGS") {
            this.tableManager.columnsToRemove = false;
        }
        this.table.addEventListener("selectedNotFound", this.handleSelectedNotFound.bind(this));
        this.tableManager.pagination = null; // Desactivar paginación antes de cambiar la vista

        // Eliminar el event listener del boton limpiar y se lo añadimos
        this.clearSelectionBtn.removeEventListener('click', this._clearSelectionBtnClickHandlerBound);
        this._clearSelectionBtnClickHandlerBound = this._clearSelectionBtnClickHandler.bind(this);

        // Ponemos tippy en el boton de limpiar seleccion
        tippy(this.clearSelectionBtn, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Limpiar seleccion visible',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });

        this.clearSelectionBtn.addEventListener('click', this._clearSelectionBtnClickHandlerBound);

        this.$clearSearchs.removeEventListener('click', this._receiveClearSearchsEventBound);
        this._receiveClearSearchsEventBound = this._receiveClearSearchsEvent.bind(this);
        this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEventBound);


        this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
        this.$searchFilterComponent.clearInput("");

        if (viewKey !== "jira") {
            this.tableManager.pagination = null;
            this.$paginationComponent.classList.add("pagination-hidden");
            this.modalFooter.classList.add("modal-footer-withOutPagination");
            this.tableManager.pagination = null; // Asegura que la paginación esté desactivada
            this.exclamationIcon.classList.add("d-none");
        } else {
            this.exclamationIcon.classList.remove("d-none");
            tippy(this.exclamationIcon, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Solamente se obtienen las tareas creadas o modificadas desde 2026. Para seleccionar tareas anteriores haga una búsqueda con el intervalo de fechas deseado',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });

            this.tableManager.pagination = this.$paginationComponent;
            this.$paginationComponent.classList.remove("pagination-hidden");
            this.modalFooter.classList.remove("modal-footer-withOutPagination");
        }

        // Row template actual
        this.currentRowTemplate = view.rowTemplate;

        // Reset tabla
        this.tableManager.resetTableOrder();
        this.tableManager.emptyTableBody();
    }

    projectColumnsToRemove() {
        if(this.userProject && parseInt(this.userProject) === 2) {
            // Eliminamos las columnas con clase PY1 de la tabla
            // Borramos las columnas con clase columnToRemove
            const columnToRemoves = this.tableManager.table.querySelectorAll('.PY1');
            columnToRemoves.forEach(col => col.remove());
        } else {
            const columnToRemoves = this.tableManager.table.querySelectorAll('.PY2');
            columnToRemoves.forEach(col => col.remove());
        }
    }

    //#region loadTemplate
    loadTemplate() {

        if(this.type === "valoracionesGadget") {
            this.actualPage = "PeticionesFacturablesGadget";
            this.currentRowTemplate = componentTemplate.rowTemplateFacturablesGadget;

             this.shadowRoot.innerHTML = `
                    ${defaultTemplate.defaultStyle}
                    ${componentTemplate.facturablesGadgetTemplate}
                    ${componentTemplate.defaultStyle}
                `;

                this.tableManager = new TableManager(this.table);
                this.notyf = new NotyfService();

                this._receiveClearSearchsEventBound = this._receiveClearSearchsEvent.bind(this);
                this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEventBound);
        } else {
            this.shadowRoot.innerHTML = `
                        ${defaultTemplate.defaultStyle}
                        ${componentTemplate.mainTemplate}
                        ${componentTemplate.defaultStyle}
                    `;

            if(this.type === "consultaGS" && this.$choiceDynamic) {
                this.tableSection.classList.add("height-70M");
                this.choiceSection.classList.add("height-30M");
            } else {
                this.choiceSection.remove();
            }

            // Vista inicial por defecto
            if(parseInt(this.userProject) === 2){
                this.setView("gadget");
                this.actualPage = "Gadget";
                this.currentRowTemplate = componentTemplate.rowTemplateGadget;
            } else {
                this.setView("jira");
                this.actualPage = "Jira";
                this.currentRowTemplate = componentTemplate.rowTemplateJira;
            }

        }
        this.notyf = new NotyfService();
        if(this.userProject && parseInt(this.userProject) !== 2) {
            this.tableManager.pagination = this.$paginationComponent;
        }
        
        this.projectColumnsToRemove();

        if(this.type === "consultaGS") {
            this.tableManager.columnsToRemove = false;
        }


        this.acceptBtn.addEventListener("click", this.addRowToTable.bind(this));
        this.closeBtn.addEventListener("click", this.closeSearchModal.bind(this));

        // Si no es consultaGS ni valoracionesGadget, añadimos el evento de doble click para seleccionar la fila y añadirla a la tabla
        if(this.type !== "consultaGS") {
            // Al hacer doble click en una fila, se selecciona esa fila y se hace click en aceptar
            this.$tbody.addEventListener("dblclick", (e) => {
                this.clickRow(e.target.closest("tr"));
                if (!this.acceptBtn.classList.contains("acceptBTNDisabled")) {
                    // Si es el thead, no hacemos nada
                    this.addRowToTable();
                }
            });
        }

    if(this.btnBuscar) {
            this.btnBuscar.addEventListener("click", async () => {

                this.tableManager.deselectSelectedRow();
                this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs);
                this.$searchFilterComponent.clearInput("");   
                        
                if(this.type === "consultaGS") {
                    // Desmarcamos y quitamos del Choice todas las seleccionadas de _selectedJiraItems
                    this._selectedJiraItems.forEach(id => {
                        this.$choiceDynamic.removeItem(id);
                        this._selectedItems = this._selectedItems.filter(itemId => itemId !== id);
                    });
                    this._selectedJiraItems = [];
                }

                this.tableManager.goToPage(1);
                    // Ocultar el boton de limpiar selección, ya que al hacer una nueva búsqueda se pierden las selecciones anteriores
                    if(this.type === "consultaGS") {
                    this.clearSelectionBtn.classList.add("hidden");
                    // Desmarcar el checkbox de seleccionar todo, ya que al hacer una nueva búsqueda se pierden las selecciones anteriores
                    if (this.btnSelectAll) {
                        this.btnSelectAll.checked = false;
                    }
                }

                // Poner la paginación a 0 y recargar la tabla
                this.$paginationComponent.setPaginationData(
                    0,
                    this.tableManager.pageLength,
                    this.tableManager.currentPage
                );

                this.tableManager.resetFilter = true;
                this.loadHistorias = true;
                this.tableManager.deselectSelectedRow();
                this.acceptBtn.classList.add("acceptBTNDisabled");
                this.selectedHistory = null;
                await this.getTarjetas();

                // Si estamos en la vista de Jira y hay tarjetas no encontradas para mostrar, las añadimos al principio de la página actual
                if (this.tarjetasNonFoundToShow.length > 0) {
                    const nonFoundIds = this.tarjetasNonFoundToShow.map(t => t.CLAVE);
                    // Añadir al data de TableManager solo las tarjetas no encontradas que correspondan
                    const nonFoundToAdd = this.tarjetasNonFoundToShow.filter(t => nonFoundIds.includes(t.CLAVE));
                    this.tableManager.data = [...this.tableManager.data, ...nonFoundToAdd];
                    this.tableManager._filtered = [...this.tableManager.data];
                }

                await this.renderData(this.tableManager.data);
                await this._updatePaginationUI();
                // Habilitar el boton de cerrar
                this.closeBtn.disabled = false;
                this.$searchFilterComponent.setDisabled(false);
            });
        }
    }
    //#endregion

    //#region renderData
    async renderData(data) {
        this.tableManager.emptyTableBody();
        // Cargar los datos en TableManager para que la paginación funcione
        this.tableManager.setData(data);
        // Renderizar la tabla con los datos de la primera página
        this.updateTableAndPagination();
        // Habilitar los filtros de búsqueda
        this._statusSearchFilters(false); // Habilitar los filtros de búsqueda

        if (this.type === 'consultaGS') {
            this.btnBuscar.disabled = false;
            this.closeBtn.disabled = false; // 🚩 Habilitar botón cerrar
            this.$searchFilterComponent.setDisabled(false);
            this.$datePickerMultiple.enabledFromDate();
            this.$datePickerMultiple.enabledToDate();
            this.$paginationComponent.disabledPaginationButtons(false);
        }

    }
    //#endregion

    async _updatePaginationUI() {
        if (!this.$paginationComponent) return;

        const isFirstPage = this.tableManager.currentPage <= 1;
        const isLastPage = this.tableManager.currentPage >= this.tableManager.totalPages;


        this.$paginationComponent.firstButton.disabled = isFirstPage;
        this.$paginationComponent.prevButton.disabled = isFirstPage;
        this.$paginationComponent.nextButton.disabled = isLastPage;
        this.$paginationComponent.lastButton.disabled = isLastPage;
    }

    //#region updateTableAndPagination
    async updateTableAndPagination() {
        const escapeAttr = str => String(str ?? '').replace(/"/g, '&quot;');
        let pageData;

        if (this.tableManager.pagination) {
            pageData = this.tableManager.getPageData();
        } else if(this.actualPage !== "PeticionesFacturablesGadget") {
            const dataMap = {
                "Gadget": this.tarjetasGadget,
                "Otras": this.tarjetasOtros
            };
            pageData = dataMap[this.actualPage] || [];
        } else if(this.actualPage === "PeticionesFacturablesGadget") {
            pageData = this.tableManager.data || [];
        }

        if (!pageData || pageData.length === 0) {
            this.tableManager.renderTableBody(
                [],
                'No se encontraron tareas.'
            );

        if(this.$paginationComponent) {
            this.$paginationComponent.setPaginationData(
                    0,
                    this.tableManager.pageLength,
                    this.tableManager.currentPage
                );
                return; 
            }
        }

        this.pageDataCache = pageData;

        // Mueve la construcción de atributos dentro de la función de renderizado de filas
        this.tableManager.renderTableBody(
            pageData,
            // ROW TEMPLATE DINÁMICO SEGÚN VISTA
            (historia) => {
                let atributos = {};
                if (this.actualPage === "Jira") {
                    // JIRA
                    atributos = {
                        'data-paginationId': historia.CLAVE, // Usar CLAVE como ID de paginación para mantener la selección al cambiar de página
                        'data-origenPeticion': 'JIRA',
                        'data-idPeticion': escapeAttr(historia.CLAVE),
                        'data-tarea': escapeAttr(historia.CLAVE),
                        'data-historiaSummary': escapeAttr(historia.SUMMARY),
                        'data-tipoTrabajo': escapeAttr(historia.TIPO),
                        'data-historiaParent': escapeAttr(historia.PARENT || ''),
                        'data-toSearch': escapeAttr(historia.CLAVE),
                    };
                } else if (this.actualPage === "Gadget") {
                    // GADGET
                    atributos = {
                        'data-paginationId': historia.ID_PETICION, // Usar ID_PETICION como ID de paginación para mantener la selección al cambiar de página
                        'data-origenPeticion': 'GADGET',
                        'data-idPeticion': escapeAttr(historia.ID_PETICION),
                        'data-tarea': escapeAttr(historia.CODIGO),
                        'data-historiaSummary': escapeAttr(historia.TITULO),
                        'data-tipoTrabajo': escapeAttr(historia.TIPO_ACTIVIDAD),
                        'data-historiaParent': escapeAttr(''),
                        'data-toSearch': escapeAttr(historia.ID_PETICION),
                        'data-tareaGadget': escapeAttr(historia.TAREA),
                    };
                } else if (this.actualPage === "Otras") {
                    // OTRAS
                    atributos = {
                        'data-paginationId': historia.ID_PETICION, // Usar ID_PETICION como ID de paginación para mantener la selección al cambiar de página
                        'data-origenPeticion': 'OTROS',
                        'data-idPeticion': escapeAttr(historia.ID_PETICION),
                        'data-tarea': escapeAttr(historia.GADGET),
                        'data-historiaSummary': escapeAttr(historia.DESCRIPCION),
                        'data-tipoTrabajo': escapeAttr(historia.NATURALEZA),
                        'data-historiaParent': escapeAttr(''),
                        'data-toSearch': escapeAttr(historia.ID_PETICION),
                        'data-tipoPeticion': escapeAttr(historia.TIPO_PETICION),
                    };
                } else if (this.actualPage === "PeticionesFacturablesGadget") {
                    atributos = {
                        'data-paginationId': historia.CODIGO, // Usar CODIGO como ID de paginación para mantener la selección al cambiar de página
                        'data-servicio': historia.SERVICIO,
                        'data-tarea': historia.TITULO,
                        'data-idPeticion': historia.CODIGO,
                        'data-version': historia.VERSION,
                    };
                }
                return this.currentRowTemplate({
                    opciones: historia,
                    key: atributos
                });
            }
        );

        
        this.projectColumnsToRemove();

        if (this.type !== "consultaGS") {
            this.removecolumnToRemoves();
        } else {
            // SI la tabla es jira, poner la clase tablaConsultaGSJira
            if (this.actualPage === "Jira") {
                this.table.classList.add("tablaConsultaGSJira");
            } else if (this.actualPage === "Gadget") {
                this.table.classList.add("tablaConsultaGSGadget");
            } else if (this.actualPage === "Otras") {
                this.table.classList.add("tablaConsultaGSOtras");
            }
        }

        // Paginación
        if (this.tableManager.pagination) {
            this.$paginationComponent.setPaginationData(
                this.tableManager._filtered.length,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
            await this._updatePaginationUI();
        }


        if (this.type === "consultaGS" && this.$choiceDynamic) {
            this.tableManager.updateMultiSelectRowCallback(this._rowClickHandler.bind(this));
            // Al cambiar un checkbox, se llama a rowClickHandler para añadir o quitar el item del ChoiceDynamic
            this.$tbody.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                checkbox.addEventListener('change', (event) => {
                    const row = event.target.closest('tr');
                    this._rowClickHandler(row);
                });
            });

            // Marcar como seleccionados los items que estén en choiceDynamic
            if (this.$choiceDynamic) {
                const selectedItems = await this.$choiceDynamic.getSelectedItems();
                this.tableManager.$tableRows.forEach(row => {
                    const rowData = this.getRowData(row);
                    if (selectedItems.includes(rowData.id)) {
                        this.tableManager.selectMultiRow(row);
                    }   
                });
            }

            this.updateSelectionUI();

            this.btnSelectAll.addEventListener('change', this._handleSelectAll.bind(this));
        } else {
            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));
        }
        this.tableManager.setToolTip();
    }
    //#endregion

    //#region REMOVE CONSULTA COLUMNS
    async removecolumnToRemoves() {
        // Borramos las columnas con clase columnToRemove
        const columnToRemoves = this.tableManager.table.querySelectorAll('.columnToRemove');
        columnToRemoves.forEach(col => col.remove());
    }

    //#region clickRow
    clickRow(rowElement) {
        this.selectedHistory = rowElement;
        this.acceptBtn.classList.remove("acceptBTNDisabled");
    }

    _rowClickHandler(row) {
        if (!(row instanceof HTMLTableRowElement) || !this.$choiceDynamic) return;
        
        const rowData = this.getRowData(row);
        if (!rowData?.id) return;

        if (row.classList.contains("multi-selected")) {
            this.$choiceDynamic.addItem(rowData.id);
            this.clearSelectionBtn.classList.remove("hidden");

            // Si la vista es Jira, entra en el if
            if (this.actualPage === "Jira") {
                this._selectedJiraItems.push(rowData.id);
            }

        } else {
            this.$choiceDynamic.removeItem(rowData.id);
            this._selectedItems = this._selectedItems.filter(id => id !== rowData.id);

            // Si la vista es Jira, entra en el if
            if (this.actualPage === "Jira") {
                this._selectedJiraItems = this._selectedJiraItems.filter(id => id !== rowData.id);
            }
        }

        const selectedItems = this.$choiceDynamic.getSelectedItems();
        if(selectedItems.length > 0) {
            this.acceptBtn.classList.remove("acceptBTNDisabled");
        } else {
            this.acceptBtn.classList.add("acceptBTNDisabled");
        }
        this.updateSelectionUI && this.updateSelectionUI();
    }

    _clearSelectionBtnClickHandler(e) {
        this.loadingOverlay?.classList.remove("hidden");

        setTimeout(() => {
            try {
                const visibleRows = this.tableManager.$tableRowsVisible;
                const batchIds = [];
                visibleRows.forEach(row => {
                    this.tableManager.unselectRow(row);
                    const rowId = this.getRowData(row)?.id;
                    if (rowId) batchIds.push(rowId);
                });
                this._selectedItems = this._selectedItems.filter(id => !batchIds.includes(id));
                if (batchIds.length > 0) {
                    this.$choiceDynamic.removeItemsBatch(batchIds);
                }
                this.updateSelectionUI && this.updateSelectionUI();
            } finally {
                setTimeout(() => {
                    this.loadingOverlay?.classList.add("hidden");
                }, 10);
            }
        }, 10);
    }

    _clearSelectionBtn() {
        this.$choiceDynamic.clearAll();
        this.clearTableSelections();
    }

    _handleChoiceAllCleared(e) {
        this._selectedItems = [];
        
        this.$choiceDynamic.clearAll();
        this.clearTableSelections();
    }

    updateSelectionUI() {
        // Obtiene únicamente las filas visibles (respeta filtros/paginación).
        const visibleRows = this.tableManager.$tableRowsVisible;
        // Contador de checkboxes marcados en las filas visibles.
        let checkedCount = 0;
        // Total de filas visibles para comparar con el número de seleccionadas.
        const total = visibleRows.length;

        // Recorre cada fila visible y busca su checkbox asociado.
        visibleRows.forEach(row => {
            const cb = row._checkbox || row.querySelector('.row-checkbox');
            // Si existe checkbox y está marcado, incrementa el contador.
            if (cb && cb.checked) checkedCount++;
        });

        // Si no hay ninguna fila seleccionada, oculta el botón de limpiar selección.  Si hay al menos una, lo muestra.
        this.clearSelectionBtn.classList.toggle('hidden', checkedCount === 0);

        // Habilita el botón de aceptar si hay filas visibles seleccionadas o si hay elementos en ChoiceDynamic
        const choiceCount = this.$choiceDynamic ? this.$choiceDynamic.getSelectedItems().length : 0;
        this.acceptBtn.classList.toggle("acceptBTNDisabled", checkedCount === 0 && choiceCount === 0);

        // Si existe el checkbox de "Seleccionar todo", lo marca solo cuando TODAS las filas visibles están seleccionadas (y además hay al menos una fila visible).
        if (this.btnSelectAll) {
            this.btnSelectAll.checked = checkedCount > 0 && checkedCount === total;
        }
    }

    _handleSelectAll(e) {
        if (!this.$choiceDynamic) return;
    
        this.loadingOverlay?.classList.remove("hidden");
        const isChecked = Boolean(e?.target?.checked);
        this.clearSelectionBtn.classList.remove("hidden");

        setTimeout(() => {
            try {
                const visibleRows = this.tableManager?.$tableRowsVisible ?? [];
                const batchIds = [];
    
                if (isChecked) {
                    for (const row of visibleRows) {
                        this.tableManager.selectMultiRow(row);
                        const rowData = this.getRowData(row);
                        if (rowData?.id) batchIds.push(rowData.id);
                        this._selectedJiraItems.push(rowData.id);
                    }
    
                    if (batchIds.length > 0) {
                        this.$choiceDynamic.addItemsBatch(batchIds);
                        this.acceptBtn.classList.remove("acceptBTNDisabled");
                    }
                } else {
                    // Desmarcar solo las filas visibles y remover del ChoiceDynamic en lote
                    const batchIds = [];
                    for (const row of visibleRows) {
                        this.tableManager.unselectRow(row);
                        const rowData = this.getRowData(row);
                        if (rowData?.id) batchIds.push(rowData.id);
                    }
                    this._selectedItems = this._selectedItems.filter(id => !batchIds.includes(id));
                    this._selectedJiraItems = this._selectedJiraItems.filter(id => !batchIds.includes(id));
                    if (batchIds.length > 0) {
                        this.$choiceDynamic.removeItemsBatch(batchIds);
                    }
                    if (this.$choiceDynamic.getSelectedItems().length === 0) {
                        this.acceptBtn.classList.add("acceptBTNDisabled");
                    }
                }
    
                if (typeof this.updateSelectionUI === "function") {
                    this.updateSelectionUI();
                }
            } finally {
                setTimeout(() => {
                    this.loadingOverlay?.classList.add("hidden");
                }, 10);
            }
        }, 10);
    }

    // Funcion para saber si estan todas las filas visibles seleccionadas, para marcar el checkbox de seleccionar todo y mostrar el boton de limpiar seleccion o no
    clearTableSelections(){
      // Obtener filas visibles
      const visibleRows = this.tableManager.$tableRows;

      // Deseleccionar cada fila visible individualmente y remover del ChoiceDynamic
      visibleRows.forEach(row => {
        this.tableManager.unselectRow(row);
      });

        this.updateSelectionUI && this.updateSelectionUI();
        if (this.btnSelectAll) {
            this.btnSelectAll.checked = false;
        }

      // Asegurarse de que el botón de limpiar selección esté oculto
      this.clearSelectionBtn.classList.add("hidden");
  }

    getSelectedData() {
        const selectedData = [];
        const checkedCheckboxes = this.shadowRoot.querySelectorAll('.row-checkbox:checked');
        
        checkedCheckboxes.forEach(checkbox => {
            const row = checkbox.closest('tr');
            if (row) {
                const rowData = this.getRowData(row);
                selectedData.push(rowData);
            }
        });
        return selectedData;
    }
    
    async addChoiceToTextArea() {
        const selectedItems = await this.$choiceDynamic.getSelectedItems();

        const selectedData = this.getSelectedData();
           
            selectedData.forEach(item => {        
                const id = item.id;
                if (!this._selectedItems.includes(id)) {
                    this._selectedItems.push(id);
                }
            });

        this._selectedItemsCache = [...this._selectedItems];

        const applyEvent = new CustomEvent('data-picker-apply', {
        detail: {
            selectedData: selectedItems,
            type: this.type
        },
        bubbles: true
        });
        
        this.dispatchEvent(applyEvent);
        this.closeSearchModal();
    }

    getRowData(row) {

        let origenPeticion = row.getAttribute("data-origenPeticion");
        if(origenPeticion === "JIRA") {
            return {
                id: row.getAttribute("data-idPeticion"),
                origen: row.getAttribute("data-origenPeticion"),
                label: row.getAttribute("data-tarea")
            };
        } else {
            return {
                id: row.getAttribute("data-tarea"),
                origen: row.getAttribute("data-origenPeticion"),
                label: row.getAttribute("data-tarea")
            };
        }
    }
    

    _handleItemRemoved(e) {
        const id = e.detail.value;
        // Eliminar del estado interno independientemente de si la fila está visible
        this._selectedItems = this._selectedItems.filter(item => item !== id);
        // Para Jira el id coincide con data-idPeticion; para Gadget/Otros con data-tarea
        const rowToDeselect = this.$tbody.querySelector(
            `tr[data-idPeticion="${id}"], tr[data-tarea="${id}"]`
        );
        if (rowToDeselect) {
            this.tableManager.unselectRow(rowToDeselect);
            this.updateSelectionUI();
        }
    }
    //#endregion

    //#region addRowToTable
    addRowToTable() {

        if(this.type === "consultaGS" && this.$choiceDynamic) {
            this.addChoiceToTextArea();   
            return;
        }

        let data = {
            type: this.selectedHistory.getAttribute('data-origenPeticion'),
            summary: this.selectedHistory.getAttribute('data-historiaSummary'),
            parent: this.selectedHistory.getAttribute('data-historiaParent') || '',
            tipoTrabajo: this.selectedHistory.getAttribute('data-tipoTrabajo') || '',
            tarea: this.selectedHistory.getAttribute('data-tarea') || '',
            idPeticion: this.selectedHistory.getAttribute('data-idPeticion') || '',
            edited: this.acceptBtn.getAttribute("editMode") === "true",
            version: this.selectedHistory.getAttribute('data-version') || '',
        };

        if (this.actualPage === "Otras") {
            data.tipoPeticion = this.selectedHistory.getAttribute('data-tipoPeticion') || '';
        }

        if(this.userProject && parseInt(this.userProject) === 2) {
            data.tareaGadget = this.selectedHistory.getAttribute('data-tareaGadget') || '';
        }

        this.dispatchEvent(new CustomEvent('historia-selected-event', {
            detail: data,
            bubbles: true,
            composed: true
        }));

        // Cerrar el modal después de seleccionar una historia
        this.closeSearchModal();
    }
    //#endregion
    
    async getPeticionesFacturablesGadget() {
        try {
            const jsonPeticiones = await this.dataManager.obtenerPeticionesFacturablesGadget();
            this.tableManager.data = jsonPeticiones.data;
            await this.renderData(jsonPeticiones.data);
        } catch (error) {
            this.notyf.error("No se pudieron obtener las peticiones facturables de Gadget.");
            return false;
        }
    }

    //#region getJiraTarjetas
    async getTarjetas() {
        try {
            if (!this.loadHistorias) {
                return this.tarjetasJira;
            }
            const dateInicio = this.$datePickerMultiple.getFromValueBBDD();
            const dateFin = this.$datePickerMultiple.getToValueBBDD();

            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage("Cargando tareas de " + (this.actualPage || "Jira") + "...");

            this.btnBuscar.disabled = true;
            this.closeBtn.disabled = true; // 🚩 Deshabilitar botón cerrar

            this.$searchFilterComponent.clearInput("");
            this.$searchFilterComponent.setDisabled(true);

            this.$paginationComponent.disabledPaginationButtons(true);
            this.$datePickerMultiple.disabledFromDate();
            this.$datePickerMultiple.disabledToDate();


            const isProject2 = parseInt(this.userProject) === 2;

            let aplicarFiltroJira = 0;

            if(this.type !== "consultaGS") {
                aplicarFiltroJira = 1;
            }

            const [jsonTarjetasJira, jsonTarjetasGadget, jsonTarjetasOtros] = await Promise.all([
                isProject2 ? Promise.resolve({ data: [] }) : this.dataManager.obtenerJiraTarjetas(dateInicio, dateFin, aplicarFiltroJira),
                this.dataManager.obtenerGadgetTarjetas(),
                this.dataManager.obtenerOtrosTarjetas()
            ]);

            this.loadHistorias = false;
            this.tarjetasJira = jsonTarjetasJira.data;
            this.tarjetasGadget = jsonTarjetasGadget.data;
            this.tarjetasOtros = jsonTarjetasOtros.data;

            if(this.type === "consultaGS" && this.$choiceDynamic) {
                this.$choiceDynamic.dataMode = this.type;
                this.buildAllTarjetas(this.tarjetasJira, this.tarjetasGadget, this.tarjetasOtros);
                await this.$choiceDynamic.setChoicesData(this.allTarjetas);
            }

            if(parseInt(this.userProject) === 2){
                this.tableManager.data = this.tarjetasGadget;
                return this.tarjetasGadget;
            } else {
                this.tableManager.data = this.tarjetasJira;
            }

            return this.tarjetasJira;

        } catch (error) {
            console.log("Error obteniendo las tareas:", error);
            this.notyf.error("No se pudieron obtener las tareas de " + (this.actualPage || "Jira") + ".");
            this.tableManager.showStatusMessage("No se pudieron obtener las tareas de " + (this.actualPage || "Jira") + ".");
            this.closeBtn.disabled = false; // 🚩 Habilitar botón cerrar en caso de error
            this.$datePickerMultiple.enabledFromDate();
            this.$datePickerMultiple.enabledToDate();
            return false;
        }
    }
    //#endregion

    getAllTarjetas() {
        return this.allTarjetas || [];
    }

    buildAllTarjetas(tarjetasJira = [], tarjetasGadget = [], tarjetasOtros = []) {
        const fromJira = tarjetasJira
            .filter(t => t ?.CLAVE != null)
            .map(t => ({
                label: String(t.CLAVE),
                peticionId: String(t.CLAVE),
                type: "JIRA"
            }));

        const fromGadget = tarjetasGadget
            .filter(t => t ?.ID_PETICION != null && t ?.CODIGO != null)
            .map(t => ({
                label: String(t.CODIGO),
                peticionId: String(t.ID_PETICION),
                type: "GADGET"
            }));

        const fromOtros = tarjetasOtros
            .filter(t => t ?.ID_PETICION != null && t ?.GADGET != null)
            .map(t => ({
                label: String(t.GADGET),
                peticionId: String(t.ID_PETICION),
                type: "OTROS"
            }));

        this.allTarjetas = [...fromJira, ...fromGadget, ...fromOtros];
    }

    //#region UPDATE NON FOUND TARJETAS
    async updateNonFoundTarjetas(tarjetasNonFound) {
        // Solo agregar si no están ya
        const nuevas = tarjetasNonFound.filter(
            t => !this.tarjetasJiraNonFound.includes(t)
        );
        
        // Comprobar que no este en la tabla (al hacer cambio de fechas)
        this.tarjetasJiraNonFound.push(...nuevas);

        if (this.tarjetasJiraNonFound.length !== 0 && nuevas.length > 0) {
            // Hacemos peticion para obtener los datos de los no encontrados
            const jsonTarjetasNonFound = await this.dataManager.obtenerJiraTarjetasNoEncontradas(nuevas);
            // Actualizar la tabla con los datos obtenidos
            this.tarjetasNonFoundToShow.push(...jsonTarjetasNonFound.data);
            this.tableManager.data = this.tableManager.data.concat(jsonTarjetasNonFound.data);
            this.tableManager._filtered = [...this.tableManager.data];
        }

        await this.renderData(this.tableManager.data);
        this.btnBuscar.disabled = false;
        this.closeBtn.disabled = false; // 🚩 Habilitar botón cerrar

        this.$searchFilterComponent.setDisabled(false);

        this.$datePickerMultiple.enabledFromDate();
        this.$datePickerMultiple.enabledToDate();
        this.$paginationComponent.disabledPaginationButtons(false);
    }
    //#endregion

    //#region openSearchModal
    openSearchModal() {
        this.tableManager.deselectSelectedRow();
        this._updatePaginationUI();
        this.acceptBtn.removeAttribute("editMode");
        this.$modalOverlay.classList.remove("d-none");

        if (this.type === "valoracionesGadget" || this.userProject && parseInt(this.userProject) === 2) {
            this.tableManager.globalFilter = null;
            this.tableManager.clearSearchFilterMultiple?.(this.$trSearchFilters, this.$clearSearchs);
            this.$searchFilterComponent?.clearInput?.("");
            this.tableManager.resetSortFilter?.();
        }

        if(this.type === "consultaGS" && this.$choiceDynamic) {
            this._selectedItems = this._selectedItemsCache ? [...this._selectedItemsCache] : [];
            if (this._selectedItems.length > 0) {
                this.$choiceDynamic.addItemsBatch(this._selectedItems);
                this.tableManager.$tableRows.forEach(row => {
                if (this._selectedItems.includes(this.getRowData(row).id)) {
                    this.tableManager.selectMultiRow(row);
                }
                });
                this.updateSelectionUI();
            }

            // En consultaGS se asigna el callback de selección múltiple
            this.tableManager.updateMultiSelectRowCallback(this._rowClickHandler.bind(this));
            this.updateSelectionUI();
        } else {
            // En las otras vistas se asigna el callback de selección simple
            this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));
        }
    }
    //#endregion

    //#region OPEN EDIT MODAL
    async openEditModal(id, origen) {

        this._updatePaginationUI();
        this.tableManager.deselectSelectedRow();
        let rowToSelect = null;

    if(this.type !== "valoracionesGadget") {
            const vistas = {
                "JIRA": "Jira",
                "GADGET": "Gadget",
                "OTROS": "Otras"
            }

            const vista = vistas[origen];

            // Cambiar la vista según el array encontrado
            if (vista) {
                await this.$selectComponent.setValue(vista);
            }
            this.$modalOverlay.classList.remove("d-none");

            // 1️⃣ Buscar en los datos actuales
            let idx = this.tableManager._filtered.findIndex(
                row => row.CLAVE === id
            );


            if (this.actualPage === "Jira") {
                // 6️⃣ Calcular página
                const pageLength = this.tableManager.pageLength;
                const page = Math.floor(idx / pageLength) + 1;

                // 7️⃣ Cambiar de página y renderizar
                this.tableManager.goToPage(page);

                // Si estamos en la vista de Jira y hay tarjetas no encontradas para mostrar, las añadimos al principio de la página actual
                if (this.tarjetasNonFoundToShow.length > 0) {
                    const nonFoundIds = this.tarjetasNonFoundToShow.map(t => t.CLAVE);
                    // Añadir al data de TableManager solo las tarjetas no encontradas que correspondan
                    const nonFoundToAdd = this.tarjetasNonFoundToShow.filter(t => nonFoundIds.includes(t.CLAVE));
                    this.tableManager.data = [...this.tableManager.data, ...nonFoundToAdd];
                    this.tableManager._filtered = [...this.tableManager.data];
                }

                this.updateTableAndPagination();

                // 8️⃣ Esperar render real
                await new Promise(requestAnimationFrame);
            }

            // 9️⃣ Seleccionar fila en el DOM
            
            if (this.actualPage === "Jira" && this.tableManager.pagination) {
                // Buscar el índice en _filtered
                const idx = this.tableManager._filtered.findIndex(
                    row => {
                        return row.CLAVE === id;
                    }
                );
                if (idx !== -1) {
                    const pageLength = this.tableManager.pageLength;
                    const page = Math.floor(idx / pageLength) + 1;
                    this.tableManager.goToPage(page);
                    this.updateTableAndPagination();
                    await new Promise(requestAnimationFrame); // Esperar render

                    rowToSelect = Array.from(this.$tbody.rows).find(
                        row => row.getAttribute("data-toSearch") === id
                    );
                }
            } else {
                rowToSelect = Array.from(this.$tbody.rows).find(
                    row => row.getAttribute("data-toSearch") === id
                );
            }
        } else if (this.type === "valoracionesGadget") {
            // En valoraciones gadget, el id que recibimos es el ID_PETICION, pero el data-idPeticion de la fila es el CODIGO, por lo que buscamos la fila por el CODIGO
                        this.$modalOverlay.classList.remove("d-none");
            rowToSelect = Array.from(this.$tbody.rows).find(
                row => row.getAttribute("data-idPeticion") === id
            );
        }
                
        if (rowToSelect) {
            this.tableManager.selectRow(rowToSelect, true);
            this.selectedHistory = rowToSelect;
            this.acceptBtn.classList.remove("acceptBTNDisabled");
            this.acceptBtn.setAttribute("editMode", "true");
        }
    }

    //#endregion

    _restoreSelectionFromCache() {
        if (this.type !== "consultaGS" || !this.$choiceDynamic) return;

        const cachedIds = Array.isArray(this._selectedItemsCache) ? this._selectedItemsCache : [];
        const cachedSet = new Set(cachedIds);

        // Estado interno restaurado
        this._selectedItems = [...cachedSet];

        // Restaurar ChoiceDynamic
        if (typeof this.$choiceDynamic.clearAll === "function") {
            this.$choiceDynamic.clearAll();
        }
        if (cachedSet.size > 0 && typeof this.$choiceDynamic.addItemsBatch === "function") {
            this.$choiceDynamic.addItemsBatch([...cachedSet]);
        }

        // Restaurar checks de la tabla actual:
        // - Desmarcar los que NO estén en cache
        // - Marcar los que SÍ estén en cache
        const rows = this.tableManager?.$tableRows ?? [];
        rows.forEach((row) => {
            const rowId = this.getRowData(row)?.id;
            if (!rowId) return;

            if (cachedSet.has(rowId)) {
                this.tableManager.selectMultiRow(row);
            } else {
                this.tableManager.unselectRow(row);
            }
        });

        this.updateSelectionUI?.();
    }

    //#region closeSearchModal
    async closeSearchModal() {
        if(this.type === "consultaGS") {
            // Si hay mas registros en this._selectedItems que en this._selectedItemsCache, significa que se han seleccionado nuevos, pero no se van a guardar, por lo que preguntamos si quiere guardar los cambios antes de cerrar el modal

            const selectedData = this.getSelectedData();
            selectedData.forEach(item => {        
                const id = item.id;
                if (!this._selectedItems.includes(id)) {
                    this._selectedItems.push(id);
                }
            });

            const unsavedRows = this._selectedItems.length !== this._selectedItemsCache.length ? true : false;
             if (unsavedRows) {
                this.notyf.confirm(
                    `Hay cambios sin guardar, ¿desea guardar los cambios antes de salir?`,
                    async () => {
                            await this.addChoiceToTextArea();
                        },
                        () => { 
                          this._restoreSelectionFromCache();
                          this.closeModal();
                        }
                );
            } else {
                this.closeModal();
            }
        } else {
            this.closeModal();
        }
    }

    async closeModal() {
        this.tableManager.deselectSelectedRow();
        this.$modalOverlay.classList.add("d-none");
        this.acceptBtn.classList.add("acceptBTNDisabled");
        this.acceptBtn.removeAttribute("editMode");
        this.selectedHistory = null;
        this.$searchFilterComponent.clearInput("");

        this.tableManager.resetFilter = true;
        this.tableManager.resetSortFilter();
        
        if(this.type !== "valoracionesGadget" && (this.userProject && parseInt(this.userProject) !== 2)) {
            this.restorePagination();
            await this.$selectComponent.setValue('Jira');
        }
    }

    //#endregion

    //#region restorePagination
    restorePagination() {
        this.tableManager.goToPage(1);
        this.updateTableAndPagination();
        this.tableManager.resetTableOrder();
    }

    resetOrden() {
        this.$choiceDynamic.resetOrden();
    }


}

customElements.define("registro-incurridos-modal-component", RegistroIncurridosModal);