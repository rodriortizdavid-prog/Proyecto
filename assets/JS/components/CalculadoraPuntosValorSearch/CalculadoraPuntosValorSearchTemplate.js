export const mainTemplate = `
<fieldset class="search-filter">
    <legend>Calculadora</legend>
    <div class="panel">
        <div class="content-wrapper">
            <!-- Contenido principal -->
            <div class="content">
                <!-- Primera fila: 3 Selects -->
                <div class="row">
                    <div class="item">
                        <div class="control-group">
                            <label>Tecnología</label>
                            <slot name="selectTecnologia" id="selectTecnologia"></slot>
                        </div>
                    </div>
                    <div class="item">
                        <div class="control-group">
                            <label>Metodología</label>
                            <slot name="selectMetodologia" id="selectMetodologia"></slot>
                        </div>
                    </div>
                    <div class="item">
                        <div class="control-group">
                            <label>Complejidad</label>
                            <slot name="selectComplejidad" id="selectComplejidad"></slot>
                        </div>
                    </div>
                </div>

                <!-- Segunda fila: 2 Inputs y Botón Limpiar -->
                <div class="row">
                    <div class="item">
                        <div class="control-group">
                            <label>Puntos Función</label>
                            <input type="text" class="std-input" id="inputPuntosFuncion" placeholder="Ingrese valor" disabled>
                        </div>
                    </div>
                    <div class="item">
                        <div class="control-group">
                            <label>Puntos Valor</label>
                            <input type="text" class="std-input" id="inputPuntosValor" placeholder="" readonly>
                        </div>
                    </div>
                    <div class="item button-item">
                        <button class="btn-clear-all" id="clearSearchBtn" disabled>
                            Limpiar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</fieldset>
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
    }

    .content-wrapper {
        display: flex;
        width: 100%;
    }

    .content {
        flex: 1;
        display: flex;
        flex-direction: column;
        height: auto;
        gap: 2vh;
        width: 100%;
    }

    .row {
        display: flex;
        gap: 2vw;
        align-items: center;
        width: 100%;
        margin-bottom: 0.5vh;
        justify-content: flex-start;
    }

    .item {
        flex: 0 1 350px; 
        min-width: 200px;
        min-height: 40px;
    }

    /* Make the button item smaller or fit content if preferred, here kept equal */
    .button-item {
        flex: 0 1 150px; 
        display: flex;
        justify-content: flex-end; /* Align button to right of its cell */
    }

    .control-group {
        display: flex;
        align-items: center;
        gap: 1.5vw;
        width: 100%;
        height: 40px;
    }

    .control-group label {
        font-weight: 600;
        color: #333;
        font-size: 16px; 
        white-space: nowrap;
        margin: 0;
        min-width: 80px; /* Standard label width */
    }

    /* Standard Input Styling matching the select/buttons of the other component */
    .std-input {
        flex: 1;
        padding: 6px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 13px;
        background: white;
        height: 40px;
        box-sizing: border-box;
        line-height: 1.2;
        width: 100%;
    }

    .std-input:focus {
        outline: none;
        border-color: rgb(166, 21, 227);
        box-shadow: 0 0 0 2px rgba(166, 21, 227, 0.2);
    }

    /* Button Styling */
    .btn-clear-all {
        padding: 8px 20px;
        border: none;
        border-radius: 6px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        height: 40px;
        color: white;
        background-color: #dc3545;
        border: 1px solid transparent;
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }

    .btn-clear-all:hover {
        background-color: #c82333;
    }
    
    .btn-clear-all:disabled {
        background: #cccccc;
        cursor: not-allowed;
    }

    /* Slot sizing */
    ::slotted(*) {
        width: 100%;
    }

    /* Responsive */
    @media (max-width: 768px) {
        fieldset {
            padding: 10px;
            max-height: 280px;
            overflow-y: auto;
        }

        .content {
            gap: 6px;
        }

        .row {
            flex-direction: column;
            align-items: stretch;
            gap: 6px;
        }

        .item {
            flex: 0 0 auto;
            min-width: unset;
            min-height: unset;
        }

        .control-group {
            height: 36px;
            gap: 8px;
        }

        .control-group label {
            min-width: 70px;
            font-size: 14px;
        }

        .std-input {
            height: 36px;
            font-size: 12px;
        }

        .btn-clear-all {
            height: 36px;
            font-size: 12px;
        }

        .button-item {
            flex: 0 0 auto;
            justify-content: stretch;
        }
    }

    /* Extra small screens: even more compact */
    @media (max-width: 480px) {
        fieldset {
            padding: 8px;
            max-height: 240px;
        }

        .content {
            gap: 4px;
        }

        .row {
            gap: 4px;
        }

        .control-group {
            height: 32px;
            gap: 6px;
        }

        .control-group label {
            min-width: 60px;
            font-size: 13px;
        }

        .std-input {
            height: 32px;
        }

        .btn-clear-all {
            height: 32px;
        }
    }
  </style>
`;