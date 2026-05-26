import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './registroIncurridosTemplate.js?v=20260220_1';
import {
    RegistroIncurridosData
} from './registroIncurridosData.js?v=20260220_1';
import {
    RegistroIncurridosModal
} from '../RegistroIncurridos-Modal/registroIncurridosModal.js?v=20260220_1';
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
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    Export2Documents
} from '../Export2Documents/Export2Documents.js?v=20260220_1';

export class RegistroIncurridos extends HTMLElementBase {

    dataManager = new RegistroIncurridosData();
    DOMListTecnologias = '';
    diasIntervalo = [];
    totales = [];
    incurridosDataCache;
    incurridosAnterioresCache;
    calendarioDescripcion = '';
    mapaCalendario = {};
    overtimeTotales = [];
    incurridoJornadaTotales = [];
    rowToEdit = null;
    changesOnTable = 0;
    tarjetasJiraNonFound = [];
    _prevDatePickerValue = null;
    _skipWeekChangeConfirm = false;
    firstCharged = false;
    _personas = [];
    recurCodSelected = null;
    PermisosVisibilidad = null;
    recurdescSelected = null;
    
    borrarBtn = `<button class="btn botonEspecial btn-sm borrarHistoria">
        <img src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida">
    </button>`;

    editarBtn = `<button class="btn botonEspecial btn-sm editarHistoria">
        <img src="../assets/IMG/iconReténEditar.png" class="imgBtn imgReducida">
    </button>`;

    expandedBtn = `<button class="btn botonEspecial btn-sm expandRowBtn expanded">
        <span class="arrow">▲</span>
    </button>`;

    /*** GETTERS ***/
    get btnAddTarjeta() {
        return this.shadowRoot.getElementById('btnAddTarjeta');
    }
    get btnSaveTarjeta() {
        return this.shadowRoot.getElementById('btnSaveTarjeta');
    }
    get semana() {
        return this.shadowRoot.getElementById('periodo');
    }
    get tbody() {
        return this.shadowRoot.getElementById('tbodyRegistroIncurridos');
    }
    get table() {
        return this.shadowRoot.getElementById('registroIncurridosTable');
    }
    get tableHeader() {
        return this.shadowRoot.getElementById('theadRegistroIncurridos');
    }
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    get btnPreviousWeek() {
        return this.shadowRoot.getElementById('btnPreviousWeek');
    }
    get btnNextWeek() {
        return this.shadowRoot.getElementById('btnNextWeek');
    }

    get infoCalendario() {
        return this.shadowRoot.getElementById('infoCalendario');
    }

    get $copyWeekBtn() {
        return this.shadowRoot.getElementById("copyWeekBtn");
    }

    get $exportExcelPorFecha() {
        return this.shadowRoot.getElementById("exportExcelPorFecha");
    }

    get $excelIcon() {
        return this.shadowRoot.getElementById("excelIcon")
    }

    get $spinnerIcon() {
        return this.shadowRoot.getElementById("spinnerIcon")
    }

    get $excelText() {
        return this.shadowRoot.querySelector(".excel-text")
    }

    get $searchPersonasBtn() {
        return this.shadowRoot.getElementById("searchPersonasBtn");
    }

    get DataPickerPersona() {
        return this.shadowRoot.querySelector('slot[name="dataPickerPersonaComponent"]').assignedElements()[0];
    }

    get personaSeleccionada() {
        return this.shadowRoot.getElementById("personaSeleccionada");
    }

    get insertResourcesSection() {
        return this.shadowRoot.getElementById("insertResourcesSection");
    }

    get recurdesc() {
      return this.dataset.recurdesc || '';
    }

    get recurcod() {
      return this.dataset.recurcod || '';
    }

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    /** @type {RegistroIncurridosModal} */
    get modal() {
        return this.shadowRoot.querySelector('slot[name="ModalSlot"]').assignedElements()[0];
    }

    /**
     *@type {Export2Documents}
     */
    get $export2DocumentsComponent() {
        return document.getElementById("Export2DocumentsSlot");
    }

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }
    /** @type {DatePicker} */
    get datePicker() {
        return this.shadowRoot.querySelector('slot[name="datePickerComponent"]').assignedElements()[0];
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
        this._onWeekChange = this.onWeekChange.bind(this);
    }

    connectedCallback() {
        this.addEventListener('date-picker-week-input', this._onWeekChange);
        this.addEventListener('historia-selected-event', this.addHistoriaFromModal.bind(this));
        this.addEventListener('data-picker-reset', this._handleDataPickerRequest.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
        document.addEventListener('export-to-document', this._receiveExportToDocumentEvent.bind(this));
        this.addEventListener('data-picker-apply', this._handleDataPickerApply.bind(this));

    }

    disconnectedCallback() {
        this.removeEventListener('date-picker-week-input', this._onWeekChange);
    }

    _receiveExportToDocumentEvent(e) {
        const filePath = "../assets/Documents/Manual de Usuario - Registro de Incurridos.pdf";
        this.$export2DocumentsComponent.setFilePath(filePath); // Establecer la ruta del archivo en el componente de exportación a documentos
    }

    //#region EXPORTAR A EXCEL
    _receiveExportToExcelEvent(e) {

        const isProject2 = this.userProject && parseInt(this.userProject) === 2;
        const columnKey = isProject2 ? 'Tarea Gadget' : 'Tecnología';

        const data = this.tableManager.getDataFromTableVisibleAndNotVisible();

        // 1️⃣ Filtrar filas que no sean totales
        let filteredData = data.filter(row => {
            return row.class !== 'totalRow' &&
                row.class !== 'totalRowIncurridoJornada' &&
                row.class !== 'totalRowCalendar' &&
                row.class !== 'totalRowOvertime';
        });

        // 2️⃣ Eliminar filas sin horas (> 0 en cualquier columna numérica)
        filteredData = filteredData.filter(row => {
            return Object.values(row).some(val => {
                const num = parseFloat(String(val).replace(',', '.'));
                return !isNaN(num) && num > 0;
            });
        });

        const mappedData = filteredData.map(row => {

            let parentRow;
            const keyRow = row['data-keyrow'];

            if (row.class?.includes('row-detail')) {
                parentRow = filteredData.find(r =>
                    r['data-keyrow'] === keyRow &&
                    r.class?.includes('row-main')
                );
            } else {
                parentRow = row;
            }

            const keysRow = Object.keys(row);
            const diasObj = {};

            this.diasIntervalo.forEach(diaExport => {

                const diaNumero = diaExport.split('/')[0];

                const keyReal = keysRow.find(k => {
                    const match = k.match(/\d+$/);
                    return match && match[0] === diaNumero;
                });

                if (keyReal) {
                    const rawValue = row[keyReal];

                    // ✅ Convertimos a número real para Excel
                    const num = parseFloat(String(rawValue).replace(',', '.'));

                    diasObj[diaExport] = !isNaN(num) ? Number(num.toFixed(2)) : '';
                } else {
                    diasObj[diaExport] = '';
                }
            });

            return {
                Origen: parentRow['data-incurridotype'] || '',
                'Tipo de Trabajo': parentRow['Tipo de Trabajo'] || '',
                Padre: parentRow['Padre'] || '',
                Tarea: parentRow['Tarea'] || '',
                [columnKey]: parentRow[columnKey] || '',
                'Horas Extra': row['data-incurridohourtype'] === '2' ? 'Si' : 'No',
                ...(isProject2 ? {} : {
                    'TRACEABILITY': row['data-traceability'] || '',
                    'ID ALMA': row['data-idalma'] || '',
                }),
                ...diasObj
            };
        });
        
        // 3️⃣ Quitar registros que tras el mapeo no tengan horas > 0
        const finalData = mappedData.filter(row => {
            return this.diasIntervalo.some(dia => {
                const val = row[dia];
                return typeof val === 'number' && val > 0;
            });
        });


        // Inicializar Excel
        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        this.$export2ExcelComponent.addWorksheet('Historial Incurridos');

        // 4️⃣ Obtener headers de la tabla y reemplazar los días por formato DD/MM/YYYY
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        let rawHeaders = headerCells.map(th => th.innerText.trim());

        // Insertar "ID ALMA" y "TRACEABILITY" después de la columna de proyecto (solo si no es proyecto 2)
        const columnIdx = rawHeaders.findIndex(h => h === columnKey);
        if (!isProject2 && columnIdx !== -1) {
            rawHeaders.splice(columnIdx + 1, 0, 'ID ALMA', 'TRACEABILITY');
        }

        // Obtener las claves de fecha del primer objeto de finalData
        const dateKeysFromData = finalData.length > 0
            ? Object.keys(finalData[0]).filter(key => /^\d{2}\/\d{2}\/\d{4}$/.test(key))
            : this.diasIntervalo;

        // Reemplazar los headers de días (formato "Lun 02", "Mar 03", etc.) por formato fecha
        const dayHeaderRegex = /^(Lun|Mar|Mié|Jue|Vie|Sáb|Dom)\s\d{2}$/;
        let dateIndex = 0;
        const headers = rawHeaders.map(header => {
            if (dayHeaderRegex.test(header)) {
                const dateKey = dateKeysFromData[dateIndex];
                dateIndex++;
                return dateKey || header;
            }
            return header;
        });

        // Insertar "Horas Extra" antes de la primera columna de fecha si no existe
        const firstDateIndex = headers.findIndex(h => /^\d{2}\/\d{2}\/\d{4}$/.test(h));
        if (firstDateIndex !== -1 && !headers.includes('Horas Extra')) {
            headers.splice(firstDateIndex, 0, 'Horas Extra');
        }

        const columnTypes = headers.map(h => {
            if (h === 'Horas Extra') return 'string';
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(h)) return 'numeric';
            return '';
        });

        // 5️⃣ Añadir cabecera al Excel
        this.$export2ExcelComponent.addRowToWorksheet('Historial Incurridos', headers);
        this.$export2ExcelComponent.createExcelRows('Historial Incurridos', headers, finalData, columnTypes);
        
        columnTypes.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType('Historial Incurridos', idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType('Historial Incurridos', idx + 1, '#,##0.00');
            }
        });

        // 7️⃣ Exportar archivo
        const inicioSemana = this.diasIntervalo[0] || '';
        const finSemana = this.diasIntervalo[6] || '';

        let nombreArchivo;             
        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('modificar-incurridos-gs')) {
            nombreArchivo = `Registro_Incurridos_${this.recurdescSelected}_${inicioSemana.replace(/\//g, '-')}_a_${finSemana.replace(/\//g, '-')}.xlsx`;
        } else {
            nombreArchivo = `Registro_Incurridos_${inicioSemana.replace(/\//g, '-')}_a_${finSemana.replace(/\//g, '-')}.xlsx`;
        }

        this.$export2ExcelComponent.write(nombreArchivo);
    }

    async openPersonaDataPicker() {
        if(this._personas.length === 0) {
           const personas = await this.dataManager.obtenerRecursos();
           this._personas = personas.data;
        }

        if(this.recurCodSelected !== null) {
            this.DataPickerPersona.openModal(this._personas, this.recurCodSelected);
        } else {
            this.DataPickerPersona.openModal(this._personas, this.recurcod);
        }
    }

    _reloadCurrentWeekData() {
        this.semana.value = ''; // Limpiar el date picker para forzar el cambio de semana y recarga de datos
        let currentMonday = this.datePicker.getValue();
        currentMonday = this.parseDate(currentMonday);
        const currentSunday = new Date(currentMonday);
        currentSunday.setDate(currentMonday.getDate() + 6);

        const fmt = d => `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
        this.getData(fmt(currentMonday), fmt(currentSunday));
    }

    _handleDataPickerApply(e){
        e.stopPropagation();
        const recurData = e.detail.selectedData;
        const currentMonday = this.parseDate(this.datePicker.getValue());
        const currentSunday = new Date(currentMonday);
        currentSunday.setDate(currentMonday.getDate() + 6);
    
        const fmt = d => `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;

        const unsavedRows = this.tbody.querySelectorAll("tr.filasNoGuardadas").length;
        const mainQuestion = `¿Desea cargar los incurridos de ${recurData['RECUR_DESC']} en el periodo del ${fmt(currentMonday)} al ${fmt(currentSunday)}?`;
        // Mostramos una notyf para confirmar si cargar los datos del recurso seleccionado
        this.notyf.confirm(
            unsavedRows > 0
                ? `Hay cambios sin guardar, si cambia de recurso se perderán los cambios. ${mainQuestion}`
                : mainQuestion,
            () => {
                this.personaSeleccionada.textContent = recurData['RECUR_DESC'];
                this.personaSeleccionada.title = recurData['RECUR_DESC'];
                this.recurdescSelected = recurData['RECUR_DESC'];
                this.recurCodSelected = recurData['id'];
                this._reloadCurrentWeekData();
            },
            () => {
                // Si cancelan, no hacemos nada y dejamos el recurso anterior seleccionado (si había)
                this.DataPickerPersona.deselectRow(); // Deseleccionamos la persona en el DataPicker para reflejar que no se ha cambiado
            }
        );
    }

    _handleDataPickerRequest(e) {
        e.stopPropagation();
        const {type} = e.detail;
        const {tipoPersona} = e.detail;
        this.dataManager.obtenerRecursos(tipoPersona.toUpperCase()).then(async response => {
            if (response.code === 200) {
                this.DataPickerPersona.refreshData(response.data);
            }
        });
    
    }

    //#region EXPORTAR A EXCEL POR FECHA
    async _receiveExportToExcelByDates(e) {
        const isProject2 = this.userProject && parseInt(this.userProject) === 2;
        const columnKey = isProject2 ? 'Tarea Gadget' : 'Tecnología';
        this.notyf.actionButtonWithDatePicker(
            'Seleccione el rango de semanas que desea exportar:',
            'Aceptar',
            async (selectedDate) => {
                    try {

                        // Si la fecha 1 es menor que la fecha 0, mostrar error
                        const fecha1 = new Date(selectedDate[0].split('/').reverse().join('-'));
                        const fecha2 = new Date(selectedDate[1].split('/').reverse().join('-'));
                        if (fecha1 > fecha2) {
                            this.notyf.error("La fecha 'Desde' no puede ser mayor que la fecha 'Hasta'. Por favor, seleccione un rango de fechas válido.");
                            return;
                        }

                        this.$exportExcelPorFecha.disabled = true;
                        this.$exportExcelPorFecha.classList.add("disabledExcel");
                        this.$excelIcon.classList.add("iconsNone");
                        this.$spinnerIcon.classList.remove("iconsNone");

                        const dataToExport = await this.dataManager.getDataForExcelExport(selectedDate[0], selectedDate[1], this.recurCodSelected);
                        const data = dataToExport.data;
                        const mapa = {};

                        // Función para generar rango de fechas DD/MM/YYYY
                        const generarRangoFechas = (fechaInicio, fechaFin) => {
                            const resultado = [];
                            const [diaIni, mesIni, anioIni] = fechaInicio.split('/').map(Number);
                            const [diaFin, mesFin, anioFin] = fechaFin.split('/').map(Number);

                            const inicio = new Date(anioIni, mesIni - 1, diaIni);
                            const fin = new Date(anioFin, mesFin - 1, diaFin);
                            const fechaActual = new Date(inicio);

                            while (fechaActual <= fin) {
                                const dia = String(fechaActual.getDate()).padStart(2, '0');
                                const mes = String(fechaActual.getMonth() + 1).padStart(2, '0');
                                const anio = fechaActual.getFullYear();
                                resultado.push(`${dia}/${mes}/${anio}`);
                                fechaActual.setDate(fechaActual.getDate() + 1);
                            }

                            return resultado;
                        };

                        // Función para normalizar fechas a DD/MM/YYYY
                        const formatearFecha = (fechaStr) => {
                            if (!fechaStr) return '';
                            let dia, mes, anio;
                            if (fechaStr.includes('-')) {
                                // YYYY-MM-DD -> DD/MM/YYYY
                                [anio, mes, dia] = fechaStr.split('-');
                            } else if (fechaStr.includes('/')) {
                                // DD/MM/YYYY -> DD/MM/YYYY
                                [dia, mes, anio] = fechaStr.split('/');
                            } else {
                                return fechaStr;
                            }
                            return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${anio}`;
                        };

                        // Generar todas las fechas del rango para las columnas del Excel
                        const mapaDiasAImprimir = generarRangoFechas(selectedDate[0], selectedDate[1]);

                        // Procesar datos
                        data.forEach(item => {
                            const fechaStr = item.FECHA ?.date || item.FECHA;
                            const fechaFormateada = formatearFecha(fechaStr.split(' ')[0]);

                            // Usar directamente TIPO_TRABAJO como tipo
                            const tipo = item.WORK_TYPE || '';

                            const key = `${item.TIPO}||${tipo}||${item.WORK_ITEM_KEY}||${item.TECNOLOGIA_ID ?? ''}`;

                            const tipoIncurrido = item.TIPO === 'Normal' ? 'No' : 'Si';

                            // Insertar la información general si no existe
                            if (!mapa[key]) {
                                mapa[key] = {
                                    Origen: item.ORIGEN || '',
                                    'Tipo de Trabajo': tipo,
                                    Padre: item.PARENT || '',
                                    Tarea: `${item.WORK_ITEM_KEY || ''} - ${item.SUMMARY || ''}`.trim(),
                                    [columnKey]: isProject2 ? (item.TAREA || '') : (item.TECNOLOGIA_DESCRIPCION?.toUpperCase() || ''),
                                    ...(isProject2 ? {} : {
                                        'ID ALMA': item.ID_ALMA || '',
                                        'TRACEABILITY': item.TRACEABILITY || '',
                                    }),
                                    'Horas Extra': tipoIncurrido
                                };
                            }

                            // Agregar las horas del día correspondiente
                            if (fechaFormateada && item.HORAS) {
                                mapa[key][fechaFormateada] = item.HORAS;
                            }
                        });


                        // Inicializar Excel
                        if (this.$export2ExcelComponent.initWorkbook) this.$export2ExcelComponent.initWorkbook();
                        this.$export2ExcelComponent.addWorksheet('Historial Incurridos');

                        // Cabecera
                        const header = [
                            'Origen',
                            'Tipo de Trabajo',
                            'Padre',
                            'Tarea',
                            columnKey,
                            ...(isProject2 ? [] : ['ID ALMA', 'TRACEABILITY']),
                            'Horas Extra',
                           ...mapaDiasAImprimir
                        ];


                        this.$export2ExcelComponent.addRowToWorksheet('Historial Incurridos', header);
                        const columnTypes = header.map(col => {
                            // Si tiene formato dia/mes/año, es numerico (horas)
                            if (/^\d{2}\/\d{2}\/\d{4}$/.test(col)) {
                                return 'numeric';
                            }
                        });
                        
                        this.$export2ExcelComponent.createExcelRows('Historial Incurridos', header, Object.values(mapa), columnTypes);
                        
                        columnTypes.forEach((type, idx) => {
                            if (type === 'date') {
                                this.$export2ExcelComponent.changeColumnType('Historial Incurridos', idx + 1, 'dd/mm/yyyy');
                            } else if (type === 'numeric') {
                                this.$export2ExcelComponent.changeColumnType('Historial Incurridos', idx + 1, '#,##0.00');
                            }
                        });
                        
                        // Renombrar archivo con rango de fechas
                        const inicioSemana = formatearFecha(selectedDate[0]);
                        const finSemana = formatearFecha(selectedDate[1]);
                        let nombreArchivo;
                        
                        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('modificar-incurridos-gs')) {
                         nombreArchivo = `Registro_Incurridos_${this.recurdescSelected}_${inicioSemana.replace(/\//g, '-')}_a_${finSemana.replace(/\//g, '-')}.xlsx`;
                        } else {
                            nombreArchivo = `Registro_Incurridos_${inicioSemana.replace(/\//g, '-')}_a_${finSemana.replace(/\//g, '-')}.xlsx`;
                        }

                        this.$export2ExcelComponent.write(nombreArchivo);

                        this.$exportExcelPorFecha.disabled = false;
                        this.$exportExcelPorFecha.classList.remove("disabledExcel");
                        this.$excelIcon.classList.remove("iconsNone");
                        this.$spinnerIcon.classList.add("iconsNone");

                    } catch (error) {
                        console.error("Error al exportar a Excel por fecha:", error);
                        this.$exportExcelPorFecha.disabled = false;
                        this.$exportExcelPorFecha.classList.remove("disabledExcel");
                        this.$excelIcon.classList.remove("iconsNone");
                        this.$spinnerIcon.classList.add("iconsNone");
                        this.notyf.error("Ocurrió un error al exportar a Excel. Por favor, inténtelo de nuevo.");
                    }
                },
                true // showSecondPicker
        );
    }

    getPermisosVisibilidad() {
        // Generated by GitHub Copilot
        // Recuperar permisos de visibilidad desde localStorage de forma segura
        try {
            const permisos = localStorage.getItem('permisosVisibilidad');
            this.PermisosVisibilidad = permisos ? JSON.parse(permisos) : null;
        } catch (e) {
            this.PermisosVisibilidad = null;
        }
    }

    //#region TEMPLATE Y FECHA
    loadTemplate() {
        this.getPermisosVisibilidad()
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        if(this.PermisosVisibilidad && this.PermisosVisibilidad.includes('modificar-incurridos-gs')) {
            this.insertResourcesSection.innerHTML = componentTemplate.insertResources;
            this.personaSeleccionada.textContent = this.recurdesc;
            this.personaSeleccionada.title = this.recurdesc;
            this.insertResourcesSection.classList.remove("d-none");
            this.$searchPersonasBtn.addEventListener("click", this.openPersonaDataPicker.bind(this));
            this.recurdescSelected = this.recurdesc;
            tippy(this.$searchPersonasBtn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Recursos disponibles',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        } 

        this.setDate();
        this.tableManager = new TableManager(this.table);

        this.ProjectColumnsToRemove();

        this.notyf = new NotyfService();
        this.btnAddTarjeta.addEventListener('click', this.onAddTarjetaClick.bind(this));
        this.btnSaveTarjeta.addEventListener('click', this.guardarTarjeta.bind(this));
        this.$copyWeekBtn.addEventListener("click", this.copyWeek.bind(this));
        this.$exportExcelPorFecha.addEventListener("click", this._receiveExportToExcelByDates.bind(this));

        tippy(this.btnPreviousWeek, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Semana Anterior',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });


        tippy(this.btnNextWeek, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Semana Siguiente',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });

        tippy(this.$copyWeekBtn, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Añadir tareas de la semana anterior',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });

        tippy(this.$exportExcelPorFecha, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Exportar a Excel por fecha',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });


        this.btnPreviousWeek.addEventListener('click', this.onPreviousWeekClick.bind(this));
        this.btnNextWeek.addEventListener('click', this.onNextWeekClick.bind(this));

    }

    ProjectColumnsToRemove() {

        if(this.userProject && parseInt(this.userProject) === 2) {
            const columnToRemoves = this.tableManager.table.querySelectorAll('.PY1');
            columnToRemoves.forEach(col => col.remove());
        } else if(this.userProject && parseInt(this.userProject) === 1) {
            const columnToRemoves = this.tableManager.table.querySelectorAll('.PY2');
            columnToRemoves.forEach(col => col.remove());
        }
    }

    //#region FECHA - SEMANA ANTERIOR
    onPreviousWeekClick() {
        this.btnNextWeek.disabled = true;
        this.btnPreviousWeek.disabled = true;
        this.$copyWeekBtn.disabled = true;
        this.$exportExcelPorFecha.disabled = true;
        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = true;
        this.datePicker.disabled();
        const unsavedRows = this.tbody.querySelectorAll("tr.filasNoGuardadas").length;
        if (unsavedRows > 0 || this.changesOnTable > 0) {
            this.notyf.confirm(
                `Hay cambios sin guardar, ¿desea cambiar de semana de todos modos? Filas sin guardar: ${unsavedRows}, Filas para eliminar: ${this.changesOnTable}`,
                async () => {
                        this._skipWeekChangeConfirm = true; // <-- Añadido
                        this.datePicker.goToPreviousWeek();
                        this.changesOnTable = 0;
                    },
                    () => {
                        this.btnNextWeek.disabled = false;
                        this.btnPreviousWeek.disabled = false;
                        this.$copyWeekBtn.disabled = false;
                        this.$exportExcelPorFecha.disabled = false;
                        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;
                        this.datePicker.enabled();
                    }
            );
        } else {
            this._skipWeekChangeConfirm = true; // <-- Añadido
            this.datePicker.goToPreviousWeek();
        }

    }

    onNextWeekClick() {
        this.btnNextWeek.disabled = true;
        this.btnPreviousWeek.disabled = true;
        this.$copyWeekBtn.disabled = true;
        this.$exportExcelPorFecha.disabled = true;
        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = true;
        this.datePicker.disabled();
        const unsavedRows = this.tbody.querySelectorAll("tr.filasNoGuardadas").length;
        if (unsavedRows > 0 || this.changesOnTable > 0) {
            this.notyf.confirm(
                `Hay cambios sin guardar, ¿desea cambiar de semana de todos modos? Filas sin guardar: ${unsavedRows}, Filas para eliminar: ${this.changesOnTable}`,
                async () => {
                        this._skipWeekChangeConfirm = true; // <-- Añadido
                        this.datePicker.goToNextWeek();
                        this.changesOnTable = 0;
                    },
                    () => {
                        this.btnNextWeek.disabled = false;
                        this.btnPreviousWeek.disabled = false;
                        this.$copyWeekBtn.disabled = false;
                        this.$exportExcelPorFecha.disabled = false;
                        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;
                        this.datePicker.enabled();
                    }
            );
        } else {
            this._skipWeekChangeConfirm = true; // <-- Añadido
            this.datePicker.goToNextWeek();
        }

    }

    onWeekChange(event) {
        // Guardar la fecha anterior (antes de cambiar)
        const prevValue = this._prevDatePickerValue;
        this.btnNextWeek.disabled = true;
        this.btnPreviousWeek.disabled = true;
        this.$copyWeekBtn.disabled = true;
        this.$exportExcelPorFecha.disabled = true;
        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = true;
        this.datePicker.disabled();
        // Si la bandera está activa, saltar el confirm y resetear la bandera
        if (this._skipWeekChangeConfirm) {
            this._skipWeekChangeConfirm = false;
            this.proceedToWeekChange(event);
            this._prevDatePickerValue = this.datePicker.getValue();
            return;
        }

        // Comprobar si hay filas sin guardar, mostrar mensaje de confirmación
        const unsavedRows = this.tbody.querySelectorAll("tr.filasNoGuardadas").length;
        if (unsavedRows > 0 || this.changesOnTable > 0) {
            this.notyf.confirm(
                `Hay cambios sin guardar, ¿desea cambiar de semana de todos modos? Filas sin guardar: ${unsavedRows}, Filas para eliminar: ${this.changesOnTable}`,
                async () => {
                        this.proceedToWeekChange(event);
                        this.changesOnTable = 0;
                        this._prevDatePickerValue = this.datePicker.getValue();
                    },
                    () => {
                        this.datePicker.setWeekFromDateWithOutEmit(prevValue);
                        this.datePicker.enabled();
                        this.btnNextWeek.disabled = false;
                        this.btnPreviousWeek.disabled = false;
                        this.$copyWeekBtn.disabled = false;
                        this.$exportExcelPorFecha.disabled = false;
                        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;

                    }
            );
        } else {
            this.proceedToWeekChange(event);
            this._prevDatePickerValue = this.datePicker.getValue();
        }
    }

    proceedToWeekChange(event) {
        const {
            inicioSemana,
            finSemana
        } = event.detail;
        // this.semana.textContent = `${inicioSemana} - ${finSemana}`;
        this.semana.innerHTML = `${inicioSemana} - ${finSemana}`;

        this.updateTableHeaderDays(inicioSemana);
        this.getData(inicioSemana, finSemana);
    }

    setDate() {
        this.datePicker.setValue(new Date());

        this.btnPreviousWeek.disabled = true;
        this.btnNextWeek.disabled = true;
        this.datePicker.disabled();
    }
    //#endregion

    onAddTarjetaClick() {
        this.modal.openSearchModal(false);
    }
    //#endregion

    //#region AÑADIR FILAS
    addHistoriaFromModal(event) {
        // 1. Obtener datos de la historia seleccionada
        const datos = event.detail;           
        
        console.log(datos)

        const parent = datos.parent || '';
        const tipoTrabajo = datos.tipoTrabajo || '';
        const tarea = `${datos.tarea} - ${datos.summary}`;
        const edited = datos.edited;


        if (!edited) {
            this.insertNewIncurridoRow(tipoTrabajo, parent, tarea, datos);
        } else {
            this.editIncurrido(tipoTrabajo, parent, tarea, datos);
        }

    }
    //#endregion

    //#region EDIT INCURRIDO
    async editIncurrido(tipoTrabajo, PARENT, tarea, peticion) {
        // Si no es tipo "Ausencias", proceder directamente
        if (peticion.tipoPeticion !== 'Ausencias') {
            this.editIncurridoRows(tipoTrabajo, PARENT, tarea, peticion);
            return;
        }

        // Verificar existencia de horas extra solo para peticiones de tipo "Ausencias"
        const keyRow = this.rowToEdit.getAttribute('data-KeyRow');
        const detailRow = this.tbody.querySelector(`tr.row-detail[data-KeyRow="${keyRow}"]`);

        if (!detailRow) {
            this.editIncurridoRows(tipoTrabajo, PARENT, tarea, peticion);
            return;
        }

        const hasOvertimeHours = this.checkOvertimeHours(detailRow);

        if (hasOvertimeHours) {
            this.notyf.confirm(
                `La historia seleccionada tiene horas extra registradas. Al cambiar el tipo de petición a "Ausencias", se eliminarán las horas extra. ¿Desea continuar?`,
                () => this.editIncurridoRows(tipoTrabajo, PARENT, tarea, peticion)
            );
        } else {
            this.editIncurridoRows(tipoTrabajo, PARENT, tarea, peticion);
        }
    }

    checkOvertimeHours(detailRow) {
        for (let i = 0; i < 7; i++) {
            const cell = detailRow.querySelector(`td[name='dia${i+1}']`);
            const inputDia = cell ?.querySelector('input');
            const valor = inputDia ?.value || '';

            // Validar si el valor es un número positivo válido
            if (valor && !isNaN(parseFloat(valor.replace(',', '.'))) && parseFloat(valor.replace(',', '.')) > 0) {
                return true;
            }
        }
        return false;
    }

    async editIncurridoRows(tipoTrabajo, PARENT, tarea, peticion) {
        const itemKey = peticion.idPeticion;

        if (this.rowToEdit.getAttribute('data-itemKey') === itemKey) {
            // Si la peticion es la misma, no hacemos nada
            return;
        }
        // Editamos la fila seleccionada
        this.rowToEdit.querySelector("td[name='tipoTrabajo']").textContent = tipoTrabajo;
        this.rowToEdit.querySelector("td[name='padre']").textContent = PARENT || '';
        this.rowToEdit.querySelector("td[name='tarea']").textContent = tarea;
        this.rowToEdit.setAttribute('data-itemKey', itemKey);

        const tareaGadgetCell = this.rowToEdit.querySelector("td[name='tareaGadget']");
        if (tareaGadgetCell) {
            const newTareaGadget = peticion.tareaGadget || '';
            tareaGadgetCell.textContent = newTareaGadget;
            if (tareaGadgetCell._tippy) {
                tareaGadgetCell._tippy.setContent(newTareaGadget);
            }
        }

        // Si el origen es GADGET o OTROS, quitamos el select de tecnologia, si es JIRA lo dejamos
        if (peticion.type.toUpperCase() === 'GADGET' || peticion.type.toUpperCase() === 'OTROS') {
            const tecnologiaCell = this.rowToEdit.querySelector("td[name='tecnologia']");
            const tecnologiaSelect = tecnologiaCell?.querySelector('select');
            if (tecnologiaSelect) {
                tecnologiaSelect.classList.add('d-none');
            }
        } else {
            const tecnologiaCell = this.rowToEdit.querySelector("td[name='tecnologia']");
            const tecnologiaSelect = tecnologiaCell?.querySelector('select');
            if (tecnologiaSelect && tecnologiaSelect.classList.contains('d-none')) {
                // Seleccionamos la primera opción del select
                tecnologiaSelect.value = tecnologiaSelect.options[0].value;
                tecnologiaSelect.classList.remove('d-none');
            }
        }

        // obtener elementos comunes una sola vez
        const expandBtn = this.rowToEdit.querySelector('.expandRowBtn');
        if (expandBtn) {
            const keyRow = this.rowToEdit.getAttribute('data-KeyRow');
            const detailRow = this.tbody.querySelector(`tr.row-detail[data-KeyRow="${keyRow}"]`);

            if (peticion.tipoPeticion === 'Ausencias') {
                expandBtn.classList.add('hidden');
                // A su fila hija le ponemos la clase ausenciasRow para que se oculte el botón de expandir
                if (detailRow) {
                    detailRow.classList.add('ausenciasRow');
                    // Vaciar las horas de la fila de detalle
                    this.clearHours(detailRow);
                }
            } else {
                expandBtn.classList.remove('hidden');
                // A su fila hija le quitamos la clase ausenciasRow para que se muestre el botón de expandir
                if (detailRow) {
                    detailRow.classList.remove('ausenciasRow');
                }
            }
        }

        this.rowToEdit.setAttribute('data-incurridoType', peticion.type.toUpperCase());

        // Cambiar tambien en la fila de hora extra
        const keyRow = this.rowToEdit.getAttribute('data-KeyRow');
        const detailRow = this.tbody.querySelector(`tr.row-detail[data-KeyRow="${keyRow}"]`);
        if (detailRow) {
            detailRow.setAttribute('data-itemKey', itemKey);
            detailRow.setAttribute('data-incurridoType', peticion.type.toUpperCase());
        }

        if (this.rowToEdit.getAttribute('data-defaultItemKey') === itemKey) {
            this.rowToEdit.classList.remove('filasNoGuardadas');
        } else {
            this.rowToEdit.classList.add('filasNoGuardadas');
        }

        this.checkChanges(this.rowToEdit);
    }
    //#endregion

    //#region INSERT ROW
    insertNewIncurridoRow(tipoTrabajo, parent, tarea, peticion) {
        const itemKey = peticion.idPeticion;
        const tecnologiaKey = peticion.tecnologiaId || '';
        const key = `1||${peticion.idPeticion}||${tecnologiaKey}`;

        const incurridoHourType1 = {
            key,
            itemKey,
            tipoTrabajo,
            PARENT: parent || '',
            tecnologiaId: tecnologiaKey,
            tipo: 1,
            origen: peticion.type.toUpperCase(),
            tarea,
            tecnologia: '',
            tareaGadget: peticion.tareaGadget || '',
            tipoPeticion: peticion.tipoPeticion || '',
            dias: Array(7).fill('')
        };

        const incurrido = {
            tipo1: incurridoHourType1,
            tipo2: null
        };

        const acciones = this.borrarBtn + this.editarBtn + this.expandedBtn;

        const html = componentTemplate.setRowTemplateExpandible(
            acciones,
            incurrido,
            this.DOMListTecnologias
        );

        const template = document.createElement('template');
        template.innerHTML = html.trim();
        this.ProjectColumnsToRemove();


        const trMain = template.content.querySelector('tr.row-main');
        const trDetail = template.content.querySelector('tr.row-detail');

        const tecnologiaSelect = trMain.querySelector("select[name='tecnologiasSelect']");
        if (tecnologiaSelect && tecnologiaKey) {
            tecnologiaSelect.value = tecnologiaKey;
        }

        // 🔹 Atributos y clases base (como ya hacías)
        [trMain, trDetail].forEach(tr => {
            if (!tr) return;

            tr.setAttribute('newRow', 'true');
            tr.setAttribute('data-itemKey', itemKey);
            tr.classList.add('filasNoGuardadas');
        });

        // Ausencias
        const expandBtn = trMain.querySelector('.expandRowBtn');
        if (peticion.tipoPeticion === 'Ausencias') {
            expandBtn ?.classList.add('hidden');
            trDetail ?.classList.add('ausenciasRow');
        }

        // Insertar antes de totales
        // 5. Insertar antes de la fila de totales de calendario si existe
        const totalRowCalendar = this.tbody.querySelector('tr.totalRowCalendar');
        if (totalRowCalendar) {
            if (trMain instanceof Node) this.tbody.insertBefore(trMain, totalRowCalendar);
            if (trDetail instanceof Node) this.tbody.insertBefore(trDetail, totalRowCalendar);
        } else {
            // Si no existe, limpiar la tabla y agregar las filas de totales
            this.tableManager.emptyTableBody();

            const filaCalendario = this.insertCalendarRow(this.mapaCalendario);
            const filaHorasIncurridas = this.insertIncurridoRow();
            const filaHorasTotales = this.insertTotalRow();

            if (trMain instanceof Node) this.tbody.appendChild(trMain);
            if (trDetail instanceof Node) this.tbody.appendChild(trDetail);
            this.tbody.insertAdjacentHTML('beforeend', filaCalendario);
            this.tbody.insertAdjacentHTML('beforeend', filaHorasIncurridas);
            this.tbody.insertAdjacentHTML('beforeend', filaHorasTotales);
        }

        this.ProjectColumnsToRemove();

        // 6. Inicializar eventos y estilos
        this.initializeRows();
        this.applyFestivoDayClass();
        this.btnSaveTarjeta.disabled = false;
    }

    //#endregion

    //#region EDITAR INCURRIDO

    async editIncurridoRow(row) {

        const itemKey = row.getAttribute('data-itemKey');
        const origen = row.getAttribute('data-incurridoType');

        this.rowToEdit = row;
        this.modal.openEditModal(itemKey, origen);
    }
    //#endregion

    //#region EXPAND ROW
    async toggleExpandRow(row, button) {
        // Busca la siguiente fila hermana (nextElementSibling) que tenga la clase row-detail
        const detailRow = row.nextElementSibling;

        // Validación: asegurarse de que existe y es una fila de detalle
        if (detailRow && detailRow.classList.contains('row-detail')) {
            if (detailRow.classList.contains('hidden')) {
                detailRow.classList.remove('hidden');
                button.classList.add('expanded');
            } else {
                detailRow.classList.add('hidden');
                button.classList.remove('expanded');
            }
        }
    }
    //#endregion

    //#region onClearOvertimeClick
    async onClearOvertimeClick(row) {
        const tarea = row.getAttribute('data-itemKey');
        const overtimeRow = row.classList.contains('overtimeRow') ? true : false; // <-- Cambiado aquí

        // Si no hay horas en la fila, no hacer nada
        let hasHours = false;
        for (let i = 0; i < 7; i++) {
            const cell = row.querySelector(`td[name='dia${i+1}']`);
            const inputDia = cell ? cell.querySelector('input') : null;
            const valor = inputDia ? inputDia.value : '';
            if (
                valor !== "" &&
                valor !== null &&
                valor !== undefined &&
                !isNaN(parseFloat(valor.replace(',', '.'))) &&
                parseFloat(valor.replace(',', '.')) > 0
            ) {
                hasHours = true;
                break;
            }
        }
        if (!hasHours) {
            return;
        }

        this.notyf.confirm(
            `¿Está seguro de que desea vaciar las horas ${overtimeRow ? 'extra' : ''} de la tarea: "${tarea}"?. \nPara completar la acción, deberá guardar los cambios.`,
            async () => {
                this.clearHours(row);
            });
    }
    //#endregion

    //#region CLEAR HOURS
    async clearHours(row) {
        // Limpiar los inputs de horas extra (tipo 2)
        for (let i = 0; i < 7; i++) {
            const cell = row.querySelector(`td[name='dia${i+1}']`);
            const inputDia = cell ? cell.querySelector('input') : null;
            if (inputDia) {
                inputDia.value = '';
            }
            if (cell) {
                cell.classList.remove('overtimeCell');
                // 🔥 FORZAR REPAINT REAL
                cell.style.display = 'none';
                cell.offsetHeight; // fuerza reflow
                cell.style.display = '';
            }
        }
        // Quitar la clase withExtra de la fila principal si ya no hay horas extra
        const keyrow = row.getAttribute('data-keyrow');
        const parentRow = this.tbody.querySelector(`tr[data-keyrow="${keyrow}"][data-incurridoHourType="1"]`);
        if (parentRow) {
            parentRow.classList.remove('withExtra');
        }
        this.checkChanges(row);
        this.updateTotalHours();
        this.applyOvertimeDayClass();
    }

    //#region ELIMINAR FILA
    async removeIncurridoRow(row) {
        const tarea = row.querySelector("td[name='tarea']").textContent.trim();
        this.notyf.confirm(
        `¿Está seguro de que desea eliminar la historia: "${tarea}"?\nPara completar la eliminación, deberá guardar los cambios.`,
            async () => {
                row.remove();
                // Borrar tambien la fila de detalle asociada
                const keyRow = row.getAttribute('data-KeyRow');
                const detailRow = this.tbody.querySelector(`tr.row-detail[data-KeyRow="${keyRow}"]`);
                if (detailRow) {
                    detailRow.remove();
                }

                if (!row.hasAttribute('newRow')) {
                    this.btnSaveTarjeta.disabled = false;
                    this.changesOnTable++;
                } else {
                    // Si no hay cambios, deshabilitar el botón de guardar
                    const anyChanges = this.tbody.querySelectorAll("tr.filasNoGuardadas").length > 0;
                    if (!anyChanges) {
                        this.btnSaveTarjeta.disabled = true;
                    }
                }

                

                const anyRows = this.tbody.querySelectorAll(
                    "tr:not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime)"
                ).length > 0;
                if (!anyRows) {
                    this.tableManager.emptyTableBody();
                    this.tableManager.showStatusMessage("No hay incurridos para el período seleccionado.");
                } else {
                    this.updateTotalHours();
                }

            });
    }
    //#endregion

    //#region CHECK ZERO HOURS
    async checkZeroHoursInTable() {
        // Selecciona solo filas principales (tipo 1, no overtime, no totales)
        const rows = this.tbody.querySelectorAll("tr[data-incurridoHourType='1']:not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime)");
        for (let row of rows) {
            let todosVacios = true;
            const keyrow = row.getAttribute('data-keyrow');
            // Recorre los 7 días para tipo 1 y tipo 2 (si existe)
            for (let i = 0; i < 7; i++) {
                // Tipo 1 (jornada normal)
                const inputDia = row.querySelector(`td[name='dia${i+1}'] input`);
                const valor = inputDia ? inputDia.value : '';
                if (
                    valor !== "" &&
                    valor !== null &&
                    valor !== undefined &&
                    !isNaN(parseFloat(valor.replace(',', '.'))) &&
                    parseFloat(valor.replace(',', '.')) > 0
                ) {
                    todosVacios = false;
                    break;
                }
                // Tipo 2 (overtime)
                const tipo2Row = this.tbody.querySelector(`tr[data-keyrow="${keyrow}"][data-incurridoHourType="2"]`);
                if (tipo2Row) {
                    const inputDiaTipo2 = tipo2Row.querySelector(`td[name='dia${i+1}'] input`);
                    const valorTipo2 = inputDiaTipo2 ? inputDiaTipo2.value : '';
                    if (
                        valorTipo2 !== "" &&
                        valorTipo2 !== null &&
                        valorTipo2 !== undefined &&
                        !isNaN(parseFloat(valorTipo2.replace(',', '.'))) &&
                        parseFloat(valorTipo2.replace(',', '.')) > 0
                    ) {
                        todosVacios = false;
                        break;
                    }
                }
            }
            if (todosVacios) {
                return true; // Hay al menos una fila (tipo 1 + tipo 2) con todos los días vacíos o 0
            }
        }
        return false;
    }
    //#endregion

    //#region CHECK DUPLICATES
    async checkDuplicatesInTable() {
        const isProject2 = this.userProject && parseInt(this.userProject) === 2;
        // Comprobamos si hay filas con la misma terna Tarea/Tecnología/Overtime
        const rows = this.tbody.querySelectorAll("tr:not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime):not(.overtimeRow)");
        const seenCombinations = new Set();
        for (let row of rows) {
            const tarea = row.querySelector("td[name='tarea']").textContent.trim();
            const isOvertime = row.classList.contains('overtimeRow') ? 'Sí' : 'No';
            let combinationKey;
            if (isProject2) {
                const tareaGadgetCell = row.querySelector("td[name='tareaGadget']");
                const tareaGadget = tareaGadgetCell ? tareaGadgetCell.textContent.trim() : '';
                combinationKey = `${tarea}||${tareaGadget}||${isOvertime}`;
            } else {
                const tecnologiaSelect = row.querySelector("select[name='tecnologiasSelect']");
                const tecnologia = tecnologiaSelect ? tecnologiaSelect.value : null;
                combinationKey = `${tarea}||${tecnologia}||${isOvertime}`;
            }
            if (seenCombinations.has(combinationKey)) {
                if (!isProject2 && row.getAttribute('data-incurridoType') === 'JIRA') {
                    return 1;
                } else {
                    return 2;
                }
            }
            seenCombinations.add(combinationKey);
        }
        return false;
    }
    //#endregion

    //#region CHECK HOURS EXCEEDING CALENDAR
    async checkHoursExceedingCalendar() {
        // Comprobar si, las fila total incurrido jornada, alguna celda supera las horas del calendario
        const filaTotalesIncurridoJornada = this.tbody.querySelector('tr.totalRowIncurridoJornada');
        if (filaTotalesIncurridoJornada) {
            for (let i = 0; i < 7; i++) {
                const celdaTotal = filaTotalesIncurridoJornada.querySelector(`td[name='totalIncurridoJornada${i+1}']`);
                if (celdaTotal) {
                    const totalHoras = parseFloat(celdaTotal.textContent.replace(',', '.')) || 0;
                    const fechaDia = this.diasIntervalo[i];
                    const horasCalendario = this.mapaCalendario[fechaDia] ? parseFloat(this.mapaCalendario[fechaDia].horas.replace(',', '.')) : 0;
                    if (totalHoras > horasCalendario) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    //#endregion

    //#region CHECK MASK
    async checkIncurred() {
        let hasNotGoodIncurred = false;
        const row = this.tbody.querySelector(".totalRowIncurridoJornada");
        // Si alguna celda, tiene la clase noIncurrido, devolvemos true
        for (let i = 0; i < 7; i++) {
            const celdaTotal = row.querySelector(`td[name='totalIncurridoJornada${i+1}']`);
            if (celdaTotal && celdaTotal.classList.contains('noIncurrido')) {
                hasNotGoodIncurred = true;
                break;
            }
        }
        return hasNotGoodIncurred;
    }

    //#region checkDaysHours
    async checkDaysHours() {
        const filas = this.tbody.querySelectorAll('tr.totalRow');
        for (let fila of filas) {
            for (let i = 0; i < 7; i++) {
                const celdaTotal = fila.querySelector(`td[name='totalHorasDias${i+1}']`);
                if (celdaTotal) {
                    const totalHoras = parseFloat(celdaTotal.textContent.replace(',', '.')) || 0;
                    if (totalHoras > 24) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    //#endregion

    //#region GUARDAR
    async guardarTarjeta() {

        let mensage = '';
        const hasUnsavedRows = this.tbody.querySelectorAll("tr.filasNoGuardadas").length !== 0;
        const hasDeletedRows = this.changesOnTable > 0;
        const filas = this.tbody.querySelectorAll(
        'tr:not(.statusRow):not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime)'
        );
        if (hasUnsavedRows || hasDeletedRows && filas.length > 0) {
            // Comprobamos si hay alguna fila con 0 horas incurridas
            let zeroHoursFound = await this.checkZeroHoursInTable();
            if (zeroHoursFound) {
                this.notyf.error('Existen tareas con 0 horas incurridas. Por favor, corrijalo antes de guardar.');
                return; // Detiene toda la función
            }

            let duplicateFound = await this.checkDuplicatesInTable();

            if (duplicateFound === 1) {
                this.notyf.error('Existen filas duplicadas con la misma terna Tarea/Tecnología. Por favor, corrijalo antes de guardar.');
                return; // Detiene toda la función
            } else if (duplicateFound === 2) {
                this.notyf.error('Existen filas duplicadas con la misma terna Tarea. Por favor, corrijalo antes de guardar.');
                return; // Detiene toda la función
            }

            // Comprobamos si hay alguna fila incompleta (tecnología no seleccionada)
            const rows = this.tbody.querySelectorAll("tr:not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime)");
            for (let row of rows) {

                if (row.getAttribute('data-incurridoType') !== 'JIRA') {
                    continue; // Solo validamos las filas de tipo JIRA, las demás no tienen tecnología
                }

                const tecnologiaSelect = row.querySelector("select[name='tecnologiasSelect']");
                // Solo validar si existe el select
                if (!tecnologiaSelect) continue;
                if (!tecnologiaSelect.value || tecnologiaSelect.value === '') {
                    this.notyf.error('Debe seleccionar una tecnología para cada incurrido antes de guardar.');
                    return; // Detiene toda la función
                }
            }

            let checkHoursExceedingCalendar = await this.checkHoursExceedingCalendar();
            if (checkHoursExceedingCalendar) {
                this.notyf.error('Existen días donde las horas incurridas superan las horas del calendario. Por favor, corrijalo antes de guardar.');
                return; // Detiene toda la función
            }

            // Comprobar si hay dias con mas de 24 horas
            let checkDaysHours = await this.checkDaysHours();
            if (checkDaysHours) {
                this.notyf.error('Existen días con más de 24 horas incurridas. Por favor, corrijalo antes de guardar.');
                return; // Detiene toda la función
            }

            let maskTable = await this.checkIncurred();
            let overtimeRows = this.tbody.querySelectorAll("tr.overtimeRow");

            // Si alguna fila overtime tiene horas, consideramos que existen horas extra
            let overtimeExists = false;
            for (let row of overtimeRows) {
                for (let i = 0; i < 7; i++) {
                    const inputDia = row.querySelector(`td[name='dia${i+1}'] input`);
                    const valor = inputDia ? inputDia.value : '';
                    if (
                        valor !== "" &&
                        valor !== null &&
                        valor !== undefined &&
                        !isNaN(parseFloat(valor.replace(',', '.'))) &&
                        parseFloat(valor.replace(',', '.')) > 0
                    ) {
                        overtimeExists = true;
                        break;
                    }
                }
                if (overtimeExists) break;
            }


            if (maskTable === true) {
                mensage = 'No se han informado todas las horas correspondientes al calendario laboral. ';
            }

            if (overtimeExists) {
                mensage += 'Existen horas extra en la tabla.';
            }

            if (mensage) {
                mensage += ' ¿Desea continuar y guardar los incurridos de todos modos?';
            }

        }
        if (mensage !== '') {
            this.notyf.confirm(
                mensage,
                async () => {
                    this.proceedToSave();
                }
            );
        } else {
            this.proceedToSave();
        }
    }
    //#endregion

    //#region PROCEED TO SAVE
    async proceedToSave() {
        // Comprobamos que no haya filas sin tecnología seleccionada
        const rows = this.tbody.querySelectorAll("tr:not(.totalRow):not(.totalRowIncurridoJornada):not(.totalRowCalendar):not(.totalRowOvertime)");

        const registros = [];
        rows.forEach(row => {

            let tecnologia = null;

            if (row.getAttribute('data-incurridoType') === "JIRA") {
                // Coger tecnologia seleccionada, si no hay select, buscar en la fila tipo 1 (misma tarea, tipo 1) ya que es tipo 2 (overtime) y no tiene select
                const tecnologiaSelect = row.querySelector("select[name='tecnologiasSelect']");
                tecnologia = tecnologiaSelect ?
                    tecnologiaSelect.value :
                    (
                        // Si no hay select, buscar la fila tipo 1 (misma tarea, tipo 1)
                        (() => {
                            const keyrow = row.getAttribute('data-keyrow');
                            const tipo1Row = this.tbody.querySelector(`tr[data-keyrow="${keyrow}"][data-incurridoHourType="1"]`);
                            const tipo1Select = tipo1Row ?.querySelector("select[name='tecnologiasSelect']");
                            return tipo1Select ? tipo1Select.value : '';
                        })()
                    );
            }

            const tipo = row.classList.contains('overtimeRow') ? 2 : 1;
            for (let i = 0; i < 7; i++) {
                const inputDia = row.querySelector(`td[name='dia${i+1}'] input`);
                if (inputDia && inputDia.value && parseFloat(inputDia.value.replace(',', '.')) > 0) {
                    const keyrow = row.getAttribute('data-keyrow');
                    const parentRow = this.tbody.querySelector(`tr[data-keyrow="${keyrow}"][data-incurridoHourType="1"]`);
                    registros.push({
                        ORIGEN: row.getAttribute('data-incurridoType').toUpperCase(),
                        TARJETA_ID: row.getAttribute('data-incurridoType') ?.toLowerCase() === 'jira' ? parentRow.getAttribute('data-itemKey') : null,
                        OTROS_ID: row.getAttribute('data-incurridoType') ?.toLowerCase() === 'otros' ? parseInt(parentRow.getAttribute('data-itemKey')) : null,
                        GADGET_ID: row.getAttribute('data-incurridoType') ?.toLowerCase() === 'gadget' ? parentRow.getAttribute('data-itemKey') : null,
                        TECNOLOGIA_ID: row.getAttribute('data-incurridoType') ?.toLowerCase() === 'jira' ? parseInt(tecnologia) : null,
                        FECHA: this.diasIntervalo[i].split('/').reverse().join('-'),
                        HORAS: parseFloat(inputDia.value.replace(',', '.')),
                        TIPO: parseInt(tipo)
                    });
                }
            }
        });

        if (registros.length === 0) {
            // Creamos un registro con campos vacíos para evitar errores en el backend
            registros.push({
                ORIGEN: null,
                TARJETA_ID: null,
                OTROS_ID: null,
                GADGET_ID: null,
                TECNOLOGIA_ID: null,
                FECHA: null,
                HORAS: null,
                TIPO: null
            });
        }

        this.sendData(registros);
    }
    //#region SEND DATA
    async sendData(registros) {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage("Guardando incurridos...");

        this.btnSaveTarjeta.disabled = true;
        this.datePicker.disabled();
        this.btnNextWeek.disabled = true;
        this.btnPreviousWeek.disabled = true;
        this.$copyWeekBtn.disabled = true;
        this.$exportExcelPorFecha.disabled = true;
        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = true;
        try {
            const jsonEnvio = await this.dataManager.enviarIncurridos(registros, this.datePicker.getValueFormatBBDD(), this.recurCodSelected);
            if (jsonEnvio.code === 200) {
                this.notyf.success('Incurridos guardados correctamente.');
                this.getData(this.diasIntervalo[0], this.diasIntervalo[6]);
            } else {
                this.notyf.error(`Error al guardar los incurridos: ${jsonEnvio.message}`);
            }
        } catch (error) {
            this.notyf.error(`Error al guardar los incurridos: ${error.message}`);
        } finally {
            this.btnAddTarjeta.disabled = false;
            this.$copyWeekBtn.disabled = false;
            this.$exportExcelPorFecha.disabled = false;
            this.datePicker.enabled();
            this.btnNextWeek.disabled = false;
            this.btnPreviousWeek.disabled = false;
            if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;
        }
    }
    //#endregion

    //#region CHECK CHANGES
    checkChanges(row) {
        if (row.hasAttribute('newRow') && row.getAttribute('data-incurridoType') === 'JIRA') {
            // Si el cambio es una JIRA, comprobar si la tecnologia ha cambiado, de ser asi, ponemos data-keyrow actualizado a esa tecnologia
            const keyRow = row.getAttribute('data-keyrow');
            // Cambiar el keyRow a partir del 2do ||
            const keyRowParts = keyRow.split('||');
            if (keyRowParts.length >= 3) {
                // Actualizar la tecnología (tercer elemento)
                const tecnologiaSelect = row.querySelector("select[name='tecnologiasSelect']");
                const tecnologia = tecnologiaSelect ? tecnologiaSelect.value : '';
                keyRowParts[2] = tecnologia || '';
                const newKeyRow = keyRowParts.join('||');

                if (!row.classList.contains('overtimeRow')) {
                    row.setAttribute('data-keyrow', newKeyRow);
                    // También actualizar la fila de detalle (overtime) si existe
                    const detailRow = row.nextElementSibling;
                    if (detailRow && detailRow.classList.contains('row-detail')) {
                        detailRow.setAttribute('data-keyrow', newKeyRow);
                    }
                }

            }

            return;
        } else if (row.hasAttribute('newRow')) {
            return; // Si la fila es nueva pero no es JIRA, no comparamos con el original porque no existe, simplemente la marcamos como cambiada
        }

        let incurridoHourType = row.getAttribute('data-incurridoHourType');
        let keyrow = row.getAttribute('data-keyrow');

        // El key para el mapa es solo la parte "RUD-1086||6"
        const keyForCache = keyrow.split('||').slice(1).join('||'); // "RUD-1086||6"
        const tipoKey = parseInt(incurridoHourType) === 2 ? "tipo2" : "tipo1";
        const incurridoObj = this.incurridosDataCache[keyForCache];
        const incurridoOriginal = incurridoObj ? incurridoObj[tipoKey] : undefined;


        const incurridoModificado = {
            tarea: row.querySelector("td[name='tarea']").textContent.trim().replace(/\s+/g, ' '),
            tecnologiaId: String(row.querySelector("select[name='tecnologiasSelect']") ?.value || ''),
            tipo: row.classList.contains('overtimeRow') ? 2 : 1,
            dias: []
        };

        for (let i = 0; i < 7; i++) {
            const inputDia = row.querySelector(`td[name='dia${i+1}'] input`);
            // Normaliza a string con dos decimales o vacío
            const valor = inputDia ?
                (inputDia.value ?
                    parseFloat(inputDia.value.replace(',', '.')).toFixed(2) :
                    '') :
                '';
            incurridoModificado.dias.push(valor);
        }

        let haCambiado = false;

        if (incurridoOriginal) {

            if (parseInt(incurridoModificado.tipo) === 1) {
                // Normaliza tarea y tecnología
                const tareaOriginal = (incurridoOriginal.tarea || '').trim().replace(/\s+/g, ' ');
                const tecnologiaOriginal = String(incurridoOriginal.tecnologiaId || '');
                const tareaGadgetOriginal = incurridoOriginal.tareaGadget || '';
                const tareaGadgetModificada = (row.querySelector("td[name='tareaGadget']")?.textContent || '').trim();

                if (
                    tareaOriginal !== incurridoModificado.tarea ||
                    tecnologiaOriginal !== incurridoModificado.tecnologiaId ||
                    parseInt(incurridoOriginal.tipo) !== parseInt(incurridoModificado.tipo) ||
                    tareaGadgetOriginal !== tareaGadgetModificada
                ) {
                    haCambiado = true;
                    // Aqui debemos coger el incurrido tipo 2 si existe y añadir la clase filasNoGuardadas, ya que su padre ha cambiado
                    // Buscamos la fila tipo 2 (overtime) correspondiente a este keyrow
                    const overtimeKey = keyrow; // El keyrow es igual para tipo1 y tipo2, solo cambia el tipo
                    const overtimeRow = this.tbody.querySelector(`tr[data-keyrow="${overtimeKey}"][data-incurridoHourType="2"]`);
                    if (overtimeRow) {
                        overtimeRow.classList.add('filasNoGuardadas');
                        overtimeRow.setAttribute('data-rowEditing', 'true');
                    }
                }
            }
            // Compara los días normalizados
            for (let i = 0; i < 7; i++) {
                const orig = incurridoOriginal.dias && incurridoOriginal.dias[i] !== undefined ?
                    (incurridoOriginal.dias[i] !== '' ? parseFloat(incurridoOriginal.dias[i]).toFixed(2) : '') :
                    '';
                if (orig !== incurridoModificado.dias[i]) {
                    haCambiado = true;
                    break;
                }
            }
        }

        // Si la fila es de tipo 2 (overtime), y tiene horas, añadir a la fila padre la clase withExtra
        if (parseInt(incurridoModificado.tipo) === 2) {
            const tieneHoras = incurridoModificado.dias.some(dia => dia !== '' && parseFloat(dia) > 0);
            const parentKey = keyrow; // El keyrow es igual para tipo1 y tipo2, solo cambia el tipo
            const parentRow = this.tbody.querySelector(`tr[data-keyrow="${parentKey}"][data-incurridoHourType="1"]`);
            if (tieneHoras) {
                if (parentRow) {
                    parentRow.classList.add('withExtra');
                }
            } else {
                if (parentRow) {
                    parentRow.classList.remove('withExtra');
                }
            }
        }

        if (haCambiado) {
            row.classList.add('filasNoGuardadas');
            row.setAttribute('data-rowEditing', 'true');
        } else {
            let changed = true;


            if (tipoKey === "tipo2") {
                // Comprobar si el incurrido tipo1 ha cambiado de tarea o tecnología
                const parentKey = keyrow; // El keyrow es igual para tipo1 y tipo2, solo cambia el tipo
                const parentRow = this.tbody.querySelector(`tr[data-keyrow="${parentKey}"][data-incurridoHourType="1"]`);
                const incurridoTipo1Obj = this.incurridosDataCache[keyForCache];
                const incurridoTipo1Original = incurridoTipo1Obj ? incurridoTipo1Obj["tipo1"] : undefined;
                if (incurridoTipo1Original) {
                    // Normaliza tarea y tecnología
                    const tareaOriginal = (incurridoTipo1Original.tarea || '').trim().replace(/\s+/g, ' ');
                    const tecnologiaOriginal = String(incurridoTipo1Original.tecnologiaId || '');

                    const tareaModificada = parentRow ? parentRow.querySelector("td[name='tarea']").textContent.trim().replace(/\s+/g, ' ') : '';
                    const tecnologiaModificada = parentRow ? String(parentRow.querySelector("select[name='tecnologiasSelect']") ?.value || '') : '';

                    if (
                        tareaOriginal !== tareaModificada ||
                        tecnologiaOriginal !== tecnologiaModificada
                    ) {
                        changed = false;
                    }
                }
            }

            if (changed) {
                row.classList.remove('filasNoGuardadas');
                row.removeAttribute('data-rowEditing');
            }

            if (parseInt(incurridoModificado.tipo) === 1) {
                const overtimeKey = keyrow;
                const overtimeRow = this.tbody.querySelector(`tr[data-keyrow="${overtimeKey}"][data-incurridoHourType="2"]`);
                if (overtimeRow) {
                    // Comprobamos si ha cambiado
                    let overtimeChanged = false;
                    const overtimeIncurridoObj = this.incurridosDataCache[keyForCache];
                    const overtimeIncurridoOriginal = overtimeIncurridoObj ? overtimeIncurridoObj["tipo2"] : undefined;
                    if (overtimeIncurridoOriginal) {
                        // Compara los días normalizados
                        for (let i = 0; i < 7; i++) {
                            const orig = overtimeIncurridoOriginal.dias && overtimeIncurridoOriginal.dias[i] !== undefined ?
                                (overtimeIncurridoOriginal.dias[i] !== '' ? parseFloat(overtimeIncurridoOriginal.dias[i]).toFixed(2) : '') :
                                '';
                            const inputDia = overtimeRow.querySelector(`td[name='dia${i+1}'] input`);
                            const valor = inputDia ?
                                (inputDia.value ?
                                    parseFloat(inputDia.value.replace(',', '.')).toFixed(2) :
                                    '') :
                                '';
                            if (orig !== valor) {
                                overtimeChanged = true;
                                break;
                            }
                        }
                    }
                    if (!overtimeChanged) {
                        overtimeRow.classList.remove('filasNoGuardadas');
                        overtimeRow.removeAttribute('data-rowEditing');
                    }
                }
            }
        }

        const anyUnsaved = this.tbody.querySelectorAll("tr.filasNoGuardadas").length > 0;
        this.btnSaveTarjeta.disabled = !anyUnsaved;
    }
    //#endregion

    //#region UPDATE TOTAL HOURS
    updateTotalHours() {
        this.totales = Array(7).fill(0);
        this.incurridoJornadaTotales = Array(7).fill(0);
        this.overtimeTotales = Array(7).fill(0);

        const filas = this.tbody.querySelectorAll('tr:not(.totalRow):not(.totalRowOvertime)');
        filas.forEach(row => {
            for (let i = 0; i < 7; i++) {
                const inputDia = row.querySelector(`td[name='dia${i+1}'] input`);
                if (inputDia) {
                    const valor = parseFloat((inputDia.value || '').replace(',', '.')) || 0;
                    this.totales[i] += valor;
                    if (!row.classList.contains('overtimeRow')) {
                        this.incurridoJornadaTotales[i] += valor;
                    } else {
                        this.overtimeTotales[i] += valor;
                    }
                }
            }
        });

        // Actualiza la fila totalRowIncurridoJornada si existe
        const filaTotalesIncurridoJornada = this.tbody.querySelector('tr.totalRowIncurridoJornada');
        if (filaTotalesIncurridoJornada) {
            for (let i = 0; i < 7; i++) {
                const celdaTotal = filaTotalesIncurridoJornada.querySelector(`td[name='totalIncurridoJornada${i+1}']`);
                if (celdaTotal) {
                    celdaTotal.textContent = this.formatHoras(this.incurridoJornadaTotales[i]);
                }
            }
        }

        // Elimina la fila de overtime si existe
        const filaTotalesOvertime = this.tbody.querySelector('tr.totalRowOvertime');
        if (filaTotalesOvertime) {
            filaTotalesOvertime.remove();
        }
        // Si hay overtime, inserta la fila de overtime antes de la fila de totales clásica
        if (this.overtimeTotales.some(v => v > 0)) {
            const filaTotales = this.tbody.querySelector('tr.totalRow');
            const overtimeRowHTML = this.insertOvertimeRow();
            if (filaTotales) {
                filaTotales.insertAdjacentHTML('beforebegin', overtimeRowHTML);
            } else {
                this.tbody.insertAdjacentHTML('beforeend', overtimeRowHTML);
            }
        }

        const filaTotales = this.tbody.querySelector('tr.totalRow');

        if (filaTotales) {
            for (let i = 0; i < 7; i++) {
                const celdaTotal = filaTotales.querySelector(`td[name='totalHorasDias${i+1}']`);
                if (celdaTotal) {
                    celdaTotal.textContent = this.formatHoras(this.totales[i]);
                    const totalHoras = parseFloat(celdaTotal.textContent.replace(',', '.')) || 0;
                    if (totalHoras > 24) {
                        celdaTotal.classList.add('noIncurrido');
                    } else {
                        celdaTotal.classList.remove('noIncurrido');
                    }
                }
            }
        }

        this.checkHorasIncurridas();
    }
    //#endregion

    //#region GET DATA
    async getData(inicioSemana, finSemana) {
        this.changesOnTable = 0;
        this.btnAddTarjeta.disabled = true;
        this.btnSaveTarjeta.disabled = true;
        this.$copyWeekBtn.disabled = true;
        this.$exportExcelPorFecha.disabled = true;

        let thead = this.table.querySelector('thead');
        let ths = thead ? thead.querySelectorAll('th:not(.festivosTh)') : [];
        ths.forEach(th => th.classList.remove('festivoDay'));

        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage("Cargando incurridos del período: " + inicioSemana + " - " + finSemana);
        try {
            // 1. Obtener tecnologías y Jira incurridos primero
            const [jsonTecnologias, jsonIncurridos, jsonIncurridosAnteriores] = await Promise.all([
                this.dataManager.obtenerTecnologias(),
                this.dataManager.obtenerIncurridos(inicioSemana.split('/').reverse().join('-'), this.recurCodSelected),
                this.dataManager.copyWeek(inicioSemana.split('/').reverse().join('-'), this.recurCodSelected)

            ]);

            if (this.firstCharged === false) {
                this.tableManager.emptyTableBody();
                // Mostrar mensaje tras obtener los incurridos de Jira
                this.tableManager.showStatusMessage("Cargando Tareas...");
                this.firstCharged = true;
            }

            // 2. Ahora obtener calendario y tarjetas Jira
            const [jsonCalendario, jsonTarjetasJira] = await Promise.all([
                this.dataManager.obtenerCalendarioRecurso(inicioSemana.split('/').reverse().join('-'), this.recurCodSelected),
                this.modal.getTarjetas()
            ]);

            await this.renderListTecnologias(jsonTecnologias.data);
            await this.checkIncurridosExistOnTarjetas(jsonTarjetasJira, jsonIncurridos.data);

            this.modal.updateNonFoundTarjetas(this.tarjetasJiraNonFound);
            this.tarjetasJiraNonFound = [];
            this.renderTable(jsonIncurridos.data, jsonCalendario.data, {
                inicioSemana,
                finSemana
            });

            this.incurridosAnterioresCache = jsonIncurridosAnteriores.data;
        } catch (error) {
            console.error("Error al obtener los datos:", error);
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage("Error al cargar los incurridos.");
        }
    }

    async renderListTecnologias(data) {
        this.DOMListTecnologias = data
           .map(el => `<option value='${el.ID}'>${el.NOMBRE}</option>`)
           .join('');
    }

    async checkIncurridosExistOnTarjetas(tarjetasJira, incurridosJira) {
        // Comprobamos si las claves de la tabla estan en las tarjetasJira
        for (let incurrido of incurridosJira) {
            const existsInTarjetas = tarjetasJira.some(tarjeta => tarjeta.CLAVE === incurrido.WORK_ITEM_KEY);
            if (!existsInTarjetas && !this.tarjetasJiraNonFound.includes(incurrido.WORK_ITEM_KEY)) {
                this.tarjetasJiraNonFound.push(incurrido.WORK_ITEM_KEY);
            }
        }
    }

    //#region RENDER TABLE
    renderTable(data, calendario, interval) {
        this.diasIntervalo = Array.from({
            length: 7
        }, (_, i) => this.addDays(interval.inicioSemana, i));
        this.diasIntervalo[6] = interval.finSemana;

        this.mapaCalendario = this.getMapaCalendario(calendario);

        // Obtiene la descripción de los calendarios para el tooltip
        this.calendarioDescripcion = this.getCalendarioDescripcion(this.mapaCalendario);

        const mapa = {};

        data.forEach(item => {
            // Clave principal: WORK_ITEM_KEY||TECNOLOGIA_ID
            let mainKey;

            if(this.userProject && parseInt(this.userProject) === 2){
                // Para el proyecto 2, la clave principal es WORK_ITEM_KEY||TAREA_GADGET
                mainKey = `${item.WORK_ITEM_KEY}||${item.TAREA || ''}`;
            } else {
                mainKey = `${item.WORK_ITEM_KEY}||${item.TECNOLOGIA_ID ? item.TECNOLOGIA_ID !== null ? item.TECNOLOGIA_ID : '' : ''}`;
            }
            
            if (!mapa[mainKey]) {
                mapa[mainKey] = {
                    tipo1: null, // Para TIPO 1
                    tipo2: null // Para TIPO 2
                };
            }

            const tipo = item.TIPO === 'Normal' ? 1 : 2;

            // Si el incurrido tiene ORIGEN JIRA, ponemos en itemKey la WORK_ITEM_KEY, si es OTROS ponemos el OTROS_ID, si es GADGET ponemos el GADGET_ID
            const itemKey = item.ORIGEN === 'JIRA' ? item.WORK_ITEM_KEY :
                item.ORIGEN === 'OTROS' ? item.OTROS_ID :
                item.ORIGEN === 'GADGET' ? item.GADGET_ID : item.WORK_ITEM_KEY;

            // Estructura base del incurrido
            const incurrido = {
                key: this.userProject && parseInt(this.userProject) === 2
                    ? `${tipo}||${item.WORK_ITEM_KEY}||${item.TAREA || ''}`
                    : `${tipo}||${item.WORK_ITEM_KEY}||${item.TECNOLOGIA_ID ? item.TECNOLOGIA_ID !== null ? item.TECNOLOGIA_ID : '' : ''}`,
                itemKey: itemKey,
                tipoTrabajo: item.WORK_TYPE,
                PARENT: item.PARENT || '',
                tecnologiaId: item.TECNOLOGIA_ID,
                tipo: tipo,
                tarea: item.WORK_ITEM_KEY + ' - ' + item.SUMMARY,
                tecnologia: item.TECNOLOGIA_DESCRIPCION,
                tareaGadget: item.TAREA || '',
                tipoPeticion: item.TIPO_PETICION,
                origen: item.ORIGEN,
                idAlma: item.ID_ALMA || '',
                traceability: item.TRACEABILITY || '',
                dias: Array(7).fill('')
            };


            // Asignar al tipo correspondiente
            if (tipo === 1) {
                mapa[mainKey].tipo1 = mapa[mainKey].tipo1 || incurrido;
            } else if (tipo === 2) {
                mapa[mainKey].tipo2 = mapa[mainKey].tipo2 || incurrido;
            }

            // Rellenar los días
            const fechaItem = this.getFechaItem(item.FECHA);
            this.diasIntervalo.forEach((fecha, idx) => {
                if (fecha === fechaItem) {
                    const horasNum = typeof item.HORAS === 'number' ? item.HORAS : parseFloat(item.HORAS);
                    const valor = Number.isInteger(horasNum) ? horasNum.toString() : horasNum.toFixed(2).replace(/\.?0+$/, '');
                    if (tipo === 1) {
                        mapa[mainKey].tipo1.dias[idx] = valor;
                    } else if (tipo === 2) {
                        mapa[mainKey].tipo2.dias[idx] = valor;
                    }
                }
            });
        });

        // Si no hay tipo2, creamos uno igual que tipo1 pero con días vacíos
        Object.values(mapa).forEach(obj => {
            if (obj.tipo1 && !obj.tipo2) {
                obj.tipo2 = {
                   ...obj.tipo1,
                    tipo: 2,
                    dias: Array(7).fill('')
                };
            }
            // Nuevo: si hay tipo2 pero no tipo1, crear tipo1 con los datos de tipo2 pero días vacíos
            if (!obj.tipo1 && obj.tipo2) {
                obj.tipo1 = {
                   ...obj.tipo2,
                    tipo: 1,
                    dias: Array(7).fill('')
                };
            }
        });

        this.incurridosDataCache = mapa;

        let options = this.DOMListTecnologias;

        this.totales = Array(7).fill(0);
        this.overtimeTotales = Array(7).fill(0);
        this.incurridoJornadaTotales = Array(7).fill(0);

        // Nuevo cálculo de totales con el nuevo mapa (tipo1 y tipo2)
        Object.values(mapa).forEach(incurrido => {
            // Sumar tipo1 (jornada normal)
            if (incurrido.tipo1) {
                incurrido.tipo1.dias.forEach((horas, idx) => {
                    const num = parseFloat(horas);
                    if (!isNaN(num)) {
                        this.totales[idx] += num;
                        this.incurridoJornadaTotales[idx] += num;
                    }
                });
            }
            // Sumar tipo2 (overtime)
            if (incurrido.tipo2) {
                incurrido.tipo2.dias.forEach((horas, idx) => {
                    const num = parseFloat(horas);
                    if (!isNaN(num)) {
                        this.totales[idx] += num;
                        this.overtimeTotales[idx] += num;
                    }
                });
            }
        });

        this.totales = this.totales.map(t => t ? t.toFixed(2).replace(/\.?0+$/, '') : '');
        this.overtimeTotales = this.overtimeTotales.map(t => t ? t.toFixed(2).replace(/\.?0+$/, '') : '');
        this.incurridoJornadaTotales = this.incurridoJornadaTotales.map(t => t ? t.toFixed(2).replace(/\.?0+$/, '') : '');

        if (data.length === 0 || !data || data === null) {
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage("No hay incurridos para el período seleccionado.");
            this.btnAddTarjeta.disabled = false;
            this.$copyWeekBtn.disabled = false;
            this.$exportExcelPorFecha.disabled = false;
            this.datePicker.enabled();
            this.btnPreviousWeek.disabled = false;
            this.btnNextWeek.disabled = false;
            if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;
            return;
        }


        const filas = Object.values(this.incurridosDataCache).map(incurrido => {
            let acciones = this.borrarBtn + this.editarBtn + this.expandedBtn;
            return componentTemplate.setRowTemplateExpandible(acciones, incurrido, options);
        });

        const someOvertime = Object.values(mapa).some(incurrido =>
            incurrido.tipo2 &&
            Array.isArray(incurrido.tipo2.dias) &&
            incurrido.tipo2.dias.some(hora =>
                hora !== '' &&
                hora !== null &&
                hora !== undefined &&
                !isNaN(parseFloat(hora.replace(',', '.'))) &&
                parseFloat(hora.replace(',', '.')) > 0
            )
        );

        filas.push(this.insertCalendarRow(this.mapaCalendario));
        filas.push(this.insertIncurridoRow());
        if (someOvertime) {
            filas.push(this.insertOvertimeRow());
        }
        filas.push(this.insertTotalRow());

        this.tbody.innerHTML = filas.join('');
        this.ProjectColumnsToRemove();


        this.initializeRows();

        this.btnAddTarjeta.disabled = false;
        this.$copyWeekBtn.disabled = false;
        this.$exportExcelPorFecha.disabled = false;
        this.datePicker.enabled();
        this.btnPreviousWeek.disabled = false;
        this.btnNextWeek.disabled = false;
        if (this.$searchPersonasBtn) this.$searchPersonasBtn.disabled = false;
    }
    //#endregion

    //#region CLICK ROW
    clickRow(row) {

    }
    //#endregion

    //#region INITIALIZE ROWS
    initializeRows() {
        this.checkHorasIncurridas();
        this.tableManager.setToolTip();

        const rows = this.tbody.querySelectorAll('tr');

        rows.forEach((row) => {
            // TECNOLOGÍAS
            const selectElement = row.querySelector("select[name='tecnologiasSelect']");
            if (!row.hasAttribute('newRow')) {
                if (selectElement && selectElement.dataset.code) {
                    selectElement.value = selectElement.dataset.code;
                }
            }

            if (selectElement) {
                selectElement.addEventListener(
                    'change',
                    this.checkChanges.bind(this, row)
                );
            }

            // BOTÓN BORRAR
            const deleteButton = row.querySelector('.borrarHistoria');
            if (deleteButton) {
                const clonedDeleteBtn = deleteButton.cloneNode(true);
                deleteButton.replaceWith(clonedDeleteBtn);

                clonedDeleteBtn.addEventListener(
                    'click',
                    this.removeIncurridoRow.bind(this, row)
                );
            }

            // BOTÓN EDITAR
            const editButton = row.querySelector('.editarHistoria');
            if (editButton) {
                const clonedEditBtn = editButton.cloneNode(true);
                editButton.replaceWith(clonedEditBtn);

                clonedEditBtn.addEventListener(
                    'click',
                    this.editIncurridoRow.bind(this, row)
                );
            }

            const expandButton = row.querySelector('.expandRowBtn');
            if (expandButton) {
                const clonedExpandBtn = expandButton.cloneNode(true);
                expandButton.replaceWith(clonedExpandBtn);
                clonedExpandBtn.addEventListener(
                    'click',
                    this.toggleExpandRow.bind(this, row, clonedExpandBtn)
                );
            }

            const LimpiarHoraExtraBtn = row.querySelector('.LimpiarHoraExtraBtn');
            if (LimpiarHoraExtraBtn) {
                const clonedLimpiarHoraExtraBtn = LimpiarHoraExtraBtn.cloneNode(true);
                LimpiarHoraExtraBtn.replaceWith(clonedLimpiarHoraExtraBtn);
                clonedLimpiarHoraExtraBtn.addEventListener(
                    'click',
                    this.onClearOvertimeClick.bind(this, row)
                );
            }

            // CHECKBOX OVERTIME
            const checkboxOvertime = row.querySelector('input.input-overtime');
            if (checkboxOvertime) {
                checkboxOvertime.addEventListener(
                    'change',
                    this.onOvertimeCheckboxChange.bind(this, row)
                );
                checkboxOvertime.addEventListener(
                    'change',
                    this.checkChanges.bind(this, row)
                );
            }

            // INPUTS DE HORAS
            const inputsDia = row.querySelectorAll('input.input-dia');
            inputsDia.forEach((input, idx) => {
                input.addEventListener('input', () => {
                    input.value = input.value.replace(/[^0-9,]/g, '');

                    const partes = input.value.split(',');
                    if (partes.length > 2) {
                        input.value = partes[0] + ',' + partes[1];
                    }

                    const match = input.value.match(/^(\d{0,2})(,?)(\d{0,2})/);
                    if (match) {
                        input.value = match[1] + match[2] + match[3];
                    }

                    // Aquí pon el bloque recomendado:
                    if (row.classList.contains('overtimeRow')) {
                        const cell = input.closest('td');
                        const valor = parseFloat(input.value.replace(',', '.')) || 0;
                        if (input.value !== '' && valor !== 0) {
                            cell.classList.add('overtimeCell');
                        } else {
                            cell.classList.remove('overtimeCell');
                            // 🔥 FORZAR REPAINT REAL
                            cell.style.display = 'none';
                            cell.offsetHeight; // fuerza reflow
                            cell.style.display = '';
                        }
                    }

                    this.checkChanges(row);
                    this.updateTotalHours();
                });

                input.addEventListener('blur', () => {
                    if (input.value) {
                        // Cambia la coma por punto para parsear correctamente
                        const valorInput = parseFloat(input.value.replace(',', '.'));
                        if (!isNaN(valorInput)) {
                            // Usa formatHoras para mostrar el mínimo de decimales
                            input.value = this.formatHoras(valorInput).replace('.', ',');
                            if (
                                valorInput === 0 ||
                                input.value === '0'
                            ) {
                                input.value = '';
                            }
                        }
                    }
                    if (!row.classList.contains('overtimeRow')) {
                        const fecha = this.diasIntervalo[idx];
                        const maxHorasStr = this.mapaCalendario[fecha] ?
                            this.mapaCalendario[fecha].horas :
                            '';

                        const maxHoras = parseFloat(
                            maxHorasStr.replace(',', '.')
                        );

                        const valorInput = parseFloat(input.value.replace(',', '.'));
                        if (
                            !isNaN(valorInput) &&
                            !isNaN(maxHoras) &&
                            valorInput > maxHoras
                        ) {
                            input.value = '';
                        }
                    } else {
                        const valorInput = parseFloat(input.value.replace(',', '.'));
                        if (!isNaN(valorInput) && valorInput > 24) {
                            input.value = '';
                            // Quitamos la clase overtimeCell si se supera el límite
                            const cell = input.closest('td');
                            cell.classList.remove('overtimeCell');
                        }
                    }
                    this.updateTotalHours();
                    this.checkChanges(row);
                });
            });
        });
        this.applyOvertimeDayClass();
        this.applyFestivoDayClass(); // <-- Añade esta línea
        // TOOLTIP DESPUÉS DE CLONAR LOS BOTONES
        this.initTippyButtons();
    }
    //#endregion

    //#region applyOvertimeDayClass
    applyOvertimeDayClass() {
        const rows = this.tbody.querySelectorAll('tr');
        rows.forEach((row) => {
            if (row.classList.contains('overtimeRow')) {
                const cells = row.querySelectorAll('td');
                cells.forEach((cell) => {
                    if (cell.getAttribute('name') && cell.getAttribute('name').startsWith('dia')) {
                        const input = cell.querySelector('input.input-dia');
                        const valor = parseFloat((input.value || '').replace(',', '.')) || 0;
                        if (valor > 0) {
                            cell.classList.add('overtimeCell');
                        }
                    }
                });
            }
        });
    }
    //#endregion

    //#region CHECK FESTIVO COLUMN
    applyFestivoDayClass() {
        const rows = this.tbody.querySelectorAll('tr');
        if (Array.isArray(this.festiveDaysIdx) && this.festiveDaysIdx.length > 0) {
            rows.forEach((row) => {
                row.querySelectorAll('td').forEach(td => {
                    this.festiveDaysIdx.forEach(idx => {
                        if (td.getAttribute('name') && td.getAttribute('name').match(new RegExp(`${idx + 1}$`))) {
                            td.classList.add('festivoDay');
                            // Corregido: buscar el <th> por atributo name
                            const th = this.table.querySelector(`th[name="thNameDia${idx + 1}"]`);
                            if (th) {
                                th.classList.add('festivoDay');
                            }
                        }
                    });
                });
            });
        }
    }

    //#region GET CALENDARIO MAP
    getMapaCalendario(calendario) {
        const mapa = {};
        calendario.forEach(item => {
            let fechaItem = '';
            if (item.CALDI_FECHA) {
                const fechaStr = typeof item.CALDI_FECHA === 'object' && item.CALDI_FECHA.date ? item.CALDI_FECHA.date : String(item.CALDI_FECHA);
                fechaItem = fechaStr.split(' ')[0].split('-').reverse().join('/');
            }
            let horas = '0';
            if (item.CALDI_HORAS) {
                const num = Number(item.CALDI_HORAS);
                horas = num.toLocaleString('es-ES', {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2
                });
            }
            mapa[fechaItem] = {
                horas: horas,
                calendarios: item.CALEN_DESC,
                codigo: item.CALDI_CALEN_COD
            };
        });
        return mapa;
    }
    //#endregion

    //#region GET CALENDARIO DESCRIPCION
    getCalendarioDescripcion(mapaCalendario) {
        const setCalendarios = new Set();
        Object.values(mapaCalendario).forEach(entry => {
            if (entry.calendarios && entry.calendarios.length > 0) {
                if (Array.isArray(entry.calendarios)) {
                    entry.calendarios.forEach(cal => setCalendarios.add(cal));
                } else {
                    setCalendarios.add(entry.calendarios);
                }
            }
        });
        return Array.from(setCalendarios).join(setCalendarios.size > 1 ? ' - ' : '');
    }
    //#endregion

    //#region GET FECHA ITEM
    getFechaItem(fecha) {
        if (!fecha) return '';
        const fechaStr = typeof fecha === 'object' && fecha.date ? fecha.date : String(fecha);
        return fechaStr.split(' ')[0].split('-').reverse().join('/');
    }
    //#endregion

    //#region INSERT CALENDAR ROW
    insertCalendarRow(mapaCalendario) {
        // Función auxiliar para determinar si es festivo (horas 0)
        const festivoClass = (fecha) => {
            const horas = mapaCalendario[fecha] ? mapaCalendario[fecha].horas : '';
            return (!horas || horas === '0' || horas === '0,00' || horas === '0.00') ? true : false;
        };

        // Detecta los índices de días festivos
        this.festiveDaysIdx = [];
        for (let i = 0; i < 7; i++) {
            if (festivoClass(this.diasIntervalo[i])) {
                this.festiveDaysIdx.push(i);
            }
        }

        return componentTemplate.rowCalendarTemplate.stringFormat({
            atributos: `class="totalRowCalendar" data-calendarios=""${this.calendarioDescripcion ? ` data-calendarios="${this.calendarioDescripcion.trim()}"` : ''}`,
            classDia1: '',
            classDia2: '',
            classDia3: '',
            classDia4: '',
            classDia5: '',
            classDia6: '',
            classDia7: '',
            totalDia1: mapaCalendario[this.diasIntervalo[0]] ? mapaCalendario[this.diasIntervalo[0]].horas : '',
            totalDia2: mapaCalendario[this.diasIntervalo[1]] ? mapaCalendario[this.diasIntervalo[1]].horas : '',
            totalDia3: mapaCalendario[this.diasIntervalo[2]] ? mapaCalendario[this.diasIntervalo[2]].horas : '',
            totalDia4: mapaCalendario[this.diasIntervalo[3]] ? mapaCalendario[this.diasIntervalo[3]].horas : '',
            totalDia5: mapaCalendario[this.diasIntervalo[4]] ? mapaCalendario[this.diasIntervalo[4]].horas : '',
            totalDia6: mapaCalendario[this.diasIntervalo[5]] ? mapaCalendario[this.diasIntervalo[5]].horas : '',
            totalDia7: mapaCalendario[this.diasIntervalo[6]] ? mapaCalendario[this.diasIntervalo[6]].horas : ''
        });
    }
    //#endregion

    //#region INSERT INCURRIDO ROW
    insertIncurridoRow() {
        return componentTemplate.rowTemplateTotalIncurridoJornada.stringFormat({
            totalDia1: this.formatHoras(this.incurridoJornadaTotales[0]),
            totalDia2: this.formatHoras(this.incurridoJornadaTotales[1]),
            totalDia3: this.formatHoras(this.incurridoJornadaTotales[2]),
            totalDia4: this.formatHoras(this.incurridoJornadaTotales[3]),
            totalDia5: this.formatHoras(this.incurridoJornadaTotales[4]),
            totalDia6: this.formatHoras(this.incurridoJornadaTotales[5]),
            totalDia7: this.formatHoras(this.incurridoJornadaTotales[6])
        });
    }
    //#endregion

    //#region INSERT OVERTIME ROW
    insertOvertimeRow() {
        // Genera los valores y las clases para cada día
        const overtimeCells = this.overtimeTotales.map((valor, idx) => {
            const formatted = this.formatHoras(valor);
            // Si el valor es distinto de 0, 0,00, 0.00, null, undefined o '', añade la clase
            const clase = (
                valor !== 0 &&
                valor !== '0' &&
                valor !== '0,00' &&
                valor !== '0.00' &&
                valor !== null &&
                valor !== undefined &&
                valor !== ''
            ) ? 'overtimeCell' : '';
            return {
                formatted,
                clase
            };
        });

        return componentTemplate.rowOvertimeTemplate.stringFormat({
            totalDia1: overtimeCells[0].formatted,
            totalDia2: overtimeCells[1].formatted,
            totalDia3: overtimeCells[2].formatted,
            totalDia4: overtimeCells[3].formatted,
            totalDia5: overtimeCells[4].formatted,
            totalDia6: overtimeCells[5].formatted,
            totalDia7: overtimeCells[6].formatted,
            classDia1: overtimeCells[0].clase,
            classDia2: overtimeCells[1].clase,
            classDia3: overtimeCells[2].clase,
            classDia4: overtimeCells[3].clase,
            classDia5: overtimeCells[4].clase,
            classDia6: overtimeCells[5].clase,
            classDia7: overtimeCells[6].clase
        });
    }
    //#endregion

    //#region INSERT TOTAL ROW
    insertTotalRow() {
        return componentTemplate.rowDetailTemplate.stringFormat({
            totalDia1: this.formatHoras(this.totales[0]),
            totalDia2: this.formatHoras(this.totales[1]),
            totalDia3: this.formatHoras(this.totales[2]),
            totalDia4: this.formatHoras(this.totales[3]),
            totalDia5: this.formatHoras(this.totales[4]),
            totalDia6: this.formatHoras(this.totales[5]),
            totalDia7: this.formatHoras(this.totales[6])
        });
    }
    //#endregion

    //#region CHECK HORAS INCURRIDAS
    checkHorasIncurridas() {
        // Comprobar si en la fila de totales de incurridos hay alguna celda vacia o menor de 9, si es así, poner la clase noIncurrido
        const filaTotalesIncurridos = this.tbody.querySelector('tr.totalRowIncurridoJornada');
        if (filaTotalesIncurridos) {
            for (let i = 0; i < 7; i++) {
                // Cambiado el selector al nombre correcto
                const celdaTotal = filaTotalesIncurridos.querySelector(`td[name='totalIncurridoJornada${i+1}']`);
                // Cogemos el indice del dia correspondiente de la semana
                let indice = i;
                const diaSemana = this.diasIntervalo[indice];
                const horasCalendario = this.mapaCalendario[diaSemana] ? parseFloat(this.mapaCalendario[diaSemana].horas.replace(',', '.')) : 0;

                if (celdaTotal) {
                    const valor = parseFloat(parseFloat(celdaTotal.textContent.replace(',', '.')) || 0);
                    if (valor !== horasCalendario) {
                        celdaTotal.classList.add('noIncurrido');
                    } else {
                        celdaTotal.classList.remove('noIncurrido');
                    }
                }
            }
        }
    }
    //#endregion

    //#region CHECKBOX CHANGE
    onOvertimeCheckboxChange(event) {

        const row = event;
        // Si el checkbox esta marcado, poner la clase overtimeRow, sino quitarla
        const checkbox = row.querySelector('input.input-overtime');
        if (checkbox.checked) {
            row.classList.add('overtimeRow');
            // Ponemos la clase overtimeCell a las celdas de la fila que no esten vacias o a 0
            const cells = row.querySelectorAll('td');
            cells.forEach((cell) => {
                if (cell.getAttribute('name') && cell.getAttribute('name').startsWith('dia')) {
                    const input = cell.querySelector('input.input-dia');
                    const valor = parseFloat((input.value || '').replace(',', '.')) || 0;
                    if (valor > 0) {
                        cell.classList.add('overtimeCell');
                    }
                } else {
                    cell.classList.add('overtimeCell');
                }
            });


            // Comprobar si alguna celda tiene mas de 24 horas, si es asi, ponerla a 24
            const inputsDia = row.querySelectorAll('input.input-dia');
            inputsDia.forEach((input, idx) => {
                const diaSemana = this.diasIntervalo[idx];
                const horasCalendario = this.mapaCalendario[diaSemana] ? parseFloat(this.mapaCalendario[diaSemana].horas.replace(',', '.')) : 0;
                let valor = parseFloat(input.value) || 0;
                if (valor > 24) {
                    input.value = horasCalendario.toFixed(2).replace('.', ',');
                }
            });
        } else {
            row.classList.remove('overtimeRow');

            // Comprobar si hay alguna celda que tenga mas horas que las del calendario, si es asi, ponerla a las horas del calendario
            const inputsDia = row.querySelectorAll('input.input-dia');
            inputsDia.forEach((input, idx) => {
                const diaSemana = this.diasIntervalo[idx];
                const horasCalendario = this.mapaCalendario[diaSemana] ? parseFloat(this.mapaCalendario[diaSemana].horas.replace(',', '.')) : 0;
                let valor = parseFloat(input.value) || 0;
                if (valor > horasCalendario) {
                    input.value = ''
                }
            });
        }

        // Cogemos si hay algun checkbox marcado en la tabla
        const checkboxChecked = this.tbody.querySelectorAll('input.input-overtime:checked');

        // Si hay algun checkbox marcado y no existe la fila de overtime, la añadimos
        const totalRowOvertime = this.tbody.querySelector('tr.totalRowOvertime');
        if (checkboxChecked.length > 0 && !totalRowOvertime) {
            const filaOvertime = this.insertOvertimeRow();
            const lastRow = this.tbody.lastElementChild;
            if (lastRow) {
                lastRow.insertAdjacentHTML('beforebegin', filaOvertime);
            } else {
                this.tbody.insertAdjacentHTML('beforeend', filaOvertime);
            }
        } else if (checkboxChecked.length === 0 && totalRowOvertime) {
            totalRowOvertime.remove();
        }

        this.updateTotalHours();
        this.applyFestivoDayClass(); // 
    }
    //#endregion

    //#region UTILIDADES DE FECHA Y FORMATO
    updateTableHeaderDays(inicioSemana) {
        const diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
        const startDate = this.parseDate(inicioSemana);
        for (let i = 0; i < 7; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            const dayHeader = this.tableHeader.querySelector(`#thDia${i + 1}`);
            if (dayHeader) {
                const day = String(currentDate.getDate()).padStart(2, '0');
                dayHeader.textContent = `${diasSemana[i]} ${day}`;
            }
        }
    }
    //#endregion

    addDays(fecha, dias) {
        const date = this.parseDate(fecha);
        date.setDate(date.getDate() + dias);
        return this.formatDate(date);
    }

    parseDate(fecha) {
        const [d, m, y] = fecha.split('/');
        return new Date(`${y}-${m}-${d}`);
    }

    formatDate(date) {
        const dia = String(date.getDate()).padStart(2, '0');
        const mes = String(date.getMonth() + 1).padStart(2, '0');
        const anio = date.getFullYear();
        return `${dia}/${mes}/${anio}`;
    }
    //#endregion

    //#region TOOLTIP INIT
    initTippyButtons() {
        const infoCalendario = this.infoCalendario;

        tippy(infoCalendario, {
            flip: true,
            theme: 'custom-tooltip',
            content: this.calendarioDescripcion || 'No hay información de calendario disponible.',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });

        const btnBorrarHistoria = this.shadowRoot.querySelectorAll('.borrarHistoria');
        [...btnBorrarHistoria].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Eliminar Tarea',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });

        const btnEditarHistoria = this.shadowRoot.querySelectorAll('.editarHistoria');
        [...btnEditarHistoria].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Editar Tarea',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });

        const btnExpandRow = this.shadowRoot.querySelectorAll('.expandRowBtn');
        [...btnExpandRow].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Horas Extra',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });

        const LimpiarHoraExtraBtn = this.shadowRoot.querySelectorAll('.LimpiarHoraExtraBtn');
        [...LimpiarHoraExtraBtn].forEach(btn => {
            // Busca el tr más cercano
            const tr = btn.closest('tr');
            const isRowDetail = tr && tr.classList.contains('row-detail');
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: isRowDetail ? 'Limpiar Horas Extra' : 'Limpiar horas',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });


    }
    //#endregion

    //#region FORMAT HORAS
    formatHoras(valor) {
        const num = Number(valor);
        if (isNaN(num)) return '';
        // Si es entero, sin decimales
        if (Number.isInteger(num)) return num.toString();
        // Si tiene decimales, máximo dos, pero sin ceros a la derecha
        return num.toLocaleString('es-ES', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    async copyWeek() {
        this.$copyWeekBtn.disabled = true;

        if (!this.incurridosAnterioresCache ?.length) {
            this.notyf.warning('No hay datos de semanas anteriores para copiar');
                // Habilitar el boton a los 2 segundos para evitar clicks repetidos
                setTimeout(() => {
                    this.$copyWeekBtn.disabled = false;
                }, 2000);
                            return;
        }

        // 🔹 Tareas ya existentes en la semana actual
        const tareasExistentes = new Set(
            [...this.tbody.querySelectorAll('tr.row-main td[name="tarea"]')]
           .map(td => td.textContent.trim())
        );

        const tareasACopiar = this.incurridosAnterioresCache.filter(item => {
            const tarea = `${item.WORK_ITEM_KEY} - ${item.SUMMARY}`;
            return !tareasExistentes.has(tarea);
        });

        if (tareasACopiar.length !== 0) {
            this.notyf.confirm(
                `Se añadirán tareas de la semana anterior que no existan en la actual. ¿Deseas continuar?`,
                async () => {
                    tareasACopiar.forEach(item => {
                        const tarea = `${item.WORK_ITEM_KEY} - ${item.SUMMARY}`;

                        const peticion = {
                            idPeticion: item.ORIGEN === 'JIRA' ? item.WORK_ITEM_KEY : item.ORIGEN === 'OTROS' ? item.OTROS_ID : item.ORIGEN === 'GADGET' ? item.GADGET_ID : item.WORK_ITEM_KEY,
                            type: item.ORIGEN,
                            tipoPeticion: item.TIPO_PETICION,
                            tecnologiaId: item.TECNOLOGIA_ID ? item.TECNOLOGIA_ID : null,
                            tareaGadget: item.TAREA || null,
                        };

                        this.insertNewIncurridoRow(
                            item.WORK_TYPE,
                            item.PARENT || '',
                            tarea,
                            peticion
                        );
                    });

                    this.notyf.success(`Se copiaron ${tareasACopiar.length} tareas`);
                    this.initializeRows();
                });
        } else {
            this.notyf.info('No hay tareas nuevas para copiar de la semana anterior');
            // Habilitar el boton a los 2 segundos para evitar clicks repetidos
                setTimeout(() => {
                    this.$copyWeekBtn.disabled = false;
                }, 2000);
                return;

        }
        this.$copyWeekBtn.disabled = false;

    }


}

customElements.define("registro-incurridos-component", RegistroIncurridos);