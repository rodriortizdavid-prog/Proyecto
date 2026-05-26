import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./CalendariosTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { CalendariosData } from "./CalendariosData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { log } from "../Logger.js?v=20260220_1";

export class Calendarios extends HTMLElementBase {
  // #region Class variables:
  dataManager = new CalendariosData();

  /** @type {NotyfService} */
  notyf = new NotyfService();

  /** @type {TableManager} */
  tableManager;

  _originalDataCache = {}; 
  importedFileName = '';

  // #region Getters and setters for attributes:
  get loading() {
    return this.getAttribute("loading");
  }

  set loading(v) {
    this.setAttribute("loading", v);
  }

  get tipoCalendarios() {
    return JSON.parse(this._tipoCalendarios);
  }

  set tipoCalendarios(v) {
    this._tipoCalendarios = JSON.stringify(v);
  }

  get tableCalendarios() {
    return this.shadowRoot.getElementById("tablaCalendarios");
  }

  get tableBodyCalendarios() {
    return this.shadowRoot.getElementById("tbodyCalendarios");
  }

  get tableHearders() {
    return this.tableCalendarios.getElementsByTagName('th')
  }

  get calendarioSelect() {
    return this.shadowRoot.querySelector('#miSelectCalendarios').assignedElements()[0];
  }

  get yearSelect() {
    return this.shadowRoot.querySelector('#miSelectYears').assignedElements()[0];
  }

  get btnGuardar() {
    return this.shadowRoot.getElementById("btnGuardarCambios");
  }

  get spinnerIcon() {
    return this.shadowRoot.querySelector("#btnGuardarCambios .spinnerIcon");
  }

  get btnEliminarCalendarios() {
    return this.shadowRoot.getElementById("btnDeleteCalendarios");
  }

  get btnEliminarYear() {
    return this.shadowRoot.getElementById("btnDeleteYear");
  }

  get btnCrearCalendario() {
    return this.shadowRoot.getElementById("btnAgregarCalendario");
  }

  get btnCrearYear() {
    return this.shadowRoot.getElementById("btnAgregarYear");
  }

  get btnReemplazarHoras() {
    return this.shadowRoot.getElementById("btnReemplazarHoras");
  }

  get btnImportarExcelHoras() {
    return this.shadowRoot.getElementById("btnImportarExcelHoras");
  }

  get fileInputImportHoras() {
    return this.shadowRoot.getElementById("fileInputImportHoras");
  }

  get btnImportarExcelCalendarios() {
    return this.shadowRoot.getElementById("btnImportarExcelCalendarios");
  }

  get fileInputImportCalendarios() {
    return this.shadowRoot.getElementById("fileInputImportCalendarios");
  }

  get type() {
    return this.dataset.type;
  }

  /** @type {SearchFilter} */
  get searchFilterComponent() {
    return this.shadowRoot
      .querySelector('slot  [name="searchComponent"]')
      .assignedElements()[0];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
    this.loadSelect();
  }

  // #region Utility Methods (métodos auxiliares reutilizables):
  /**
   * Muestra una fila de estado en la tabla
   * @param {string} mensaje - Mensaje a mostrar
   */
  _showStatusRow(mensaje) {
    this.tableManager.emptyTableBody();
    const row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.tableHearders.length,
      mensaje: mensaje,
    });
    const template = document.createElement('template');
    template.innerHTML = row;
    this.tableBodyCalendarios.appendChild(template.content.cloneNode(true));
  }

  formatHoras(valor) {
    const num = Number(valor);
    if (isNaN(num)) return '';
    if (Number.isInteger(num)) return num.toString();
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
  }

  _parseYears(yearsField) {
    if (Array.isArray(yearsField)) return yearsField;

    if (typeof yearsField === "string") {
      try {
        const parsed = JSON.parse(yearsField);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  _toDMY(rawBackendDate) {
    const ymd = String(rawBackendDate ?? "").slice(0, 10);
    const m = moment(ymd, "YYYY-MM-DD", true);
    return m.isValid() ? m.format("DD/MM/YYYY") : "";
  }

  _momentFromDMY(dmy) {
    return moment(String(dmy ?? ""), "DD/MM/YYYY", true);
  }

  _resetYearSelect() {
    this.yearSelect.setAttribute("default", "");
    this.yearSelect.setValuesPages([{ SEL_COD: "", SEL_NOMBRE: "Seleccione un año" }]);
    this.yearSelect.changeSelectMode(true);
  }

  _loadYearsIntoSelect(yearsField) {
    const years = this._parseYears(yearsField);

    const yearOptions = [
      { SEL_COD: "", SEL_NOMBRE: "Seleccione un año" },
      ...years.map((y) => ({ SEL_COD: String(y), SEL_NOMBRE: String(y) })),
    ];

    this.yearSelect.setAttribute("default", "");
    this.yearSelect.setValuesPages(yearOptions);
  }

  _changeSelectState(state) {
    this.calendarioSelect.changeSelectMode(state);
    this.yearSelect.changeSelectMode(state);
  }

  _renderCalendariosRows(items) {
    this.tableManager.emptyTableBody();
    this._originalDataCache = {};

    if (!Array.isArray(items) || items.length === 0) {
      this._showStatusRow("Sin datos para el calendario/año seleccionado.");
      return;
    }

    const sorted = [...items].sort((a, b) => {
      const da = this._toDMY(a.Fecha.date);
      const db = this._toDMY(b.Fecha.date);
      const ma = this._momentFromDMY(da);
      const mb = this._momentFromDMY(db);
      if (!ma.isValid() && !mb.isValid()) return 0;
      if (!ma.isValid()) return 1;
      if (!mb.isValid()) return -1;
      return ma.valueOf() - mb.valueOf();
    });

    sorted.forEach(item => {
        const dmy = this._toDMY(item.Fecha.date);
        if(dmy) {
            this._originalDataCache[dmy] = {
                Horas: item.Horas ? String(parseFloat(item.Horas).toFixed(2)) : "0", 
                Tipo: item.Tipo
            };
        }
    });

    const template = document.createElement("template");
    template.innerHTML = sorted
      .map((x) => {
        const isHoliday = Number(x.Tipo) === 2;
        const rawHoras = x.Horas ? parseFloat(x.Horas) : 0;
        const displayHoras = ((isHoliday && rawHoras === 0) ? "" : (x.Horas ?? 0)).toString().replace('.', ',');
        const dmy = this._toDMY(x.Fecha.date);
        let letraSemana = "";
        if (dmy) {
          const m = this._momentFromDMY(dmy);
          if (m.isValid()) {
              const dayNames = ["", "L", "M", "X", "J", "V", "S", "D"];
              letraSemana = `${dayNames[m.isoWeekday()]}`;
          }
        }

        return componentTemplate.ConsultarowTemplate.stringFormat({
          LETRA_SEMANA: letraSemana,
          FECHA: dmy,
          HORAS: displayHoras,
          FESTIVO: Number(x.Tipo) === 2 ? "checked" : "",
          FECHA_INICIO: (x.Desde == "0" || x.Desde == null) ? "" : x.Desde,
          FECHA_FIN: (x.Hasta == "0" || x.Hasta == null) ? "" : x.Hasta,
          OBSERVACIONES: x.Observaciones ? x.Observaciones : "",
        });
      })
      .join("");

    this.tableBodyCalendarios.appendChild(template.content.cloneNode(true));
    this._applyCalendarTableStyles(sorted);
    this._bindTableEvents();
    this._updateSaveButtonState();
  }

  _applyCalendarTableStyles(items) {
    const rows = Array.from(this.tableBodyCalendarios.querySelectorAll("tr"));    
    if (!rows.length) return;

    let prevMonthKey = null;
    let prevWeekKey = null;
    let weekStripe = false; // false=light, true=dark (Cuando cambia de mes, alterna)

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const item = items[i];

      // Elimina todas las clases de estilo previas
      row.classList.remove(
        "cal-row-month-light",
        "cal-row-month-dark",
        "cal-row-month-start",
        "cal-row-week-start",
        "cal-row-weekend",
        "cal-row-holiday"
      );

      const dateOnly = row.cells[1].textContent.trim() ?? "";
      const m = this._momentFromDMY(dateOnly);
      if (!m.isValid()) continue;

      const monthKey = m.format("YYYY-MM");
      const weekKey = `${m.isoWeekYear()}-${String(m.isoWeek()).padStart(2, "0")}`;

      const isNewMonth = monthKey !== prevMonthKey;
      if (isNewMonth && prevMonthKey !== null) {
        row.classList.add("cal-row-month-start");
      }

      // Línea divisoria semanal: se añade cuando cambia el número de semana (pero la línea gruesa al inicio del mes tiene prioridad y la CSS la sobrescribe)
      const isNewWeek = weekKey !== prevWeekKey;
      if (isNewWeek) {
        if (prevWeekKey !== null) weekStripe = !weekStripe;
        if (prevWeekKey !== null && !isNewMonth) row.classList.add("cal-row-week-start");
      }

      row.classList.add(weekStripe ? "cal-row-week-dark" : "cal-row-week-light");

      // Fin de semana (sábado y domingo)
      if (m.isoWeekday() >= 6) row.classList.add("cal-row-weekend");

      // Día festivo (Tipo = 2)
      if (Number(item.Tipo) === 2) row.classList.add("cal-row-holiday");

      prevMonthKey = monthKey;
      prevWeekKey = weekKey;
    }
  }

  _bindTableEvents() {
    const rows = this.tableBodyCalendarios.querySelectorAll("tr");
    rows.forEach((row) => {
      const hoursInput = row.querySelector('.inputHoras');
      if (hoursInput) {
        hoursInput.addEventListener('input', this._onSelectInput.bind(this));
        hoursInput.addEventListener('blur', this._onSelectBlur.bind(this));       }
    });
  }

  _updateSaveButtonState() {
      const editedRows = this.tableBodyCalendarios.querySelectorAll('tr[data-edited="true"]');
      
      if (this.btnGuardar) {
          this.btnGuardar.disabled = editedRows.length === 0;
      }
  }

  _updateRowCalculations(row, valorInput) {
    const checkboxFestivo = row.querySelector('.inputFestivo');
    const tdFechaInicio = row.cells[4];
    const tdFechaFin = row.cells[5];

    const hours = (!valorInput || isNaN(valorInput)) ? 0 : valorInput;

    if (hours === 0) {
        if (checkboxFestivo) checkboxFestivo.checked = true;
        if (tdFechaInicio) tdFechaInicio.textContent = '';
        if (tdFechaFin) tdFechaFin.textContent = '';
    } else {
        if (checkboxFestivo) checkboxFestivo.checked = false;
        if (tdFechaInicio) tdFechaInicio.textContent = '08:00';

        if (tdFechaFin) {
            const startHour = 8;
            const totalHours = startHour + hours;
            let endH = Math.floor(totalHours);
            let endM = Math.round((totalHours - endH) * 60);

            if (endM === 60) {
                endH += 1;
                endM = 0;
            }
            
            endH = endH % 24;
            const strH = String(endH).padStart(2, '0');
            const strM = String(endM).padStart(2, '0');
            tdFechaFin.textContent = `${strH}:${strM}`;
        }
    }
  }

  // #region Event Handlers:

  _onCalendarioChanged(e) {
    this.tableManager.emptyTableBody();
    this._showStatusRow("Seleccione un año para cargar los datos.");
    const selected = e.detail.data;
    const selectedId = selected.SEL_COD ?? this.calendarioSelect.getValue();
    this.btnEliminarYear.disabled = true;
    this.btnCrearYear.disabled = true;
    this.btnImportarExcelHoras.disabled = true;
    this.btnReemplazarHoras.disabled = true;
    if (String(selectedId ?? "") === "") {
      this._resetYearSelect();
      this.btnEliminarCalendarios.disabled = true;
      return;
    }

    this.btnCrearYear.disabled = false;
    this.yearSelect.changeSelectMode(false);
    const yearsField =
      selected.years ??
      this._calendariosValues.find(
        (x) => String(x.SEL_COD) === String(this.calendarioSelect.getValue())
      ).years;

    const parsedYears = this._parseYears(yearsField); 
    this.btnEliminarCalendarios.disabled = parsedYears.length > 0;
    this._loadYearsIntoSelect(yearsField);
  }

  async _onYearChanged(e) {
    const calendarioId = this.calendarioSelect.getValue();
    const selectedYear = e.detail.data;
    const year = selectedYear.SEL_COD ?? this.yearSelect.getValue();
    this.btnEliminarYear.disabled = (String(year ?? "") === "");
    if (String(calendarioId ?? "") === "" || String(year ?? "") === "") {
      this._showStatusRow("Seleccione un calendario y un año para cargar los datos.");
      this.btnImportarExcelHoras.disabled = true;
      this.btnReemplazarHoras.disabled = true;
      return;
    }

    await this._fetchAndRenderCalendarioData(calendarioId, year);
    this.btnImportarExcelHoras.disabled = false;
    this.btnReemplazarHoras.disabled = false;
  }

  _onSelectInput(e) {
    const input = e.target;
    const row = input.closest("tr");

    input.value = input.value.replace(/[^0-9,]/g, '');

    const partes = input.value.split(',');
    if (partes.length > 2) {
        input.value = partes[0] + ',' + partes[1];
    }

    const match = input.value.match(/^(\d{0,2})(,?)(\d{0,2})/);
    if (match) {
        input.value = match[1] + match[2] + match[3];
    }

    let currentValStr = input.value.replace(',', '.');
    let currentVal = parseFloat(currentValStr);

    if (!isNaN(currentVal) && currentVal > 24) {
        currentVal = 24;
        input.value = '24';
    }

    this._updateRowCalculations(row, currentVal);
    this.checkChanges(row, input);
  }

  _onSelectBlur(e) {
    const input = e.target;
    const row = input.closest("tr");
    let valorInput = 0;

    if (input.value) {
        valorInput = parseFloat(input.value.replace(',', '.'));
        
        if (!isNaN(valorInput)) {
            if (valorInput > 24) valorInput = 24;

            input.value = this.formatHoras(valorInput).replace('.', ','); 
            
            if (valorInput === 0 || input.value === '0') {
                input.value = '';
                valorInput = 0;
            }
        } else {
            valorInput = 0;
        }
    }

    this._updateRowCalculations(row, valorInput);    
    this.checkChanges(row, input);
  }

  async _guandarCambiosHandler (e) {
    e.preventDefault();
    this.btnGuardar.disabled = true;
    this.spinnerIcon.classList.remove('d-none');
    const result = await this.saveData();
    if (result.code === 200) {
      const selectedCalId = this.calendarioSelect.getValue();
      const selectedYear = this.yearSelect.getValue();
      await this._fetchAndRenderCalendarioData(selectedCalId, selectedYear);
      this.spinnerIcon.classList.add('d-none');
    } else if (result.code === 500) {
      console.log(result.message);
      this.spinnerIcon.classList.add('d-none');
      this.btnGuardar.disabled = false;
    } else {
      console.log(result.message);
      this.spinnerIcon.classList.add('d-none');
      this.btnGuardar.disabled = false;
    }
  }

  _eliminarCalendarioHandler(e) {
    this.notyf.confirm('¿Está seguro de que desea eliminar el calendario seleccionado? Esta acción no se puede deshacer.', async () => {
      const calendarioId = this.calendarioSelect.getValue();
      const result = await this.dataManager.eliminarCalendario(calendarioId);
      if (result.code === 200) {
        this.notyf.success('Calendario eliminado correctamente.');
        await this.loadSelect();
        this.tableManager.emptyTableBody();
        this._showStatusRow("Seleccione un calendario y un año para cargar los datos.");
        this.btnEliminarCalendarios.disabled = true;
        this.btnImportarExcelHoras.disabled = true;
      } else {
        this.notyf.error(`Error al eliminar el calendario: ${result.message}`);
      }
    });
  }

  _eliminarYearHandler(e) {
    this.notyf.confirm('¿Está seguro de que desea eliminar el año seleccionado del calendario? Esta acción no se puede deshacer.', async () => {
      const calendarioId = this.calendarioSelect.getValue();
      const year = this.yearSelect.getValue();
      const result = await this.dataManager.eliminarAnioCalendario(calendarioId, year);
      if (result.code === 200) {
        this.notyf.success('Año eliminado correctamente.');
        this.tableManager.emptyTableBody();
        this._showStatusRow("Seleccione un calendario y un año para cargar los datos.");
        const currentCalData = this._calendariosValues.find(x => String(x.SEL_COD) === String(calendarioId));
        let yearsList = this._parseYears(currentCalData.years);
        yearsList = yearsList.filter(y => String(y) !== String(year));
        if(currentCalData) currentCalData.years = JSON.stringify(yearsList);
        this._loadYearsIntoSelect(yearsList); 
        this.btnEliminarYear.disabled = true;
        this.btnImportarExcelHoras.disabled = true;
        this.btnEliminarCalendarios.disabled = yearsList.length > 0;
      } else {
        this.notyf.error(`Error al eliminar el año del calendario: ${result.message}`);
      }
    });
  }

  _crearCalendarioHandler(e) {
    this.notyf.promptInputText('Ingrese el nombre del nuevo calendario:', 'Ej: Calendario Madrid 2026', async (nombre) => {
        if (!nombre) return;

        const existe = (this.tipoCalendarios || []).some(cal => 
            cal.NombreCalendario.toLowerCase() === nombre.toLowerCase()
        );

        if (existe) {
            this.notyf.warning(`El calendario "${nombre}" ya existe.`);
            return;
        }

        this._showStatusRow("Creando calendario...");
        try {
            const result = await this.dataManager.crearCalendario(nombre);

            if (result.code === 200) {
                this.notyf.success(`Calendario "${nombre}" creado correctamente.`);
                await this.loadSelect();
                this.calendarioSelect.setByName(nombre);
            } else {
                this.notyf.error(result.message || "Error al crear calendario.");
                this._showStatusRow("Error al crear el calendario.");
            }
        } catch (error) {
            console.error(error);
            this.notyf.error("Ocurrió un error inesperado.");
            this._showStatusRow("Error de conexión.");
        }
    });
  }

  _crearYearHandler(e) {
    const yearActual = new Date().getFullYear();
    
    this.notyf.promptDatePickerYear('Seleccione el año a crear:', yearActual, async (yearStr) => {
        const year = parseInt(yearStr);
        if(!year) return;

        const calendarioId = this.calendarioSelect.getValue();
        const calData = (this.tipoCalendarios || []).find(x => String(x.SEL_COD || x.CalendarioId) === String(calendarioId));
        let existingYears = [];
        if (calData && calData.years) {
             existingYears = this._parseYears(calData.years);
        }

        if (existingYears.some(y => parseInt(y) === year)) {
            this.notyf.warning(`El año ${year} ya existe en este calendario.`);
            return;
        }

        this.tableManager.emptyTableBody();
        this._showStatusRow(`Creando año ${year}...`);

          const diasArray = [];
          const startDate = moment(`${year}-01-01`, "YYYY-MM-DD");
          const daysInYear = startDate.isLeapYear() ? 366 : 365;
          const current = startDate.clone();
          
          for(let i = 0; i < daysInYear; i++) {
            const isWeekend = current.isoWeekday() >= 6;
            const dayOfWeek = current.isoWeekday();
            const month = current.month() + 1;
            const day = current.date();
            const isSummerPeriod = (month === 7) || 
                         (month === 8) || 
                         (month === 9 && day <= 15);
            let horas = 0;
            let desde = null;
            let hasta = null;
            
            if (isWeekend) {
              horas = 0;
              desde = null;
              hasta = null;
            } else if (dayOfWeek === 5) {
              horas = 6.5;
              desde = "08:00";
              hasta = "14:30";
            } else if (isSummerPeriod && dayOfWeek >= 1 && dayOfWeek <= 4) {
              horas = 7;
              desde = "08:00";
              hasta = "15:00";
            } else if (dayOfWeek >= 1 && dayOfWeek <= 4) {
              horas = 9;
              desde = "08:00";
              hasta = "17:00";
            }
            
            diasArray.push({
              fecha: current.format("YYYY-MM-DD"),
              horas: horas,
              tipo: isWeekend ? 2 : 1,
              desde: desde,
              hasta: hasta,
              observaciones: ""
            });
            
            current.add(1, 'days');
          }

          const calName = this.calendarioSelect.$selectedEl.textContent.trim();
          
          const result = await this.dataManager.editarDatosCalendarios(calName, year, diasArray);

          if (result.code === 200) {
              this.notyf.success(`Año ${year} creado correctamente.`);
              
              await this.loadSelect();
              this.calendarioSelect.setByName(calName);
              this.yearSelect.setByName(String(year));
              
              const mockEvent = { detail: { data: { SEL_COD: String(year) } } };
              await this._onYearChanged(mockEvent);

          } else {
              this.notyf.error(result.message || "Error al crear el año.");
              this._showStatusRow("Error al crear el año.");
          }
    });
  }

  _btnImportarExcelHorasHandler(event) {
    event.stopPropagation();
    this._triggerExcelImport(this.fileInputImportHoras, async (records) => {
      this.applyHorasFromExcel(records);
    });
  }

  _btnImportarExcelCalendariosHandler(event) {
    event.stopPropagation();
    this._triggerExcelImport(this.fileInputImportCalendarios, async (records) => {
      this.applyCalendariosFromExcel(records);
    });
  }

  _triggerExcelImport(fileInput, applyDataFn) {
    if (!fileInput) return;

    const handler = async (event) => {
      event.stopPropagation();
      fileInput.removeEventListener("change", handler);

      const file = event.target.files[0];
      if (!file) return;

      const isExcelByExt = /\.(xls|xlsx)$/i.test(file.name);
      if (!isExcelByExt) {
        this.notyf.error("Error: El archivo seleccionado no es un Excel válido.");
        fileInput.value = "";
        return;
      }

      try {
        this.importedFileName = file.name.replace(/\.(xls|xlsx)$/i, '');
        const records = await this.parseExcel(file);
        await applyDataFn(records);
      } catch (error) {
        this.notyf.error(`Error: ${error.message}`);
      } finally {
        fileInput.value = "";
      }
    };

    fileInput.addEventListener("change", handler);
    fileInput.click();
  }

  _reemplazarHorasHandler(e) {
    this.notyf.promptDoubleInputNumber(
      'Reemplazar horas',
      'Valor a buscar (ej: 9 o 6,5)',
      'Nuevo valor (ej: 8 o 7,5)',
      (searchVal, replaceVal) => {
        const searchNum = parseFloat(searchVal.replace(',', '.'));
        const replaceNum = parseFloat(replaceVal.replace(',', '.'));

        if (isNaN(searchNum) || searchNum < 0 || searchNum > 24) {
          this.notyf.warning('El valor a buscar debe ser un número entre 0 y 24.');
          return;
        }
        if (isNaN(replaceNum) || replaceNum < 0 || replaceNum > 24) {
          this.notyf.warning('El nuevo valor debe ser un número entre 0 y 24.');
          return;
        }

        const rows = this.tableBodyCalendarios.querySelectorAll("tr");
        let matchCount = 0;

        rows.forEach((row) => {
          const input = row.querySelector(".inputHoras");
          if (!input) return;

          const currentStr = input.value.trim();
          const currentNum = parseFloat((currentStr === '' ? '0' : currentStr).replace(',', '.'));

          if (Math.abs(currentNum - searchNum) < 0.001) {
            input.value = replaceNum === 0 ? '' : this.formatHoras(replaceNum).replace('.', ',');
            input.dispatchEvent(new Event("input", { bubbles: true }));
            input.dispatchEvent(new Event("blur", { bubbles: true }));
            matchCount++;
          }
        });

        if (matchCount === 0) {
          this.notyf.warning(`No se encontró ninguna fila con el valor ${this.formatHoras(searchNum).replace('.', ',')}.`);
        } else {
          this.notyf.success(`Se reemplazaron ${matchCount} fila(s).`);
        }
      }
    );
  }

  // #region Class Methods:

  async loadSelect() {
    this._showStatusRow("Cargando calendarios...");
    this.calendarioSelect.changeSelectMode(true);
    this._resetYearSelect();
    await this.getDatoTipoCalendarios();
    await sleep(1000);

    const values = [
      { SEL_COD: "", SEL_NOMBRE: "Seleccione un calendario", years: "[]" },
      ...(this.tipoCalendarios || []).map((x) => ({
        SEL_COD: x.CalendarioId,
        SEL_NOMBRE: x.NombreCalendario,
        years: x.years,
      })),
    ];

    this._calendariosValues = values;
    this.calendarioSelect.setAttribute("default", "");
    this.calendarioSelect.setValuesPages(values);
    const selectedId = this.calendarioSelect.getValue();
    const selectedObj = values.find((x) => String(x.SEL_COD) === String(selectedId)) || values[0];
    this._loadYearsIntoSelect(selectedObj.years);
    this.calendarioSelect.changeSelectMode(false);
    this.btnCrearCalendario.disabled = false;
    this.btnImportarExcelCalendarios.disabled = false;
    this.btnCrearYear.disabled = true;
    this._showStatusRow("Seleccione un calendario y un año para cargar los datos.");
  }

  async getDatoTipoCalendarios() {
    const datos = await this.dataManager.obtenerCalendariosConAnio();
    this.tipoCalendarios = datos.data;
  }

  async _fetchAndRenderCalendarioData(idCalendario, anio) {
      this._changeSelectState(true);
      this._showStatusRow("Cargando datos...");

      const json = await this.dataManager.obtenerDatosCalendarios(idCalendario, anio);
      const items = json.data ?? [];
      this._renderCalendariosRows(items);
      this._changeSelectState(false);
  }

  checkChanges(row, input) {
    const date = row.cells[1].textContent.trim();
    
    const valForCalc = input.value.replace(',', '.');
    const currentHours = parseFloat(input.value === '' ? '0' : valForCalc);

    const checkbox = row.querySelector('.inputFestivo');
    const currentTipo = checkbox && checkbox.checked ? 2 : 1;
    
    const originalEntry = this._originalDataCache[date];
    const originalHours = parseFloat((originalEntry && originalEntry.Horas) ? originalEntry.Horas : '0');
    const originalTipo = parseInt((originalEntry && originalEntry.Tipo) ? originalEntry.Tipo : 1);

    let haCambiado = false;
    if (Math.abs(currentHours - originalHours) > 0.001) {
        haCambiado = true;
    }

    if (currentTipo !== originalTipo) {
        haCambiado = true;
    }

    if (haCambiado) {
        row.classList.add('row-editing');
        row.setAttribute('data-edited', 'true');
    } else {
        row.classList.remove('row-editing');
        row.removeAttribute('data-edited');
    }

    this._updateSaveButtonState();
  }

  async saveData() {
    const rows = this.tableBodyCalendarios.querySelectorAll('tr');
    const diasData = [];
    const timeRegex = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

    rows.forEach(row => {
        const rowDate = moment(row.cells[1].textContent.trim(), "DD/MM/YYYY", true).format("YYYY-MM-DD");
        const inputHoras = row.querySelector('.inputHoras');
        const checkFestivo = row.querySelector('.inputFestivo');
        let rawDesde = row.cells[4].textContent.trim();
        let rawHasta = row.cells[5].textContent.trim();
        const tdObserv = row.cells[6];

        if (rawDesde !== "" && !timeRegex.test(rawDesde)) {
            if (/^\d:\d\d$/.test(rawDesde)) rawDesde = "0" + rawDesde;
            else rawDesde = "";
        }
        
        if (rawHasta !== "" && !timeRegex.test(rawHasta)) {
            if (/^\d:\d\d$/.test(rawHasta)) rawHasta = "0" + rawHasta;
            else rawHasta = "";
        }

        let horas = 0;
        if(inputHoras.value) {
            horas = parseFloat(inputHoras.value.replace(',', '.')) || 0;
        }

        if(horas === 0) {
            rawDesde = "";
            rawHasta = "";
        }

        const tipo = checkFestivo.checked ? 2 : 1;

        diasData.push({
            fecha: rowDate,
            horas: horas,
            tipo: tipo,
            desde: rawDesde,
            hasta: rawHasta,
            observaciones: tdObserv ? tdObserv.textContent.trim() : ""
        });
    });

    const calName = this.calendarioSelect.$selectedEl.textContent.trim();
    const year = this.yearSelect.getValue();

    return await this.dataManager.editarDatosCalendarios(calName, year, diasData);
  }

  async parseExcel(file) {
    const workbook = new ExcelJS.Workbook();
    const buf = await file.arrayBuffer();
    await workbook.xlsx.load(buf);
    
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("Error: Excel sheet not found");

    const records = [];
    let headerValidated = false;

    sheet.eachRow((row, rowNumber) => {
      const col1 = row.getCell(1).value;
      const col2 = row.getCell(2).value;

      if (rowNumber === 1) {
        const h1 = String(col1 ?? "").trim().toLowerCase();
        const h2 = String(col2 ?? "").trim().toLowerCase();
        if (h1 !== "fecha" || h2 !== "horas") {
          throw new Error(
            `Cabeceras inválidas: se esperaba "fecha" y "horas", se encontró "${h1}" y "${h2}".`
          );
        }
        headerValidated = true;
        return;
      }

      if (!headerValidated) return;

      let fechaStr = "";
      if (col1 instanceof Date) {
        fechaStr = moment(col1).format("YYYY-MM-DD");
      } else if (typeof col1 === "number") {
        const excelEpoch = moment("1899-12-30", "YYYY-MM-DD");
        fechaStr = excelEpoch.clone().add(col1, "days").format("YYYY-MM-DD");
      } else if (typeof col1 === "string" && col1.trim() !== "") {
        const parsed = moment(col1.trim(), ["YYYY-MM-DD", "DD/MM/YYYY", "DD-MM-YYYY"], true);
        fechaStr = parsed.isValid() ? parsed.format("YYYY-MM-DD") : col1.trim();
      }

      if (!fechaStr) return;

      let horas = 0;
      if (typeof col2 === "number") {
        horas = col2;
      } else if (typeof col2 === "string") {
        horas = parseFloat(col2.replace(",", ".")) || 0;
      }

      if (horas < 0) horas = 0;
      if (horas > 24) horas = 24;

      records.push({ fecha: fechaStr, horas: horas });
    });

    if (records.length === 0) {
      throw new Error("El archivo Excel no contiene datos válidos.");
    }

    return records;
  }

  applyHorasFromExcel(records) {
    if (!Array.isArray(records) || records.length === 0) return;

    const yearActual = this.yearSelect.getValue();
    if (records[0].fecha.slice(0, 4) !== String(yearActual)) {
      this.notyf.warning(`El año de las fechas importadas no coincide con el año seleccionado (${yearActual}). Asegúrese de importar un archivo con fechas del año ${yearActual}.`);
      return;
    }

    const horasMap = new Map();
    for (const rec of records) {
      const m = moment(rec.fecha, "YYYY-MM-DD", true);
      if (m.isValid()) {
        horasMap.set(m.format("DD/MM/YYYY"), rec.horas);
      }
    }

    const rows = this.tableBodyCalendarios.querySelectorAll("tr");
    let matchCount = 0;

    rows.forEach((row) => {
      const fechaCell = row.cells[1];
      if (!fechaCell) return;

      const fechaDMY = fechaCell.textContent.trim();
      if (!horasMap.has(fechaDMY)) return;

      const horas = horasMap.get(fechaDMY);
      const input = row.querySelector(".inputHoras");
      if (!input) return;

      input.value = horas === 0 ? "" : this.formatHoras(horas).replace(".", ",");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("blur", { bubbles: true }));
      matchCount++;
    });
    this.notyf.success(`Importación completa. Se actualizaron las horas de ${matchCount} día(s).`);
  }

  async applyCalendariosFromExcel(records) {
    if (!Array.isArray(records) || records.length === 0) return;

    const calName = this.importedFileName.trim();
    if (!calName) {
      this.notyf.error("No se pudo determinar el nombre del calendario desde el archivo.");
      return;
    }

    const firstDate = moment(records[0].fecha, "YYYY-MM-DD", true);
    if (!firstDate.isValid()) {
      this.notyf.error("La primera fecha del archivo no es válida.");
      return;
    }
    const year = firstDate.year();

    const invalidYearRecord = records.find(rec => {
      const m = moment(rec.fecha, "YYYY-MM-DD", true);
      return !m.isValid() || m.year() !== year;
    });
    if (invalidYearRecord) {
      this.notyf.warning(`Todas las fechas deben pertenecer al mismo año (${year}). Se encontró: ${invalidYearRecord.fecha}`);
      return;
    }

    await this.getDatoTipoCalendarios();

    const existingCal = (this.tipoCalendarios || []).find(
      cal => cal.NombreCalendario.toLowerCase() === calName.toLowerCase()
    );

    if (!existingCal) {
      const confirmed = await new Promise((resolve) => {
        this.notyf.confirm(
          `El calendario "<b>${calName}</b>" no existe. ¿Desea importarlo y crearlo?`,
          () => resolve(true),
          () => resolve(false)
        );
      });

      if (!confirmed) return;
    }

    if (existingCal) {
      const existingYears = this._parseYears(existingCal.years);
      if (existingYears.some(y => parseInt(y) === year)) {
        this.notyf.warning(`El calendario "${calName}" ya tiene el año ${year}. Elimínelo primero si desea reimportarlo.`);
        return;
      }
    }

    this._showStatusRow(`Importando calendario "${calName}" (${year})...`);

    try {
      if (!existingCal) {
        const createResult = await this.dataManager.crearCalendario(calName);
        if (createResult.code !== 200) {
          this.notyf.error(createResult.message || "Error al crear el calendario.");
          this._showStatusRow("Error al crear el calendario.");
          return;
        }
      }

      const horasMap = new Map();
      for (const rec of records) {
        horasMap.set(rec.fecha, rec.horas);
      }

      const diasArray = [];
      const startDate = moment(`${year}-01-01`, "YYYY-MM-DD");
      const daysInYear = startDate.isLeapYear() ? 366 : 365;
      const current = startDate.clone();

      for (let i = 0; i < daysInYear; i++) {
        const fechaStr = current.format("YYYY-MM-DD");
        const isWeekend = current.isoWeekday() >= 6;

        let horas = 0;
        let desde = null;
        let hasta = null;
        let tipo = isWeekend ? 2 : 1;

        if (horasMap.has(fechaStr)) {
          // Use imported hours
          horas = horasMap.get(fechaStr);

          if (horas === 0) {
            tipo = 2;
            desde = null;
            hasta = null;
          } else {
            tipo = 1;
            desde = "08:00";
            const totalHours = 8 + horas;
            let endH = Math.floor(totalHours);
            let endM = Math.round((totalHours - endH) * 60);
            if (endM === 60) { endH += 1; endM = 0; }
            endH = endH % 24;
            hasta = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
          }
        }

        diasArray.push({
          fecha: fechaStr,
          horas: horas,
          tipo: tipo,
          desde: desde,
          hasta: hasta,
          observaciones: ""
        });

        current.add(1, 'days');
      }

      const result = await this.dataManager.editarDatosCalendarios(calName, year, diasArray);

      if (result.code === 200) {
        this.notyf.success(`Calendario "${calName}" (${year}) importado correctamente con ${records.length} día(s) de datos.`);
        await this.loadSelect();
        this.calendarioSelect.setByName(calName);
        this.yearSelect.setByName(String(year));

        const mockEvent = { detail: { data: { SEL_COD: String(year) } } };
        await this._onYearChanged(mockEvent);
      } else {
        this.notyf.error(result.message || "Error al guardar los datos del calendario.");
        this._showStatusRow("Error al importar el calendario.");
      }
    } catch (error) {
      this.notyf.error("Ocurrió un error inesperado durante la importación.");
      this._showStatusRow("Error de conexión.");
    }    
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManager = new TableManager(this.tableCalendarios);
    this.calendarioSelect.addEventListener("cambioVista", this._onCalendarioChanged.bind(this));
    this.yearSelect.addEventListener("cambioVista", this._onYearChanged.bind(this));
    this.btnGuardar.addEventListener("click", this._guandarCambiosHandler.bind(this));
    this.btnEliminarCalendarios.addEventListener("click", this._eliminarCalendarioHandler.bind(this));
    this.btnEliminarYear.addEventListener("click", this._eliminarYearHandler.bind(this));
    this.btnCrearCalendario.addEventListener("click", this._crearCalendarioHandler.bind(this));
    this.btnCrearYear.addEventListener("click", this._crearYearHandler.bind(this));
    this.btnImportarExcelHoras.addEventListener("click", this._btnImportarExcelHorasHandler.bind(this));
    this.btnImportarExcelCalendarios.addEventListener("click", this._btnImportarExcelCalendariosHandler.bind(this));
    this.btnReemplazarHoras.addEventListener("click", this._reemplazarHorasHandler.bind(this));
  }
}

customElements.define("calendarios-component", Calendarios);
