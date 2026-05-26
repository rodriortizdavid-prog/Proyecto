import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `
    <div class="modal-overlay" id="modalOverlay">
        <div class="modal-box">
            <div class="modal-header">
                <h2 class="modal-title">Añadir / Editar Entrevistado</h2>
                <button class="modal-close" id="close-modal-btn">&times;</button>
            </div>

            <form id="modalForm">
                <div class="form-grid">
                    <fieldset>
                        <legend>Persona Entrevistada</legend>
                        <slot name="personaEntrevistada" id="personaEntrevistadaTextArea"></slot>
                    </fieldset>
                    <fieldset>
                        <legend>Tecnología</legend>
                        <slot name="tecnologia" id="tecnologiaTextArea"></slot>
                    </fieldset>
                    <fieldset>
                        <legend>Persona Entrevistadora</legend>
                        <slot name="personaEntrevistadores" id="personaEntrevistadoresTextArea"></slot>
                    </fieldset>
                    <fieldset>
                        <legend>Comentarios</legend>
                        <slot name="comentarios" id="comentariosTextArea"></slot>
                    </fieldset>
                    <div id="fechaArea">
                        <p>Fecha</p>
                        <slot name="fecha" id="fechaPicker"></slot>
                    </div>
                    <div id="localidadArea">
                        <p>Localidad</p>
                        <slot name="localidad" id="localidadTextArea"></slot>
                    </div>
                </div>

                <div class="modal-actions">
                    <button type="button" id="guardar-btn" disabled>Guardar
                    <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
                    </button>
                </div>
            </form>
        </div>
    </div>
`

export const componentStyle = `
    <style>
    /* Modal Overlay */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 9999;
    }

    /* Modal Box */
    .modal-box {
        background: white;
        border-radius: 8px;
        width: 90%;
        max-width: 900px;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    /* Modal Header - thin purple bar with centered title and close button */
    .modal-header {
        background-color: rgb(166, 21, 227);
        color: white;
        padding: 8px 20px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
        border-radius: 8px 8px 0 0;
        min-height: 40px;
    }

    .modal-title {
        font-size: 16px;
        font-weight: bold;
        margin: 0;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        white-space: nowrap;
    }

    .modal-close {
        background: none;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        transition: background-color 0.2s;
    }

    .modal-close:hover {
        background-color: rgba(255, 255, 255, 0.2);
    }

    /* Form styling */
    #modalForm {
        padding: 20px;
    }

    /* Form Grid - 3 rows, 2 columns layout */
    .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: auto auto auto;
        gap: 15px;
        margin-bottom: 20px;
    }

    /* Fieldset styling to match alegaciones page */
    fieldset {
        border: 2px solid rgb(166, 21, 227) !important;
        padding: 15px;
        border-radius: 8px;
        margin: 0;
        min-height: 120px;
        word-wrap: break-word;
        overflow-wrap: break-word;
    }

    fieldset legend {
        color: rgb(166, 21, 227);
        font-size: 14px;
        font-weight: bold;
        width: auto;
        float: none !important;
        margin-bottom: 0 !important;
        padding: 0 8px;
    }

    /* Textarea slots styling */
    slot {
        display: block;
        width: 100%;
        min-height: 80px;
    }

     #fechaPicker,
     #localidadTextArea {
        min-height: auto !important;
     }
        
    /* Date and location inputs - bottom row, left and right */
    #fechaArea,
    #localidadArea {
        grid-row: 3;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
    }

    #fechaArea p, #localidadArea p {
        color: rgb(166, 21, 227);
        font-size: 14px;
        font-weight: bold;
        width: auto;
        float: none !important;
        margin-bottom: 0 !important;
        padding: 0 8px;
    }

    #fechaArea {
        grid-column: 1;
    }

    #localidadArea {
        grid-column: 2;
    }

    /* Modal Actions */
    .modal-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding-top: 15px;
        border-top: 1px solid #eee;
    }

    #guardar-btn {
        background-color: rgb(166, 21, 227);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: bold;
        transition: background-color 0.2s;
    }

    #guardar-btn:hover {
        background-color: rgb(140, 18, 191);
    }

    #guardar-btn:disabled {
        background-color: #ccc;
        cursor: not-allowed;

    /* Responsive adjustments */
    @media (max-width: 768px) {
        .modal-box {
            width: 95%;
            margin: 20px;
        }
        
        .form-grid {
            grid-template-columns: 1fr;
            grid-template-rows: auto auto auto auto auto auto;
        }
        
        input[type="datetime-local"],
        #localidadTextArea {
            grid-row: auto;
            grid-column: 1;
        }
        
        .modal-title {
            font-size: 14px;
            position: static;
            transform: none;
        }
        
        fieldset {
            min-height: 100px;
        }
    }

    @media (max-width: 480px) {
        .modal-header {
            padding: 6px 15px;
            min-height: 35px;
        }
        
        .modal-title {
            font-size: 12px;
        }
        
        .modal-close {
            font-size: 20px;
            width: 25px;
            height: 25px;
        }
        
        #modalForm {
            padding: 15px;
        }
        
        fieldset {
            padding: 10px;
            min-height: 80px;
        }
    }

    </style>
`;