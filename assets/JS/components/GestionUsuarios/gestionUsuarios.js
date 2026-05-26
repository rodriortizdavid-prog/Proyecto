import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './gestionUsuariosTemplate.js?v=20260323_1';
import {
    Pagination
} from '../Pagination/pagination.js?v=20260220_1';
import {
    gestionUsuariosData
} from './gestionUsuariosData.js?v=20260220_1';
import {
    MySelectFilter
} from '../SelectFilter/selectFilter.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    RoleManager
} from '../RoleManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

export class GestionUsuarios extends HTMLElement {

    dataManager = new gestionUsuariosData();
    roleManager = new RoleManager();

    DOMListRecursos = "";
    DOMListUsuarios = "";
    DOMListRoles = "";
    rolesData = [];
    idProyecto;
    usuariosCache = [];
    usuariosNotUsedCache = [];
    usuariosNotUsed = [];
    selectedUser = null;

    cancelarBtn = '<button class="btnAddCancelUsuario btn btn-danger btn-sm">Cancelar</button>';
    resetearBtn = 'N/A';

    /** @type {SearchFilter} */
    get $searchFilterComponent() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    /** @type {Pagination} */
    get $paginationComponent() {
        return this.shadowRoot.querySelector('slot[name="paginationComponent"]').assignedElements()[0];
    }

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    get table() {
        return this.shadowRoot.getElementById('tablaGestionUsuarios');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tbodyUsuarios');
    }

    get btnAddUsuarios() {
        return this.shadowRoot.getElementById('btnAddUsuarios');
    }

    get btnGuardarUsuarios() {
        return this.shadowRoot.getElementById('botonGuardarUsuarios');
    }

    constructor() {
        super();
        this.attachShadow({
            mode: 'open'
        });
        this.MySelectFilter = new MySelectFilter();

        this.loadTemplate();
    }

    async connectedCallback() {
        this.addEventListener("search-filter-keyup", this.handleSearchFilterKeyup.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

        this.addEventListener("prev-page", this.handlePrevPage.bind(this));
        this.addEventListener("next-page", this.handleNextPage.bind(this));
        this.addEventListener("first-page", this.handleFirstPage.bind(this));
        this.addEventListener("last-page", this.handleLastPage.bind(this));
    }

    //#region EVENT HANDLERS
    handleSelectFilterChange(event, row) {
        let filterData = event.detail;
        this.handleRecursoChange(row, filterData);
    }

    handleSearchFilterKeyup(event) {
        let filterTerm = event.detail;
        this.tableManager.filterByWithPagination(filterTerm);
        this.updateTableAndPagination();
    }

    handlePrevPage() {
        this.tableManager.prevPage();
        this.updateTableAndPagination();
    }

    handleNextPage() {
        this.tableManager.nextPage();
        this.updateTableAndPagination();
    }

    handleFirstPage() {
        this.tableManager.goToPage(1);
        this.updateTableAndPagination();
    }

    handleLastPage() {
        this.tableManager.goToPage(this.tableManager.totalPages);
        this.updateTableAndPagination();
    }

    _receiveExportToExcelEvent(e) {
        const filter = this.$searchFilterComponent.getInputValue().toLowerCase();

        // Filtrar usuarios según el filtro de búsqueda
        const filteredData = filter ?
            this.usuariosCache.filter(u =>
                u.USERNAME.toLowerCase().includes(filter) ||
                (u.DESCRIPCION && u.DESCRIPCION.toLowerCase().includes(filter))
            ) :
            this.usuariosCache;

        // Obtener headers del DOM (sin la columna ACCIONES)
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headers = headerCells.map(th => th.innerText.trim());

        // headers[0] = "DESCRIPCION", headers[1] = "USUARIO", headers[2..] = nombres de roles
        const rolHeaders = headers.slice(2);

        // Generar datos para exportar usando la máscara de bits de ROLES
        const allDataToExport = filteredData.map(usuario => {
            const row = {};
            row[headers[0]] = usuario.DESCRIPCION || '';
            row[headers[1]] = usuario.USERNAME || '';
            this.rolesData.forEach((r, i) => {
                const mask = Number(r.ROLUSU_MASK);
                row[rolHeaders[i] ?? r.ROLUSU_DESC] = (Number(usuario.ROLES) & mask) === mask ? 'Sí' : '';
            });
            return row;
        });

        // Agregar filas nuevas no guardadas (aún no en cache)
        const dataVisible = this.tableManager.getDataVisibleFromTable();
        const dataNotSaved = dataVisible.filter(u => u.newrow === "true");
        dataNotSaved.forEach(usuario => {
            const row = {};
            row[headers[0]] = usuario[headers[0]] || '';
            row[headers[1]] = usuario[headers[1]] || '';
            rolHeaders.forEach(rolHeader => {
                row[rolHeader] = usuario[rolHeader] === 'true' ? 'Sí' : '';
            });
            allDataToExport.push(row);
        });

        const orderInfo = this.tableManager.getCurrentOrderColumn();
        const columnIndex = orderInfo.columnIndex;
        const sortOrder = orderInfo.sortOrder || this.tableManager.currentOrderDirection;

        const exportOrderColumn = headers[columnIndex] || headers[0];

        // Ordenar los datos según la columna actual y en el orden adecuado
        allDataToExport.sort((a, b) => {
            let valA = a[exportOrderColumn] ? a[exportOrderColumn].toString().toLowerCase() : '';
            let valB = b[exportOrderColumn] ? b[exportOrderColumn].toString().toLowerCase() : '';
            if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        this.$export2ExcelComponent.addWorksheet('Usuarios');

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

        this.$export2ExcelComponent.addRowToWorksheet('Usuarios', headers);
        this.$export2ExcelComponent.createExcelRows('Usuarios', headers, allDataToExport, columnTypes);

        // Aplicar formato según el tipo de columna
        columnTypes.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Usuarios', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Usuarios', idx + 1, '#,##0.00');
            }
        });

        this.$export2ExcelComponent.write('Gestion_Usuarios.xlsx');
    }

    //#region LOAD TEMPLATE
    async loadTemplate() {

        const response = await this.dataManager.getListRoles();

        this.rolesData = response.data ?? [];
        this.roleManager.setMask(this.rolesData);

        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate(this.rolesData)}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.tableManager.setPageLength(100);
        this.notyf = new NotyfService();

        this.tableManager.pagination = this.$paginationComponent;
        this.getData();

        this.shadowRoot.addEventListener('mousedown', function (e) {
            if (e.target.closest('select.disabledField, input.disabledField')) {
                e.preventDefault();
            }
        });

        // Eventos
        this.btnAddUsuarios.addEventListener('click', this.agregarUsuario.bind(this));
        this.btnGuardarUsuarios.addEventListener('click', this.saveUser.bind(this));

    }

    //#region GETDATA
     async getData() {
        this.tableManager.resetFilter = true;
        this.$searchFilterComponent.setDisabled(false);
        this.$searchFilterComponent.clearInput();
        this.tableManager.emptyTableBody();

        try {
            this.tableManager.showStatusMessage('Cargando Usuarios...');

            const [usuariosResponse, noUsuariosResponse] = await Promise.all([
                this.dataManager.getUsuarios(),
                this.dataManager.getListNoUsuarios()
            ]);


            this.idProyecto = usuariosResponse.data.ID_PROYECTO;

            const responses = [
                { name: 'usuarios',    response: usuariosResponse },
                { name: 'noUsuarios',  response: noUsuariosResponse },
            ];

            const failedResponses = responses.filter(item => item.response.code !== 200);

            if (failedResponses.length > 0) {
                const errorMessages = failedResponses.map(item => `${item.name}: ${item.response.message || 'Error desconocido'}`).join(', ');
                throw new Error(`Errores en las siguientes peticiones: ${errorMessages}`);
            }

            this.renderListRecursos([]);
            this.renderData(usuariosResponse.data.response, noUsuariosResponse.data);

        } catch (error) {
            console.error("🚀 ~ GestionUsuarios ~ getData ~ error:", error);
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage('Error al cargar los datos.');
            this.notyf.error(`Error al cargar los datos`);
        }
    }

    //#region RENDER LISTS
    renderListRecursos(recursosData, rolesData) {
        this.DOMListRecursos = recursosData.map(recurso => `<option value='${recurso.RECUR_COD ?? recurso.ID}'>${recurso.DESCRIPCION ?? recurso.DESCRIPCION}</option>`).join('');
    }

    //#region RENDER DATA
    renderData(data, notUsed) {
        this.tableManager.emptyTableBody();
        this.usuariosCache = data;
        this.usuariosNotUsed = notUsed;
        this.usuariosNotUsedCache = notUsed;
        // Cargar los datos en TableManager para que la paginación funcione
        this.tableManager.setData(data);
        // Renderizar la tabla con los datos de la primera página
        this.updateTableAndPagination();

        // Asignar eventos y valores a los selects y botones
        const rows = this.tableBody.querySelectorAll('tr');
        rows.forEach((row, index) => {
            // Usa el usuario de la fila renderizada, no el del array original
            const usuario = this.tableManager.getPageData()[index] || data[index];
            const recursoSelect = row.querySelector("select[name='recursoSelect']");
            if (recursoSelect) recursoSelect.value = usuario.RECUR_COD ?? usuario.ID_RECURSO;

            // --- NUEVO: Prevenir cambio con flechas si está en focus o hover ---
            if (recursoSelect) {
                recursoSelect.addEventListener('keydown', (e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                    }
                });
            }
            // --- FIN NUEVO ---

            const rolSelect = row.querySelector("select[name='rolSelect']");
            if (rolSelect) rolSelect.value = usuario.ROL;

        });
    }

    //#region UPDATE TABLE AND PAGINATION
    async updateTableAndPagination() {
        const pageData = this.tableManager.getPageData();

        if (pageData.length === 0) {
            this.tableManager.renderTableBody([], 'No se encontraron usuarios.');
            this.$paginationComponent.setPaginationData(
                0,
                this.tableManager.pageLength,
                this.tableManager.currentPage
            );
        } else {
            this.tableManager.renderTableBody(
                pageData,
                (usuario, idx) => componentTemplate.rowTemplate({
                    usuario,
                    opciones: this.getOpcionesRecursos(this.DOMListRecursos, this.usuariosCache, usuario.RECUR_COD ?? usuario.ID_RECURSO),
                    opcionesRol: this.getOpcionesRol(this.DOMListRoles, usuario.ROL),
                    acciones: this.resetearBtn,
                    roles: this.rolesData,
                    userMask: usuario.ROLES,
                    extraAttrs: `data-recurCod="${usuario.RECUR_COD ?? usuario.ID_RECURSO}"`,
                }),
                (usuario) => ({
                    'data-recurCod': usuario.RECUR_COD ?? usuario.ID_RECURSO
                })
            );
        }

        // Actualiza la paginación
        this.$paginationComponent.setPaginationData(
            this.tableManager._filtered.length,
            this.tableManager.pageLength,
            this.tableManager.currentPage
        );

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);
        await this._updatePaginationUI();
    }

    async _updatePaginationUI() {
        if (!this.$paginationComponent) return;

        const isFirstPage = this.tableManager.currentPage <= 1;
        const isLastPage = this.tableManager.currentPage >= this.tableManager.totalPages;


        this.$paginationComponent.firstButton.disabled = isFirstPage;
        this.$paginationComponent.prevButton.disabled = isFirstPage;
        this.$paginationComponent.nextButton.disabled = isLastPage;
        this.$paginationComponent.lastButton.disabled = isLastPage;
    }

    //#region MARCAR OPCION SELECCIONADA
    marcarOpcionSeleccionada(optionsHtml, value, text) {
        const escapedValue = String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(<option[^>]*?value=['"]${escapedValue}['"][^>]*)>`, 'g');
        let modified = false;
        let opciones = optionsHtml.replace(regex, (match, p1) => {
            modified = true;
            return `${p1} selected>`;
        });
        if (!modified) {
            opciones = `<option value='${value}' selected>${text}</option>` + opciones;
        }
        return opciones;
    }
    // #region GET OPCIONES
    getOpcionesRecursos(DOMListRecursos, usuariosCache, recurCod) {
        const recursoActual = usuariosCache.find(u => (u.RECUR_COD ?? u.ID_RECURSO) === recurCod);
        return this.marcarOpcionSeleccionada(
            DOMListRecursos,
            recurCod,
            recursoActual ? recursoActual.DESCRIPCION : ''
        );
    }
    // #region GET OPCIONES
    getOpcionesRol(DOMListRoles, rol) {
        const rolesArray = DOMListRoles.match(/<option[^>]*>.*?<\/option>/g) || [];
        const rolesData = rolesArray.map(opt => {
            const valueMatch = opt.match(/value='([^']+)'/);
            const textMatch = opt.match(/>([^<]*)</);
            return (valueMatch && textMatch) ? {
                CODIGO: valueMatch[1],
                Descripcion: textMatch[1]
            } : null;
        }).filter(Boolean);
        const rolActual = rolesData.find(r => r.CODIGO == rol);
        return this.marcarOpcionSeleccionada(
            DOMListRoles,
            rol,
            rolActual ? rolActual.Descripcion : ''
        );
    }

    //#region CLICK ROW
    clickRow(row) {

        this.selectedUser = row;
        row.querySelectorAll('td').forEach(td => td.classList.remove('td-SinEstilo'));
        row.querySelectorAll('input[type="checkbox"]').forEach(input => input.removeAttribute('disabled'));

        if (row.getAttribute('newRow') === 'true') return;

        const activoCheckbox = row.querySelector("input[name='activo']");
        if (activoCheckbox) {
            activoCheckbox.addEventListener('change', (event) => this.checkEdicion(event, row));
        }

        row.querySelectorAll('input.rolCheckbox').forEach(cb => {
            cb.addEventListener('change', (event) => this.checkEdicion(event, row));
        });

        const accionesTd = row.querySelector('.accionesUsuario');
        if (accionesTd) {
            accionesTd.innerHTML = this.cancelarBtn;
            const btnCancelar = accionesTd.querySelector('.btnAddCancelUsuario');
            if (btnCancelar) {
                btnCancelar.addEventListener('click', (event) => this.cancelarEdicion(event, row));
            }
        } else {
            log('Error: No se pudo encontrar el contenedor de acciones en la fila');
        }
    }

    //#region CHECK EDICION
    checkEdicion(event, row) {
        event.preventDefault();

        // Comprobar si hay cambios respecto al valor original
        const usuarioOriginal = this.usuariosCache.find(u => parseInt(u.RECUR_COD) === parseInt(row.getAttribute('data-recurCod')));
        let hayCambios = false;
        if (usuarioOriginal) {
            let currentMask = 0;
            row.querySelectorAll('input.rolCheckbox').forEach(cb => {
                if (cb.checked) currentMask |= Number(cb.getAttribute('data-mask'));
            });
            const activoCheckbox = row.querySelector("input[name='activo']");
            if (currentMask !== Number(usuarioOriginal.ROLES) || activoCheckbox && ((activoCheckbox.checked ? 1 : 0) != usuarioOriginal.ACTIVO)) {
                hayCambios = true;
                row.classList.add('filasNoGuardadas');
                row.setAttribute('editing', 'true');
            } else {
                row.classList.remove('filasNoGuardadas');
                row.removeAttribute('editing');
            }
        }

        // Si no hay filas con la clase 'filasNoGuardadas', deshabilitar el botón de guardar
        const anyUnsaved = this.tableBody.querySelector('.filasNoGuardadas');
        if (!anyUnsaved) {
            this.btnGuardarUsuarios.disabled = true;
            this.$paginationComponent.disabledPaginationButtons(false);
            this.$searchFilterComponent.setDisabled(false);
        } else {
            this.btnGuardarUsuarios.disabled = false;
            this.$paginationComponent.disabledPaginationButtons(true);
            this.$searchFilterComponent.setDisabled(true);
        }

    }

    //#region AGREGAR USUARIO
    agregarUsuario() {
        this.$paginationComponent.disabledPaginationButtons(true);
        this.tableManager.deselectSelectedRow();

        this.btnGuardarUsuarios.disabled = false;
        this.selectedUser = null;

        const rowHtml = componentTemplate.newRowTemplate({
            roles: this.rolesData,
            acciones: this.cancelarBtn
        });

        const template = document.createElement('template');
        template.innerHTML = rowHtml;
        const tr = template.content.firstElementChild;
        tr.classList.add('filasNoGuardadas');
        tr.setAttribute('newRow', 'true');
        tr.querySelectorAll('td').forEach(element => {
            element.classList.remove('td-SinEstilo');
            element.classList.add('td-Editando');
        });

        this.tableBody.prepend(tr);
        this.selectedUser = tr;
        this.tableManager.updateSelectRowCallBackNewRow(this.tableBody.firstElementChild, 1);

        this.$searchFilterComponent.setDisabled(true);

        // Configurar el my-select-filter con las opciones
        const mySelectFilter = tr.querySelector('my-select-filter');
        if (mySelectFilter) {
            // Configurar listener específico para este componente
            mySelectFilter.addEventListener('selectFilter-change', (event) => {
                this.handleSelectFilterChange(event, tr);
            });

            this.createOptionsOfProject(this.idProyecto);
            
            // Esperar a que el componente esté completamente inicializado
            setTimeout(() => {
                mySelectFilter.receiveOptions(this.DOMListUsuarios);
            }, 0);
        }

        const btnCancelar = tr.querySelector('.btnAddCancelUsuario');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (event) => this.cancelarEdicion(event, tr));
        }
    }

    async createOptionsOfProject(proyectoId) {
        // Obtener de usuariosNotUsed los usuarios que no estén en el proyecto seleccionado
        let usuariosProyecto = this.usuariosNotUsed.filter(u => u.ID_PROYECTO == proyectoId);

        if(usuariosProyecto.length === 0) {
            usuariosProyecto = this.usuariosNotUsed;
        }


        // Creamos las opciones para el select
        this.DOMListUsuarios = usuariosProyecto.map((usuario) => {
            return {
                id: usuario.EID ?? usuario.ID_ACCENTURE,
                value: usuario.RECUR_COD ?? usuario.ID,
                text: usuario.DESCRIPCION ?? usuario.DESCRIPCION,
            };
        });

    }

    //#region HANDLE RECURSO CHANGE
    handleRecursoChange(row, event) {
        const filterData = event;
        let selectedRecurso = this.usuariosNotUsedCache.find(usuario => usuario.RECUR_COD === parseInt(filterData.selectedOptionCode));

        // NUEVO MODELO
        if(!selectedRecurso) {
            selectedRecurso = this.usuariosNotUsedCache.find(usuario => usuario.ID === parseInt(filterData.selectedOptionCode));
            row.setAttribute('data-id-recurso', selectedRecurso ? selectedRecurso.ID : '');
        }
        
        row.setAttribute('data-recur-mail', selectedRecurso ? selectedRecurso.MAIL_EMPRESA : '');
        
        if (selectedRecurso) {
            const usuarioInput = row.querySelector("input[name='usuario']");
            usuarioInput.value = selectedRecurso.EID ?? selectedRecurso.ID_ACCENTURE;
        }
    }

    //#region GUARDAR CAMBIOS
    async saveUser() {
        const rowsForRequest = this.tableBody.querySelectorAll('tr[newRow="true"], tr[editing="true"]');

        if (rowsForRequest.length === 0) {
            this.notyf.error('No hay cambios para guardar.');
            return;
        }

        // ── 1. Recoger y validar todas las filas ANTES de hacer ninguna petición
        const usuariosPayload = [];

        for (const row of rowsForRequest) {
            const usuario = row.querySelector("input[name='usuario']").value.trim();

            if (!usuario) {
                this.notyf.error('El nombre de usuario no puede estar vacío.');
                return;
            }

            const idProyectoSesion = parseInt(this.idProyecto, 10) || null;

            // Duplicado en BD (solo para filas nuevas)
            if (row.hasAttribute('newRow') && this.usuariosCache.some(u => {
                const proyectoCache = parseInt(u.ID_PROYECTO, 10);
                const proyectoCacheNormalizado = Number.isNaN(proyectoCache) ? null : proyectoCache;
                return u.USERNAME === usuario && proyectoCacheNormalizado === idProyectoSesion;
            })) {
                this.notyf.error(`El usuario "${usuario}" ya existe en la base de datos para el proyecto seleccionado.`);
                return;
            }

            const rolesDescSeleccionados = Array.from(row.querySelectorAll('input.rolCheckbox:checked')).map(cb => cb.title);
            const rolMask = this.roleManager.getValues(rolesDescSeleccionados);

            if (rolMask === 0) {
                this.notyf.error('Debe seleccionar al menos un rol.');
                return;
            }

            let recursoCodigo = '';
            if (row.hasAttribute('newRow')) {
                recursoCodigo = row.querySelector('my-select-filter')?.getValue() ?? '';
            } else {
                recursoCodigo = row.querySelector("select[name='recursoSelect']")?.value ?? '';
            }

            if (!recursoCodigo) {
                this.notyf.error('Debe seleccionar un recurso.');
                return;
            }

            const idProyectoValue = parseInt(this.idProyecto) || null;
            const mailRecurso = row.getAttribute('data-recur-mail') || '';

            usuariosPayload.push({
                usuario,
                rolMask:           rolMask,
                activo:        1,
                recursoCodigo,
                accion:        row.hasAttribute('editing') ? 'UPDATE' : 'INSERT',
                idRecurso:  idProyectoValue == 2 ? parseInt(row.getAttribute('data-id-recurso')) : null,
                mailRecurso,
                idProyecto:    idProyectoValue,
                ...(row.hasAttribute('editing') && { usuarioCode: row.getAttribute('data-recurCod') }),
            });
        }
        // ── 2. Una sola petición con todos los usuarios
        try {
            this.btnGuardarUsuarios.disabled = true;

            const response = await this.dataManager.guardarUsuarios(usuariosPayload);

            if (response.code === 200) {
                this.notyf.success('Usuarios procesados correctamente.');
                this.$paginationComponent.disabledPaginationButtons(false);
                this.tableManager.deselectSelectedRow();
                this.tableManager.emptyTableBody();
                await this.getData();
            } else {
                this.notyf.error(response.message || 'Error al procesar los usuarios.');
                this.btnGuardarUsuarios.disabled = false;
                this.$paginationComponent.disabledPaginationButtons(false);
            }

        } catch (error) {
            this.notyf.error('Error al procesar los usuarios.');
            this.btnGuardarUsuarios.disabled = false;
            this.$paginationComponent.disabledPaginationButtons(false);
        }
    }


    //#region CANCELAR EDICION
    cancelarEdicion(event, row) {
        event.preventDefault();

        this.tableManager.deselectSelectedRow();
        if (row.getAttribute('newRow') === 'true') row.remove();

        if (row.getAttribute('newRow') !== 'true') {
            row.classList.remove('filasNoGuardadas');
            const usuarioOriginal = this.usuariosCache.find(u => parseInt(u.RECUR_COD) === parseInt(row.getAttribute('data-recurCod')));

            row.querySelectorAll('td').forEach(td => td.classList.add('td-SinEstilo'));

            // Restaurar checkboxes de rol desde la máscara original
            if (usuarioOriginal) {
                const originalMask = Number(usuarioOriginal.ROLES);
                row.querySelectorAll('input.rolCheckbox').forEach(cb => {
                    const cbMask = Number(cb.getAttribute('data-mask'));
                    cb.checked = (originalMask & cbMask) === cbMask;
                });
            }

            // Ponemos en el checkbox de activo el valor original
            const activoCheckbox = row.querySelector("input[name='activo']");
            if (activoCheckbox && usuarioOriginal) activoCheckbox.checked = !!usuarioOriginal.ACTIVO;

            // Cambiamos los botones de acciones
            const accionesTd = row.querySelector('.accionesUsuario');
            if (accionesTd) {
                accionesTd.innerHTML = this.resetearBtn;
            }

            // Deshabilitamos los inputs
            row.querySelectorAll('input[type="checkbox"]').forEach(input => input.setAttribute('disabled', 'true'));
            row.removeAttribute('editing');
        }

        // Si no hay filas con la clase 'filasNoGuardadas', deshabilitar el botón de guardar
        const anyUnsaved = this.tableBody.querySelector('.filasNoGuardadas');
        if (!anyUnsaved) {
            this.btnGuardarUsuarios.disabled = true;
            this.$paginationComponent.disabledPaginationButtons(false);
            this.$searchFilterComponent.setDisabled(false);
        } else {
            this.btnGuardarUsuarios.disabled = false;
            this.$paginationComponent.disabledPaginationButtons(true);
            this.$searchFilterComponent.setDisabled(true);
        }

    }

}

customElements.define("gestion-usuarios-component", GestionUsuarios);