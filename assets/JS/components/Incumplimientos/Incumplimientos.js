import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './IncumplimientosTemplate.js?v=20260220_1';
import { AlegacionesComponent} from '../Alegaciones/Alegaciones.js?v=20260220_1';
import { IncumplimientosData } from './IncumplimientosData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { SearchFilter} from '../SearchFilter/SearchFilter.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import { sleep } from '../Utils.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';
import { Export2Documents } from '../Export2Documents/Export2Documents.js?v=20260220_1';


class IncumplimientosComponent extends HTMLElement {

    // #region Properties to store references to DOM elements in the component's template:
    dataManager = new IncumplimientosData();
    alegacionesIncumplimientoMap = new Map();
    detallesIncumplimientoMap = new Map();
    imgCheck ='<img class=" imgIncumplimiento" src="../assets/img/check.png" alt="Modulo Revisada">'; // Imagen por defecto
    imgAdjunto ='<img class=" imgIncumplimiento" src="../assets/img/Adjuntos.png" alt="Incumplimiento con Adjuntos">'; // Imagen por defecto

      /** @type {TableManager} */
    tableManager;

    /**
    *@type {Export2Excel}
    */
   get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
   }

   /**
    *@type {Export2Documents}
    */
   get $export2DocumentsComponent() {
        return document.getElementById("Export2DocumentsSlot");
   }

      /** @type {AlegacionesComponent} */
    get Alegaciones() {
        return this.shadowRoot.querySelector('slot[name="AlegacionesSlot"]').assignedElements()[0];
    }

     get $periodo() {
        return this.shadowRoot.getElementById("periodo")
    }

    get $table() {
        return this.shadowRoot.getElementById("tablaIncumplimientoAlegaciones")
    }
    
    get $tableBody() {
        return this.shadowRoot.getElementById("tbodyIncumplimientosAlegaciones")
    }
    
    get $tableHeaders() {
        return this.$table.getElementsByTagName('th')
    }

    get $trSearchFilters() {
        return this.shadowRoot.getElementById("trSearchFilters");
    }
    
    get $clearSearchs() {
        return this.shadowRoot.getElementById("clearSearchs");
    }

    get $vInfoAlegaciones() {
        return this.shadowRoot.getElementById("vInfoAlegaciones");
    }

    get componentType() {
         return this.dataset.type;
    }
    // #endregion

    // #region HTMLElement:

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
      }
    
    
    async connectedCallback() {
        await this.loadData();
        this.addEventListener('alegacion-component-changed', this._alegacionComponentChanged.bind(this));

        if(this.componentType === 'registroAlegaciones') {
            const module = await import('../Export2Documents/Export2Documents.js?v=20260220_1');
            this.Export2Documents = module.Export2Documents;
        }
    }
    // #endregion

    // #region Event Handlers:
    _alegacionComponentChanged(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes

        let disabled = e.detail; // Obtener el mensaje del detalle del evento

        if(disabled) {
            this.tableManager.disableTableBodyClick('clickDisabledTable');
        }else{
            this.tableManager.enableTableBodyClick('clickDisabledTable');
        }

        this._statusSearchFilters(disabled);

    }

     _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Ocultar el componente de alegaciones si se está filtrando
        this.Alegaciones.ocultarAlegaciones();
        this.tableManager.filterMultiple(this.$trSearchFilters, e.target, this.$clearSearchs);
    }

     _receiveClearSearchsEvent(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes       
       this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs); // Limpiar los filtros de la tabla
    }

    _statusSearchFilters(status) {

        // Cambiar el estado de los searchFilters
        const thCount = this.$trSearchFilters.children.length; // Contar el número de th en la fila de filtros
        let values = []; // Array para almacenar los valores de los searchFilters

        // Cambiar el estado de los searchFilters
        for (let i = 0; i < thCount; i++) {
            let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
            let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
            searchFilter.setDisabled(status); // Cambiar el estado del searchFilter
        }

        // Cambiar el estado del botón de limpiar filtros
        if (status) {
            this.$clearSearchs.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
        } else {
            for (let i = 0; i < thCount; i++) {
                let searchTh = $(this.$trSearchFilters).find(`th:eq(${i})`);
                let searchFilter = searchTh.get(0).querySelector('slot').assignedElements()[0];
                values.push(searchFilter.getInputValue());
            }

            if (values.every(value => value === '')) {
                this.$clearSearchs.classList.add('clearVisibility'); // Ocultar el botón de limpiar filtros
            } else {
                this.$clearSearchs.classList.remove('clearVisibility'); // Mostrar el botón de limpiar filtros
            }
        }

    }

   async  _receiveDatePickerInputEvent(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del
        // Pasamos la fecha a año/mes

        this.Alegaciones.ocultarAlegaciones(); // Ocultar el componente de alegaciones si se está filtrando

        const [mes, año] = e.detail.split("/");
        const fechaFormateada = `${año}/${mes}`;
        const fecha = new Date(fechaFormateada); // Crear un objeto Date con la fecha formateada

        const mesTexto = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(fecha).toUpperCase();    
        
        const version = this.componentType === 'registroAlegaciones' || this.componentType === 'consultaAlegaciones' ? '2' : '4'; // Versión del componente

            this.$periodo.innerText = 'Periodo: ' + mesTexto + '/' + año + ' - Versión ' + version; // Asignar el valor al input de periodo
            this.tableManager.clearSearchFilterMultiple(this.$trSearchFilters, this.$clearSearchs); // Limpiar los filtros de la tabla
            this.tableManager.emptyTableBody(false);
            // Limpiar el filtro multiple
            // Vaciar la tabla antes de llenarla
            var row = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeaders.length,
                mensaje: "Obteniendo incumplimientos para " + e.detail,
            });
        
            var template = document.createElement('template');
            template.innerHTML = row;
            var tr = template.content.cloneNode(true);
            this.$tableBody.appendChild(tr);

            let respuestaIncumplimientos = '';

            if(this.componentType === 'consultaAlegaciones') {
                [respuestaIncumplimientos] = await Promise.all([
                    this.dataManager.obtenerIncumplimientosConsultaAlegaciones(fechaFormateada)
                ]);
            } else {
                 [respuestaIncumplimientos] = await Promise.all([
                     this.dataManager.obtenerIncumplimientosConsulta(fechaFormateada)
                    ]);
            }

        const datosIncumplimientos = await respuestaIncumplimientos.data;

        this.procesarDatos(datosIncumplimientos, e.detail, null);
    }

    // Llamada al guardar los datos de alegaciones desde el componente de alegaciones
    _alegacionComponentSavedData(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes
        const newClave = e.detail; // Obtener la clave del detalle del evento
        // Actualizar el data-incumplimiento-id de la fila seleccionada
        const selectedRow = this.$tableBody.getElementsByClassName('filaResaltada')[0]; // Obtener la fila seleccionada
        const claveAntigua = selectedRow.getAttribute('data-incumplimiento-id'); // Obtener la clave antigua

        if(parseInt(newClave) !== parseInt(claveAntigua)) {
            if (selectedRow) {
                selectedRow.setAttribute('data-incumplimiento-id', newClave); // Actualizar el atributo con la nueva clave
            }
        }
    }

       _alegacionRevisada(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Añadir la imagen de revisada a la fila seleccionada
        const selectedRow = this.$tableBody.getElementsByClassName('filaResaltada')[0]; // Obtener la fila seleccionada
        const lastColumn = selectedRow.lastElementChild; // Obtener la última columna de la fila seleccionada
    
        // Comprobar si existe la imagen de adjunto
        const contieneAdjunto = lastColumn.innerHTML.includes(this.imgAdjunto);
        // Si e.detail es 1, significa que se ha revisado, por lo que añadimos la imagen de revisada, sino, la quitamos
        if (e.detail === 1) {
            lastColumn.innerHTML = contieneAdjunto ? this.imgCheck + this.imgAdjunto : this.imgCheck;
        } else {
            lastColumn.innerHTML = contieneAdjunto ? this.imgAdjunto : '';
        }
        this._appliTippyImg(selectedRow)
    }

    _alegacionAdjuntada(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Añadir la imgen de adjunto a la fila seleccionada
        const selectedRow = this.$tableBody.getElementsByClassName('filaResaltada')[0]; // Obtener la fila seleccionada
        // Reemplazamos lo que haya en la ultima columna de la fila por this.imgAdjunto
        const lastColumn = selectedRow.lastElementChild; // Obtener la última columna de la fila seleccionada

        if(e.detail === true){

            if(!lastColumn.innerHTML.includes(this.imgAdjunto)){
                // Si e.detail es 1, significa que se ha adjuntado, por lo que añadimos la imagen de adjunto, sino, la quitamos
                lastColumn.innerHTML += e.detail === true ? this.imgAdjunto : ''; // Cambia la imagen según el estado de IndAlegModRev
            }
        } else {
            // Si e.detail es false, significa que se ha eliminado el adjunto, por lo que quitamos la imagen de adjunto
            lastColumn.innerHTML = lastColumn.innerHTML.replace(this.imgAdjunto, '');   
        }
        this._appliTippyImg(selectedRow)
    }

    _appliTippyImg(row) {
        // Obtener la última celda de la fila
        const lastCell = row.lastElementChild; // Obtener la última celda de la fila
        if (lastCell) {
            // Comprobar si la celda contiene alguna imagen
            // Obtener todas las imágenes de la celda
            const imgs = lastCell.querySelectorAll('img'); 
            if (imgs.length > 0) {
                imgs.forEach(img => {
                    const value = img.alt; // Obtener el valor del atributo alt de cada imagen
                    tippy(img, { // Aplicar tippy a cada imagen individualmente
                        flip: true,
                        theme: 'custom-tooltip',
                        content: value,
                        placement: 'auto',
                        trigger: 'mouseenter',
                        maxWidth: '650px',
                    });
                });
            }
        }
    }

    _isTextTruncated(el) {
        return el.offsetWidth < el.scrollWidth &&
               getComputedStyle(el).whiteSpace === 'nowrap' &&
               getComputedStyle(el).overflow === 'hidden' &&
               getComputedStyle(el).textOverflow === 'ellipsis';
    }    
    _receiveExportToExcelEvent(e) {
        e.stopPropagation();
        let incumplimientoData = this.getDataVisibleFromTable();
    
        let detallesHeaders = this.Alegaciones.getDetallesHeaders();
        let detallesData = this.Alegaciones.getDetallesIncumplimiento();
    
        // Reiniciar el workbook antes de crear la hoja
        this.$export2ExcelComponent.reset();

        // Crear la hoja de Excel y añadir la cabecera
        this.$export2ExcelComponent.addWorksheet('Incumplimientos');
    
        // Cabecera básica
        let headers = [
            'INDICADOR', 'CODIGO GADGET', 'VERSION', 'MODULO APLICACION', 'TITULO', 'RLS', 'RESPONSABLE', 'GRADO INCUMPLIMIENTO'
        ];
    
        // Si NO es consultaResultados, añade cabeceras de alegaciones y adjuntos
        if (this.componentType !== 'consultaResultados') {
            headers = headers.concat([
                'ALEGACION MODULO', 'ALEGACION GS', 'ALEGACION DEFINITIVA',
                'MODULO REVISADA', 'REGISTRADA GANALYTICS',
                'ADJUNTO', 'ADJUNTO NOMBRE', 'ADJUNTO LONGITUD', 'ADJUNTO TIPO'
            ]);
        }
    
        headers = headers.concat(detallesHeaders);
        this.$export2ExcelComponent.addRowToWorksheet('Incumplimientos', headers);
    
        // Añadir los datos a la hoja de Excel
        incumplimientoData.forEach(incumplimiento => {
            var rowData = [];
            let codigoIncumplimiento = parseFloat(incumplimiento['data-incumplimiento-id']);
            let indicador = incumplimiento['IND'];
            let codigogadget = incumplimiento['CÓD GADGET'];
            let version = parseFloat(incumplimiento['VERSION']) || 0;
            let moduloaplicacion = incumplimiento['MÓD/APLIC'];
            let titulo = incumplimiento['TÍTULO'];
            let rls = incumplimiento['RLS'];
            let responsable = incumplimiento['RESPONSABLE'];
            let gradoincumplimiento = incumplimiento['% CUMPL'];
    
            rowData = [
                indicador,
                codigogadget,
                version,
                moduloaplicacion,
                titulo,
                rls,
                responsable,
                gradoincumplimiento
            ];
    
            // Solo si NO es consultaResultados, añade alegaciones y adjuntos
            if (this.componentType !== 'consultaResultados') {
                let alegacionesData = this.Alegaciones.getValueAlegaciones();
                let adjuntosData = this.Alegaciones.getAdjuntosIncumplimiento();
    
                let alegaciones = alegacionesData.get(parseInt(codigoIncumplimiento));
                let adjunto = adjuntosData.get(codigoIncumplimiento);
                if (Array.isArray(adjunto) && adjunto.length > 0) {
                    adjunto = adjunto[0];
                }
    
                const keys = ['AlegacionModulo', 'AlegacionGS', 'AlegacionDefinitiva'];
                const booleanKeys = ['AlegacionesModuloRevisada', 'AlegacionesRegistradaGadget'];
    
                if (alegaciones) {
                    keys.forEach(key => rowData.push(alegaciones.get(key) || "N/A"));
                    booleanKeys.forEach(key => rowData.push(alegaciones.get(key) == 1 ? "SI" : "NO"));
                } else {
                    rowData.push(...Array(keys.length).fill("N/A"));
                    rowData.push(...Array(booleanKeys.length).fill("NO"));
                }
    
                if (adjunto) {
                    const longitud = Number(adjunto.ADJUNTO_SIZE) || 0;
                    const nombre = String(adjunto.ADJUNTO_NOMBRE || '');
                    const tipo = String(adjunto.ADJUNTO_TIPO || '');
                    const size = longitud < 1024 * 1024
                        ? `${(longitud / 1024).toFixed(1)} KB`
                        : `${(longitud / (1024 * 1024)).toFixed(1)} MB`;
                    rowData.push('SI', nombre, size, tipo);
                } else {
                    rowData.push("NO", "", "", "");
                }
            }
    
            // Añadir los datos de detalles
            let detalles = detallesData.get(String(codigoIncumplimiento));
            if (detalles) {
                detallesHeaders.forEach(headerKey => {
                    let value = detalles[headerKey];
                    if (!isNaN(value) && value !== null && value !== "") {
                        rowData.push(parseFloat(value));
                    } else {
                        rowData.push(value ?? "");
                    }
                });
            } else {
                rowData.push(...Array(detallesHeaders.length).fill(""));
            }

            
            this.$export2ExcelComponent.addRowToWorksheet('Incumplimientos', rowData);
        });
        
            if(this.componentType === 'registroAlegaciones'){
                this.$export2ExcelComponent.write("Registro_Incumplimientos.xlsx");
            }else if (this.componentType === 'consultaAlegaciones'){
                this.$export2ExcelComponent.write("Consulta_Alegaciones.xlsx");
            }else if (this.componentType === 'consultaResultados'){
                this.$export2ExcelComponent.write("Consulta_Resultados.xlsx");
            }
    }

    _receiveExportToDocumentEvent(e) {
        e.stopPropagation(); // Para que no suba por el DOM al resto de elementos del document que no son componentes
        // Ruta del archivo
        const filePath = "../assets/Documents/Manual de Usuario-Registro Alegaciones.pdf";
        this.$export2DocumentsComponent.setFilePath(filePath); // Establecer la ruta del archivo en el componente de exportación a documentos
    }

    // #endregion

    // #region Class Methods:

    loadTemplate() {
        this.shadowRoot.innerHTML = `
          ${defaultTemplate.defaultStyle}
          ${componentTemplate.mainTemplate}
          ${componentTemplate.defaultStyle}
        `;

        //Add event listeners:
        this.tableManager = new TableManager(this.$table);

        this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
        
        if(this.componentType === 'registroAlegaciones') {
            document.addEventListener('export-to-document', this._receiveExportToDocumentEvent.bind(this));
            this.addEventListener('alegacion-component-savedData', this._alegacionComponentSavedData.bind(this));
            this.addEventListener('alegacion-component-revisada', this._alegacionRevisada.bind(this));
            this.addEventListener('adjuntos-component-uploaded', this._alegacionAdjuntada.bind(this));
        }else {
            this.$table.classList.add('tablaNotRegistro');
            
            // Marcar para eliminar también la última celda de cada fila del tbody más adelante
            this.addEventListener('date-picker-input', this._receiveDatePickerInputEvent.bind(this));
            this.removeLastColumnFromBody = true;
            // Eliminar la última columna del encabezado (ambos <tr>)
            const thead = this.$table.querySelector("thead");
            thead.querySelectorAll("tr").forEach(tr => {
                tr.removeChild(tr.lastElementChild);
            });

            // Marcar para eliminar también la última celda de cada fila del tbody más adelante
            this.removeLastColumnFromBody = true;
        }    

        this.$clearSearchs.addEventListener('click', this._receiveClearSearchsEvent.bind(this));
    }
 

    async loadData() {
        try {
            // Calcular el mes anterior y el año correspondiente
            let filtrados = null;
            const fecha = new Date();
            fecha.setMonth(fecha.getMonth() - 1); // Restar 1 mes a la fecha actual
    
            const mesAnterior = fecha.getMonth() + 1; // getMonth() es 0-indexado, así que sumamos 1
            const anioAnterior = fecha.getFullYear();

            const mesAnteriorString = mesAnterior < 10 ? `0${mesAnterior}` : `${mesAnterior}`;
            // Formato mes/año para mostrar y para la BBDD
            const fechaActual = `${mesAnteriorString}/${anioAnterior}`;
            const fechaBBDD = `${anioAnterior}/${mesAnteriorString}`;
    
            // Mes en texto
            const mesTexto = new Intl.DateTimeFormat('es-ES', { month: 'long' }).format(fecha).toUpperCase();
            let version = this.componentType === 'registroAlegaciones' || this.componentType === 'consultaAlegaciones' ? '2' : '4';
    
            this.$periodo.innerText = 'Periodo: ' + mesTexto + '/' + anioAnterior + ' - Versión ' + version;
            this.tableManager.emptyTableBody(false);
    
            // Vaciar la tabla antes de llenarla
            var row = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeaders.length,
                mensaje: "Obteniendo incumplimientos para " + fechaActual,
            });
    
            var template = document.createElement('template');
            template.innerHTML = row;
            var tr = template.content.cloneNode(true);
            this.$tableBody.appendChild(tr);
    
            let respuestaIncumplimientos = '';
    
            if (this.componentType === 'registroAlegaciones') {
                [respuestaIncumplimientos] = await Promise.all([
                    this.dataManager.obtenerIncumplimientos(fechaBBDD)
                ]);
            } else if (this.componentType === 'consultaAlegaciones') {
                [respuestaIncumplimientos] = await Promise.all([
                    this.dataManager.obtenerIncumplimientosConsultaAlegaciones(fechaBBDD)
                ]);
            } else {
                [respuestaIncumplimientos] = await Promise.all([
                    this.dataManager.obtenerIncumplimientosConsulta(fechaBBDD)
                ]);
            }
            if (respuestaIncumplimientos.data === 600) {
                // Periodo cerrado, no se puede obtener los incumplimientos
                this.tableManager.emptyTableBody(false);
                row = defaultTemplate.statusTemplateRow.stringFormat({
                    numeroColumnas: this.$tableHeaders.length,
                    mensaje: "Periodo cerrado para " + fechaActual + ", no se pueden obtener los incumplimientos",
                });
                var template = document.createElement('template');
                template.innerHTML = row;
                var tr = template.content.cloneNode(true);
                this.$tableBody.appendChild(tr);
                return false;
            }
    
            const datosIncumplimientos = await respuestaIncumplimientos.data;
            if (Array.isArray(datosIncumplimientos)) {
                filtrados = datosIncumplimientos.filter(item => item.ID != null).map(item => item.ID);
            }
    
            if (this.componentType === 'registroAlegaciones' || this.componentType === 'consultaAlegaciones') {
                const [respuestaAdjuntos] = await Promise.all([
                    this.Alegaciones.obtenerAdjuntos(filtrados)
                ]);
            }
    
            this.procesarDatos(datosIncumplimientos, fechaActual, fechaBBDD, fecha);
    
        }
        catch (error) {
            console.error("Error al cargar los datos de incumplimientos:", error);
        }
    }

    procesarDatos(listIncumplimientos, fechaActual, fechaBBDD) {
        let claveN = 0;
        let clave = 0;
        let rows = []; // Inicializamos un array para almacenar las filas de la tabla
          
        this.tableManager.emptyTableBody(false);
        if (listIncumplimientos.length > 0) {
            // Llenamos la tabla con los datos obtenidos
            for (let i = 0; i < listIncumplimientos.length; i++) {
                const incumplimiento = listIncumplimientos[i];
                
                let lastColumn = ''; // Inicializamos la variable lastColumn
                if (incumplimiento.IndAlegModRev === 1) {
                    lastColumn += this.imgCheck;
                }
                if (incumplimiento.Adjunto && incumplimiento.Adjunto !== 0) {
                    lastColumn += this.imgAdjunto;
                }
                // Asegúrate de usar las claves correctas (respetando mayúsculas y minúsculas)
                let row = componentTemplate.rowTemplate.stringFormat({
                    indicador: incumplimiento.Indicador || "N/A",
                    descripcionAtributo: incumplimiento.Descripcion || "",
                    codigogadget: (incumplimiento.Peticion && incumplimiento.Version) ? `${incumplimiento.Peticion}-${incumplimiento.Version}` : "N/A",
                    titulo: incumplimiento.Titulo || "N/A",
                    moduloaplicación: incumplimiento.ModuloAplicacion || "N/A",
                    nivelagrupacion: incumplimiento.NivelAgrupacion || "N/A",
                    tipopeticion: incumplimiento.TipoPeticion || "N/A",
                    servicio: incumplimiento.Servicio || "N/A",
                    rls: incumplimiento.RLS || "N/A",
                    responsable: incumplimiento.ResponsablePeticion || "N/A",
                    gradocumplimiento: incumplimiento.GradoCumplimiento || "N/A",
                    estado: this.componentType === 'registroAlegaciones' ? lastColumn : '',
                });

                // Creamos una clave única para cada incumplimiento
                if(incumplimiento.ID != null && incumplimiento.ID != undefined) {
                    clave = incumplimiento.ID;
                }else {
                    clave = 'N'+claveN++;
                }
                // Guardamos el detalle del incumplimiento en el mapa con el ID como clave
                this.detallesIncumplimientoMap.set(clave, incumplimiento.Detalle);   

                this.alegacionesIncumplimientoMap.set(clave, new Map([
                    ['Fecha_Modificacion', incumplimiento.FechaMod || null],
                    ['Recurso', incumplimiento.Recurso || null],
                    ['AlegacionModulo', incumplimiento.AlegacionModulo || ""],
                    ['AlegacionGS', incumplimiento.AlegacionGS || ""],
                    ['AlegacionDefinitiva', incumplimiento.AlegacionDefinitiva || ""],
                    ['AlegacionesModuloRevisada', incumplimiento.IndAlegModRev ?? 0],
                    ['AlegacionesRegistradaGadget', incumplimiento.IndAlegRegGA ?? 0],
                ]));

                // En caso de no tener ID enviar también: Columnas indicador, peticion, moduloaplicacion, version, fecha_rdo?, toggles
                if (incumplimiento.ID == null || incumplimiento.ID == undefined) {
                    this.alegacionesIncumplimientoMap.get(clave).set('Indicador', incumplimiento.Indicador || "N/A");
                    this.alegacionesIncumplimientoMap.get(clave).set('Peticion', incumplimiento.Peticion || "N/A");
                    this.alegacionesIncumplimientoMap.get(clave).set('ModuloAplicacion', incumplimiento.ModuloAplicacion || "N/A");
                    this.alegacionesIncumplimientoMap.get(clave).set('Version', incumplimiento.Version || "N/A");
                }


                // Enviar los mapas al componente de alegaciones
                this.Alegaciones.setDetallesIncumplimiento(this.detallesIncumplimientoMap); // Pasar el mapa a Alegaciones

                if(this.componentType === 'registroAlegaciones' || this.componentType === 'consultaAlegaciones') {
                    this.Alegaciones.setAlegacionesData(this.alegacionesIncumplimientoMap, fechaBBDD); // Pasar el mapa a Alegaciones
                } 
                var template = document.createElement('template');
                template.innerHTML = row;
                var tr = template.content.cloneNode(true).firstElementChild; // Asegúrate de seleccionar el primer elemento hijo
                tr.setAttribute('data-incumplimiento-id', clave); // Añadir el atributo
                rows.push(tr); // Añadir la fila al array de filas
            }
            
            rows.forEach(tr => this.$tableBody.appendChild(tr)); // Añadir cada fila individualmente
            this.tableManager.setToolTip()
            // Habilitar los filtros de búsqueda
            this._statusSearchFilters(false); // Habilitar los filtros de búsqueda
        } else {

            // Si no hay incumplimientos, mostramos un mensaje de "No hay incumplimientos"
           let row = defaultTemplate.statusTemplateRow.stringFormat({
                numeroColumnas: this.$tableHeaders.length,
                mensaje: "No existen incumplimientos para " + fechaActual,
            });
    
            template = document.createElement('template');
            template.innerHTML = row;
            tr = template.content.cloneNode(true);
            this.$tableBody.appendChild(tr);
        }   
        
        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));

    }

    clickRow(e) { 
            // Coger la fila seleccionada
            var row = e;
            let clave = row.getAttribute('data-incumplimiento-id'); // Obtener la clave del incumplimiento
            this.Alegaciones.loadRowData(clave, this.componentType); // Llamar al método loadRowData de AlegacionesComponent
    }

    getDataVisibleFromTable() {
        return this.tableManager.getDataVisibleFromTable();
    }

    // #endregion
}

customElements.define("incumplimientos-component", IncumplimientosComponent);