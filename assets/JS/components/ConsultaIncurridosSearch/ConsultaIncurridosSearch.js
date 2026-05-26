import * as defaultTemplate from "../DefaultTemplate.js?v=20260220_1";
import * as componentTemplate from "./ConsultaIncurridosSearchTemplate.js?v=20260220_1";
import { HTMLElementBase } from "../HTMLElementBase.js?v=20260220_1";
import { NotyfService } from '../notyfService.js?v=20260220_1';
import { log } from "../Logger.js?v=20260220_1";
import { RegistroIncurridosModal } from '../RegistroIncurridos-Modal/registroIncurridosModal.js?v=20260220_1';
export class ConsultaIncurridosSearch extends HTMLElementBase {
  // #region Class variables:

  _personas = [];
  _peticiones = [];
  _celulas = [];
  _savedSearchesData = [];
  tareasConsultaGS = [];
  data_loaded = false;

  /** @type {NotyfService} */
  notyf = new NotyfService();

  //Para cada pagina solo gurada y carga las busquedas que tienen definimos aqui.
  static FILTER_FIELDS = {
    personas: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'verificarIncurridos', 'consultaAlma'],
        getText: (ctx) => ctx.PersonaTextArea?.getValue() || '',
        setText: (ctx, val) => ctx.PersonaTextArea?.setValue(val || ''),
        getSelected: (ctx) => ctx.DataPickerPersona?._selectedItems || [],
        setSelected: (ctx, val) => { if (ctx.DataPickerPersona) ctx.DataPickerPersona._selectedItems = [...(val || [])]; }
    },
    celulas: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'consultaAlma'],
        getText: (ctx) => ctx.CelulasTextArea?.getValue() || '',
        setText: (ctx, val) => ctx.CelulasTextArea?.setValue(val || ''),
        getSelected: (ctx) => ctx.DataPickerCelula?._selectedItems || [],
        setSelected: (ctx, val) => { if (ctx.DataPickerCelula) ctx.DataPickerCelula._selectedItems = [...(val || [])]; }
    },
    peticiones: {
        pageTypes: ['consultaAlma'],
        getText: (ctx) => ctx.PeticionesTextArea?.getValue() || '',
        setText: (ctx, val) => ctx.PeticionesTextArea?.setValue(val || ''),
        getSelected: (ctx) => ctx.DataPickerPeticion?._selectedItems || [],
        setSelected: (ctx, val) => { if (ctx.DataPickerPeticion) ctx.DataPickerPeticion._selectedItems = [...(val || [])]; }
    },
    tareas: {
        pageTypes: ['consultaGS'],
        getText: (ctx) => ctx.TareasTextArea?.getValue() || '',
        setText: (ctx, val) => ctx.TareasTextArea?.setValue(val || ''),
        getSelected: (ctx) => ctx.modalConsultaGS?._selectedItems || [],
        setSelected: (ctx, val) => { if (ctx.modalConsultaGS) ctx.modalConsultaGS._selectedItems = [...(val || [])]; }
    },
    fechaDesde: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'verificarIncurridos', 'consultaAlma'],
        get: (ctx) => ctx.DatePickerMultiple?.getFromValue() || '',
        set: (ctx, val) => { if (val && ctx.DatePickerMultiple?.setFromValue) ctx.DatePickerMultiple.setFromValue(val); }
    },
    fechaHasta: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'verificarIncurridos', 'consultaAlma'],
        get: (ctx) => ctx.DatePickerMultiple?.getToValue() || '',
        set: (ctx, val) => { if (val && ctx.DatePickerMultiple?.setToValue) ctx.DatePickerMultiple.setToValue(val); }
    },
    tipoHora: {
        pageTypes: ['consultaGS', 'consultaAlma'],
        get: (ctx) => ctx.tipoDeHoraSelect?.value || '',
        set: (ctx, val) => { if (ctx.tipoDeHoraSelect) ctx.tipoDeHoraSelect.value = val || ''; }
    },
    tipoConsulta: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'verificarIncurridos', 'consultaAlma'],
        get: (ctx) => ctx.tipoConsultaCheckbox?.checked || false,
        set: (ctx, val) => { if (ctx.tipoConsultaCheckbox) ctx.tipoConsultaCheckbox.checked = !!val; }
    },
    origenConsulta: {
        pageTypes: ['consultaGS', 'incumplimientoIncurridos', 'consultaAlma'],
        get: (ctx) => ctx.origenConsultaSelect?.getValue() || 'GS',
        set: (ctx, val) => { if (ctx.origenConsultaSelect) ctx.origenConsultaSelect.setValue(val || 'GS'); }
    }
  }

  // #region Getters and setters for attributes:
  get tipoDeHoraSelect() {
    return this.shadowRoot.getElementById("tipoHoraSelect");
  }

  get searchPersonasBtn() {
    return this.shadowRoot.getElementById("searchPersonasBtn");
  }

  get searchPeticionesBtn() {
    return this.shadowRoot.getElementById("searchPeticionesBtn");
  }

  get searchCelulasBtn() {
    return this.shadowRoot.getElementById("searchCelulasBtn");
  }

  get searchTareasBtn() {
    return this.shadowRoot.getElementById("searchTareasBtn");
  }

  get clearPersonasBtn() {
    return this.shadowRoot.getElementById("clearPersonasBtn");
  }

  get clearPeticionesBtn() {
    return this.shadowRoot.getElementById("clearPeticionesBtn");
  }

  get clearCelulasBtn() {
    return this.shadowRoot.getElementById("clearCelulasBtn");
  }

  get clearTareasBtn() {
    return this.shadowRoot.getElementById("clearTareasBtn");
  }

  get clearFechasBtn() {
    return this.shadowRoot.getElementById("clearFechasBtn");
  }

  get clearSearchBtn() {
    return this.shadowRoot.getElementById("clearSearchBtn");
  }

  get applySearchBtn() {
    return this.shadowRoot.getElementById("applySearchBtn");
  }

  get PersonaTextArea() {
    return this.shadowRoot.querySelector('slot[name="Persona"]').assignedElements()[0];
  }

  get PeticionesTextArea() {
    return this.shadowRoot.querySelector('slot[name="Peticiones"]').assignedElements()[0];
  }

  get CelulasTextArea() {
    return this.shadowRoot.querySelector('slot[name="Celulas"]').assignedElements()[0];
  }

  get TareasTextArea() {
    // Valida que el slot exista antes de acceder a sus elementos asignados.
    const tareasSlot = this.shadowRoot ?.querySelector('slot[name="Tareas"]');
    if (!(tareasSlot instanceof HTMLSlotElement)) return null;

    const [tareasElement] = tareasSlot.assignedElements({
        flatten: true
    });
    return /** @type {TextArea | null} */ (tareasElement ?? null);
  }

  get DatePickerMultiple() {
    return this.shadowRoot.querySelector('slot[name="datePickerMultipleComponent"]').assignedElements()[0];
  }

  get DataPickerPersona() {
    return this.shadowRoot.querySelector('slot[name="dataPickerPersonaComponent"]').assignedElements()[0];
  }

  get DataPickerPeticion() {
    return this.shadowRoot.querySelector('slot[name="dataPickerPeticionComponent"]').assignedElements()[0];
  }

  get DataPickerCelula() {
    return this.shadowRoot.querySelector('slot[name="dataPickerCelulaComponent"]').assignedElements()[0];
  }

  /** @type {RegistroIncurridosModal} */
  get modalConsultaGS() {
      return this.shadowRoot.querySelector('slot[name="ModalSlot"]').assignedElements()[0];
  }

  get $spinnerIconClear() {
    return this.shadowRoot.querySelector("#clearSearchBtn .spinnerIcon");
  }
  
  get $spinnerIconApply() {
    return this.shadowRoot.querySelector("#applySearchBtn .spinnerIcon");
  }

  get spinnerIconSave() {
    return this.shadowRoot.querySelector("#saveSearchBtn .spinnerIcon");
  }

  get peticionesItem() {
    return this.shadowRoot.getElementById("peticionesItem");
  }

  get celulasItem() {
    return this.shadowRoot.getElementById("celulasItem");
  }

  get tipoHoraItem() {
    return this.shadowRoot.getElementById("tipoHoraItem");
  }

  get tipoConsultaCheckbox() {
    return this.shadowRoot.getElementById("tipoConsultaCheckbox");
  }

  get tareasItem() {
    return this.shadowRoot.getElementById("tareasItem");
  }

  get origenConsultaSelect() {
    const selectSlot = this.shadowRoot ?.querySelector('slot[name="selectComponent"]');
    if (!(selectSlot instanceof HTMLSlotElement)) return null;

    const [selectElement] = selectSlot.assignedElements({
        flatten: true
    });
    return /** @type {HTMLSelectElement | null} */ (selectElement ?? null);
  }


  get tipoConsultaItems() {
    return this.shadowRoot.getElementById("tipoConsultaItem");
  }

  get origenConsultaItems() {
    return this.shadowRoot.getElementById("origenConsultaItem");
  }

  get savedSearchesItem() {
      return this.shadowRoot.getElementById("savedSearchesItem");
  }

  get savedSearchSelect() {
      const selectSlot = this.shadowRoot.querySelector('slot[name="savedSearchSelect"]');
      if (!(selectSlot instanceof HTMLSlotElement)) return null;
      const [selectElement] = selectSlot.assignedElements({ flatten: true });
      return selectElement ?? null;
  }

  get saveSearchBtn() {
      return this.shadowRoot.getElementById("saveSearchBtn");
  }

  get deleteSearchBtn() {
      return this.shadowRoot.getElementById("deleteSearchBtn");
  }

  get type(){
    return this.dataset.type;
  }

  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.loadTemplate();
  }

  // #region Event Handlers:
  _searchPersonasBtnClickHandler(e) {
   
    
    if (this.data_loaded) {      
      this.searchPersonasBtn.disabled = true;
      requestAnimationFrame(() => {
        this.DataPickerPersona.openModal(this._personas);

        setTimeout(() => {
          this.searchPersonasBtn.disabled = false;
        }, 100);
      });
    }
  }

  _searchPeticionesBtnClickHandler(e) {    
    if (this.data_loaded) {
      this.searchPeticionesBtn.disabled = true;
      requestAnimationFrame(() => {
        this.DataPickerPeticion.openModal(this._peticiones);
        setTimeout(() => {
          this.searchPeticionesBtn.disabled = false;
        }, 100);
      });
    }
  }

  _searchCelulasBtnClickHandler(e) {
    if (this.data_loaded) {
      this.searchCelulasBtn.disabled = true;
      requestAnimationFrame(() => {
        this.DataPickerCelula.openModal(this._celulas);
        setTimeout(() => {
          this.searchCelulasBtn.disabled = false;
        }, 100);
      });
    }
  }

  _searchTareasBtnClickHandler(e) {
    if (this.data_loaded) {
      this.searchTareasBtn.disabled = true;
      requestAnimationFrame(() => {
        this.modalConsultaGS.openSearchModal();
        setTimeout(() => {
          this.searchTareasBtn.disabled = false;
        }, 100);
      });
    }
  }

  _clearPersonasBtnClickHandler(e) {
    if (this.PersonaTextArea) {
      this.PersonaTextArea.setValue("");
      this.DataPickerPersona._clearSelectionBtnClickHandler();
      this.DataPickerPersona.clearTableFilter();
      this.DataPickerPersona.resetTableOrden();
      this.DataPickerPersona.resetOrden();
      this.DataPickerPersona._selectedItems = [];
    }
  }

  _clearPeticionesBtnClickHandler(e) {
    if (this.PeticionesTextArea && this.type !== 'consultaGS' && this.type !== 'incumplimientoIncurridos') {
      this.PeticionesTextArea.setValue("");
      this.DataPickerPeticion._clearSelectionBtnClickHandler();
      this.DataPickerPeticion.clearTableFilter();
      this.DataPickerPeticion.resetTableOrden();
      this.DataPickerPeticion.resetOrden();
      this.DataPickerPeticion._selectedItems = [];
    }
  }

  _clearCelulasBtnClickHandler(e) {
    if (this.CelulasTextArea) {
      this.CelulasTextArea.setValue("");
      this.DataPickerCelula._clearSelectionBtnClickHandler();
      this.DataPickerCelula.clearTableFilter();
      this.DataPickerCelula.resetTableOrden();
      this.DataPickerCelula.resetOrden();
      this.DataPickerCelula._selectedItems = [];
    }
  }

  _clearTareasBtnClickHandler(e) {
    if(this.TareasTextArea) {
      this.TareasTextArea.setValue("");
      this.modalConsultaGS.resetOrden();
      this.modalConsultaGS._clearSelectionBtn();
      this.modalConsultaGS.closeModal();
      this.modalConsultaGS._selectedItems = [];
      this.modalConsultaGS._selectedItemsCache = []; 
    }
  }

  _clearFechasBtnClickHandler(e) {
    this.DatePickerMultiple.setFromValueOnDefaultWithOutEmit()
    this.DatePickerMultiple.setToValueOnDefaultWithOutEmit();
    this.DatePickerMultiple.fecha_invalida = false;
  }

  _clearSearchBtnClickHandler(e) {
    this.clearSearchBtn.disabled = true;
    if (this.$spinnerIconClear) this.$spinnerIconClear.classList.remove('d-none');
    this._clearPersonasBtnClickHandler();
    this.DataPickerPersona.clearAllSelections();
    this._clearPeticionesBtnClickHandler();
    if (this.type !== 'consultaGS' && this.type !== 'incumplimientoIncurridos' && this.type !== 'verificarIncurridos') {
      this.DataPickerPeticion.clearAllSelections();
    } else if (this.type === 'consultaGS') {
      // Limpiar tareas
      this._clearTareasBtnClickHandler();
    }
    
    if (this.origenConsultaSelect) {
      this.origenConsultaSelect.setValue('GS');
    }
    
    if (this.type !== 'verificarIncurridos') {
      this._clearCelulasBtnClickHandler();
      this.DataPickerCelula.clearAllSelections();
    }
    
    this._clearFechasBtnClickHandler();
    if (this.savedSearchSelect) {
      this.savedSearchSelect.setByName('Seleccione una búsqueda');
    }

    if (this.tipoDeHoraSelect) {
      this.tipoDeHoraSelect.value = "";
    }
    
    if (this.origenConsultaSelect) this.origenConsultaSelect.setValue('GS');

    // Opcional: Si necesitas ocultar el spinner después de completar la limpieza
    setTimeout(() => {
      this.clearSearchBtn.disabled = false;
      if (this.$spinnerIconClear) this.$spinnerIconClear.classList.add('d-none');
    }, 300);
  }

  _saveSearchBtnClickHandler() {
      const selectedId = this.savedSearchSelect?.getValue() || '';

      // Si hay una búsqueda seleccionada, preguntar si se quiere sobrescribir
      if (selectedId !== '') {
          const selectedItem = this._savedSearchesData.find(
              item => String(item.BUSQ_ID) === selectedId
          );
          const nombre = selectedItem?.BUSQ_NOMBRE || 'esta búsqueda';

          this.notyf.confirm(
              `¿Desea sobrescribir la búsqueda "${nombre}" con los filtros actuales?`,
              () => {
                this.setSavesDisabled(true);
                const state = this.getSearchState();
                this.dispatchEvent(new CustomEvent('guardar-busqueda', {
                    detail: { busquedaId: selectedId, nombre, filter: state },
                    bubbles: true
                }));
              }
          );
          return;
      }

      // Caso nuevo: pedir nombre
      this.notyf.promptInputText(
          'Introduce un nombre para guardar la búsqueda:',
          'Nombre de la búsqueda',
          (nombre) => {
              if (!nombre || nombre.trim() === '') return;

              this.setSavesDisabled(true);
              const trimmedName = nombre.trim();
              const exists = this._savedSearchesData.some(
                  item => item.BUSQ_NOMBRE.toLowerCase() === trimmedName.toLowerCase()
              );

              if (exists) {
                  this.notyf.warning(`Ya existe una búsqueda con el nombre "${trimmedName}".`);
                  return;
              }

              const state = this.getSearchState();
              this.dispatchEvent(new CustomEvent('guardar-busqueda', {
                  detail: { busquedaId: null, nombre: trimmedName, filter: state },
                  bubbles: true
              }));
          }
      );
  }

  _onSavedSearchChanged(e) {
      const selectedId = e.detail.data.SEL_COD ?? this.savedSearchSelect.getValue() ?? '';
      
      if (this.deleteSearchBtn) {
          this.deleteSearchBtn.disabled = (selectedId === '');
      }
      
      if (selectedId !== '') {
          const selectedItem = this._savedSearchesData.find(
              item => String(item.BUSQ_ID) === selectedId
          );
          if (selectedItem.BUSQ_FILTER_JSON) {
              try {
                  const state = typeof selectedItem.BUSQ_FILTER_JSON === 'string' 
                      ? JSON.parse(selectedItem.BUSQ_FILTER_JSON) 
                      : selectedItem.BUSQ_FILTER_JSON;
                  this.applySearchState(state);
              } catch (err) {
                  console.error('Error parsing saved search filter:', err);
                  this.notyf.error('Error al cargar la búsqueda guardada.');
              }
          }
      }
  }

  _deleteSearchBtnClickHandler() {
      const selectedId = this.savedSearchSelect.getValue();
      if (!selectedId) return;

      const selectedItem = this._savedSearchesData.find(
          item => String(item.BUSQ_ID) === selectedId
      );
      const nombre = selectedItem.BUSQ_NOMBRE || 'esta búsqueda';

      this.notyf.confirm(
          `¿Está seguro de que desea eliminar la búsqueda "${nombre}"?`,
          () => {
              this.dispatchEvent(new CustomEvent('eliminar-busqueda', {
                  detail: { busquedaId: selectedId },
                  bubbles: true
              }));
          }
      );
  }

  //#region Aplicar Textos TextArea
  _dataPickerApplyHandler(e) {
    const { selectedData, type } = e.detail;
    if (type === 'Persona') {
      if (this.PersonaTextArea) {
        const personaText = this.formatPersonasForTextArea(selectedData);
        this.PersonaTextArea.setValue(personaText);
      }
    } else if (type === 'Peticion') {
      if (this.PeticionesTextArea) {
        const peticionText = this.formatPeticionesForTextArea(selectedData);
        this.PeticionesTextArea.setValue(peticionText);
      }
    } else if (type === 'Celula') {
      if (this.CelulasTextArea) {
        const celulaText = this.formatCelulasForTextArea(selectedData);
        this.CelulasTextArea.setValue(celulaText);
      }
    } else if (type === 'consultaGS') {
      if (this.TareasTextArea) {
        const tareasText = this.formatTareasGSForTextArea(selectedData);
        this.TareasTextArea.setValue(tareasText);
      }
    }
  }

  //#region Aplicar Busqueda
  _applySearchBtnClickHandler(e) {
    if (this.DatePickerMultiple.fecha_invalida) {
      this.notyf.error('La fecha de inicio no puede ser mayor que la fecha de fin.');
      // Deshabilitar el botón de aplicar búsqueda hasta que se corrija la fecha
      return;
    }
    this.applySearchBtn.disabled = true;
    if (this.$spinnerIconApply) this.$spinnerIconApply.classList.remove('d-none');

    let codigos;

    if(this.type === 'consultaGS' || this.type === 'incumplimientoIncurridos' || this.type === 'verificarIncurridos') {
      // Coger los codigos de los recursos seleccionados en el filtro, ya que en consultaGS no se filtra por personas sino por codigos de recurso
      codigos = this.DataPickerPersona._selectedItems;
    }else {
      codigos = this.PeticionesTextArea.getValue().split(',').map(c => c.trim());
    }

    const personas = this.PersonaTextArea.getValue().split(',').map(c => c.trim());
    const celulas = this.CelulasTextArea ? this.CelulasTextArea.getValue().split(',').map(c => c.trim()) : [];
    const fechaDesde = moment(this.DatePickerMultiple.getFromValue(), "DD/MM/YYYY").format("YYYY-MM-DD");
    const fechaHasta = moment(this.DatePickerMultiple.getToValue(), "DD/MM/YYYY").format("YYYY-MM-DD");
    const tipoHora = this.tipoDeHoraSelect ? this.tipoDeHoraSelect.value : '';
    const agrupar = null;
    const tipoConsulta = this.tipoConsultaCheckbox.checked ? 1 : 0;
    const origenConsulta = this.origenConsultaSelect ? this.origenConsultaSelect.getValue() : null;

    let peticionesJira = [];
    let peticionesGadget = [];
    let peticionesOtros = [];
    let tareas = [];
        if (this.type === 'consultaGS') {
           tareas = [...new Set(
            this.TareasTextArea
              .getValue()
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean)
          )];

          const indexByLabel = new Map(
            (Array.isArray(this.tareasConsultaGS) ? this.tareasConsultaGS : [])
              .map((p) => [String(p?.label ?? '').trim(), p])
              .filter(([label]) => label !== '')
          );
    
          const buckets = {
            JIRA: peticionesJira,
            GADGET: peticionesGadget,
            OTROS: peticionesOtros
          };
    
          for (const tarea of tareas) {
            const match = indexByLabel.get(tarea);
            if (!match) continue;
    
            const bucket = buckets[match.type];
            if (bucket) bucket.push(match.peticionId);
          }
        }

        const detail = {
          codigos,
          personas,
          celulas,
          fechaDesde,
          fechaHasta,
          tipoHora,
          agrupar,
          tipoConsulta,
          origenConsulta
        };

        if (this.type === 'consultaGS') {
          detail.peticionesJira = peticionesJira;
          detail.peticionesGadget = peticionesGadget;
          detail.peticionesOtros = peticionesOtros;
        }

        if(origenConsulta === 'ALMA') {
          detail.tareasConsultaAlma = tareas;
        }

        this.dispatchEvent(new CustomEvent('aplicar-busqueda', {
          detail,
          bubbles: true,
        }));
  }

  async getTarjetasPeticionesConsultaGS() {
      if(this.type === 'consultaGS'){
        const tarjetas = await this.modalConsultaGS.getTarjetas();
        await this.modalConsultaGS.renderData(tarjetas);
        
        this.tareasConsultaGS = this.modalConsultaGS.getAllTarjetas()
    }
  }

  // #region Class Methods:
  async setDatas(peticiones, personas, celulas) {         
    this._peticiones = peticiones;
    this._personas = personas;
    this._celulas = celulas;
    this.data_loaded = true;
    if (this.searchPersonasBtn) this.searchPersonasBtn.disabled = false;
    
    if(this.type !== 'consultaGS') {
      if (this.searchPeticionesBtn) this.searchPeticionesBtn.disabled = false;
    }
    if (this.searchCelulasBtn) this.searchCelulasBtn.disabled = false;
    if (this.searchTareasBtn) this.searchTareasBtn.disabled = false;
    if (this.clearSearchBtn) this.clearSearchBtn.disabled = false;
    if (this.applySearchBtn) this.applySearchBtn.disabled = false;
    if (this.saveSearchBtn && (this.type === 'consultaGS' || this.type === 'verificarIncurridos' || this.type === 'incumplimientoIncurridos')) {
      this.saveSearchBtn.disabled = false;
    }
  }


  async setLoadPrincipalCharge() {
    if(this.type === 'incumplimientoIncurridos') {
        this.dispatchEvent(new CustomEvent('aplicar-busqueda-principal', {
            detail: true,
            bubbles: true,
          }));
    }
  }

  changeApplySearchBtnState() {
    this.applySearchBtn.disabled = false;
    if (this.$spinnerIconApply) this.$spinnerIconApply.classList.add('d-none');
  }

  setSavesDisabled(disabled) {
    if (this.saveSearchBtn) this.saveSearchBtn.disabled = disabled;
    this.spinnerIconSave.classList.toggle('d-none', !disabled);
    this.applySearchBtn.disabled = disabled;
  }

  formatPersonasForTextArea(personasData) {
    if (!personasData || personasData.length === 0) {
      return "";
    }
    const personas = personasData
    .map(persona => (persona && persona.RECUR_DESC != null) ? `${persona.RECUR_DESC}` : null)
    .filter(c => c !== null && c !== '')
    .join(', ');
    return personas;
  }

  setSavedSearchOptions(data, selectId = null) {
      this._savedSearchesData = data || [];
      if (!this.savedSearchSelect) return;

      const options = [
          { SEL_COD: "", SEL_NOMBRE: "Seleccione una búsqueda" },
          ...this._savedSearchesData.map(item => ({
              SEL_COD: String(item.BUSQ_ID),
              SEL_NOMBRE: item.BUSQ_NOMBRE
          }))
      ];
      this.savedSearchSelect.setValuesPages(options);

      // Si se especifica un id, seleccionarlo (p.ej. tras guardar)
      if (selectId !== null && selectId !== undefined && selectId !== '') {
          const item = this._savedSearchesData.find(
              i => String(i.BUSQ_ID) === String(selectId)
          );
          if (item) {
              this.savedSearchSelect.setByName(item.BUSQ_NOMBRE);
              if (this.deleteSearchBtn) this.deleteSearchBtn.disabled = false;
              return;
          }
      }

      // Por defecto: opción vacía
      this.savedSearchSelect.setByName('Seleccione una búsqueda');
      if (this.deleteSearchBtn) this.deleteSearchBtn.disabled = true;
  }

  fieldAppliesForCurrentPage(config) {
      return config.pageTypes.includes(this.type) ?? false;
  }

  //Obtiene el estado actual de todos los filtros aplicables
  getSearchState() {
      const state = {};
      const fields = ConsultaIncurridosSearch.FILTER_FIELDS;

      for (const [key, config] of Object.entries(fields)) {
          if (!this.fieldAppliesForCurrentPage(config)) continue;

          if (config.getText) {
              state[key] = config.getText(this);
              state[`${key}Selected`] = config.getSelected(this);
          } else if (config.get) {
              state[key] = config.get(this);
          }
      }
      return state;
  }

  //Aplica un estado de búsqueda guardado a los filtros
  applySearchState(state) {
      if (!state) return;
      const fields = ConsultaIncurridosSearch.FILTER_FIELDS;

      for (const [key, config] of Object.entries(fields)) {
          if (!this.fieldAppliesForCurrentPage(config)) continue;

          if (config.setText && state[key] !== undefined) {
              config.setText(this, state[key]);
          }
          if (config.setSelected && state[`${key}Selected`] !== undefined) {
              config.setSelected(this, state[`${key}Selected`]);
          }
          if (config.set && state[key] !== undefined) {
              config.set(this, state[key]);
          }
      }
  }

  formatPeticionesForTextArea(peticionesData) {
    if (!peticionesData || peticionesData.length === 0) {
      return "";
    }
    const peticiones = peticionesData
    .map(peticion => (peticion && peticion.PETICION != null) ? `${peticion.PETICION}` : null)
    .filter(c => c !== null && c !== '')
    .join(', ');
    return peticiones;
  }

  formatCelulasForTextArea(celulasData) {
    if (!celulasData || celulasData.length === 0) {
      return "";
    }
    const celulas = celulasData
    .map(celula => (celula && celula.CEL_DESC != null) ? `${celula.CEL_DESC}` : null)
    .filter(c => c !== null && c !== '')
    .join(', ');
    return celulas;
  }

  formatTareasGSForTextArea(tareasData) {
    if (!Array.isArray(tareasData) || tareasData.length === 0) {
      return "";
    }

    const source = Array.isArray(this.tareasConsultaGS) ? this.tareasConsultaGS : [];
    // Mapa robusto: soporta distintas estructuras de tarjeta.
    const labelByValue = new Map(
      source
        .map((p) => {
          const rawValue = p?.value ?? p?.id ?? p?.codigo ?? p?.PETICION ?? null;
          const rawLabel = p?.label ?? p?.text ?? p?.descripcion ?? p?.PETICION ?? rawValue;
          if (rawValue == null) return null;
          return [String(rawValue).trim(), String(rawLabel).trim()];
        })
        .filter(Boolean)
    );

    // Fallback accesible/usable: si no hay label, mostrar el valor original.
    return tareasData
      .map((tarea) => {
        const key = String(tarea ?? "").trim();
        if (!key) return null;
        return labelByValue.get(key) ?? key;
      })
      .filter((c) => c !== null && c !== "")
      .join(", ");
  }

  resetDataPicker(type, data) {
    if (type === 'Persona') {
      this.PersonaTextArea.setValue("");
      this.DataPickerPersona.refreshData(data);
    } else if (type === 'Peticion') {
      this.PeticionesTextArea.setValue("");
      this.DataPickerPeticion.refreshData(data);
    } else if (type === 'Celula') {
      this.CelulasTextArea.setValue("");
      this.DataPickerCelula.refreshData(data);
    }
  }

  async loadTemplate() {
    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;

      if(this.type === 'consultaGS') {
        this.peticionesItem.style.display = 'none';
        this.searchTareasBtn.addEventListener("click", this._searchTareasBtnClickHandler.bind(this));
        this.clearTareasBtn.addEventListener("click", this._clearTareasBtnClickHandler.bind(this));
      } else if(this.type === 'incumplimientoIncurridos') {
        this.peticionesItem.style.display = 'none';
        this.tipoHoraItem.style.display = 'none';
  
        this.tipoConsultaItems.style.flex = '0.35';
        this.origenConsultaItems.style.flex = '1.5';
      
      } else if (this.type === 'verificarIncurridos') {
        this.peticionesItem.style.display = 'none';
        this.celulasItem.style.display = 'none';
        this.tipoHoraItem.style.display = 'none';
        this.origenConsultaItems.style.display = 'none';
        
        // Cambiar label a "Mostrar OK"
        const label = this.tipoConsultaItems.querySelector('label');
        if (label) label.textContent = 'Mostrar OK';
        this.tipoConsultaItems.style.flex = '0.5';
      } else {
      this.origenConsultaItems.style.visibility = 'hidden';
        // Borramos tercerFila
        const tercerFila = this.shadowRoot.getElementById("tercerFila");
        if (tercerFila) {
          tercerFila.remove();
        }
      }

      if(this.type !== 'consultaGS') {
        if(this.tareasItem) {
          this.tareasItem.remove();
        }
      }

      if(this.type !== 'consultaGS' && this.type !== 'incumplimientoIncurridos' && this.type !== 'verificarIncurridos') {
        if(this.savedSearchesItem) {
          this.savedSearchesItem.style.display = 'none';
        }
      }

      if (this.type === 'consultaGS' || this.type === 'incumplimientoIncurridos' || this.type === 'verificarIncurridos') {
        this.saveSearchBtn.addEventListener("click", this._saveSearchBtnClickHandler.bind(this));
        this.deleteSearchBtn.addEventListener("click", this._deleteSearchBtnClickHandler.bind(this));
        this.savedSearchSelect.addEventListener("cambioVista", this._onSavedSearchChanged.bind(this));
      }

      // AÑADIR TOOLTIP AL BOTON TIPO DE CONSULTA
      const tooltipContent = this.type === 'verificarIncurridos'
        ? 'Sin marcar: Solo muestra discrepancias. Marcado: Muestra todos los registros incluyendo OK'
        : 'Sin marcar: Intersección entre Personas y Células. Marcado: Unión entre Personas y Células';
      
      tippy(this.tipoConsultaCheckbox, {
          flip: true,
          theme: 'custom-tooltip',
          content: tooltipContent,
          placement: 'auto',
          trigger: 'mouseenter',
          maxWidth: '650px',
      });

        this.searchPersonasBtn.addEventListener("click", this._searchPersonasBtnClickHandler.bind(this));
        this.searchPeticionesBtn.addEventListener("click", this._searchPeticionesBtnClickHandler.bind(this));
        this.searchCelulasBtn.addEventListener("click", this._searchCelulasBtnClickHandler.bind(this));
        this.clearPersonasBtn.addEventListener("click", this._clearPersonasBtnClickHandler.bind(this));
        this.clearPeticionesBtn.addEventListener("click", this._clearPeticionesBtnClickHandler.bind(this));
        this.clearCelulasBtn.addEventListener("click", this._clearCelulasBtnClickHandler.bind(this));
        this.clearFechasBtn.addEventListener("click", this._clearFechasBtnClickHandler.bind(this));
        this.clearSearchBtn.addEventListener("click", this._clearSearchBtnClickHandler.bind(this));
        this.applySearchBtn.addEventListener("click", this._applySearchBtnClickHandler.bind(this));
        this.addEventListener("data-picker-apply", this._dataPickerApplyHandler.bind(this));
        
  }
}

customElements.define("consulta-incurridos-search-component", ConsultaIncurridosSearch);