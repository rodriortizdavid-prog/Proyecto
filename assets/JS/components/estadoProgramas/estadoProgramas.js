import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./estadoProgramasTemplate.js?v=20260220_1";
import { sleep } from "../Utils.js?v=20260220_1";
import { EstadoProgramasData } from "./estadoProgramasData.js?v=20260220_1";
import { TableManager } from "../TableManager.js?v=20260220_1";
import { SearchFilter } from "../SearchFilter/SearchFilter.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";

import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
export class EstadoProgramas extends HTMLElementBase {

  // #region Class variables:

  dataManager = new EstadoProgramasData();

  /** @type {TableManager} */
  tableManager;

  // #region Getters and setters for attributes:

  get loading() {
    return this.getAttribute("loading");
  }

  set loading(v) {
    this.setAttribute("loading", v);
  }

  get data() {
    return JSON.parse(this._data);
  }

  set data(v) {
    this._data = JSON.stringify(v);
  }

  get type() {
    return this.dataset.type;
  }

  /**
  *@type {SearchFilter}
   */
  get $searchFilter() {
    return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
  }

  get $tableEstatica() {
    return this.shadowRoot.getElementById("tablaProgramas0")
  }

  get $tableDinamica() {
    return this.shadowRoot.getElementById("tablaProgramas1")
  }

  get $tableHeaders() {
    return this.$tableDinamica.getElementsByTagName('th')
  }

  get $tableBody() {
    return this.shadowRoot.getElementById("tbodyEstadoProgramas")
  }

  get $botonActualizar() {
    return this.shadowRoot.getElementById('botonActualizarProgramas')
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
    this.loadData();
  }

  // #region Event Handlers:

  _clickButtonActualizar(e) {
    this.loadData();
  }

  _receiveSearchFilterEvent(e) {
    e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
    const mensaje = e.detail; // Obtener el mensaje del detalle del evento
    log('Mensaje recibido: ', mensaje, e.target);
    var filter = mensaje.toUpperCase();
    this.tableManager.filterBy(filter); 
    this.adjustHeaderWidth();
    this.adjustHeaderEstaticaWidth();
  }

  // #region Class Methods:
  async getData(){
    const json = await this.dataManager.obtenerDatosProcesos();
    log(json);
    this.data = json.data;
  }

  async loadData(){
    log("loadData()");

    this.$searchFilter.clearInput();
    this.tableManager.emptyTableBody();

    let row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.$tableHeaders.length,
      mensaje: "Obteniendo Resulatados..."
    })
    let template = document.createElement('template');
    template.innerHTML = row;
    let tr = template.content.cloneNode(true);
    this.$tableBody.appendChild(tr);

    await this.getData();
    await sleep(1000);
    this.tableManager.emptyTableBody();

    for (let process in this.data) {
      let dataProcess = this.data[process];
      this.generateRow(dataProcess)
    }
    this.tableManager.updateStatusRowVisibility();
    this.adjustHeaderWidth();
    this.adjustHeaderEstaticaWidth();
  }

  adjustHeaderEstaticaWidth() {
    let width1 = $(this.$tableDinamica).find('thead tr th:eq(0)').outerWidth();
    let width2 = $(this.$tableDinamica).find('thead tr th:eq(1)').outerWidth();
    let width3 = $(this.$tableDinamica).find("thead tr th").slice(2, 6).map(function() {
      return $(this).outerWidth();
    }).get().reduce((sum, width) => sum + width, 0);
    let width4 = $(this.$tableDinamica).find("thead tr th").slice(6, 8).map(function() {
      return $(this).outerWidth();
    }).get().reduce((sum, width) => sum + width, 0);

    $(this.$tableEstatica).find('thead tr th:eq(0)').outerWidth(width1);
    $(this.$tableEstatica).find('thead tr th:eq(1)').outerWidth(width2);
    $(this.$tableEstatica).find("thead tr th:eq(2)").outerWidth(width3);
    $(this.$tableEstatica).find("thead tr th:eq(3)").outerWidth(width4);
  }

  adjustHeaderWidth() {
    //Obtener el ancho de la tabla de contenido
    const contentWidth = $(this.$tableDinamica).outerWidth();
    //Configurar el ancho de la tabla estática
    $(this.$tableEstatica).width(contentWidth);
  }

  connectedCallback() {
    //Cuando se conecta el componente, se ajusta el ancho de la cabecera
    $(window).on('resize.estadoProgramas', () => {
      this.adjustHeaderWidth();
      this.adjustHeaderEstaticaWidth();
    });
    //Ajustar el ancho de la cabecera
    this.adjustHeaderWidth();
    this.adjustHeaderEstaticaWidth();
  }

  disconnectedCallback() {
    //Cuando se desconecta el componente, se elimina el evento de cambio de tamaño
    $(window).off('resize.estadoProgramas');
  }

  //Metodo soporte: Formatear fecha a formato "YYYY-MM-DD HH:mm"
  formatDate(input) {
    let date;
    if (input instanceof Date) {
      date = input;
    } else if (typeof input === 'string' || typeof input === 'number') {
      date = new Date(input);
    } else {
      return '';
    }
    
    //Validar si la fecha es válida
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const hour = date.getHours().toString().padStart(2, "0");
    const minute = date.getMinutes().toString().padStart(2, "0");
    
    return `${day}/${month}/${year} ${hour}:${minute}`;
  }  

  //Metodo suporte: Cambiar HH:mm a minutos pasados hoy
  parseTimeToMinutes(timeStr) {
    const [hourStr, minuteStr] = timeStr.split(":");
    return parseInt(hourStr, 10) * 60 + parseInt(minuteStr, 10);
  }

  generateRow(data){
    const scheduleEntries = data.schedule;
    const executionEntry = data.execution;

    //Gnerar fecha actual
    const now = new Date();
    //Cambiar el domingo por el 7 en vez de 0
    let currentDayInt = now.getDay() === 0 ? 7 : now.getDay();
    //Calcular los minutos actuales
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    let selectedSchedule = null;
    let dayDiff = 0; //Diferencia de días entre el día actual y el día de la programación

    //1:Primero compruebe si hay programaciones para hoy y la hora es anterior a la actual
    const schedulesForToday = scheduleEntries.filter(item => item.PROPP_DIA_SEMANA_INT === currentDayInt);
    const validToday = schedulesForToday.filter(item => this.parseTimeToMinutes(item.PROPP_HORA) <= nowMinutes);
    if (validToday.length > 0) {
      //Si hay varios, seleccionar el más cercano a la hora actual
      selectedSchedule = validToday.reduce((prev, curr) => {
        return this.parseTimeToMinutes(curr.PROPP_HORA) > this.parseTimeToMinutes(prev.PROPP_HORA) ? curr : prev;
      });
      dayDiff = 0;
    } else {
      //2:Si no hay programaciones para hoy, busque la programación más cercana en los días siguientes
      for (let i = 1; i < 7; i++) {//Maximo 6 días
        //Calcula dia anterior de i días
        const previousDayInt = ((currentDayInt - i - 1 + 7) % 7) + 1;
        const schedulesForDay = scheduleEntries.filter(item => item.PROPP_DIA_SEMANA_INT === previousDayInt);
        if (schedulesForDay.length > 0) {
          //Si hay varios, seleccionar el más tarde
          selectedSchedule = schedulesForDay.reduce((prev, curr) => {
            return this.parseTimeToMinutes(curr.PROPP_HORA) > this.parseTimeToMinutes(prev.PROPP_HORA) ? curr : prev;
          });
          dayDiff = i; //Diferencia de días entre el día actual y el día de la programación
          break;
        }
      }
    }

    //3:Calcula la fecha y hora con la programación seleccionada
    let ultimoInicioTeorico = null;
    if (selectedSchedule) {
      //Copia la fecha actual y resta la diferencia de días
      ultimoInicioTeorico = new Date(now);
      ultimoInicioTeorico.setDate(now.getDate() - dayDiff);
      //Configura la hora y minutos de la programación en esa fecha
      const [schedHour, schedMinute] = selectedSchedule.PROPP_HORA.split(":").map(Number);
      ultimoInicioTeorico.setHours(schedHour);
      ultimoInicioTeorico.setMinutes(schedMinute);
      ultimoInicioTeorico.setSeconds(0);
      ultimoInicioTeorico.setMilliseconds(0);
    }

    //4:Coger finUltima como FechaUltimaEjecucion de data y FechaInicioUltimaEjecucion de data
    let finUltima = null;
    let iniUltima = null;
    if (data.execution.EJPRO_NOMBRE_PROCESO === "ImportadorPestañaEquipoGADGET") {
      finUltima = data.importador.UltRegis.date
    }else {
      finUltima = executionEntry.FechaUltimaEjecucion.date;
      iniUltima = executionEntry.FechaInicioUltimaEjecucion.date;
    }

    //5:Calcular horas transcurridas desde la última ejecución
    const execDate = new Date(finUltima);
    const diffMs = now - execDate;
    const horasTranscurridas = parseInt(diffMs / (1000 * 60 * 60));
    
    //6:Calcular duración de la última ejec
    let minuteDuration = null;
    if (iniUltima && finUltima) {
      const iniDate = new Date(iniUltima);
      const finDate = new Date(finUltima);
      const diffMs = finDate - iniDate;
      minuteDuration = parseInt(diffMs / (1000 * 60));
    }

    //7:Definir error y hora de error
    const error = executionEntry.UltimoError ? executionEntry.UltimoError : "N/A";
    const horas = executionEntry.FechaUltimoError ? this.formatDate(executionEntry.FechaUltimoError.date) : "N/A";
    const ultimoInicioTeoricoStr = ultimoInicioTeorico ? this.formatDate(ultimoInicioTeorico) : "N/A";

    let row = componentTemplate.rowTemplate.stringFormat({
      proceso: data.execution.EJPRO_NOMBRE_PROCESO,
      ultimoInicioTeorico: ultimoInicioTeoricoStr,
      iniUltima: iniUltima ? this.formatDate(iniUltima) : "N/A",
      finUltima: finUltima ? this.formatDate(finUltima) : "N/A",
      horasTranscurridas: horasTranscurridas === null ? "N/A" : horasTranscurridas,
      duracionEjecucion: minuteDuration === null ? "N/A" : minuteDuration,
      error: error,
      horas: horas
    })

    var template = document.createElement('template');
    template.innerHTML = row;
    var tr = template.content.cloneNode(true);
    if (ultimoInicioTeorico !== null && execDate !== null && execDate < ultimoInicioTeorico) {
      tr.firstElementChild.classList.add("error-row");
    }
    this.$tableBody.appendChild(tr);
  }


  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManager = new TableManager(this.$tableDinamica);
    this.notyf = new NotyfService();


    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    if (this.$botonActualizar) {
      this.$botonActualizar.addEventListener('click', this._clickButtonActualizar.bind(this));
    }
  }

}

customElements.define("program-status-component", EstadoProgramas);
