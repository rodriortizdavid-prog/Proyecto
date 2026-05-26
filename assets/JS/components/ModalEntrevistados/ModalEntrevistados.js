import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./ModalEntrevistadosTemplate.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { log } from "../Logger.js?v=20260220_1";

export class ModalEntrevistados extends HTMLElementBase {

  // #region Class variables:
  isEdit = false;
  editData = {};

  // #region Getters and setters for attributes:

  get $modal ()  {
    return this.shadowRoot.getElementById("modalOverlay");
  }

  get $btnCloseModal () {
    return this.shadowRoot.getElementById("close-modal-btn");
  }

  get $personaEntrevistadaTextArea() {
    return this.shadowRoot.querySelector('slot[name="personaEntrevistada"]').assignedElements()[0];
  }

  get $tecnologiaTextArea() {
    return this.shadowRoot.querySelector('slot[name="tecnologia"]').assignedElements()[0];
  }

  get $personaEntrevistadoresTextArea() {
    return this.shadowRoot.querySelector('slot[name="personaEntrevistadores"]').assignedElements()[0];
  }

  get $comentariosTextArea() {
    return this.shadowRoot.querySelector('slot[name="comentarios"]').assignedElements()[0];
  }

  get $fechaPicker() {
    return this.shadowRoot.querySelector('slot[name="fecha"]').assignedElements()[0];
  }

  get $localidadTextArea() {
    return this.shadowRoot.querySelector('slot[name="localidad"]').assignedElements()[0];
  }

  get $btnGuardar() {
    return this.shadowRoot.getElementById("guardar-btn");
  }

  get $spinnerIcon() {
    return this.shadowRoot.querySelector(".spinnerIcon");
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
    }

  // #region Event Handlers:
  _hideModalEventHandler() {
    this.closeModal();
  }

  _inputChangeEventHandler() {
    if (this.isEdit) {
      if (this.$personaEntrevistadaTextArea.getValue() !== this.editData.personaEntrevistada ||
          this.$tecnologiaTextArea.getValue() !== this.editData.tecnologia ||
          this.$personaEntrevistadoresTextArea.getValue() !== this.editData.personaEntrevistadores ||
          this.$comentariosTextArea.getValue() !== this.editData.comentarios ||
          this.$fechaPicker.getValue() !== this.editData.fecha ||
          this.$localidadTextArea.getValue() !== this.editData.localidad) {
        this.$btnGuardar.disabled = false;
      } else {
        this.$btnGuardar.disabled = true;
      }
    } else {
      if (this.$personaEntrevistadaTextArea.getValue() !== "" &&
          this.$tecnologiaTextArea.getValue() !== "" &&
          this.$personaEntrevistadoresTextArea.getValue() !== "" &&
          this.$comentariosTextArea.getValue() !== "" &&
          this.$fechaPicker.getValue() !== "" &&
          this.$localidadTextArea.getValue() !== "") {
        this.$btnGuardar.disabled = false;
      } else {
        this.$btnGuardar.disabled = true;
      }
    }
  }

  _guardarEventHandler() {
  const formData = {
    personaEntrevistada: this.$personaEntrevistadaTextArea.getValue(),
    tecnologia: this.$tecnologiaTextArea.getValue(),
    personaEntrevistadores: this.$personaEntrevistadoresTextArea.getValue(),
    comentarios: this.$comentariosTextArea.getValue(),
    fecha: moment(this.$fechaPicker.getValue(), 'DD/MM/YYYY').format('YYYY-MM-DD'),
    localidad: this.$localidadTextArea.getValue(),
    isEdit: this.isEdit
  };

  if (this.isEdit) {
    formData.id = this.editData.id;
  }

  const customEvent = new CustomEvent('modal-entrevistado-save', {
    detail: formData,
    bubbles: true
  });

  this.dispatchEvent(customEvent);
  this.$spinnerIcon.classList.remove("d-none");
  this.$btnGuardar.disabled = true;
}


  // #region Class Methods:
  openModal(id=null, personaEntrevistada="", tecnologia="",
   personaEntrevistadores="", comentarios="", fecha="", localidad="") {
    if (id) {
      this.isEdit = true;
      this.editData = { id, personaEntrevistada, tecnologia, personaEntrevistadores, comentarios, fecha, localidad };
    }

    personaEntrevistada != "" ? this.$personaEntrevistadaTextArea.setValue(personaEntrevistada) : this.$personaEntrevistadaTextArea.setValue("");
    tecnologia != "" ? this.$tecnologiaTextArea.setValue(tecnologia) : this.$tecnologiaTextArea.setValue("");
    personaEntrevistadores != "" ? this.$personaEntrevistadoresTextArea.setValue(personaEntrevistadores) : this.$personaEntrevistadoresTextArea.setValue("");
    comentarios != "" ? this.$comentariosTextArea.setValue(comentarios) : this.$comentariosTextArea.setValue("");
    fecha != "" ? this.$fechaPicker.setValue(fecha) : this.$fechaPicker.setValue(moment().format("DD/MM/YYYY"));
    localidad != "" ? this.$localidadTextArea.setValue(localidad) : this.$localidadTextArea.setValue("");
    this.$modal.style.display = "flex";
    this.$btnGuardar.disabled = true;
  }

  closeModal() {
    this.$modal.style.display = "none";
    this.$btnGuardar.disabled = true;
    this.isEdit = false;
    this.$personaEntrevistadaTextArea.setValue("");
    this.$tecnologiaTextArea.setValue("");
    this.$personaEntrevistadoresTextArea.setValue("");
    this.$comentariosTextArea.setValue("");
    this.$fechaPicker.setValue(moment().format("DD/MM/YYYY"));
    this.$localidadTextArea.setValue("");
    this.$spinnerIcon.classList.add("d-none");
  }

  loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;
    this.$btnCloseModal.addEventListener("click", this._hideModalEventHandler.bind(this));
    this.$btnGuardar.addEventListener("click", this._guardarEventHandler.bind(this));
    this.addEventListener("text-area-component-keyup", this._inputChangeEventHandler.bind(this));
    this.addEventListener("date-picker-input", this._inputChangeEventHandler.bind(this));
  }
}

customElements.define("modal-entrevistados-component", ModalEntrevistados);