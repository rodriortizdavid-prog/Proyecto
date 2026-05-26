import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './perfilesTemplate.js?v=20260220_1';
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
import {
    PerfilesData
} from './perfilesData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import '../DatePicker/DatePicker.js?v=20260220_1';
import {
    ValidateDateHelper,
    formatFecha
} from '../ValidateDatesHelper.js?v=20260220_1';

export class Perfiles extends HTMLElementBase {

    dataManager = new PerfilesData();
    validateDatesHelper = new ValidateDateHelper();

    selectOptions;
    perfilesCache;
    codigoRecurso;
    listPerfil = {};
    domListPerfil;
    componentType;
    sendResponse;

    cancelarBtn = '<button class="btnAddCancelPerfil btn btn-danger btn-sm">Cancelar</button>';
    borrarBtn = '<button class="btn botonEspecial btn-sm btnBorrarPerfil btnCallBorrarPerfil"><img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Eliminar"></button>';

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    get tableHeader() {
        return this.shadowRoot.querySelector(".table-header");
    }

    get tableWrapper() {
        return this.shadowRoot.getElementById("divTablaPerfilesEquiPerf");
    }

    get spinnerGuardarPerfiles() {
        return this.shadowRoot.getElementById("spinnerGuardarPerfiles");
    }

    get textGuardarPerfiles() {
        return this.shadowRoot.querySelector(".textPerfiles");
    }

    get $table() {
        return this.shadowRoot.getElementById("tablaDinamicaPerfiles");
    }

    get $tableBody() {
        return this.shadowRoot.getElementById("myTablePerfiles");
    }

    get $tableHeaders() {
        return this.shadowRoot.querySelectorAll("#tablaDinamicaPerfiles thead th");
    }

    get $btnAddPerfil() {
        return this.shadowRoot.getElementById("btnAddPerfil");
    }

    get $btnGuardarPerfiles() {
        return this.shadowRoot.getElementById("btnGuardarPerfiles");
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();

    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;
        this.tableManager = new TableManager(this.$table);
        this.notyf = new NotyfService();

        this.loadSelectOptions();
        this.$btnAddPerfil.addEventListener('click', this.AddPerfil.bind(this));
        this.$btnGuardarPerfiles.addEventListener('click', this.GuardarCambios.bind(this));

        // EventListener para el change de un selectPerfil
        this.shadowRoot.addEventListener('change', (event) => {
            if (event.target && event.target.name === 'selectPerfil') {
                this.changeTarifa(event.target);
            }
        });
    }

    receiveDateInput(event) {
        let fecha = event.detail; // Cambiar 'e' por 'event'
        let partesFecha = fecha.split('/');
        let año = partesFecha[2]; // El año está en la tercera posición del array

        // Obtener el select seleccionado usando shadowRoot en lugar de event.target
        let selectPerfil = event.target.closest("tr").querySelector("select[name='selectPerfil']");
        let selectedText = selectPerfil.selectedOptions[0].text;

        // Ocultamos las opciones de select que en data-year no sea igual al año
        // Usar shadowRoot en lugar de jQuery global
        const selectElements = this.shadowRoot.querySelectorAll("#myTablePerfiles select[name='selectPerfil']");
        selectElements.forEach(select => {
            const options = select.querySelectorAll("option");
            options.forEach(option => {
                const optionYear = parseInt(option.dataset.year);
                if (optionYear !== parseInt(año)) {
                    option.style.display = 'none';
                } else {
                    option.style.display = 'block';
                }
            });
        });

        // Comprobar que existen opciones visibles para el año seleccionado, si no, mostrar notificación y salir de la función
        const opcionesVisibles = Array.from(selectPerfil.options).some(option => option.style.display === 'block');
        if (!opcionesVisibles) {
            // Poner tarifa a 0
            const tarifaInput = selectPerfil.closest('tr').querySelector('.inputTarifa');
            if (tarifaInput) {
                tarifaInput.value = '0.00';
            }

            const optionNotExist = '<option value="" data-year="9999" disabled selected>No existen perfiles para este año</option>';

            // Le añadimos la opción de que no existen perfiles para este año
            if (!selectPerfil.querySelector('option[value=""][disabled]')) {
                selectPerfil.innerHTML = optionNotExist + selectPerfil.innerHTML;
            }
            return;
        }

        // Si hay opciones visibles, eliminar la opción "No existen perfiles" si estaba presente
        const optionNotExistEl = selectPerfil.querySelector('option[value=""][disabled]');
        if (optionNotExistEl) {
            optionNotExistEl.remove();
        }

        // Seleccionamos la opción que tenga el texto seleccionado y el año
        const selectOptions = selectPerfil.querySelectorAll("option");
        let matched = false;
        selectOptions.forEach(option => {
            if (option.text === selectedText && parseInt(option.dataset.year) === parseInt(año)) {
                option.selected = true;
                matched = true;
            }
        });

        // Si no se encontró coincidencia, seleccionar la primera opción visible
        if (!matched) {
            const firstVisible = Array.from(selectOptions).find(o => o.style.display !== 'none');
            if (firstVisible) firstVisible.selected = true;
        }

        this.changeTarifa(selectPerfil);
    }

    //#region LOAD SELECT OPTIONS
    async loadSelectOptions() {
        // Lógica para cargar opciones de selección si es necesario
        this.selectOptions = "";
        const selectOptions = await this.dataManager.obtenerOpcionesSelectPerfiles();
        const selectOptionsData = selectOptions.data;

        selectOptionsData.forEach(item => {
            const year = item.PER_ANIO; // Obtenemos el año
            if (!this.listPerfil[year]) {
                this.listPerfil[year] = {}; // Creamos un objeto para el año si no existe
            }

            if (!this.listPerfil[year][item.PER_DESC]) {
                this.listPerfil[year][item.PER_DESC] = []; // Creamos un array para la descripción si no existe
            }

            // Agregamos el objeto con los campos deseados
            this.listPerfil[year][item.PER_DESC].push({
                per_cod: item.PER_COD,
                per_tarifa: item.PER_TARIFA
            });
        });
        this.loadSelectData();
    }

    //#region LOAD SELECT DATA
    loadSelectData() {
        let DOMListPerfil = '';

        // Iteramos sobre los años en listPerfil
        for (let year in this.listPerfil) {
            if (this.listPerfil.hasOwnProperty(year)) {
                // Obtenemos los perfiles del año actual
                let perfilDesdelAnio = this.listPerfil[year];

                // Iteramos sobre las descripciones de perfiles
                for (let perfilNombre in perfilDesdelAnio) {
                    if (perfilDesdelAnio.hasOwnProperty(perfilNombre)) {
                        // Obtenemos los datos del perfil (CODIGO Y TARIFA)
                        let perfilData = perfilDesdelAnio[perfilNombre];

                        // Tomamos el primer elemento del array (asumiendo que existe al menos uno)
                        if (perfilData.length > 0) {
                            DOMListPerfil += `<option data-year="${year}" value="${perfilData[0].per_cod}" data-tarifa="${perfilData[0].per_tarifa}">${perfilNombre}</option>`;
                        }
                    }
                }
            }
        }
        // Aquí puedes usar DOMListPerfil para actualizar tu select
        this.domListPerfil = DOMListPerfil;
    }

    //#region ADD PERFIL
    async AddPerfil() {
        this.$btnAddPerfil.classList.add("btnDisabled");
        this.$btnGuardarPerfiles.disabled = false;

        // Si hay una fila con clase statusRow, la eliminamos
        const statusRow = this.$tableBody.querySelector('.statusRow');
        if (statusRow) {
            statusRow.remove();
        } else {
            this.changeFechaFinPerfil();
        }

        let rowHTML = componentTemplate.rowTemplatePerfiles.stringFormat({
            perfilDesc: `<select class='selectPerfil form-select form-select-sm' data-default='' name='selectPerfil'>${this.domListPerfil}</select>`,
            perfilTarifa: `<input type='number' class='inputTarifa form-control form-control-sm' data-default='0' name='inputTarifa' value='0' required>`,
            perfilDesde: `<date-picker class="componenteFechaInicioPerfil controlForm" data-first-day="true" data-default-date="firstCurrentMonth" emit="true"></date-picker>`,
            perfilHasta: `<date-picker class="componenteFechaFinPerfil controlForm" data-default-date=""></date-picker>`,
            accionBtn: this.cancelarBtn
        });

        // Crear el elemento template y añadir al tbody 
        const template = document.createElement('template');
        template.innerHTML = rowHTML;
        const trFragment = template.content.cloneNode(true);

        const trElement = trFragment.querySelector('tr');
        if (trElement) {
            trElement.setAttribute('newRow', 'true');
        }

        this.$tableBody.prepend(trFragment);
        this.addDatePickerListeners(trElement);

        const perfilSelect = trElement.querySelector('.selectPerfil');

        this.changeTarifa(perfilSelect);
        if (perfilSelect) {
            const currentYear = new Date().getFullYear();
            let firstCurrentYearOption = null;

            // Ocultar opciones que no son del año actual y encontrar la primera del año actual
            Array.from(perfilSelect.options).forEach(option => {
                const optionYear = parseInt(option.dataset.year);

                if (optionYear !== currentYear) {
                    option.style.display = 'none';
                } else {
                    option.style.display = 'block';
                    // Guardar la primera opción del año actual
                    if (!firstCurrentYearOption) {
                        firstCurrentYearOption = option;
                    }
                }
            });

            // Seleccionar la primera opción del año actual
            if (firstCurrentYearOption) {
                perfilSelect.value = firstCurrentYearOption.value;
                // Actualizar la tarifa con la opción seleccionada
                this.changeTarifa(perfilSelect);
            }
        }

        const newRow = this.$tableBody.firstElementChild;
        newRow.querySelectorAll('.td-SinEstilo').forEach(element => {
            if(element.querySelector('.inputTarifa')) {
                return; // Si el elemento contiene un input de tarifa, no le quitamos la clase
            }
            element.classList.remove('td-SinEstilo');
        });

        // SOLUCIÓN: Deseleccionar cualquier fila seleccionada y luego seleccionar la nueva
        this.tableManager.deselectSelectedRow();

        this.tableManager.updateSelectRowCallBackNewRow(this.$tableBody.firstElementChild, 1);

        // Agregar event listener al botón cancelar de la nueva fila
        const btnCancelar = newRow.querySelector('.btnAddCancelPerfil');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, newRow));
        }
    }

    //#region GUARDAR PERFIL
    async GuardarCambios() {
        const valido = await this.validarPerfiles();
        if (valido) {
            const rowsToChange = this.$tableBody.querySelectorAll('tr[newRow="true"], tr[rowEditingPerfil="true"]');
            await this.sendPerfiles(rowsToChange);
        }
    }

    //#region VALIDAR PERFILES
    async validarPerfiles() {
        const rows = this.$tableBody.querySelectorAll('tr:not(.statusRow)');
        if (rows.length === 0) {
            this.notyf.error('No hay perfiles para validar');
            return false;
        }

        const elementos = [];
        let hasInvalidPerfil = false;

        rows.forEach((row, index) => {
            if (hasInvalidPerfil) return;

            const selectEl = row.querySelector("select[name='selectPerfil']");
            if (!selectEl) return;

            if (selectEl.options[selectEl.selectedIndex]?.text === 'No existen perfiles para este año') {
                this.notyf.error('Debe seleccionar un perfil válido');
                hasInvalidPerfil = true;
                return;
            }

            const codigo = parseInt(selectEl.value);
            const descripcion = selectEl.options[selectEl.selectedIndex]?.text ?? `Código ${codigo}`;

            const fechaDesdeEl = row.querySelector('.componenteFechaInicioPerfil');
            const fechaFinEl = row.querySelector('.componenteFechaFinPerfil');
            if (!fechaDesdeEl || !fechaFinEl) {
                console.warn('Elementos de fecha no encontrados en la fila', index);
                return;
            }

            elementos.push({
                codigo,
                descripcion,
                porcentaje: 100,
                fechaDesde: fechaDesdeEl.getValueDate(),
                fechaHasta: fechaFinEl.getValueDate()
            });
        });

        if (hasInvalidPerfil) return false;

        let data = {
            elementos,
            fechaAlta: null,
            fechaBaja: null,
            labelElemento: 'perfil'
        };

        if (!this.validateDatesHelper.validarFechasTabla(data)) return false;

        return true;
    }
    //#region SEND PERFILES
    async sendPerfiles(rows) {
        this.notyf.confirm('¿Estás seguro de que deseas guardar los cambios?', async () => {
            // Deshabilitar todo:
            this.tableHeader.classList.add('disabledAll');
            this.tableWrapper.classList.add('disabledAll');

            let lengthRequests = rows.length;

            if (lengthRequests === 0) {
                this.notyf.info('No hay cambios para guardar');
                return;
            }

            // Deshabilitar el botón de guardar durante el proceso
            this.$btnGuardarPerfiles.disabled = true;
            this.textGuardarPerfiles.classList.add('d-none');
            this.spinnerGuardarPerfiles.classList.remove('d-none');
            this.spinnerGuardarPerfiles.style.display = 'inline-block';

            await sleep(700); // Pequeña pausa para mostrar el spinner

            try {
                // Crear promesas para todas las peticiones
            const promises = Array.from(rows).map(async (row) => { // Agregar parámetro i aquí
                let method = "";
                let data = {
                    recurcod: this.codigoRecurso,
                    perfilcod: row.querySelector("select[name='selectPerfil']").value, // Cambiar rows[i] por row
                };

                if (row.hasAttribute('newRow')) { // Cambiar rows[i] por row
                    method = "POST";
                    data.fechaIni = row.querySelector(".componenteFechaInicioPerfil").getValueFormatBBDD(); // Cambiar rows[i] por row
                    const fechaFinValue = row.querySelector(".componenteFechaFinPerfil").getValueFormatBBDD(); // Cambiar rows[i] por row
                    data.fechaFin = fechaFinValue === "" ? "9999-12-31" : fechaFinValue;

                } else if (row.hasAttribute('rowEditingPerfil')) { // Cambiar rows[i] por row
                    method = "PUT";
                    const fechaInicioDefault = row.querySelector(".componenteFechaInicioPerfil").getAttribute("data-default-date"); // Cambiar rows[i] por row
                    data.fechaIniOld = moment(fechaInicioDefault, "DD/MM/YYYY").format("YYYY-MM-DD");
                    data.perfilcodOld = row.querySelector("select[name='selectPerfil']").getAttribute("data-default"); // Cambiar rows[i] por row
                    data.fechaIni = row.querySelector(".componenteFechaInicioPerfil").getValueFormatBBDD(); // Cambiar rows[i] por row
                    const fechaFinValue = row.querySelector(".componenteFechaFinPerfil").getValueFormatBBDD(); // Cambiar rows[i] por row
                    data.fechaFin = fechaFinValue === "" ? "9999-12-31" : fechaFinValue;
                }

                try {
                    const result = await this.dataManager.savePerfil(method, data);
                    return {
                        success: result.code === 200,
                        result
                    };
                } catch (error) {
                    return {
                        success: false,
                        error
                    };
                }
            });

                // Esperar a que todas las promesas se resuelvan
                const results = await Promise.allSettled(promises);

                // Contar resultados exitosos y fallidos
                let cntRequestsDone = 0;
                let cntRequestFall = 0;

                results.forEach(result => {
                    if (result.status === 'fulfilled' && result.value.success) {
                        cntRequestsDone++;
                    } else {
                        cntRequestFall++;
                    }
                });

                // Mostrar mensaje de resultado
                if (cntRequestFall === 0) {
                    this.sendResponse = true;
                }
            } catch (error) {
                this.sendResponse = false;
            } finally {
                // Restaurar el estado del botón de guardar
                this.textGuardarPerfiles.classList.remove('d-none');
                this.spinnerGuardarPerfiles.classList.add('d-none');
                this.spinnerGuardarPerfiles.style.display = 'none';
                // Habilitar de nuevo la tabla y el header
                this.tableWrapper.classList.remove('disabledAll');

                if(this.sendResponse){
                    this.notyf.success(`Registros guardados correctamente`);
                    await this.getData(this.codigoRecurso);
                } else {
                    this.notyf.error('Error al guardar los cambios');
                    this.$btnGuardarPerfiles.disabled = false;
                }

                this.tableHeader.classList.remove('disabledAll');            
            }
        });
    }

    //#region BORRAR PERFIL
    async borrarPerfil(event, row) {
        event.stopPropagation(); // Evitar que el evento se propague y active otros manejadores

        let perfilNombre = row.querySelector("select[name='selectPerfil']");
        let textoOpcionSeleccionada = perfilNombre.options[perfilNombre.selectedIndex].text;
        let fechaInicio = row.querySelector(".componenteFechaInicioPerfil").getValue();

        this.notyf.confirm(
            `¿Confirma que desea eliminar el perfil "${textoOpcionSeleccionada}" con fecha inicio ${fechaInicio}?`,
            async () => {
                let data = {
                    perfilcod: row.querySelector("select[name='selectPerfil']").value,
                    recurcod: this.codigoRecurso,
                    fechaIni: row.querySelector(".componenteFechaInicioPerfil").getValueFormatBBDD()
                };

                try {
                    const jsonDelete = await this.dataManager.borrarPerfilRecurso(data);

                    if (jsonDelete.code === 200) {
                        this.notyf.success('Perfil eliminado correctamente');
                        row.classList.add('fade-out'); // Animación de desvanecimiento hacia la derecha

                        row.addEventListener('animationend', function () {
                            row.remove(); // Eliminar la fila del DOM una vez termine la animación

                            //callback de borrado
                            if (this.deleteRowCallback) {
                                this.deleteRowCallback(row);
                            }
                            this.checkEmptyTableBody();
                        }.bind(this));
                    } else {
                        this.notyf.error('Error al eliminar el perfil');
                    }
                } catch (error) {
                    this.notyf.error('Error al eliminar el perfil');
                }
            });
    }

    checkEmptyTableBody() {
        if (this.$tableBody.children.length === 0) {
            this.tableManager.showStatusMessage('No hay Perfiles para este recurso');
            this.$btnGuardarPerfiles.disabled = true;
        } else if (!this.$tableBody.querySelectorAll('[rowEditingPerfil="true"]').length && !this.$tableBody.querySelectorAll('[newRow="true"]').length) {
            // Si no quedan filas en edicion, deshabilitar el botón de guardar
            this.$btnGuardarPerfiles.disabled = true;
        }
    }


    //#region FORCE CANCEL EDIT
    forceCancelEdit(row) {

        const perfilCod = row.getAttribute('perfilCod');
        const perfilDesde = row.getAttribute('perfilDesde');

        // Corrección: usar PERREC_DESDE en lugar de PER_DESDE
        const perfilOriginal = this.perfilesCache.find(perfil =>
            perfil.PER_COD == parseInt(perfilCod) &&
            perfil.PERREC_DESDE.date === perfilDesde
        );

        if (!perfilOriginal) return;

        const PER_TARIFA = perfilOriginal.PER_TARIFA;

        row.querySelector("select[name='selectPerfil']").value = perfilOriginal.PER_COD; // Cambiar PER_CELULA por PER_COD
        row.querySelector("input[type='number']").value = PER_TARIFA ? Number(PER_TARIFA).toFixed(2) : '0.00';
        row.querySelectorAll("td").forEach(td => td.classList.add('td-SinEstilo'));

        const fechaInicioComponent = row.querySelector(".componenteFechaInicioPerfil");
        if (fechaInicioComponent) {
            fechaInicioComponent.setValueWithOutEmit(fechaInicioComponent.getAttribute("data-default-date"));
        }
        const celDesde = fechaInicioComponent.getValue();

        const fechaFinComponent = row.querySelector(".componenteFechaFinPerfil");
        if (fechaFinComponent) {
            let currentDate = moment().subtract(1, "month").endOf("month").format("DD/MM/YYYY");
            let currentDateText = moment(currentDate, "DD/MM/YYYY").toDate();
            let dateTextDesde = moment(celDesde, "DD/MM/YYYY").toDate();

            if (dateTextDesde > currentDateText) {
                currentDate = moment().endOf("month").format("DD/MM/YYYY");
            }

            fechaFinComponent.setValueWithOutEmit(currentDate);
            fechaFinComponent.classList.add('dateClosed');
        }

        const perfilesAcciones = row.querySelector('.perfilesAcciones');
        perfilesAcciones.innerHTML = this.borrarBtn;

        const btnBorrar = perfilesAcciones.querySelector('.btnBorrarPerfil');
        if (btnBorrar) {
            btnBorrar.addEventListener('click', (e) => this.borrarPerfil(e, row));
        }

        row.querySelectorAll('.componenteFechaInicioPerfil, .componenteFechaFinPerfil').forEach(element => {
            element.classList.add('td-SinEstilo');
        });
        row.querySelectorAll('.td-SinEstilo').forEach(td => td.classList.add('td-SinEstilo'));

    }

    //#region CANCELAR EDICION
    cancelarEdicion(event, row) {
        event.stopPropagation(); // Evitar que el evento se propague y active otros manejadores
        this.tableManager.deselectSelectedRow();


        if (row.getAttribute('newRow') === 'true') {
            row.remove();
            this.$btnAddPerfil.classList.remove("btnDisabled");
            // Si no quedan filas, mostrar mensaje de estado
            if (this.$tableBody.children.length === 0) {
                this.tableManager.showStatusMessage('No hay perfiles para este recurso');
            }

            // Si no quedan filas en edicion, 
            if (!this.$tableBody.querySelector('[rowEditingPerfil="true"]')) {
                this.$btnGuardarPerfiles.disabled = true;
            }

            // La fila con dateClosed, restauramos su valor original en fecha fin
            let dateClosedElement = this.$tableBody.querySelector('.dateClosed');
            if (dateClosedElement) {
                dateClosedElement.setValueWithOutEmit(dateClosedElement.getAttribute("data-default-date"));
                dateClosedElement.classList.remove('dateClosed');
            }

            this.checkEmptyTableBody();

            return;
        }

        this.$tableBody.querySelector('.dateClosed') ?.classList.remove('dateClosed');


        const perfilCod = row.getAttribute('perfilCod');
        const perfilDesde = row.getAttribute('perfilDesde');
        row.removeAttribute('rowEditingPerfil');

        // Corrección: usar PERREC_DESDE en lugar de PER_DESDE
        const perfilOriginal = this.perfilesCache.find(perfil =>
            perfil.PER_COD == parseInt(perfilCod) &&
            perfil.PERREC_DESDE.date === perfilDesde
        );

        if (!perfilOriginal) return;

        const PER_TARIFA = perfilOriginal.PER_TARIFA;

        row.querySelector("select[name='selectPerfil']").value = perfilOriginal.PER_COD; // Cambiar PER_CELULA por PER_COD
        row.querySelector("input[type='number']").value = PER_TARIFA ? Number(PER_TARIFA).toFixed(2) : '0.00';
        row.querySelectorAll("td").forEach(td => td.classList.add('td-SinEstilo'));

        const fechaInicio = row.querySelector(".componenteFechaInicioPerfil");
        if (fechaInicio) {
            fechaInicio.setValueWithOutEmit(fechaInicio.getAttribute("data-default-date"));
        }

        const fechaFin = row.querySelector(".componenteFechaFinPerfil");
        if (fechaFin) {
            fechaFin.setValueWithOutEmit(fechaFin.getAttribute("data-default-date"));
        }

        const perfilesAcciones = row.querySelector('.perfilesAcciones');
        perfilesAcciones.innerHTML = this.borrarBtn;

        const btnBorrar = perfilesAcciones.querySelector('.btnBorrarPerfil');
        if (btnBorrar) {
            btnBorrar.addEventListener('click', (e) => this.borrarPerfil(e, row));
        }

        row.querySelectorAll('.componenteFechaInicioPerfil, .componenteFechaFinPerfil').forEach(element => {
            element.classList.add('td-SinEstilo');
        });

        // Si no quedan filas en edicion, 
        if (!this.$tableBody.querySelectorAll('[rowEditingPerfil="true"]').length && !this.$tableBody.querySelectorAll('[newRow="true"]').length) {
            this.$btnGuardarPerfiles.disabled = true;
        }

        this.initTippyButtons();
    }

    //#region CHANGE TARIFA
    changeTarifa(selectElement) {
        const selectedOption = selectElement.options[selectElement.selectedIndex];
        const tarifaInput = selectElement.closest('tr').querySelector('.inputTarifa');
        if (tarifaInput) {
            tarifaInput.value = (parseFloat(selectedOption.dataset.tarifa) || 0.00).toFixed(2);
        }
    }

    //#region CHANGE FECHA FIN PERFIL
    changeFechaFinPerfil() {
        // Usar shadowRoot para acceder a los elementos dentro del Shadow DOM
        const tableRows = this.$tableBody.querySelectorAll("tr");

        tableRows.forEach(row => {
            const fechaInicioComponent = row.querySelector(".componenteFechaInicioPerfil");
            const fechaFinComponent = row.querySelector(".componenteFechaFinPerfil");

            if (!fechaInicioComponent || !fechaFinComponent) return;

            const celDesde = fechaInicioComponent.getValue();
            const celHasta = fechaFinComponent.getValue();

            if (celHasta === "" || celHasta === "31/12/9999") {

                if (row.hasAttribute("rowEditingPerfil")) {
                    this.forceCancelEdit(row);
                    return;
                }

                // Agregar clase usando classList
                row.classList.add("rowChangePerfil");
                row.setAttribute("rowEditingPerfil", "true");

                let currentDate = moment().subtract(1, "month").endOf("month").format("DD/MM/YYYY");
                let currentDateText = moment(currentDate, "DD/MM/YYYY").toDate();
                let dateTextDesde = moment(celDesde, "DD/MM/YYYY").toDate();

                if (dateTextDesde > currentDateText) {
                    currentDate = moment().endOf("month").format("DD/MM/YYYY");
                }

                fechaFinComponent.setValueWithOutEmit(currentDate);
                fechaFinComponent.classList.add("dateClosed");

                // Definir boolFechaFinChange como propiedad de la clase si no existe
                this.boolFechaFinChange = true;
            }
        });
    }

    //#region RENDER DATA
    renderData(perfiles) {
        this.tableManager.emptyTableBody();
        this.$btnAddPerfil.classList.remove("btnDisabled");
        this.$btnGuardarPerfiles.disabled = true;

        if (perfiles.length === 0) {
            this.tableManager.showStatusMessage('No hay perfiles para este recurso');
            return;
        }

        perfiles.forEach(perfil => {
            const perDesde = this.formatFecha(new Date(perfil.PERREC_DESDE.date));
            const perHasta = this.formatFecha(new Date(perfil.PERREC_HASTA.date));

            // Aplicar el formato una sola vez con todos los datos
            let rowHTML = componentTemplate.rowTemplatePerfiles.stringFormat({
                perfilDesc: `<select class='selectPerfil form-select form-select-sm' data-default='${perfil.PER_COD}' name='selectPerfil'>${this.domListPerfil}</select>`,
                perfilTarifa: `<input type='number' data-default='${Number(perfil.PER_TARIFA).toFixed(2)}' class='inputTarifa form-control form-control-sm' name='inputTarifa' value='${Number(perfil.PER_TARIFA).toFixed(2)}' required>`,
                perfilDesde: `<date-picker class='td-SinEstilo componenteFechaInicioPerfil controlForm' data-first-day='true' data-default-date='${perDesde}' emit='true'></date-picker>`,
                perfilHasta: `<date-picker class='td-SinEstilo componenteFechaFinPerfil controlForm' data-default-date='${perHasta}'></date-picker>`,
                accionBtn: this.borrarBtn
            });


            // Crear el elemento template y añadir al tbody
            const template = document.createElement('template');
            template.innerHTML = rowHTML;
            const trFragment = template.content.cloneNode(true);

            const trElement = trFragment.querySelector('tr');
            if (trElement) {
                trElement.setAttribute('perfilCod', perfil.PER_COD);
                trElement.setAttribute('perfilDesde', perfil.PERREC_DESDE.date);
            }

            this.$tableBody.appendChild(trFragment);
            if (this.componentType === 'Todos') {
                this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.add('d-none'));
            } else {
                this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.remove('d-none'));
            }

            this.addDatePickerListeners(trElement);
            const perfilSelect = trElement.querySelector('.selectPerfil');
            if (perfilSelect) {
                // Ocultar opciones que no son del año actual
                Array.from(perfilSelect.options).forEach(option => {
                    const optionYear = parseInt(option.dataset.year);
                    const currentYear = new Date().getFullYear();

                    if (optionYear !== currentYear) {
                        option.style.display = 'none';
                    }
                });

                // Seleccionar la opción correcta basada en el perfil actual
                perfilSelect.value = perfil.PER_COD;
            }

            const selectElement = trElement.querySelector("select[name='selectPerfil']");
            if (selectElement) {
                selectElement.value = perfil.PER_COD;
            }

            const btnBorrar = trElement.querySelector('.btnBorrarPerfil');
            if (btnBorrar) {
                btnBorrar.addEventListener('click', (e) => this.borrarPerfil(e, trElement));
            }
        });

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

        this.initTippyButtons();
    }

    //#region CLICK ROW
    clickRow(row) {

        if (this.componentType === 'Todos') {
            return;
        }

        this.$btnGuardarPerfiles.disabled = false;

        if (row.querySelector(".componenteFechaFinPerfil").classList.contains("dateClosed")) {
            return; // Si la fecha está cerrada, no permitir la edición
        }

        this.$btnGuardarPerfiles.disabled = false;

        row.querySelectorAll('.td-SinEstilo').forEach(td => {
            // Excluir elementos que contengan input de tarifa
            if (!td.querySelector('.inputTarifa')) {
                td.classList.remove('td-SinEstilo');
            }
        });

        const perfilAcciones = row.querySelector('.perfilesAcciones');
        if (!row.hasAttribute('newRow')) {
            perfilAcciones.innerHTML = this.cancelarBtn;
            row.setAttribute('rowEditingPerfil', 'true');
        }
        const btnCancelar = perfilAcciones.querySelector('.btnAddCancelPerfil');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', (e) => this.cancelarEdicion(e, row));
        }
    }

    formatFecha(fecha) {
        return `${fecha.getDate().toString().padStart(2, '0')}/${(fecha.getMonth() + 1).toString().padStart(2, '0')}/${fecha.getFullYear()}`;
    }

    addDatePickerListeners(rowElement) {
        const datePickers = rowElement.querySelectorAll('date-picker');
        datePickers.forEach(datePicker => {
            datePicker.addEventListener('date-picker-input', this.receiveDateInput.bind(this));
        });
    }

    //#region GET DATA
    async getData(codigoRecurso, componentType) {
        this.tableManager.emptyTableBody();

        // Si el componenteType, es Todos, ocultamos los botones de añadir y guardar
        if (componentType === 'Todos') {
            this.$btnAddPerfil.style.display = 'none';
            this.$btnGuardarPerfiles.style.display = 'none';
            this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.add('d-none'));
        } else {
            this.shadowRoot.querySelectorAll('.columnaOculta').forEach(cell => cell.classList.remove('d-none'));

            this.$btnAddPerfil.classList.add("btnDisabled");
            this.tableManager.emptyTableBody();
            this.$btnGuardarPerfiles.disabled = true;
            this.$btnAddPerfil.style.display = 'block';
            this.$btnGuardarPerfiles.style.display = 'block';
        }

        const row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: Array.from(this.$tableHeaders).filter(th => {
                const computedStyle = window.getComputedStyle(th);
                return computedStyle.display !== 'none';
            }).length,
            mensaje: 'Obteniendo perfiles...'
        });

        const template = document.createElement('template');
        template.innerHTML = row;
        this.$tableBody.appendChild(template.content.cloneNode(true));

        this.componentType = componentType;
        this.codigoRecurso = codigoRecurso;
        const perfiles = await this.dataManager.obtenerPerfiles(parseInt(codigoRecurso));
        this.perfilesCache = perfiles.data;
        this.renderData(perfiles.data);
    }

    async getDataPerfiles(CODES) {
        return await this.dataManager.obtenerPerfilesExcel(CODES);
    }

    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const deleteBtns = this.shadowRoot.querySelectorAll('.btnBorrarPerfil');
        [...deleteBtns].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Eliminar Perfil',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }

    getTableHeaders() {
        const headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        let headers = headerCells.map(th => th.innerText.trim());
        headers.unshift('RECURSO');

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = ['string', ...headerCells.map(th => (th.getAttribute('type') || '').toLowerCase())];
        return { headers, columnTypes };
    }

}

customElements.define('perfiles-component', Perfiles);