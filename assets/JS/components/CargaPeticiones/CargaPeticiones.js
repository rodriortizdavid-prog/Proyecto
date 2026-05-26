import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./CargaPeticionesTemplate.js?v=20260220_1";
import { CargaPeticionesData } from "./CargaPeticionesData.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";

import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

import { log } from "../Logger.js?v=20260220_1";

export class CargaPeticiones extends HTMLElementBase {

  // #region Class variables:
  dataManager = new CargaPeticionesData();

  // #region Getters and setters for attributes:
  get data() {
    return JSON.parse(this._data);
  }

  set data(v) {
    this._data = JSON.stringify(v);
  }

  get excelData() {
    return this._excelData;
  }

  set excelData(v) {
    this._excelData = v;
  }

  get type() {
    return this.dataset.type;
  }

  get $textUpdateTime() {
    return this.shadowRoot.querySelector("#lastUpdate");
  }

  get $buttonUploadData() {
    return this.shadowRoot.querySelector(".btn-upload-data");
  }

  get $inputFile() {
    return this.shadowRoot.querySelector("#fileInput");
  }

  get $fileArea() {
    return this.shadowRoot.querySelector("#fileArea");
  }

  get $fileInfo() {
    return this.shadowRoot.querySelector("#fileInfo");
  }

  get $fileIcon() {
    return this.shadowRoot.querySelector("#fileIcon");
  }

  get $fileName() {
    return this.shadowRoot.querySelector("#fileName");
  }

  get $fileSize() {
    return this.shadowRoot.querySelector("#fileSize");
  }

  get $buttonCancel() {
    return this.shadowRoot.querySelector("#cancelBtn");
  }

  get $spinnerIcon() {
    return this.shadowRoot.querySelector(".spinnerIcon");
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
    this.setUltimaHoraGadget();
  }

  // #region Event Handlers:
  // Cuando carga un fichero en el input mira si es un fichero Excel y Muestra la información del fichero
  async _eventFileInputChange(event) {    
    event.stopPropagation();
    const file = event.target.files[0];
    if (!file) return;
    const isExcelByExt = /\.(xls|xlsx)$/i.test(file.name);    
    if (file && isExcelByExt) {
      this.$fileIcon.textContent = "📑";
      this.$fileName.textContent = file.name;
      this.$fileSize.textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
      this.$fileArea.style.display = "none";
      this.$fileInfo.classList.add("active");
      try {
        const records = await this.parseExcel(file);
        this.excelData = records;
        //log(this.excelData);
        this.$buttonUploadData.disabled = false;
      } catch (error) {
        this.notyf.error(`Error al leer el archivo Excel: ${error.message}`);
        this.$inputFile.value = "";
        this.$fileInfo.classList.remove("active");
        this.$fileArea.style.display = "block";
        return;
      }
    }else {
      this.notyf.error("El archivo seleccionado no es un archivo Excel válido. Por favor, seleccione un archivo con extensión .xls o .xlsx.");
      this.$inputFile.value = "";
    }
  }

  // Cuando se pulsa el botón de cancelar, limpia el input y volver a mostrar el área de carga
  _eventButtonCancelClick(event) {
    event.stopPropagation();
    this.$inputFile.value = "";
    this.$fileInfo.classList.remove("active");
    this.$fileArea.style.display = "block";
    this.$buttonUploadData.disabled = true;
    this.$fileIcon.textContent = "";
    this.$fileName.textContent = "";
    this.$fileSize.textContent = "";
  }

  // Cuando se pulsa el botón de subir datos, sube los datos al servidor y muestra un mensaje de éxito o error
  async _eventButtonUploadDataClick(event) {
    event.stopPropagation();
    this.$buttonUploadData.disabled = true;
    this.$buttonCancel.disabled = true;
    this.$spinnerIcon.classList.remove("d-none");
    const result = await this.dataManager.cargaPeticionesEnLotes(this.excelData, 6);
    if (result.every(item => item.code == 200)) {
      this.notyf.success("Datos cargados correctamente.");
      this.$inputFile.value = "";
      this.$fileInfo.classList.remove("active");
      this.$fileArea.style.display = "block";
      this.setUltimaHoraGadget();
    } else if (result.some(item => item.code == 500)) {
      const errorMessages = result
        .filter(item => item.code == 500)
        .map(item => item.data)
        .join(", ");
      const successCount = result.filter(item => item.code == 200).length;
      const failureCount = result.filter(item => item.code == 500).length;
      this.notyf.error(`Error al subir los datos: ${successCount} registros exitosos, ${failureCount} registros fallidos. Errores: ${errorMessages}`);
      this.$buttonUploadData.disabled = false;
    }
    this.$buttonCancel.disabled = false;
    this.$spinnerIcon.classList.add("d-none");
  }

  // #region Class Methods:

  addDragAndDropListeners() {
    this.$fileArea.addEventListener("click", (e) => {
      if (!this.$inputFile.disabled) {
        this.$inputFile.click();
      }
    });

    this.$fileArea.addEventListener("dragenter", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!this.$inputFile.disabled) {
        this.$fileArea.classList.add("drag-over");
      }
    });

    this.$fileArea.addEventListener("dragleave", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!this.$fileArea.contains(e.relatedTarget)) {
        this.$fileArea.classList.remove("drag-over");
      }
    });

    this.$fileArea.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.$fileArea.classList.remove("drag-over");
      
      if (this.$inputFile.disabled) return;
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        const isExcelByExt = /\.(xls|xlsx)$/i.test(file.name);
        
        if (!isExcelByExt) {
          this.notyf.error("Por favor, arrastra solo archivos Excel (.xls o .xlsx)");
          return;
        }
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        this.$inputFile.files = dataTransfer.files;
        
        const changeEvent = new Event('change', { bubbles: true });
        this.$inputFile.dispatchEvent(changeEvent);
      }
    });

    this.$fileInfo.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    document.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "none";
    });
    
    document.addEventListener("drop", (e) => {
      e.preventDefault();
    });
    
    this.$fileArea.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "copy";
      if (!this.$inputFile.disabled) {
        this.$fileArea.classList.add("drag-over");
      }
    });
  }

  async getUltimaHoraGadget() {
    const json = await this.dataManager.cargaUltimaHoraGadget();
    //log(json);
    this.data = json.data;
  }

  // Método para establecer la última hora del gadget
  async setUltimaHoraGadget() {
    this.$inputFile.disabled = true;
    await this.getUltimaHoraGadget();
    if (this.data.FECHA_ULTIMA != null) {
      const dateString = this.data.FECHA_ULTIMA.date;
      const formattedDate = dateString.substring(0, 19);
      this.$textUpdateTime.textContent = formattedDate;
    }else {
      this.$textUpdateTime.textContent = "No hay datos cargados";
    }
    this.$inputFile.disabled = false;
  }

  // Método para parsear el archivo Excel y extraer los datos necesarios
  async parseExcel(file) {
    const workbook = new ExcelJS.Workbook();
    if (typeof file === 'string') {
      await workbook.xlsx.readFile(file);
    } else {
      const buf = file.arrayBuffer ? await file.arrayBuffer() : file;
      await workbook.xlsx.load(buf);
    }
    const sheet = workbook.worksheets[0];

    const colIndexByName = {};    
    sheet.getRow(1).eachCell({ includeEmpty: true },(cell, colIdx) => {
      
      const raw = String(cell.value || '');
      const noAccent = raw
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const name = noAccent.trim().toUpperCase();
      colIndexByName[name] = colIdx;
    });    
    ['CODIGO', 'TIPO PETICION', 'NO FACTURAR'].forEach(col => {
      if (!(col in colIndexByName)) {
        throw new Error(`Excel flta columna obligatoria: ${col}`);
      }
    });

    const idxEstado  = colIndexByName['ESTADO'];
    const idxTitulo  = colIndexByName['TITULO'];

    const now = new Date();
    const pad = n => n.toString().padStart(2, '0');
    const fechaCarga = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ` +
                      `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    const data = [];
    sheet.eachRow((row, rn) => {
      if (rn === 1) return;

      const rawCodigo = String(row.getCell(colIndexByName['CODIGO']).value || '');
      if (!rawCodigo) return;

      const tipoPet = row.getCell(colIndexByName['TIPO PETICION']).value;
      const indNo   = row.getCell(colIndexByName['NO FACTURAR']).value;

      const record = {
        CODIGO: rawCodigo.slice(0, 12),
        VERSION: rawCodigo.slice(13),
        TIPO_ACTIVIDAD: tipoPet || '',
        IND_NO_FACTURAR: Number(indNo) || 0,
        ESTADO_ACTUAL: idxEstado  ? (row.getCell(idxEstado).value  || '') : '',
        TITULO: idxTitulo  ? (row.getCell(idxTitulo).value  || '') : '',
        FECHA_CARGA: fechaCarga
      };

      data.push(record);
    });
    return data;
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
    `;
    this.$inputFile.addEventListener("change", this._eventFileInputChange.bind(this));
    this.$buttonCancel.addEventListener("click", this._eventButtonCancelClick.bind(this));
    this.$buttonUploadData.addEventListener("click", this._eventButtonUploadDataClick.bind(this));

            this.notyf = new NotyfService();

    this.addDragAndDropListeners();
  }
}

customElements.define("carga-peticiones-component", CargaPeticiones);