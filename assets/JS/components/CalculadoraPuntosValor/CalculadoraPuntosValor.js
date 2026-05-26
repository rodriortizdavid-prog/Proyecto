import * as defaultTemplate from "../DefaultTemplate.js";
import * as componentTemplate from "./CalculadoraPuntosValorTemplate.js";
import { sleep } from "../Utils.js";
import { CalculadoraPuntosValorData } from "./CalculadoraPuntosValorData.js";
import { TableManager } from "../TableManager.js";
import { HTMLElementBase } from "../HTMLElementBase.js";
import { Export2Excel } from '../Export2Excel/Export2Excel.js'
import { log } from "../Logger.js";
import { NotyfService } from '../notyfService.js';

export class CalculadoraPuntosValor extends HTMLElementBase {

  // #region Class variables:
  dataManager = new CalculadoraPuntosValorData();

  /** @type {TableManager} */
  tableManager;

  notyf = new NotyfService();

  importedFileName = null;
  importedSheetName = null;

  /**
  *@type {Export2Excel}
  */
  get export2ExcelComponent() {
    return document.getElementById("Export2ExcelSlot");  
  }

  /**
   *@type {SearchFilter}
    */
  get searchFilter() {
      return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
  }

  get valores() {
    return JSON.parse(this._valores);
  }

  set valores(v) {
    this._valores = JSON.stringify(v);
  }

  get referenciasMetodologia() {
    return JSON.parse(this._referenciasMetodologia);
  }

  set referenciasMetodologia(v) {
    this._referenciasMetodologia = JSON.stringify(v);
  }

  // #region Getters and setters for attributes:

  get tableCalculadoraPuntosValor() {
    return this.shadowRoot.getElementById("tablaCalculadoraPuntosValor");
  }

  get tableBodyCalculadoraPuntosValor() {
    return this.shadowRoot.getElementById("tbodyCalculadoraPuntosValor");
  }

  get tableHearders() {
    return this.tableCalculadoraPuntosValor.getElementsByTagName('th')
  }

  get CalculadoraPuntosValor() {
    return this.shadowRoot.getElementById("divCalculadoraPuntosValor");
  }

  get searchComponent() {
    return this.shadowRoot.querySelector('slot[name="calculadoraPuntosValorSearchComponent"]').assignedElements()[0];
  }

  get btnImportExcel() {
    return this.shadowRoot.getElementById("importExcel");
  }

  get fileInputImport() {
    return this.shadowRoot.getElementById("fileInputImport");
  }

  get filenameDisplay() {
    return this.shadowRoot.getElementById("filename");
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
    this.loadData();
  }

  // #region Event Handlers:
  async _btnImportarExcelHundler(event) {
    event.stopPropagation();
    if (this.fileInputImport) {
        this.fileInputImport.click();
    }
  }

  async _eventFileInputChange(event) {
    event.stopPropagation();
    const file = event.target.files[0];
    if (!file) return;

    const isExcelByExt = /\.(xls|xlsx)$/i.test(file.name);
    
    if (isExcelByExt) {
        try {
          this.searchFilter.setDisabled(true);
          const records = await this.parseExcel(file);
          this.filenameDisplay.textContent = "";
          const loaded = this.loadDataToTable(records);
          if (loaded) {
              this.importedFileName = file.name.replace(/\.(xls|xlsx)$/i, '');
              this.importedSheetName = this._parsedSheetName;
              this.filenameDisplay.textContent = `${this.importedFileName}`;
              this.notyf.success(`Leídos ${records.length} registros.`);
          }
        } catch (error) {
            console.error(error);
            this.notyf.error(`Error: ${error.message}`);
        } finally {
            this.searchFilter.setDisabled(false); 
            this.fileInputImport.value = "";
        }
    } else {
        this.notyf.error("Error: El archivo seleccionado no es un Excel válido.");
        this.fileInputImport.value = "";
    }
  }

  _registerRowClickEvent(row) {
  }

  _receiveExportToExcelEvent(e){
    e.stopPropagation();

    var PuntoValorData = this.tableManager.getDataVisibleFromTable();
    
    if (this.export2ExcelComponent && this.export2ExcelComponent.initWorkbook) {
        this.export2ExcelComponent.initWorkbook();
    }
    const sheetName = this.importedSheetName || 'PuntoValor';

    this.export2ExcelComponent.addWorksheet(sheetName);
    let headers = ['TAREA', 'DESCRIPCIÓN', 'TECNOLOGÍA', 'METODOLOGÍA', 'COMPLEJIDAD', 'PF', 'PV'];
    this.export2ExcelComponent.addRowToWorksheet(sheetName, headers);
    
    for (let i = 0; i < PuntoValorData.length; i++) {
      const puntoValor = PuntoValorData[i];

      const pfRaw = puntoValor["PF"] ? puntoValor["PF"].replace(',', '.') : '0';
      const pvRaw = puntoValor["PV"] ? puntoValor["PV"].replace(',', '.') : '0';
      const pfNum = parseFloat(pfRaw) || 0;
      const pvNum = parseFloat(pvRaw) || 0;

      let rowData = [
        puntoValor["TAREA"],
        puntoValor["DESCRIPCIÓN"],
        puntoValor["TECNOLOGÍA"],
        puntoValor["METODOLOGÍA"],
        puntoValor["COMPLEJIDAD"],
        pfNum,
        pvNum
      ];
      this.export2ExcelComponent.addRowToWorksheet(sheetName, rowData);
    }

    this.export2ExcelComponent.changeColumnType(sheetName, 6, '0.00');
    this.export2ExcelComponent.changeColumnType(sheetName, 7, '0.00');

    const exportName = this.importedFileName
      ? `${this.importedFileName}-IBERDROLIZADO.xlsx`
      : "PuntoValor.xlsx";
    this.export2ExcelComponent.write(exportName);
  }

  _receiveSearchFilterEvent(e) {
      e.stopPropagation(); 
      const filter = e.detail;
      this.tableManager.filterBy(filter);
  }

  // #region Class Methods:

  async getData(){
    var json = await this.dataManager.obtenerPuntosValor();
    this.valores = json.data;
  }

  async getReferenciaMetodologia(){
    var json = await this.dataManager.obtenerReferenciaMetodologia();
    this.referenciasMetodologia = json.data;
  }

  async parseExcel(file) {
    const workbook = new ExcelJS.Workbook();
    const buf = await file.arrayBuffer();
    await workbook.xlsx.load(buf);
    
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new Error("Error: Excel sheet not found");

    const data = [];
    let currentCode = '';
    let currentTitulo = '';
    let currentRecord = {};
    let step = 0;

    sheet.eachRow((row) => {
      const firstColVal = this.getCellValue(row, 1);

      if (step === 0) {
        if (firstColVal === 'Petición') {
            currentCode = this.getCellValue(row, 2);
            currentTitulo = '';
            step = 1;
        }
      } else if (step === 1) {
        if (firstColVal === 'Peticion') {
            currentTitulo = this.getCellValue(row, 2);
            step = 2;
        }
      } else if (step === 2) {
        if (firstColVal === 'Petición') {
            currentCode = this.getCellValue(row, 2);
            currentTitulo = '';
            step = 1;
        } else if (firstColVal === 'Sistema') {
            currentRecord = {
              code: currentCode,
              titulo: currentTitulo,
              sistema: this.getCellValue(row, 2)
            };
            step = 3;
        }
      } else if (step === 3) {
        if (firstColVal === 'Tecnología') {
            currentRecord.EFP = this.getCellValue(row, 5);
            step = 4;
        }
      } else if (step === 4) {
        if (firstColVal === 'Cat. Referencias') {
            currentRecord.referencia = this.getCellValue(row, 2);
            data.push(currentRecord);
            currentRecord = {};
            step = 2;
        }
      }
    });

    if (data.length === 0) {
      throw new Error(
        'Error de formato: No se encontró ningún registro válido. ' +
        'Verifique que el archivo contiene filas que necesitan'
      );
    }

    const firstRowSecondCol = this.getCellValue(sheet.getRow(1), 2);
    this._parsedSheetName = firstRowSecondCol
        ? firstRowSecondCol.replace(/[\\/?*[\]]/g, '').substring(0, 31)
        : null;

    return data;
  }

  async loadData(){
    this.showStatusRow("Cargando datos...");
    await this.getData();
    await this.getReferenciaMetodologia();
    await sleep(1000);
    this.searchComponent.setDatas(this.valores);
    this.btnImportExcel.disabled = false;
    this.searchFilter.setDisabled(false);
    this.showStatusRow("Datos cargados correctamente");
  }

  /**
   * Muestra una fila de estado en la tabla
   * @param {string} mensaje - Mensaje a mostrar
   */
  showStatusRow(mensaje) {
    this.tableManager.emptyTableBody();
    const row = defaultTemplate.statusTemplateRow.stringFormat({
      numeroColumnas: this.tableHearders.length,
      mensaje: mensaje,
    });
    const template = document.createElement('template');
    template.innerHTML = row;
    this.tableBodyCalculadoraPuntosValor.appendChild(template.content.cloneNode(true));
  }

  getCellValue = (row, colIndex) => {
    const cell = row.getCell(colIndex);
    let val = cell.value;
    if (val && typeof val === 'object') {
        if (val.result !== undefined) val = val.result;
        else if (val.richText) val = val.richText.map(r => r.text).join('');
        else if (val.text) val = val.text;
    }
    return val != null ? String(val).trim() : '';
  };

 splitOutsideAndInner(s) {
  const start = s.indexOf('(');
  const outer = start === -1 ? s.trim() : s.slice(0, start).trim();

  if (start === -1) return { outer, inner: null }; // No hay paréntesis, todo es texto exterior

  let depth = 0;
  for (let i = start; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') {
      depth--;
      if (depth === 0) {
        const inner = s.slice(start + 1, i);
        return { outer, inner }; // Texto exterior e interior encontrado
      }
    }
  }

  // Si llegamos aquí, los paréntesis no coinciden
  return { outer, inner: null };
}

  loadDataToTable(data) {
    this.tableManager.emptyTableBody();
    this.showStatusRow("Obteniendo Incurridos...");
    const errors = [];
    const processedData = data.map((record, index) => {
      const tecnologiaSplit = this.splitOutsideAndInner(record.sistema || '');
      const tarea = record.code || '';
      const descripcion = record.titulo || '';
      const tecnologia = tecnologiaSplit.inner || '';
      const complejidad = tecnologiaSplit.outer || '';
      const referencia = record.referencia || '';
      const pf = parseFloat(record.EFP) || 0;
      const rowErrors = [];

      if (!tecnologia) {
        rowErrors.push({ type: 'missing', msg: 'Tecnología' });
      } else {
        const tecSoportada = this.valores.some(
          v => v.Tecnologia.toLowerCase() === tecnologia.toLowerCase()
        );
        if (!tecSoportada) {
          rowErrors.push({ type: 'unsupported', msg: `Tecnología "${tecnologia}" no soportada` });
        }
      }

      if (!complejidad) {
        rowErrors.push({ type: 'missing', msg: 'Complejidad' });
      } else {
        const compSoportada = this.valores.some(
          v => v.ComplejidadComponente.toLowerCase() === complejidad.toLowerCase()
        );
        if (!compSoportada) {
          rowErrors.push({ type: 'unsupported', msg: `Complejidad "${complejidad}" no soportada` });
        }
      }

      let metodologia = '';
      if (!referencia) {
        rowErrors.push({ type: 'missing', msg: 'Referencia' });
      } else {
        const refMatch = this.referenciasMetodologia.find(
          r => r.Referencia === referencia
        );
        if (!refMatch || !refMatch.Metodologia) {
          rowErrors.push({ type: 'unsupported', msg: `Referencia "${referencia}" no encontrada` });
        } else {
          metodologia = refMatch.Metodologia;
        }
      }

      let pv = '';
      let valorMatch = null;

      if (tecnologia && metodologia && complejidad && rowErrors.length === 0) {
        valorMatch = this.valores.find(v => {
          return (
            v.Tecnologia.toLowerCase() === tecnologia.toLowerCase() &&
            v.Metodologia.toLowerCase() === metodologia.toLowerCase() &&
            v.ComplejidadComponente.toLowerCase() === complejidad.toLowerCase()
          );
        });

        if (!valorMatch) {
          rowErrors.push({ type: 'unsupported', msg: `Combinación no soportada: Tecnología="${tecnologia}", Metodología="${metodologia}", Complejidad="${complejidad}"` });
        } else if (!valorMatch.Factor) {
          rowErrors.push({ type: 'missing', msg: 'Factor de valor (valor vacío)' });
        } else {
          let factorString = String(valorMatch.Factor).trim();
          if (factorString.startsWith('.')) factorString = '0' + factorString;
          const factor = parseFloat(factorString);
          if (!isNaN(factor)) {
            pv = (factor * pf).toFixed(2);
          } else {
            rowErrors.push({ type: 'missing', msg: 'PV (no se pudo calcular)' });
          }
        }
      }

      if (rowErrors.length > 0) {
        errors.push({
          index: index + 1,
          tarea: tarea || '(sin código)',
          missing: rowErrors.filter(e => e.type === 'missing').map(e => e.msg),
          unsupported: rowErrors.filter(e => e.type === 'unsupported').map(e => e.msg)
        });
        return null;
      }

      return { tarea, descripcion, tecnologia, complejidad, pf, metodologia, pv };
    }).filter(item => item !== null);

    if (errors.length > 0) {
      const missingMap = {};
      const unsupportedMap = {};

      errors.forEach(err => {
        err.missing.forEach(msg => {
          missingMap[msg] = (missingMap[msg] || 0) + 1;
        });
        err.unsupported.forEach(msg => {
          const match = msg.match(/^(\S+)\s+"(.+?)"/);
          if (match) {
            if (!unsupportedMap[match[1]]) unsupportedMap[match[1]] = new Set();
            unsupportedMap[match[1]].add(match[2]);
          } else {
            if (!unsupportedMap[msg]) unsupportedMap[msg] = new Set();
          }
        });
      });

      const summaryParts = [];
      for (const [field, count] of Object.entries(missingMap)) {
        summaryParts.push(`${count} sin ${field}`);
      }
      for (const [field, values] of Object.entries(unsupportedMap)) {
        if (values.size > 0) {
          const uniqueVals = [...values].slice(0, 5).map(v => `"${v}"`).join(', ');
          const extra = values.size > 5 ? ` y ${values.size - 5} más` : '';
          summaryParts.push(`${field} no soportada: ${uniqueVals}${extra}`);
        } else {
          summaryParts.push(field);
        }
      }

      const statusMsg = `Error en ${errors.length} registro(s): ${summaryParts.join(' | ')}`;
      this.notyf.error(`Error: ${errors.length} registro(s) con datos erróneos. No se cargará ningún dato.`);
      this.showStatusRow(statusMsg);
      return false;
    }

    this.tableManager.emptyTableBody();
    this.tableManager.resetSortFilter(1);

    processedData.forEach(item => {
      const pfDisplay = item.pf.toString().replace('.', ',');
      const pvDisplay = item.pv !== '' ? item.pv.toString().replace('.', ',') : '';
      const row = componentTemplate.ConsultarowTemplate.stringFormat({
        tarea: item.tarea,
        descripcion: item.descripcion,
        tecnologia: item.tecnologia,
        complejidad: item.complejidad,
        pf: pfDisplay,
        metodologia: item.metodologia,
        pv: pvDisplay
      });

      const template = document.createElement('template');
      template.innerHTML = row;
      this.tableBodyCalculadoraPuntosValor.appendChild(template.content.cloneNode(true));
    });

    this.tableManager.updateStatusRowVisibility();
    this.tableManager.updateSelectRowCallback(this._registerRowClickEvent.bind(this));
    this.tableManager.setToolTip();
    this.CalculadoraPuntosValor.scrollTop = 0;
    return true;
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.tableManager = new TableManager(this.tableCalculadoraPuntosValor);
    this.btnImportExcel.addEventListener("click", this._btnImportarExcelHundler.bind(this));
    this.fileInputImport.addEventListener("change", this._eventFileInputChange.bind(this));
    document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));
    this.addEventListener('search-filter-keyup', this._receiveSearchFilterEvent.bind(this));
    tippy(this.btnImportExcel, {
        flip: true,
        theme: 'custom-tooltip',
        content: 'Seleccionar informe de Quanter',
        placement: 'auto',
        trigger: 'mouseenter',
        maxWidth: '650px',
    });
  }
}

customElements.define("calculadora-puntos-valor-component", CalculadoraPuntosValor);