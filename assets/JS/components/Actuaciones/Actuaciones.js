import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './ActuacionesTemplate.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { ActuacionesData } from './ActuacionesData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

/*
@type:
  -Por Validar
  -Validados
  -

 */
export class Actuaciones extends HTMLElementBase {

  // #region Class variables:

  disponibilidadCodigo = null;
  actuacionesCache = [];
  actuacionSelected = null;
  newCodes = null;

  BTNDelete = '<button type="button" class="btn botonEspecial eliminarActuacionExistente"><img  src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';
  BTNDeleteNew = '<button type="button" class="btn botonEspecial eliminarActuacionNueva"><img  src="../assets/IMG/iconPapelera.png" class="imgBtn imgReducida" alt="Imagen Boton"></button>';

  dataManager = new ActuacionesData();

  /** @type {TableManager} */
  tableManager;

  /** @type {NotyfService} */
  notyf = new NotyfService();

  // #endregion

  // #region Getters and setters for attributes:

  get loading() {
    return JSON.parse(this.getAttribute("loading"));
  }
  set loading(v) {
    this.setAttribute("loading", JSON.stringify(v));
  }

  get data() {
    if (!this._data) return { data: [] }; // Devuelve objeto vacío si no hay datos
    return JSON.parse(this._data);
  }
  set data(v) {
    this._data = JSON.stringify(v);
  }

  get type() {
    return this.dataset.type;
  }

  set type(v) {
    this.dataset.type = v;
  }

  // #endregion

  // #region Properties to store references to DOM elements in the component's template:

  get $table() {
    return this.shadowRoot.getElementById("tablaActuaciones")
  }

  get $tableBody() {
    return this.shadowRoot.getElementById("tbodyActuaciones")
  }

  get $tableHeaders() {
    return this.$table.getElementsByTagName('th')
  }

  get $tableRows() {
    return this.$tableBody.getElementsByTagName('tr')
  }

  get $crearActuacion() {
    return this.shadowRoot.getElementById("crearActuacion");
  }

  // #region HTMLElement:

  // The observedAttributes array 
  static get observedAttributes() { return ['visible']; }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
    //this.loading = true;
    //this.render();
  }

  async connectedCallback() {
    //await this.loadData();
  }

  attributeChangedCallback(attrName, oldVal, newVal) {
    super.attributeChangedCallback(attrName, oldVal, newVal);
  }

  adoptedCallback() {
  }

  disconnectedCallback() {
    this.remove();
  }

  // #endregion

  // #region Event Handlers:
  
  //#region CLICK ROW
_clickRow(row) {
    // Coger la fila seleccionada
    this.tableManager.selectRow(row);

    if(this.type === "registroRetenes") {
    
      // A todas las celdas de todas las filas, y todos los text-areas, les ponemos td-SinEstilo
      [...this.$tableRows].forEach(tr => {
        // Añadir clase a todos los td
        tr.querySelectorAll('td').forEach(td => td.classList.add('td-SinEstilo'));
        // Añadir clase a todos los text-area-component
        tr.querySelectorAll('text-area-component').forEach(ta => ta.classList.add('td-SinEstilo'));
      });
    
      // A todas las celdas con td-SinEstilo les quitamos la clase
      const celdasSinEstilo = row.querySelectorAll('.td-SinEstilo');
      celdasSinEstilo.forEach(td => td.classList.remove('td-SinEstilo'));
    
      row.querySelector('.horaInicio')?.removeAttribute('disabled');
      row.querySelector('.horaFin')?.removeAttribute('disabled');
    }

    this.actuacionSelected = row;
}
 //#endregion
  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }    
  
  //#region FILTRAR DISPONIBILIDAD
  filtrarPorDisponibilidad(disponibilidad) {
    this.tableManager.resetSortFilter(1); // Resetear el filtro de la tabla

    this.disponibilidadCodigo = disponibilidad;

    if (disponibilidad == -1) {
      this.hideComponent();
      return;
    }

    var tieneActuaciones = false;
    [...this.$tableRows].forEach(tr => {

      let actuacion = tr.getAttribute("actuacion");
      if (disponibilidad == actuacion) {
        tr.classList.remove('d-none');
        tieneActuaciones = true;
      }
      else {
        tr.classList.add('d-none');
      }
    });

    // Si no hay actuaciones para la disponibilidad seleccionada, ponemos mensaje
    if (!tieneActuaciones) {
      const template = document.createElement('template');
      template.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
        numeroColumnas: this.$tableHeaders.length,
        mensaje: "No hay actuaciones asociadas para esta disponibilidad",
      });
      this.$tableBody.appendChild(template.content);
    }

    if (tieneActuaciones) {
      this.showComponent();
    } else if(this.type !== 'registroRetenes') {
      this.hideComponent();
    } else {
      this.showComponent();
    }
  }

    filtrarPorDisponibilidades(disponibilidades) {
        this.hideComponent();
    
      let tieneActuaciones = false;
      [...this.$tableRows].forEach(tr => {
        let actuacion = tr.getAttribute("actuacion");
        if (disponibilidades.includes(actuacion)) {
          tr.classList.remove('d-none');
          tieneActuaciones = true;
        } else {
          tr.classList.add('d-none');
        }
      });
    }

  // #endregion

  // #region Class Methods:

  //#region LOAD TEMPLATE
  loadTemplate() {
    this.shadowRoot.innerHTML = `
      ${defaultTemplate.defaultStyle}
      ${componentTemplate.componentStyle}
      ${componentTemplate.mainTemplate}
    `;

    //Add event listeners:
    this.tableManager = new TableManager(this.$table)
    this.notyf = new NotyfService();

    if(this.type === 'registroRetenes'){
      // Todo lo que tenga la clase registroRetenes se lo quitamos tanto del thead como del tbody

      const rrTrs = this.shadowRoot.querySelectorAll('.registroRetenes');
      rrTrs.forEach(td => td.classList.remove('registroRetenes'));

      this.$tableBody.addEventListener("click", (event) => {
          const button = event.target.closest(".eliminarActuacionExistente");
          if (button) {
              this.deleteActuacionExistente(event);
          }
      });  

      this.$tableBody.addEventListener("click", (event) => {
          const button = event.target.closest(".eliminarActuacionNueva");
          if (button) {
              this.deleteActuacionNueva(event);
          }
      });

      this.$crearActuacion.classList.remove('d-none');
      if(this.$crearActuacion) {
        this.$crearActuacion.addEventListener("click", this._clickCrearActuacion.bind(this));
      }

      this.addEventListener('text-area-component-keyup', (event) => { 
          if(event.detail.sourcePage !== 'actuaciones'){ return ;}
          this.#checkChanges(event);
      });

      // Change de las horas de inicio y fin
        this.$tableBody.addEventListener("change", (event) => {
            const input = event.target;
            if (input.classList.contains("horaInicio") || input.classList.contains("horaFin")) {
              // Aquí puedes manejar el cambio, por ejemplo:
              this.#checkChanges(event);
            }
        });
    }

  }
  //#endregion
  //#region GET DATA
  async getData(fechaInicio, fechaFin) {
    if (this.dataset.type === "Por Validar") {
      const json = await this.dataManager.obtenerActuacionesSinValidar();
      this.data = json;
    }
    else if (this.dataset.type === "Validados") {
      const json = await this.dataManager.obtenerActuacionesValidadas(fechaInicio, fechaFin);
      this.data = json;
    }
    else if (this.dataset.type === "Rechazados") {
      const json = await this.dataManager.obtenerActuacionesRechazadas(fechaInicio, fechaFin);
      this.data = json;
    } 
    else if (this.dataset.type === "consultaRetenes") {
      const json = await this.dataManager.obtenerActuacionesRetenes(fechaInicio, fechaFin);
      this.data = json;
    } 
    else if (this.dataset.type === "registroRetenes") {
      const json = await this.dataManager.obtenerActuacionesRegistroRetenes();
      this.data = json;
    }
  }
 //#endregion
  //#region LOAD DATA
  async loadData(fechaInicio, fechaFin, mode) {

    if(mode) {
      this.type = mode;
    }

    this.loading = true;

    this.tableManager.emptyTableBody(false);
    this.tableManager.resetSortFilter(1);

    let mensaje = "";
    if (this.type === "Por Validar") {
      mensaje = "Cargando actuaciones sin validar...";
    } else if (this.type === "Validados") {
      mensaje = "Cargando actuaciones validadas...";
    } else if (this.type === "Rechazados") {
      mensaje = "Cargando actuaciones rechazadas...";
    } else if (this.type === "consultaRetenes") {
      mensaje = "Cargando actuaciones de retén...";
    } else if (this.type === "registroRetenes") {
      mensaje = "Cargando actuaciones de registro de retén...";
    }

    var row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.$tableHeaders.length,
      mensaje: mensaje
    });

    var template = document.createElement('template');
    template.innerHTML = row;
    var tr = template.content.cloneNode(true);
    this.$tableBody.appendChild(tr);

    await this.getData(fechaInicio, fechaFin);
    //TODO: BORRAR
    await sleep(1000);

    this.tableManager.emptyTableBody(false);


    if(this.type !== "registroRetenes") {       
      const rrTrs = this.shadowRoot.querySelectorAll('.registroRetenes');
      rrTrs.forEach(td => td.remove());
      return; 
    }

    var listActuaciones = this.data.data;
    this.actuacionesCache = listActuaciones; // Guardamos en el cache las actuaciones para comparar luego

    if (listActuaciones != null) {
      for (let i = 0; i < listActuaciones.length; i++) {
        var actuacion = listActuaciones[i];

        let rowTemplate = componentTemplate.rowTemplateConsulta;

        //TODO: esto lo debería mandar bien el servicio que monta el json, no la página
        let horasActuaciones = listActuaciones[i].HORAS;
        if (!/^\d/.test(horasActuaciones)) { // Si no comienza con un dígito
          horasActuaciones = '0' + horasActuaciones; // Añadir un '0' al inicio
        }
        // Cambiamos el . por ,
        horasActuaciones = horasActuaciones.replace('.', ',');
        let row;
                
        let rowProps = {
          actuacion: actuacion.CODIGO,
          horas: horasActuaciones,
        };
        
        if (this.type === "registroRetenes") {
          rowProps.horaInicio = `<input class='form-control form-control-sm horaInicio' type='time' name='horaInicio' disabled value='${actuacion.HORA_INICIO}'></input>`;
          rowProps.horaFin = `<input class='form-control form-control-sm horaFin' type='time' name='horaFin' disabled value='${actuacion.HORA_FIN}'></input>`;
          rowProps.actividad = `<text-area-component class="td-SinEstilo controlForm actividad" emit="true" name="actividad"                                 data-multiline="false" data-placeholder="Actividad realizada" data-source-page="actuaciones" data-default-Value="${actuacion.ACTIVIDAD}" data-editable="true" data-button-show="false"></text-area-component>`;
          rowProps.descripcion = `<text-area-component class="td-SinEstilo controlForm descripcion" emit="true" name="descripcion"                                 data-multiline="false" data-placeholder="Descripción del problema" data-source-page="actuaciones" data-default-Value="${actuacion.DESCRIPCION}" data-editable="true" data-button-show="false"></text-area-component>`
          rowProps.acciones = this.BTNDelete;
        } else {
          rowProps.horaInicio = actuacion.HORA_INICIO;
          rowProps.horaFin = actuacion.HORA_FIN;
          rowProps.actividad = `<text-area-component class="td-SinEstiloHabilitado" name="descripcion" data-title='${actuacion.DESCRIPCION}' data-default-Value="${actuacion.DESCRIPCION}" data-editable="false" data-button-show="false"></text-area-component>`;
          rowProps.descripcion = `<text-area-component class="td-SinEstiloHabilitado" name="actividad" data-title='${actuacion.ACTIVIDAD}' data-default-Value="${actuacion.ACTIVIDAD}" data-editable="false" data-button-show="false"></text-area-component>`;
        }
        
        row = rowTemplate.stringFormat(rowProps);
        var template = document.createElement('template');
        template.innerHTML = row;
        var trFragment = template.content.cloneNode(true);
        var trElement = trFragment.querySelector('tr'); // <-- Añade esta línea
        // Añadir la clase 'horas' a la celda correspondiente
        trElement.querySelector('td:nth-child(5)').classList.add('horas') ;

        if (trElement && this.type === "registroRetenes") {
            trElement.setAttribute('actuacionCod', actuacion['ACTUACION_COD']);
            trElement.setAttribute('disponibilidadCodigo', actuacion['CODIGO']);
        }
        
        this.$tableBody.appendChild(trFragment);
      }
      this.tableManager.updateSelectRowCallback(this._clickRow.bind(this));
    }

    if(this.type === "registroRetenes") {
      const rrTrs = this.shadowRoot.querySelectorAll('.registroRetenes');
      rrTrs.forEach(td => td.classList.remove('registroRetenes'));
      this.initTippyButtons();
    }

    this.loading = false;
  }
 //#endregion

 //#region CHECK SOLAPAMIENTO
#checkSolapamiento() {
    // Convierte una hora "HH:mm" a minutos
    function convertirHoraAMinutos(hora) {
        const [h, m] = hora.split(':').map(Number);
        return h * 60 + m;
    }

    // Selecciona solo las filas visibles
    const filasVisibles = Array.from(this.$tableBody.querySelectorAll('tr:not(.d-none)'));
    const rangos = [];

    filasVisibles.forEach(fila => {
        const horaInicio = fila.querySelector('.horaInicio')?.value || '';
        const horaFin = fila.querySelector('.horaFin')?.value || '';

        if (horaInicio && horaFin) {
            const inicioMinutos = convertirHoraAMinutos(horaInicio);
            const finMinutos = convertirHoraAMinutos(horaFin);

            rangos.push({
                inicio: inicioMinutos,
                fin: finMinutos
            });
        }
    });

    for (let i = 0; i < rangos.length; i++) {
        for (let j = 0; j < rangos.length; j++) {
            if (i !== j) {
                if (
                    (rangos[i].inicio >= rangos[j].inicio && rangos[i].inicio < rangos[j].fin) ||
                    (rangos[j].inicio >= rangos[i].inicio && rangos[j].inicio < rangos[i].fin)
                ) {
                    return {
                        valido: false,
                        mensaje: 'No puede haber solapamiento de horas entre las actuaciones'
                    };
                }
            }
        }
    }
    return {
        valido: true
    };
}

  //#region CHECK CHANGES
  #checkChanges(e) {
        if (!this.actuacionSelected) return;

        const solapamiento = this.#checkSolapamiento();

        if (!solapamiento.valido) {
            this.notyf.error(solapamiento.mensaje);
            const input = e.target;
            input.value = '';
            // Ponemos el fondo del input en rojo
            input.style.backgroundColor = '#bb2d3bff';
            // Guarda referencia al input
            setTimeout(() => {
              if (input) input.style.backgroundColor = '#fff';
            }, 2000);

            return;
        }

        if(this.actuacionSelected.classList.contains('newActuacion')) {
            this.actuacionSelected.classList.add('filasNoGuardadas');  
            this.actualizarHorasEnFilas();
            return;
        }

        // Obtener el código de disponibilidad de la fila seleccionada
        const actuacionCod = parseInt(this.actuacionSelected.getAttribute('actuacionCod'));
        // Buscar en el cache la disponibilidad correspondiente
        const actuacionCache = this.actuacionesCache.find(
            item => item['ACTUACION_COD'] === actuacionCod
        );

        const actuacion = [
          {
            descripcion: this.actuacionSelected.querySelector('text-area-component[name="descripcion"]')?.getValue() || '',
            horaInicio: this.actuacionSelected.querySelector('input[name="horaInicio"]')?.value || '',
            horaFin: this.actuacionSelected.querySelector('input[name="horaFin"]')?.value || '',
            actividad: this.actuacionSelected.querySelector('text-area-component[name="actividad"]')?.getValue() || ''
          }
        ]
    
        // Definir los campos a comparar entre cache y petición
        const campos = [
            ['HORA_INICIO', 'horaInicio'],
            ['HORA_FIN', 'horaFin'],
            ['DESCRIPCION', 'descripcion'],
            ['ACTIVIDAD', 'actividad']
        ];

        // Verificar si hay algún cambio en los campos
        const hayCambios = campos.some(
            ([cacheKey, actuacionKey]) => {
                return actuacionCache[cacheKey] !== actuacion[0][actuacionKey];
            }
        );

        // Si hay cambios, actualizar la fila
        if (hayCambios) {
            this.actuacionSelected.setAttribute('update', true);
            this.actuacionSelected.classList.add('filasNoGuardadas');          
        } else {
            this.actuacionSelected.classList.remove('filasNoGuardadas');
            this.actuacionSelected.removeAttribute('update');
        }

        // Calculamos la diferencia de horas, para ponerlo en 
        this.actualizarHorasEnFilas();

        // Comprobamos si hay actuaciones cambiadas con el mismo codigo de disponibilidad 
        if (this.actuacionSelected) {
              const disponibilidadCodigo = this.actuacionSelected.getAttribute('disponibilidadCodigo');
              const hayFilasCambiadas = [...this.$tableRows].some(tr =>
                  tr.getAttribute('update') === 'true' &&
                  tr.getAttribute('disponibilidadCodigo') === disponibilidadCodigo
              );

              //Miramos si hay filas con la clase filasNoGuardadas
              const hayFilasNoGuardadas = [...this.$tableRows].some(tr =>
                  tr.classList.contains('filasNoGuardadas') 
              );

            const event = new CustomEvent('actuacion-updated', {
                detail: {
                    disponibilidadCodigo: this.disponibilidadCodigo,
                    hayFilasCambiadas: hayFilasCambiadas,
                    hayFilasNoGuardadas: hayFilasNoGuardadas
                },
                bubbles: true,
                composed: false,
            });
            this.dispatchEvent(event);  
        }
  }
  //#region Update Horas Filas
  actualizarHorasEnFilas() {
        // Elements
        const horaInicioInput = this.actuacionSelected.querySelector('input[name="horaInicio"]');
        const horaFinInput = this.actuacionSelected.querySelector('input[name="horaFin"]');
        const horasCell = this.actuacionSelected.querySelector('.horas');
        // Values
        const horaInicio = horaInicioInput.value;
        const horaFin = horaFinInput.value;
        
        if (horaInicioInput && horaFinInput && horasCell) {

            if (horaInicio && horaFin) {
                let horaInicioDate = new Date(`1970-01-01T${horaInicio}Z`);
                let horaFinDate = new Date(`1970-01-01T${horaFin}Z`);

                if (horaFinDate < horaInicioDate) {
                    horaFinDate.setDate(horaFinDate.getDate() + 1);
                }
                let diff = horaFinDate - horaInicioDate;
                let hours = Math.floor(diff / 3.6e6);
                let minutes = Math.floor((diff % 3.6e6) / 6e4);

                let totalHours = hours + minutes / 60;

                // Redondear a 2 decimales y luego reemplazar el punto por una coma
                let totalHoursStr = totalHours.toFixed(2).replace('.', ',');

                horasCell.textContent = totalHoursStr;
            }
        }

        // Sumar las horas de todas actuaciones con el mismo código de disponibilidad
        const disponibilidadCodigoActual = this.actuacionSelected.getAttribute('disponibilidadCodigo');
        const horasTotales = [...this.$tableRows].reduce((total, tr) => {
            if (tr.getAttribute('disponibilidadCodigo') === disponibilidadCodigoActual) {
                const horasCell = tr.querySelector('.horas');
                if (horasCell) {
                    const horas = parseFloat(horasCell.textContent.replace(',', '.'));
                    if (!isNaN(horas)) {
                        total += horas;
                    }
                }
            }
            return total;
        }, 0);

        let horasAEnviar = '0.00';
        if(horaInicio !== '' && horaFin !== '') {
          horasAEnviar = horasTotales;
        }else{
          horasAEnviar = '0.00';
        }

        // Evento
        const event = new CustomEvent('horas-update', {
            detail:horasAEnviar,
            bubbles: true,
            composed: false
        });
        this.dispatchEvent(event);

  }

  //#endregion
  //#region DELETE
  async deleteActuacionExistente(event) {
      event.stopPropagation(); // Evitar que el evento suba por el DOM   
      const row = event.target.closest("tr");
      if (!row) return;
      const json = await this.dataManager.deleteActuacion(row.getAttribute('actuacionCod'));
      
      if (json.code === 200) {
        row.remove();
        this.notyf.success('Actuación eliminada correctamente');
        this.actualizarHorasEnFilas();
        this.checkNoSaved();
        this.#checkLinesExist();
        this.tableManager.deselectSelectedRow();
      }else{
        this.notyf.error('Error al eliminar la actuación');
      }
  }

  deleteActuacionNueva(event) {
    event.stopPropagation(); // Evitar que el evento suba por el DOM
    const row = event.target.closest("tr");
    if (!row) return;
    row.remove();
    this.notyf.success('Actuación eliminada correctamente');
    this.actualizarHorasEnFilas();
    this.checkNoSaved();
    this.#checkLinesExist();
    this.tableManager.deselectSelectedRow();
  }

  checkNoSaved() {
        const disponibilidadCodigo = this.actuacionSelected.getAttribute('disponibilidadCodigo');

        // Comprobamos si hay filasNoGuardadas con el mismo código de disponibilidad
        const hayFilasNoGuardadas = [...this.$tableRows].some(tr =>
            tr.classList.contains('filasNoGuardadas') &&
            tr.getAttribute('disponibilidadCodigo') === disponibilidadCodigo
        );

        if(!hayFilasNoGuardadas){
          this.actualizarHorasEnFilas();
          const event = new CustomEvent('actuaciones-check', {
              detail: {
                  disponibilidadCodigo: this.disponibilidadCodigo,
              },
              bubbles: true,
              composed: false,
          });
          this.dispatchEvent(event);
        }
    }

    #checkLinesExist(){
       if (this.$tableBody.children.length === 0) {
                  const template = document.createElement('template');
                  template.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
                      numeroColumnas: this.$tableHeaders.length,
                      mensaje: "No hay actuaciones asociadas para esta disponibilidad",
                  });
                  this.$tableBody.appendChild(template.content);
        }
    }

   //#endregion

  //#region CREATE ACTUACION
  _clickCrearActuacion(){

    // Eliminamos el tr con clase statusRow
      const statusRows = this.$tableBody.querySelectorAll('.statusRow');
      statusRows.forEach(row => row.remove());

      // Creamos una fila
      let rowTemplate = componentTemplate.rowTemplateConsulta;
      let newRow = rowTemplate.stringFormat({
        actuacion: this.disponibilidadCodigo,
        horaInicio: `<input class='form-control form-control-sm horaInicio' type='time' name='horaInicio' value=''></input>`,
        horaFin: `<input class='form-control form-control-sm horaFin' type='time' name='horaFin' value=''></input>`,
        descripcion: `<text-area-component class="td-SinEstilo controlForm descripcion" emit="true" data-multiline="false" name="descripcion" data-placeholder="Descripción del problema" data-source-page="actuaciones" data-default-Value="" data-editable="true" data-button-show="false"></text-area-component>`,
        actividad: `<text-area-component class="td-SinEstilo controlForm actividad" emit="true" data-multiline="false" name="actividad" data-placeholder="Actividad realizada" data-source-page="actuaciones" data-default-Value="" data-editable="true" data-button-show="false"></text-area-component>`,
        horas: '0.00',
        acciones: this.BTNDeleteNew
      });
  
      // Hacemos appendchild
      this.$tableBody.insertAdjacentHTML('beforeend', newRow);      
      const rrTrs = this.shadowRoot.querySelectorAll('.registroRetenes');
      rrTrs.forEach(td => td.classList.remove('registroRetenes'));

      // Obtener el último tr insertado
      const lastRow = this.$tableBody.querySelector('tr:last-child');

      // En la columna de horas le ponemos la clase horas
      lastRow.querySelector('td:nth-child(5)').classList.add('horas') ;

      // Añadimos la clase filasNoGuardadas y newActuacion a la fila
      lastRow.classList.add('filasNoGuardadas', 'newActuacion');
      lastRow.setAttribute('disponibilidadCodigo', this.disponibilidadCodigo);
      lastRow.setAttribute('newRow', true);

      // Scroll a la fila
      lastRow.scrollIntoView({ behavior: "smooth", block: "center" });
      // registra la fila y la selecciona (esto ya te actualiza selected-row)
      this.tableManager.updateSelectRowCallBackNewRow(lastRow);
      // 🔑 mueve el foco al contenedor que escucha el teclado (MOVIMIENTO CON TECLADO)
      this.shadowRoot.getElementById('divTablaActuaciones')?.focus({ preventScroll: true });


      const event = new CustomEvent('actuacion-created', {
          detail: this.disponibilidadCodigo,
          bubbles: true,
          composed: false,
      });
      this.dispatchEvent(event);  
      this.initTippyButtons();

  }
 //#endregion
  //#region TIPPY
    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const deleteBtns = this.shadowRoot.querySelectorAll('.eliminarActuacionExistente, .eliminarActuacionNueva');
        [...deleteBtns].forEach(btn => {
            tippy(btn, {
                    flip: true,
                    theme: 'custom-tooltip',
                    content: 'Eliminar Actuación',
                    placement: 'auto',
                    trigger: 'mouseenter',
                    maxWidth: '650px',
            });
        });
    }

  //#endregion
  //#region GET DATA FROM TABLE
  getDataGroupedFromTable() {
    var dataMap = new Map();

    var actuaciones = this.tableManager.getDataFromTable();
    actuaciones.forEach(actuacion => {
      let id = actuacion.actuacion;

      if (dataMap.get(id) == null) {
        dataMap.set(id, new Array());
      }

      dataMap.get(id).push(actuacion);
    });

    const resultado = JSON.stringify(Array.from(dataMap.entries()), null, 2);

    return dataMap;
  }

  getActuacionesCount(codigo) {
    // Obtener todas las filas visibles de la tabla
    let count = 0;
    [...this.$tableRows].forEach(tr => {
      if (tr.getAttribute("actuacion") === codigo && !tr.classList.contains('d-none')) {
        count++;
      }
    });
    return count;
  }

  async checkEmptyFields(){
      return [...this.$tableRows].some(tr => {
        const inputs = tr.querySelectorAll('input');
        const textAreas = tr.querySelectorAll('text-area-component');
        const emptyInput = [...inputs].some(input => !input.value.trim());
        const emptyTextArea = [...textAreas].some(ta => !ta.getValue().trim());
        return emptyInput || emptyTextArea;
      });
    }


  async getLinesNoSaved(){
    return [...this.$tableRows].some(tr => tr.classList.contains('filasNoGuardadas'));
  }

  //#region SEND ACTUACIONES
  async enviarActuaciones(newCodes) {

    this.newCodes = newCodes;
    // Obtén las filas no guardadas
    const filasNoGuardadas = [...this.$tableRows].filter(tr => tr.classList.contains('filasNoGuardadas'));
    
    if (filasNoGuardadas.length === 0) return true; // Nada que enviar
    
      filasNoGuardadas.forEach(row => {
          newCodes.forEach(codeObj => {
              if (row.getAttribute('disponibilidadCodigo') === codeObj.OLD_CODE) {
                  row.setAttribute('disponibilidadCodigo', codeObj.DISRET_CODIGO);
              }
          });
      });
      // Prepara los datos para enviar
      const actuacionesArray = filasNoGuardadas.map(row => ({
          actuacionCod: row.getAttribute('actuacionCod') || null,
          disponibilidadCod: row.getAttribute('disponibilidadCodigo') || null,
          horaInicio: row.querySelector('input[name="horaInicio"]')?.value || '',
          horaFin: row.querySelector('input[name="horaFin"]')?.value || '',
          descripcion: row.querySelector('text-area-component[name="descripcion"]')?.getValue() || '',
          actividad: row.querySelector('text-area-component[name="actividad"]')?.getValue() || '',
          horas: row.querySelector('.horas')?.textContent.replace(',', '.') || '0.00',
          update: row.getAttribute('update') || null,
          newRow: row.getAttribute('newRow') || null,
      }));
 
      // Separamos en nuevas y actualizadas
      const newData = actuacionesArray.filter(item => !item.update);
      const updatedData = actuacionesArray.filter(item => item.update);

      let resultado;
      if (newData.length || updatedData.length) {
        let envioActuaciones = true;
          if (newData.length) {
              envioActuaciones = await this.dataManager.saveDataActuaciones(newData);
          }
          if (updatedData.length) {
              envioActuaciones = envioActuaciones && await this.dataManager.updateDataActuaciones(updatedData);
          }
          resultado = envioActuaciones;
      }
      return resultado;
  }

  restore() {
    this.hideComponent();
    this.tableManager.resetSortFilter(1);
    this.disponibilidadCodigo = null;
    this.actuacionSelected = null;  
    // Vaciamos el tbody antes de insertar nuevas filas
    this.tableManager.emptyTableBody(false);
    this.loadData();
  }

  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }

getDataRows(codigosDisponibilidad, ordenMap) {
  // Filtramos las actuaciones para quedarnos solo con aquellas
  // cuyo CODIGO está dentro del conjunto "codigosDisponibilidad".
  const dataActuacionesFilter = this.data.data.filter(
    act => codigosDisponibilidad.has(act.CODIGO)
  );

  // Convertimos las claves de ordenMap a tipo numérico.
  // Esto asegura que podamos comparar correctamente con los CODIGO,
  // que suelen venir como números y no como strings.
  const ordenMapNumeric = new Map(
    Array.from(ordenMap.entries()).map(([k, v]) => [Number(k), v])
  );

  // Ordenamos el array filtrado según la posición definida en ordenMapNumeric.
  dataActuacionesFilter.sort((a, b) => {
    const aIndex = ordenMapNumeric.get(a.CODIGO);
    const bIndex = ordenMapNumeric.get(b.CODIGO);
    // Si ambos no tienen índice definido en ordenMap, se consideran iguales.
    if (aIndex === undefined && bIndex === undefined) return 0;
    // Si solo a no tiene índice, lo mandamos al final.
    if (aIndex === undefined) return 1;
    // Si solo b no tiene índice, lo mandamos al final.
    if (bIndex === undefined) return -1;
    // Si ambos tienen índice, comparamos para ordenar por posición.
    return aIndex - bIndex;
  });

  return dataActuacionesFilter;
}


    loadDisponibilidadOnTable(codigoDisponibilidad) {
      const rrTrs = this.shadowRoot.querySelectorAll('.registroRetenes');
      rrTrs.forEach(td => td.remove());
      // Vacía el tbody antes de insertar nuevas filas
      this.tableManager.emptyTableBody(false);
      this.tableManager.resetSortFilter(1);
      this.showComponent();

    
      // Filtra las actuaciones que coinciden con el código de disponibilidad
      const actuacionesFiltradas = this.data.data.filter(
        actuacion => actuacion.CODIGO == codigoDisponibilidad
      );
    
      // Si no hay actuaciones, muestra una línea informativa
      if (actuacionesFiltradas.length === 0) {
            var row = defaultTemplate.statusTemplateRow.stringFormat({
              numeroColumnas: this.$tableHeaders.length,
              mensaje: 'No hay actuaciones asociadas para esta disponibilidad'
            });

            var template = document.createElement('template');
            template.innerHTML = row;
            var tr = template.content.cloneNode(true);
            this.$tableBody.appendChild(tr);
      }else { 

          // Inserta cada actuación como fila en la tabla
          actuacionesFiltradas.forEach(actuacion => {
            let horasActuaciones = actuacion.HORAS;
            if (!/^\d/.test(horasActuaciones)) horasActuaciones = '0' + horasActuaciones;
            horasActuaciones = horasActuaciones.replace('.', ',');
      
            const rowTemplate = componentTemplate.rowTemplateConsulta;
            const rowProps = {
              actuacion: actuacion.CODIGO,
              horaInicio: actuacion.HORA_INICIO,
              horaFin: actuacion.HORA_FIN,
              actividad: `<text-area-component class="td-SinEstiloHabilitado" name="actividad" data-multiline="false" data-title='${actuacion.ACTIVIDAD}' data-default-Value="${actuacion.ACTIVIDAD}" data-editable="false" data-button-show="false"></text-area-component>`,
              descripcion: `<text-area-component class="td-SinEstiloHabilitado" name="descripcion" data-multiline="false" data-title='${actuacion.DESCRIPCION}' data-default-Value="${actuacion.DESCRIPCION}" data-editable="false" data-button-show="false"></text-area-component>`,
              horas: horasActuaciones,
            };
      
            const rowHtml = rowTemplate.stringFormat(rowProps);
            const template = document.createElement('template');
            template.innerHTML = rowHtml;
            const tr = template.content.firstElementChild;
            tr.querySelector('td:nth-child(5)').classList.add('horas');
            this.$tableBody.appendChild(tr);
          });
          // Actualiza los callbacks de selección de fila
          this.tableManager.updateSelectRowCallback(this._clickRow.bind(this));
      }
    }
  // #endregion

  getHeadersAndTypesForExcel() {
        // Cogemos los headers de la última fila del thead (títulos reales)
        let headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
        let headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        let headers = headerCells.map(th => th.innerText.trim());

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        let columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());        
        return { headers, columnTypes };
  }
}

customElements.define("actuaciones-listado", Actuaciones);