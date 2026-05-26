const searchSvg = (size = 14) => `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${size}" height="${size}" viewBox="0 0 50 50" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M 21 4 C 11.082241 4 3 12.082241 3 22 C 3 31.917759 11.082241 40 21 40 C 24.62177 40 27.99231 38.91393 30.820312 37.0625 L 43.378906 49.621094 L 47.621094 45.378906 L 35.224609 32.982422 C 37.581469 29.938384 39 26.13473 39 22 C 39 12.082241 30.917759 4 21 4 z M 21 8 C 28.756241 8 35 14.243759 35 22 C 35 29.756241 28.756241 36 21 36 C 13.243759 36 7 29.756241 7 22 C 7 14.243759 13.243759 8 21 8 z"></path>
    </svg>
`;

export const mainTemplate = `
<fieldset class="search-filter">
    <legend>Filtro</legend>
    <div class="panel">
        <div class="content-wrapper">
            <!-- Contenido principal -->
            <div class="content">
                <!-- Primera fila -->
                <div class="row">
                    <!-- Personas -->
                    <div class="item persona-item">
                        <div class="control-group">
                            <label>Personas</label>
                            <button class="btn-search" title="Buscar personas" id="searchPersonasBtn" disabled>
                                ${searchSvg(20)}
                            </button>
                            <slot name="Persona" id="PersonaTextArea"></slot>
                            <button class="btn-clear-field" title="Limpiar personas" id="clearPersonasBtn">✕</button>
                        </div>
                    </div>

                    <!-- Fechas -->
                    <div class="item dates-item">
                        <div class="control-group">
                            <label>Fechas</label>
                            <slot name="datePickerMultipleComponent" id="consultaIncurridoSearchDatepicker"></slot>
                            <button class="btn-clear-field" title="Limpiar fechas" id="clearFechasBtn">✕</button>
                        </div>
                    </div>
                </div>

                <!-- Segunda fila -->
                <div class="row" id="segundaFila">
                    <!-- Celulas -->
                    <div class="item celulas-item" id="celulasItem">
                        <div class="control-group">
                            <label>Células</label>
                            <button class="btn-search" title="Buscar células" id="searchCelulasBtn" disabled>
                                ${searchSvg(20)}
                            </button>
                            <slot name="Celulas" id="CelulasTextArea"></slot>
                            <button class="btn-clear-field" title="Limpiar celulas" id="clearCelulasBtn">✕</button>
                        </div>
                    </div>

                    <!-- Tipo de consulta -->
                    <div class="item tipo-consulta-item" id="tipoConsultaItem">
                        <div class="control-group">
                            <label>Tipo de consulta</label>
                           <input type="checkbox" id="tipoConsultaCheckbox">
                        </div>
                    </div>

                    <div class="item origen-consulta-item" id="origenConsultaItem">
                        <div class="control-group">
                            <label>Origen: </label>
                            <slot name="selectComponent" id="origenConsultaSelect"></slot>
                        </div>
                    </div>

                    <!-- Tipo de hora -->
                    <div class="item tipo-hora-item" id="tipoHoraItem">
                        <div class="control-group">
                            <label>Tipo de hora</label>
                            <select class="select-type" id="tipoHoraSelect">
                                <option value=""></option>
                                <option value="normal">Normal</option>
                                <option value="extra">Extra</option>
                            </select>
                        </div>
                    </div>
               
                </div>

                <!-- Tercera fila -->
                <div class="row" id="tercerFila">
                    <!-- Tareas -->
                    <div class="item tareas-item" id="tareasItem">
                        <div class="control-group">
                            <label>Tareas</label>
                            <button class="btn-search" title="Buscar tareas" id="searchTareasBtn" disabled>
                                ${searchSvg(20)}
                            </button>
                            <slot name="Tareas" id="TareasTextArea"></slot>
                            <button class="btn-clear-field" title="Limpiar tareas" id="clearTareasBtn">✕</button>
                        </div>
                    </div>
                    <!-- Búsquedas guardadas -->
                    <div class="item saved-searches-item" id="savedSearchesItem">
                        <div class="control-group">
                            <label>Mis Búsquedas</label>
                            <slot name="savedSearchSelect" id="savedSearchSelectSlot"></slot>
                            <button class="btn-save-search" title="Guardar búsqueda actual" id="saveSearchBtn" disabled>
                                <i class="fa fa-save" aria-hidden="true"></i>
                                <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
                            </button>
                            <button class="btn-delete-search" title="Eliminar búsqueda seleccionada" id="deleteSearchBtn" disabled>
                                <i class="fa fa-trash" aria-hidden="true"></i>
                            </button>
                        </div>
                    </div>
                    <div style="width: 17.5%"></div>
                </div>

                <!-- Cuarta fila --> 
                <div class="row">
                    <!-- PETICIONES -->
                    <div class="item peticiones-item" id="peticionesItem">
                        <div class="control-group">
                            <label>Peticiones</label>
                            <button class="btn-search" title="Buscar peticiones" id="searchPeticionesBtn" disabled>
                                ${searchSvg(20)}
                            </button>
                            <slot name="Peticiones" id="PeticionesTextArea"></slot>
                            <button class="btn-clear-field" title="Limpiar peticiones" id="clearPeticionesBtn">✕</button>
                        </div>
                    </div>
                    <!-- Espacio vacío para alinear los botones de acción -->
                    <div style="width: 50%"></div>
                </div>

            </div>

            <!-- Botones de acción en el lado derecho -->
            <div class="actions">
                <button class="btn-clear-all" id="clearSearchBtn" disabled>Limpiar todo
                    <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
                </button>
                <button class="btn-apply" id="applySearchBtn" disabled>Aplicar
                    <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
                </button>
            </div>
        </div>
    </div>
</fieldset>
    <slot name="dataPickerPersonaComponent"></slot>
    <slot name="dataPickerPeticionComponent"></slot>
    <slot name="dataPickerCelulaComponent"></slot>
    <slot name="ModalSlot"></slot>
`;

export const componentStyle = `
  <style>

    :host {
        width: 100%;
    }

    fieldset {
        border: 2px solid rgb(166, 21, 227) !important;
        padding: 15px;
        height: inherit;
        border-radius: 8px;
        margin: 0;
        margin-bottom: 0.5rem;
        width: 100%;
        max-width: none;
        word-wrap: break-word;
        overflow-wrap: break-word;
        background: #fafafa;
        box-sizing: border-box;
    }

    fieldset legend {
        color: rgb(166, 21, 227);
        font-size: 16px;
        font-weight: bold;
        width: auto;
        float: none !important;
        margin-bottom: 0 !important;
        padding: 0 10px;
        background: white;
    }

    .panel {
        width: 100%;
        overflow-y: auto;  
    }

    .content-wrapper {
        display: flex;
        gap: 20px;
        align-items: center;
        width: 100%;
    }

    .content {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 12px;
        height: 100% !important;
        width: 100%;
    }

    .row {
        display: flex;
        gap: 20px;
        align-items: center;
        width: 100%;
    }

    .item {
        flex: 1;
        min-width: 0;
    }

    .persona-item,
    .peticiones-item,
    .celulas-item,
    .tareas-item {
        flex: 1.8;
    }

    .dates-item {
        flex: 2;
    }

    .tipo-hora-item {
        flex: 0.9;
    }

    .tipo-consulta-item {
        flex: 0.4;
    }

    .origen-consulta-item {
        flex: 0.5;
    }

    .tipo-hora-item {
        flex: 0.7;
    }

    .tipo-hora-item .control-group {
        width: 95%;
    }

    .control-group {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        height: 35px;
    }

    .control-group label {
        font-weight: 600;
        color: #333;
        font-size: 14px;
        white-space: nowrap;
        margin: 0;
        flex-shrink: 0;
    }

    .persona-item .control-group label,
    .peticiones-item .control-group label,
    .celulas-item .control-group label,
    .tareas-item .control-group label {
        min-width: 80px;
    }

    .dates-item .control-group label {
        min-width: 50px;
    }

    .tipo-hora-item .control-group label {
        min-width: 90px;
    }

    .btn-search,
    .btn-clear-field {
        background: rgb(166, 21, 227);
        color: white;
        border: none;
        border-radius: 4px;
        width: 30px;
        height: 30px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        transition: all 0.3s ease;
        flex-shrink: 0;
    }

    .btn-search:hover,
    .btn-clear-field:hover {
        background: rgb(140, 18, 190);
        transform: scale(1.05);
    }

    /* Disabled state for search buttons */
    .btn-search:disabled {
        background: #cccccc;
        color: #666666;
        cursor: not-allowed;
        transform: none;
        opacity: 0.8;
    }

    .btn-search:disabled:hover {
        background: #cccccc;
        transform: none;
    }

    .btn-clear-field {
        background: #dc3545;
        font-size: 14px;
        font-weight: bold;
    }

    .btn-clear-field:hover {
        background: #c82333;
    }

    .select-type {
        flex: 0.9;
        padding: 6px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 13px;
        background: white;
        height: 32px;
        box-sizing: border-box;
        line-height: 1.2;
        vertical-align: middle;
    }

    .select-type:focus {
        outline: none;
        border-color: rgb(166, 21, 227);
        box-shadow: 0 0 0 2px rgba(166, 21, 227, 0.2);
    }

    .select-type:disabled {
        background: #e9ecef;
        cursor: not-allowed;
        color: #6c757d;
    }

    .actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex-shrink: 0;
        min-width: 135px;
        align-self: stretch;
        justify-content: flex-start;
    }

    .btn-clear-all,
    .btn-apply {
        padding: 8px 20px;
        border: none;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        width: 100%;
        height: 35px;
        color: white;
        font-weight: bold;
        border-color: rgb(255, 255, 255);
    }

    .btn-clear-all {
        background-color: #dc3545;
    }

    .btn-clear-all:hover {
        background-color: #c82333;
        color: white;
        border-color: rgb(255, 255, 255);
    }

    .btn-apply {
        background-color: rgb(177, 65, 224);
        margin-top: auto;
    }

    .btn-apply:hover {
        background-color: rgb(166, 21, 227);
        color: white;
        border-color: rgb(255, 255, 255);
    }

    .btn-clear-all:disabled,
    .btn-apply:disabled {
        background: #cccccc;
        color: #666666;
        cursor: not-allowed;
        transform: none;
        opacity: 0.8;
    }

    .btn-save-search,
    .btn-delete-search {
        background: rgb(166, 21, 227);
        color: white;
        border: none;
        border-radius: 4px;
        width: 2.2rem;
        height: 2.2rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        transition: all 0.3s ease;
        flex-shrink: 0;
    }

    .btn-save-search:hover {
        background: rgb(140, 18, 190);
        transform: scale(1.05);
    }

    .btn-delete-search {
        background: #dc3545;
    }

    .btn-delete-search:hover {
        background: #c82333;
        transform: scale(1.05);
    }

    .btn-save-search:disabled,
    .btn-delete-search:disabled {
        background: #cccccc;
        color: #666666;
        cursor: not-allowed;
        transform: none;
        opacity: 0.8;
    }

    .btn-save-search:has(.spinnerIcon:not(.d-none)) .fa-save {
        display: none;
    }

    /* Responsive para pantallas pequeñas */
    @media (max-width: 768px) {
        .content-wrapper {
            flex-direction: column;
            gap: 15px;
        }
            
        .row {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
        }
        
        .actions {
            flex-direction: row;
            justify-content: center;
            align-self: auto;
        }

        .actions .btn-apply {
            margin-top: 0;
        }

        .control-group {
            flex-wrap: wrap;
            gap: 8px;
        }

        .control-group label {
            min-width: auto;
        }
    }

    /* Estilos para los slots - altura uniforme */
    ::slotted(text-area-component) {
        flex: 1;
        min-width: 0;
        height: 30px;
    }

    ::slotted(date-picker-multiple) {
        min-width: 0;
        height: 30px;
    }

    /* Asegurar altura uniforme para todos los elementos de input */
    ::slotted(text-area-component) input,
    ::slotted(text-area-component) textarea {
        height: 30px !important;
        box-sizing: border-box;
    }

    ::slotted(data-picker) {
    display: none !important;
    }

    /* Mostrar data-picker cuando el modal está activo */
    ::slotted(data-picker[open]) {
    display: block !important;
    }

    /* Asegurar que el data-picker permanece oculto cuando no está abierto */
    ::slotted(data-picker:not([open])) {
    display: none !important;
    }

    .btn-search {
        color: #fff;
    }

  </style>
`;