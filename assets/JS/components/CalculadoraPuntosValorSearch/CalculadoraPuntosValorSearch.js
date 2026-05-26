import * as defaultTemplate from "../DefaultTemplate.js";
import * as componentTemplate from "./CalculadoraPuntosValorSearchTemplate.js";
import { HTMLElementBase } from "../HTMLElementBase.js";
import { NotyfService } from '../notyfService.js';
import { log } from "../Logger.js";

export class CalculadoraPuntosValorSearch extends HTMLElementBase {

  // #region Class variables:

  _valores = [];
  data_loaded = false;
  factor_actual = null;

  /** @type {NotyfService} */
  notyf = new NotyfService();

  // #region Getters and setters for attributes:
  get selectTecnologia() {
    return this.shadowRoot.querySelector('#selectTecnologia').assignedElements()[0];
  }

  get selectMetodologia() {
    return this.shadowRoot.querySelector('#selectMetodologia').assignedElements()[0];
  }

  get selectComplejidad() {
    return this.shadowRoot.querySelector('#selectComplejidad').assignedElements()[0];
  }

  get inputPuntosFuncion() {
    return this.shadowRoot.getElementById('inputPuntosFuncion');
  }

  get inputPuntosValor() {
    return this.shadowRoot.getElementById('inputPuntosValor');
  }

  get btnLimpiar() {
    return this.shadowRoot.getElementById('clearSearchBtn');
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.loadTemplate();
    this.selectTecnologia.changeSelectMode(true)
    this.selectMetodologia.changeSelectMode(true)
    this.selectComplejidad.changeSelectMode(true)
  }

  // #region Event Handlers:
  _calculatePuntosValor() {
    const tec = this.selectTecnologia.getValue();
    const met = this.selectMetodologia.getValue();
    const comp = this.selectComplejidad.getValue();
    const puntosFunc = parseFloat((this.inputPuntosFuncion.value || "").replace(',', '.'));

    if (!this.checkSelectedAll()) {
        this.inputPuntosValor.value = "";
        return;
    }

    const match = this._valores.find(v => 
        v.Tecnologia === tec && 
        v.Metodologia === met && 
        v.ComplejidadComponente === comp
    );

    if (match && match.Factor) {
        let factorString = String(match.Factor).trim();
        if (factorString.startsWith('.')) {
            factorString = '0' + factorString;
        }
        const factor = parseFloat(factorString); 
        this.factor_actual = factor;
        if (!this.inputPuntosFuncion.value || this.inputPuntosFuncion.value.trim() === "") {
            this.inputPuntosValor.value = "";
            return;
        }
        const result = puntosFunc * factor;
        this.inputPuntosValor.value = isNaN(result) ? "" : result.toFixed(2).replace('.', ',');
    } else {
        this.inputPuntosValor.value = "Factor no encontrado";
    }
  }

  _onSelectInput(e) {
    const input = e.target;

    input.value = input.value.replace(/[^0-9,]/g, '');

    const partes = input.value.split(',');
    if (partes.length > 2) {
        input.value = partes[0] + ',' + partes[1];
    }

    const match = input.value.match(/^(\d{0,2})(,?)(\d{0,2})/);
    if (match) {
        input.value = match[1] + match[2] + match[3];
    }

    if (!input.value) {
      this.inputPuntosValor.value = "";
      return;
    }

    let currentValStr = input.value.replace(',', '.');
    let currentVal = parseFloat(currentValStr);

    if (!this.checkSelectedAll()) {
      this.inputPuntosValor.value = "";
      return;
    }

    if (this.factor_actual !== null) {
      if (isNaN(currentVal)) {
        this.inputPuntosValor.value = "";
        return;
      }
      const result = currentVal * this.factor_actual;
      this.inputPuntosValor.value = isNaN(result) ? "" : result.toFixed(2).replace('.', ',');
    } else {
      this.inputPuntosValor.value = ""; 
    }
  }

  _onBtnLimpiarClick() {
    this.selectTecnologia.setByName("Seleccione una opción");
    this.selectMetodologia.setByName("Seleccione una opción");
    this.selectComplejidad.setByName("Seleccione una opción");
    this.inputPuntosFuncion.value = "";
    this.inputPuntosValor.value = "";
    this.factor_actual = null;
  }

  // #region Class Methods:
  setDatas(valores) {
    this._valores = valores;
    this.data_loaded = true;
    this.selectTecnologia.changeSelectMode(false)
    this.selectMetodologia.changeSelectMode(false)
    this.selectComplejidad.changeSelectMode(false)
    this.inputPuntosFuncion.disabled = false;
    this.btnLimpiar.disabled = false;
    this.loadDataInputs();
  }

  loadDataInputs() {
    if (!this._valores || this._valores.length === 0) return;

    const tecnologias = [...new Set(this._valores.map(v => v.Tecnologia))].sort();
    const metodologias = [...new Set(this._valores.map(v => v.Metodologia))].sort();
    const complejidades = [...new Set(this._valores.map(v => v.ComplejidadComponente))].sort();
    this.populateSelect(this.selectTecnologia, tecnologias);
    this.populateSelect(this.selectMetodologia, metodologias);
    this.populateSelect(this.selectComplejidad, complejidades);
  }

  populateSelect(selectElement, options) {
    const values = [
      { SEL_COD: "", SEL_NOMBRE: "Seleccione una opción" },
      ...options.map((x) => ({
        SEL_COD: x,
        SEL_NOMBRE: x
      })),
    ];

    selectElement.setAttribute("default", "");
    selectElement.setValuesPages(values);
  }

  checkSelectedAll() {
    const tec = this.selectTecnologia.getValue();
    const met = this.selectMetodologia.getValue();
    const comp = this.selectComplejidad.getValue();
    return tec && met && comp;
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.selectTecnologia.addEventListener("cambioVista", this._calculatePuntosValor.bind(this));
    this.selectMetodologia.addEventListener("cambioVista", this._calculatePuntosValor.bind(this));
    this.selectComplejidad.addEventListener("cambioVista", this._calculatePuntosValor.bind(this));
    this.inputPuntosFuncion.addEventListener("input", this._onSelectInput.bind(this));
    this.btnLimpiar.addEventListener("click", this._onBtnLimpiarClick.bind(this));
  }
}

customElements.define("calculadora-puntos-valor-search", CalculadoraPuntosValorSearch);