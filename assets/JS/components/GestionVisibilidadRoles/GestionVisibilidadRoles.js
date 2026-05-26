import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './GestionVisibilidadRolesTemplates.js?v=20260220_1';
import { GestionVisibilidadRolesData } from './GestionVisibilidadRolesData.js?v=20260220_1';
import { TableManager } from '../TableManager.js?v=20260220_1';
import { HTMLElementBase } from '../HTMLElementBase.js?v=20260220_1';
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { Export2Excel } from '../Export2Excel/Export2Excel.js?v=20260220_1';

export class GestionVisibilidadRoles extends HTMLElementBase {
  optionsMenus;
  optionsVentanas;
  visibilidadSelected;
  dataManager = new GestionVisibilidadRolesData();
  tableManager;
  notyf = new NotyfService();

  columnsConfig = {
    Menus: [
      { label: "MENU" },
      { label: "HABILITADO", type: "bit", format: "checkboxHabilitado" },
      { label: "ORDEN", type: "numeric", format: "order" , arrowSort: "Asc"},
      { label: "TIPO MENU", format: "type"},
      { label: "TITULO PAGINA"},
      { label: "ADMINISTRADOR", type: "bit", format: "checkboxPermisos" },
      { label: "FINANCIERO", type: "bit", format: "checkboxPermisos" },
      { label: "JEFE EQUIPO", type: "bit", format: "checkboxPermisos" },
      { label: "RECURSO", type: "bit", format: "checkboxPermisos" }
    ],
    Ventanas: [
      { label: "MENU" },
      { label: "VENTANA" },
      { label: "HABILITADO", type: "bit", format: "checkboxHabilitado" },
      { label: "ORDEN", type: "numeric", format: "order" },
      { label: "TITULO VENTANA" },
      { label: "ADMINISTRADOR", type: "bit", format: "checkboxPermisos" },
      { label: "FINANCIERO", type: "bit", format: "checkboxPermisos" },
      { label: "JEFE EQUIPO", type: "bit", format: "checkboxPermisos" },
      { label: "RECURSO", type: "bit", format: "checkboxPermisos" }
    ],
    "Permisos Visibilidad": [
      { label: "PERMISO" },
      { label: "DESCRIPCION" },
      { label: "ADMINISTRADOR", type: "bit", format: "checkboxPermisos" },
      { label: "FINANCIERO", type: "bit", format: "checkboxPermisos" },
      { label: "JEFE EQUIPO", type: "bit", format: "checkboxPermisos" },
      { label: "RECURSO", type: "bit", format: "checkboxPermisos" }
    ]
  };

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
  }

    /**
  *@type {Export2Excel}
   */
  get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
  }

    /**
  *@type {MySelect}
   */
  get $selectComponent() {
    return this.shadowRoot.querySelector('slot[name="selectComponent"]')?.assignedElements()[0];
  }

    /**
  *@type {SearchFilter}
   */
  get $searchFilter() {
    return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
  }

  get mode() {
    return this.getAttribute("data-mode") || "Menus";
  }

  set mode(value) {
    this.setAttribute("data-mode", value);
  }

  get data() {
    return JSON.parse(this._data || "[]");
  }

  set data(v) {
    this._data = JSON.stringify(v);
  }

  get $table() {
    return this.shadowRoot.getElementById("tablaVisibilidadRoles");
  }

  get $tBody() {
    return this.shadowRoot.getElementById("tbodyVisibilidadRoles");
  }

  get $btnGuardar() {
    return this.shadowRoot.getElementById("botonRegistrarVisibilidad");
  }

  get $btnCancelar() {
    return this.shadowRoot.getElementById("cancelarCambios");
  }

  debounce(fn, delay = 100) {
  clearTimeout(this._debounceTimer);
  this._debounceTimer = setTimeout(fn, delay);
}


    // The observedAttributes array 
    static get observedAttributes() { 
        return ["loading", "visible", "mode"]; // 
    }

  getDataVisibleFromTable() {
    return this.tableManager.getDataVisibleFromTable();
  }

    //#region EXPORT TO EXCEL
    _receiveExportToExcelEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
                    
        if (typeof this.$export2ExcelComponent.reset === 'function') {
                          this.$export2ExcelComponent.reset();
        }

          let tipoCol = (this.mode === "Menus") ? 'Menus' : (this.mode === "Ventanas" ? 'Ventanas' : 'Permisos Visibilidad');
          let data = this.getDataVisibleFromTable();
          let page = 'Visibilidades de ' + tipoCol;
          this.$export2ExcelComponent.addWorksheet(page);

          const headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
          const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
          const headers = headerCells.map(th => th.innerText.trim());
          // Detectar tipos de columna desde el atributo "type" de cada <th>
          const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

          // Transformar los datos para Excel según el tipo de columna
          const transformedData = data.map(row =>
            Object.fromEntries(
              Object.entries(row).map(([key, value], idx) => {
                const colType = columnTypes[idx];
                if (colType === 'bit') {
                  // Normalizar: true, 'true', 1, '1' → 'Sí', resto → 'No'
                  const boolVal = value === true || value === 'true' || value === 1 || value === '1';
                  return [key, boolVal ? 'Sí' : 'No'];
                }
                return [key, value];
              })
            )
          );

          this.$export2ExcelComponent.addRowToWorksheet(page, headers);

          this.$export2ExcelComponent.createExcelRows(page, headers, transformedData, columnTypes);
                        
            // Aplicar formato según el tipo de columna
            columnTypes.forEach((type, idx) => {
              if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
              } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
              }
            });
                  
            this.$export2ExcelComponent.write("Gestion_Visibilidad_Roles.xlsx");   
      }

    _receiveSearchFilterEvent(e) {
        e.stopPropagation(); //Para que no suba por el DOM al resto de elementos del document que no son componentes
        const filter = e.detail;
        this.tableManager.filterBy(filter);
    }

  //#region CALLBACK
  connectedCallback() {
    const handleInputOrChange = (e) => {
      const t = e.target;
      // Solo usar 'change' para checkboxes y selects, 'input' para textos/números
      if (
        (e.type === "change" && (t.type === "checkbox" || t.tagName === "SELECT")) ||
        (e.type === "input" && (t.type === "text" || t.type === "number"))
      ) {
        this.debounce(() => this.dataChanged());
      }
    };

    document.addEventListener('cambioVista', this._cambioModo.bind(this));

    document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    this.$btnGuardar.addEventListener("click", this.guardarCambios.bind(this));
    this.$btnCancelar.addEventListener("click", this.cancelarCambios.bind(this));
    this.shadowRoot.addEventListener("change", handleInputOrChange);
    this.shadowRoot.addEventListener("input", handleInputOrChange);
  }

  _cambioModo(event) {
    event.stopPropagation();
    this.changeSelectMode(true);
        let type = event.detail.data;
        // Cambiar el atributo en lugar de la propiedad
        this.setAttribute('mode', type);
  }

    attributeChangedCallback(attrName, oldVal, newVal) {
        super.attributeChangedCallback(attrName, oldVal, newVal);
        // Manejar el cambio del atributo mode
        if (attrName === "mode" && oldVal !== newVal) {
            this.dataset.mode = newVal;
            this.loadData(this.mode);
        }
    }


  async loadTemplate() {
    this.shadowRoot.innerHTML = `
      ${defaultTemplate.defaultStyle}
      ${componentTemplate.componentStyle}
      ${componentTemplate.mainTemplate}
    `;
    this.tableManager = new TableManager(this.$table);
    await this.loadData();
  }

  changeSelectMode(value) {
    this.$selectComponent.changeSelectMode(value);
  }

  //#region LOAD DATA
  async loadData(type = this.mode) {
    
    this.mode = type;
    await this.loadColumns(type);
    this.tableManager.emptyTableBody();

    this.tableManager.updateSelectRowCallback(this.handleRowClick.bind(this));
    if (this.tableManager.sortableClass) {
      this.tableManager.$sortButtons.forEach(b => { 
        b.addEventListener('click', this.tableManager._clickButtonOrdenar.bind(this.tableManager)); 
      });
    }

    const msg = `Obteniendo Visibilidad de Roles de ${type}`;
    this.$tBody.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.columnsConfig[type].length,
      mensaje: msg
    });

    const data = await this.getData(type);
    this.data = data.data || [];

    this.optionsMenus = this.mapOptions("CODIGO_MENU", "MENU");
    this.optionsVentanas = this.mapOptions("CODIGO_VENTANA", "VENTANA");
    this.renderData();
  }
//#region LOAD COLUMNS
  async loadColumns(type) {
    const thead = this.$table.querySelector("thead");
    thead.innerHTML = "";
    const tr = document.createElement("tr");
    tr.id = "trNormalHeaders";

    this.columnsConfig[type].forEach(col => {
      const th = document.createElement("th");
      col.type ? th.setAttribute("type", col.type) : null;
      col.format ? th.classList.add(col.format) : null;
      let sortButton = col.arrowSort ? defaultTemplate.sortButtonUp : defaultTemplate.sortButtonRight;
      th.innerHTML = `<article>${col.label}${sortButton}</article>`;
      col.arrowSort ? th.setAttribute("sort", 'asc') : null;
      tr.appendChild(th);
    });

    thead.appendChild(tr);
  }

  async getData(type) {

    this.$searchFilter.clearInput();
    this.$btnCancelar.classList.add("btnOculto");
    this.$btnGuardar.classList.add("btnOculto");
    this.visibilidadSelected = null;

    const map = {
      Menus: this.dataManager.getVisibilidadRolesMenus,
      Ventanas: this.dataManager.getVisibilidadRolesVentanas,
      "Permisos Visibilidad": this.dataManager.getVisibilidadRolesPermisosVisibilidad
    };
    return map[type]?.call(this.dataManager) ?? { data: [] };
  }

  mapOptions(codeKey, descKey) {
    const seen = new Set();
    return this.data
      .map(item => ({
        Codigo: item[codeKey],
        Descripcion: item[descKey]
      }))
      .filter(opt => {
        if (seen.has(opt.Codigo)) return false;
        seen.add(opt.Codigo);
        return true;
      });
  }

renderSelect(options, selected) {
  return `
    <select class="form-select form-select-sm">
      ${options.map(o => `
        <option value="${o.Codigo}" ${o.Codigo === selected ? "selected" : ""}>${o.Descripcion}</option>
      `).join("")}
    </select>
  `;
}
//#region RENDER DATA
  renderData() {
    this.tableManager.emptyTableBody();

    if (!this.data.length) {
      const msg = `No hay ${this.mode} para mostrar.`;
      this.$tBody.innerHTML = defaultTemplate.statusTemplateRow.stringFormat({
        numeroColumnas: this.columnsConfig[this.mode].length,
        mensaje: msg
      });
      return;
    }

    const frag = document.createDocumentFragment();

    console.log("Renderizando datos:", this.data); // Debug: Ver los datos que se están renderizando
    this.data.forEach(item => {
      const tr = document.createElement("tr");
      tr.innerHTML = this.getRowTemplate(item);

      const codigoKeys = {
        Menus: "CODIGO_MENU",
        Ventanas: "CODIGO_VENTANA",
        "Permisos Visibilidad": "ID"
      };
      const codigo = item[codigoKeys[this.mode]];
      tr.setAttribute("data-codigo", codigo);      

      frag.appendChild(tr);
    });

    this.$tBody.appendChild(frag);
    this.tableManager.updateSelectRowCallback(this.handleRowClick.bind(this));

    this.changeSelectMode(false);
  }

  //#region CREATE ROW TEMPLATE
getRowTemplate(item) {
  const check = field => `<input type="checkbox" ${item[field] ? "checked" : ""} disabled>`;
  const text = (value, type = "text") =>
    `<input type="${type}" class="form-control form-control-sm" value="${value || ""}" disabled>`;
  const pText = (value) =>
    `<p class="m-0 p-0 text-truncate" style="max-width:150px;">${value || ""}</p>`;

  const selectMenu = this.renderSelect(this.optionsMenus, item.CODIGO_MENU);
  const selectVentana = this.renderSelect(this.optionsVentanas, item.CODIGO_VENTANA);

  // Campos comunes
  const rolesChecks = [
    () => check("ADMINISTRADOR"),
    () => check("FINANCIERO"),
    () => check("JEFE_EQUIPO"),
    () => check("RECURSO")
  ];

  let cells = [];
  switch (this.mode) {
    case "Menus":
      cells = [
        () => text(item.MENU),
        () => check("HABILITADO"),
        () => text(item.ORDEN, "number"),
        () => pText(item.TipoMenu),
        () => text(item.TITULO),
        ...rolesChecks
      ];
      break;
    case "Ventanas":
      cells = [
        () => selectMenu,
        () => text(item.VENTANA),
        () => check("HABILITADO"),
        () => text(item.ORDEN, "number"),
        () => text(item.TITULO),
        ...rolesChecks
      ];
      break;
    case "Permisos Visibilidad":
      cells = [
        () => pText(item.PERMISO),
        () => pText(item.DESCRIPCION),
        ...rolesChecks
      ];
      break;
  }

  return cells.map(fn => `<td class="td-SinEstilo">${fn()}</td>`).join("");
  
}

  //#region CLICK FILA
handleRowClick(clickedRow) {
  this.tableManager.disabledSort();
  this.$btnCancelar.classList.remove("btnOculto");
  this.$tBody.querySelectorAll("tr").forEach(tr => {
    const isSelected = tr === clickedRow;
    this.visibilidadSelected = clickedRow;      
    tr.querySelectorAll("input, select").forEach(el => (el.disabled = !isSelected));  
    // Cambia la clase en los TD, no en el TR
    tr.querySelectorAll("td").forEach(td => {
      td.classList.toggle("td-SinEstilo", !isSelected);
      // NUEVO: Añade o quita la clase solo en celdas con checkbox
      const checkbox = td.querySelector('input[type="checkbox"]');
      if (checkbox) {
        td.classList.toggle("celda-checkbox-pointer", isSelected);
      } else {
        td.classList.remove("celda-checkbox-pointer");
      }
    });

    // Permitir click en la celda para marcar/desmarcar el checkbox SOLO en la fila seleccionada
    if (isSelected) {
      tr.querySelectorAll('td').forEach(td => {
        const checkbox = td.querySelector('input[type="checkbox"]');
        if (checkbox) {
          td.onclick = null;
          td.onclick = (e) => {
            if (e.target !== checkbox && !checkbox.disabled) {
              checkbox.checked = !checkbox.checked;
              checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            }
          };
        } else {
          td.onclick = null;
        }
      });
    } else {
      tr.querySelectorAll('td').forEach(td => td.onclick = null);
    }
  });
}

  //#region CHECK DATA CHANGED
dataChanged() {
  this.tableManager.disableTableBodyClick();

  const codeVisibilidad = parseInt(this.visibilidadSelected?.dataset.codigo);
  const codigoKeys = { Menus: "CODIGO_MENU", Ventanas: "CODIGO_VENTANA", "Permisos Visibilidad": "ID" };
  const visibilidadCache = this.data.find(v => v[codigoKeys[this.mode]] === codeVisibilidad);

  if (!visibilidadCache) {
    this.notyf.error("Error al encontrar la visibilidad en caché.");
    return;
  }

  const visibilidad = this.getVisibilidadFromRow(this.mode, this.visibilidadSelected);

  // Comparar solo los campos que existen en ambos objetos
const normalize = (v) => (v == null ? "" : String(v).trim());
  const keys = Object.keys(visibilidad).filter(k => k in visibilidadCache);
  const hasChanges = keys.some(
    k => normalize(visibilidad[k]) !== normalize(visibilidadCache[k])
  );

  this.toggle(hasChanges);

}

//#region GUARDAR CAMBIOS
async guardarCambios() {
  if (!this.visibilidadSelected) return;

  const codeVisibilidad = parseInt(this.visibilidadSelected.dataset.codigo);
  const codigoKeys = { Menus: "CODIGO_MENU", Ventanas: "CODIGO_VENTANA", "Permisos Visibilidad": "ID" };
  const visibilidadCache = this.data.find(v => v[codigoKeys[this.mode]] === codeVisibilidad);

  if (!visibilidadCache) {
    this.notyf.error("Error al encontrar la visibilidad en caché.");
    return;
  }

  this.visibilidadSelected.querySelectorAll("td").forEach(td => td.classList.remove("celda-checkbox-pointer"));

  const visibilidadRow = this.getVisibilidadFromRow(this.mode, this.visibilidadSelected);

  // return;
  const updateMap = {
    Menus: "updateVisibilidadRolesMenu",
    Ventanas: "updateVisibilidadRolesVentana",
    "Permisos Visibilidad": "updateVisibilidadRolesPermisoVisibilidad"
  };

  const method = updateMap[this.mode];

  const jsonUpdated = await this.dataManager.updatedVisibilidad(method, visibilidadRow);

   if(jsonUpdated.code === 200){
    this.notyf.success("Cambios guardados correctamente.");
    
    this.data = this.data.map(v =>
      // Verificamos si el código del registro coincide con el que queremos actualizar
      v[codigoKeys[this.mode]] === codeVisibilidad ? {
            ...v, //Mantenemos todas las propiedades originales
            ...Object.fromEntries(// Agregamos solo las propiedades de visibilidadRow que también existen en v
              Object.entries(visibilidadRow)  // Convertimos visibilidadRow en pares [clave, valor]
                // Filtramos solo las claves que también existen en v
                .filter(([k]) => k in v)
            )
      }
      : v // Si no coincide, dejamos el objeto tal cual

      
    );

    this.toggle(false);
    this.resetStyle();
    // Oculta el botón de cancelar
    this.$btnCancelar.classList.add("btnOculto");
   } else {
    this.notyf.error("Error al guardar los cambios");
    return;
   }
  
}

//#region CANCELAR CAMBIOS
cancelarCambios() {
  if (!this.visibilidadSelected) return;

    this.visibilidadSelected.querySelectorAll("td").forEach(td => td.classList.remove("celda-checkbox-pointer"));
    // Oculta el botón de cancelar
    this.$btnCancelar.classList.add("btnOculto");
    this.toggle(false);
  
  const codeVisibilidad = parseInt(this.visibilidadSelected.dataset.codigo);
  const codigoKeys = { Menus: "CODIGO_MENU", Ventanas: "CODIGO_VENTANA", "Permisos Visibilidad": "ID" };
  const visibilidadCache = this.data.find(v => v[codigoKeys[this.mode]] === codeVisibilidad);

  if (!visibilidadCache) {
    this.notyf.error("Error al encontrar la visibilidad en caché.");
    return;
  }

  const selects = this.visibilidadSelected.querySelectorAll("select");
  const inputs = this.visibilidadSelected.querySelectorAll("input");
  
  this.resetStyle();

  const setChecks = (keys, startIndex = 0) => {
    keys.forEach((key, i) => inputs[startIndex + i].checked = !!visibilidadCache[key]);
  };

  switch (this.mode) {
    case "Menus":
      // MENU, HABILITADO, ORDEN, TITULO PAGIN, ...
      inputs[0].value = visibilidadCache.MENU || "";
      inputs[1].checked = !!visibilidadCache.HABILITADO;
      inputs[2].value = visibilidadCache.ORDEN || "";
      inputs[3].value = visibilidadCache.TITULO || "";
      setChecks(["ADMINISTRADOR", "FINANCIERO", "JEFE_EQUIPO", "RECURSO"], 4);
      break;
    case "Ventanas":
      // MENU (select), VENTANA (select), HABILITADO, ORDEN, TITULO VENTANA, ...
      selects[0].value = visibilidadCache.CODIGO_MENU;
      inputs[0].value = visibilidadCache.VENTANA;
      inputs[1].checked = !!visibilidadCache.HABILITADO;
      inputs[2].value = visibilidadCache.ORDEN || "";
      inputs[3].value = visibilidadCache.TITULO || "";
      setChecks(["ADMINISTRADOR", "FINANCIERO", "JEFE_EQUIPO", "RECURSO"], 4);
      break;
    case "Permisos Visibilidad":
      setChecks(["ADMINISTRADOR", "FINANCIERO", "JEFE_EQUIPO", "RECURSO"], 0);
      break;
  }
}

resetStyle() {
  this.tableManager.enableSort();

  this.visibilidadSelected = null;
  this.tableManager.deselectSelectedRow();
  this.$tBody.querySelectorAll("tr").forEach(tr => {
    tr.classList.remove("filaDeshabilitada", "filasNoGuardadas");
    tr.style.pointerEvents = "";
    tr.querySelectorAll("td").forEach(td => {
      td.classList.add("td-SinEstilo");
    });
    tr.querySelectorAll("input, select").forEach(el => (el.disabled = true));
  });

}

//#region UTILIDADES COMUNES
getMascaraRoles(roles) {
  return (roles.ADMINISTRADOR ? 1 : 0)
    | (roles.FINANCIERO ? 2 : 0)
    | (roles.JEFE_EQUIPO ? 4 : 0)
    | (roles.RECURSO ? 8 : 0);
}

getRowHelpers(row) {
  // Función auxiliar para seleccionar el input dentro de la columna n
  const q = (n) => row.querySelector(`td:nth-child(${n}) input`);
  return {
    // Obtiene el valor seleccionado de un <select> en la columna n, convertido a entero
    getSelect: (n) => parseInt(row.querySelector(`td:nth-child(${n}) select`)?.value) || 0,
    // Devuelve 1 si el checkbox en la columna n está marcado, 0 si no
    getCheck: (n) => q(n)?.checked ? 1 : 0,
    // Obtiene el valor de un input en la columna n, quitando espacios, o cadena vacía si no hay valor
    getValue: (n) => q(n)?.value?.trim() || null,
    // Obtiene el valor de una etiqueta <p> en la columna n, quitando espacios, o cadena vacía si no hay valor
    getPText: (n) => row.querySelector(`td:nth-child(${n}) p`)?.textContent?.trim() || null,
    // Obtiene el valor numérico de un input en la columna n, convertido a entero
    getInt: (n) => parseInt(q(n)?.value) || 0,
    // Obtiene el código de visibilidad almacenado en el atributo data-codigo de la fila
    getCode: () => parseInt(row.dataset.codigo) || 0
  };
}

// Devuelve la configuración de campos según el tipo de visibilidad (Menus, Ventanas, Objetos)
getConfig() {
  return {
    Menus: {
      fields: {
        MENU: (h) => h.getValue(1),
        HABILITADO: (h) => h.getCheck(2),
        ORDEN: (h) => h.getInt(3),
        TITULO: (h) => h.getValue(5),
        ADMINISTRADOR: (h) => h.getCheck(6),
        FINANCIERO: (h) => h.getCheck(7),
        JEFE_EQUIPO: (h) => h.getCheck(8),
        RECURSO: (h) => h.getCheck(9),
        CODIGO_VISIBILIDAD: (h) => h.getCode()
      }
    },
    Ventanas: {
      fields: {
        CODIGO_MENU: (h) => h.getSelect(1),
        VENTANA: (h) => h.getValue(2),
        HABILITADO: (h) => h.getCheck(3),
        ORDEN: (h) => h.getInt(4),
        TITULO: (h) => h.getValue(5),
        ADMINISTRADOR: (h) => h.getCheck(6),
        FINANCIERO: (h) => h.getCheck(7),
        JEFE_EQUIPO: (h) => h.getCheck(8),
        RECURSO: (h) => h.getCheck(9),
        CODIGO_VISIBILIDAD: (h) => h.getCode()
      }
    },
    "Permisos Visibilidad": {
      fields: {
        PERMISO: (h) => h.getPText(1),
        DESCRIPCION: (h) => h.getPText(2),
        ADMINISTRADOR: (h) => h.getCheck(3),
        FINANCIERO: (h) => h.getCheck(4),
        JEFE_EQUIPO: (h) => h.getCheck(5),
        RECURSO: (h) => h.getCheck(6),
        CODIGO_VISIBILIDAD: (h) => h.getCode()
      }
    }
  };
}

// Obtiene un objeto con los valores actuales de la fila seleccionada, según el tipo
getVisibilidadFromRow(type, row) {
  const h = this.getRowHelpers(row);
  const config = this.getConfig();
  const tipo = config[type];

  // Obtén los valores individuales de los roles
  const roles = {
    ADMINISTRADOR: tipo.fields.ADMINISTRADOR(h),
    FINANCIERO: tipo.fields.FINANCIERO(h),
    JEFE_EQUIPO: tipo.fields.JEFE_EQUIPO(h),
    RECURSO: tipo.fields.RECURSO(h)
  };

// Obtén el resto de campos
const result = Object.fromEntries(
  Object.entries(tipo.fields)
    .map(([k, fn]) => [k, fn(h)])
);

  // Añade los roles individuales
  result.ADMINISTRADOR = roles.ADMINISTRADOR;
  result.FINANCIERO = roles.FINANCIERO;
  result.JEFE_EQUIPO = roles.JEFE_EQUIPO;
  result.RECURSO = roles.RECURSO;

  // Añade la máscara de roles
  result.MASCARA_ROLES = this.getMascaraRoles(roles);

  return result;
}

// Cambia el modo de edición de la fila seleccionada
  toggle(show) {

    if(!show){
      this.tableManager.enableTableBodyClick();
    } 

    // Marca la fila seleccionada como "no guardada" si show es true
    this.visibilidadSelected.classList.toggle("filasNoGuardadas", show);
    // Muestra u oculta el botón de guardar según show
    this.$btnGuardar.classList.toggle("btnOculto", !show);
    // Elimina esta línea:
    // this.$btnCancelar.classList.toggle("btnOculto", !show);

    // Deshabilita la interacción con otras filas si show es true
    this.$tBody.querySelectorAll("tr").forEach(tr => {
      const isOther = tr !== this.visibilidadSelected;
      tr.classList.toggle("filaDeshabilitada", show && isOther);
      tr.style.pointerEvents = show && isOther ? "none" : "";
    });
  }
}

customElements.define("gestion-visibilidad-roles", GestionVisibilidadRoles);
