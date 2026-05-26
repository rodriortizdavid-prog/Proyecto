export const mainTemplate = `
    <div class="loading-overlay" id="loadingOverlay">
        <div>
            <div class="loading-dots">
                <div></div>
                <div></div>
                <div></div>
            </div>
            <p>Cargando, por favor espera...</p>
        </div>
    </div>

            <div class="table-section height-50 vistaAlegaciones" id="vistaAlegaciones">
                <section id="divAlegaciones">

                    <div class="dual-table-header notConsultaResultados">
                        <div class="title-search-group checkbox-group">
                            <label>Módulo Revisada</label>
                            <div class="form-check form-switch">
                                <input class="form-check-input" id="moduloRevisadaCheckBox" type="checkbox"
                                    role="switch" name="moduloRevisadaCheckBox">
                            </div>

                            <label>Registrada en GAnalytics</label>
                            <div class="form-check form-switch">
                                <input class="form-check-input" id="registradaGadgetCheckBox" type="checkbox"
                                    role="switch" name="registradaGadgetCheckBox">
                            </div>
                        </div>

                        <div class="button-group">
                            <button id="botonRegistrarAlegaciones"
                                class="btn-save buttonsVisibility"><i class="fas fa-save"></i> Guardar Cambios</button>
                            <button id="botonCancelarAlegaciones"
                                class="btn-add buttonsVisibility"><i class="fas fa-times"></i> Cancelar</button> </div>
                    </div>
                    
                    <div class="alegaciones-grid">
                        <!-- DETALLES -->
                        <div class="table-component" id="detalleIncumplimientoContainer">
                                <fieldset id="fieldsetDetalles">
                                    <legend>Detalles Incumplimiento</legend>
                                    <slot name="detalleIncumplimiento" id="detalleIncumplimiento"></slot>
                                </fieldset>
                        </div>
                        
                        <!-- ADJUNTOS -->
                        <div class="table-component notConsultaResultados" id="adjuntosComponentContainer">
                                <slot name="adjuntosComponent" id="adjuntosComponent"></slot>
                        </div>
                        
                        <!-- ALEGACION MODULO -->
                        <div class="table-component notConsultaResultados" id="alegacionModuloContainer">
                            <fieldset class="alegacion-container containerModulo">
                                <legend>Alegación Módulo</legend>
                                <slot name="alegacionModulo"></slot>
                                <p id="modificacionRecurso"></p>
                            </fieldset>
                        </div>
                        
                        <!-- ALEGACION GS Y DEFINITIVA -->
                        <div class="table-component notConsultaResultados" id="alegacionGSDefinitivaContainer">
                            <fieldset>
                                <legend>Alegación GS</legend>
                                <slot name="alegacionGS" id="alegacionGS"></slot>
                            </fieldset>
                            <fieldset>
                                <legend>Alegación definitiva</legend>
                                <slot name="alegacionDefinitiva" id="alegacionDefinitiva"></slot>
                            </fieldset>
                        </div>
                    </div>
                </section>
            </div>
`;

export const defaultStyle = `
    <style>

        /* Fondo de carga */
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            visibility: hidden; /* Inicialmente oculto */
            z-index: 9999;
        }

        /* Spinner con puntos animados */
        .loading-dots {
            display: flex;
            justify-content: center;
            gap: 8px;
        }

        .loading-dots div {
            width: 15px;
            height: 15px;
            background-color: white;
            border-radius: 50%;
            animation: bounce 1.5s infinite ease-in-out;
        }

        .loading-dots div:nth-child(1) {
            animation-delay: 0s;
        }

        .loading-dots div:nth-child(2) {
            animation-delay: 0.3s;
        }

        .loading-dots div:nth-child(3) {
            animation-delay: 0.6s;
        }

        @keyframes bounce {
            0%, 80%, 100% {
                transform: scale(0);
            }
            40% {
                transform: scale(1);
            }
        }

        /* Texto debajo del spinner */
        .loading-overlay p {
            margin-top: 20px;
            font-size: 1.2em;
            color: white;
        }

    .displayConsultaAlegaciones {
        display: none !important; /* Oculta el componente por defecto */
    }

    /* Estilo para los módulos y contenedores */
    fieldset {
       border: 0.125rem solid rgb(166, 21, 227) !important; /* 2px convertido a rem */
       border-radius: 0.5rem; /* 8px convertido a rem */
       height: 100%;
    }

    legend {
        width: auto; /* Ancho automático */
        float: none !important; /* Elimina el flotado */
        margin-bottom: 0rem !important; /* Espaciado inferior */
        margin-left: 0.625rem; /* 10px convertido a rem */
        font-size: 1.0625rem; /* 17px convertido a rem */
        color: rgb(166, 21, 227); /* Color de fondo */
    }

    .form-check-input:checked {
        background-color: #d900ff !important;
        /* Fondo más oscuro al estar marcado */
        border-color: #bbb !important;
        /* Borde más oscuro */
    }

    .dual-table-header {
        padding: 0rem !important;
        padding-left: 0.75rem !important;
    }

    .buttonsVisibility {
        visibility: hidden; /* Oculta los botones por defecto */
    }

    :host(.checkBoxDisabled) .form-check-input {
        background-color: #e9ecef;
        border-color: #ccc;
        cursor: not-allowed;
        pointer-events: none; /* Desactiva eventos del puntero */
    }

    :host(.checkBoxDisabled) .form-check-input:checked {
        background-color: #b6b8ba !important;
        border-color: #bbb;
        cursor: not-allowed;
        pointer-events: none; /* Desactiva eventos del puntero */
    }
        
    #modificacionRecurso {
        margin: 0rem; /* Reducido más */
        font-size: clamp(0.5rem, 1.5vw, 0.75rem); /* 8px - 12px responsive */
    }

    #vistaAlegaciones{
        margin-top: 0.5% !important;
        overflow: auto !important;
        height: calc(100vh - 120px); /* Altura fija basada en viewport */
    }

    /* Actualización de otros valores relacionados */
    #divAlegaciones {
        margin: 0 !important;
        padding: 0.75rem !important; /* Más reducido */
        max-width: none !important;
        min-width: none !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        overflow: visible !important;
        gap: 0.5rem;
    }
    
    .alegaciones-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 1fr 1fr; /* Volver a usar fracciones iguales */
        gap: 0.5rem; /* Reducido más */
        flex: 1;
        height: 100%;
        min-height: 0; /* Eliminar altura mínima */
    }

    /* Forzar el orden específico de los elementos */
    #detalleIncumplimientoContainer {
        grid-column: 1;
        grid-row: 1;
    }

    #adjuntosComponentContainer {
        grid-column: 2;
        grid-row: 1;
    }

    #alegacionModuloContainer {
        grid-column: 1;
        grid-row: 2;
    }

    #alegacionGSDefinitivaContainer {
        grid-column: 2;
        grid-row: 2;
    }

    #alegacionGSDefinitivaContainer {
        display: flex;
        flex-direction: row;
        gap: 0.5rem; /* Reducido */
    }

    #alegacionGSDefinitivaContainer fieldset {
        flex: 1;
        min-width: 0;
        overflow-y: auto;
    }

    /* Contenido interno de los componentes más compacto */
    .table-component {
        display: flex;
        flex-direction: column;
        min-height: 0; /* Importante para grid */
        overflow: hidden;
        height: 100%; /* Asegurar altura completa */
    }

    .table-component fieldset {
        flex: 1;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        min-height: 0; /* Importante para flexbox anidado */
        height: 100%; /* Asegurar altura completa */
        padding: 0.5rem; /* Añadir padding interno */
    }

    .table-component slot {
        flex: 1;
        overflow-y: auto;
        min-height: 0;
        height: 100%; /* Asegurar altura completa */
        display: flex; /* Convertir slot en flex container */
        flex-direction: column; /* Dirección vertical */
    }

    /* Estilos específicos para los contenedores de alegaciones */
    #alegacionModuloContainer fieldset,
    #alegacionGSDefinitivaContainer fieldset {
        padding: 0.25rem 0.5rem 0.5rem 0.5rem; /* top, right, bottom, left */
    }

    

    /* Media queries para ajustar en pantallas más pequeñas */
    @media (max-width: 1200px) {
        .alegaciones-grid {
            gap: 0.375rem;
        }
        
        #divAlegaciones {
            padding: 0.5rem !important;
        }
    }

    @media (max-width: 768px) {
        .alegaciones-grid {
            grid-template-columns: 1fr;
            grid-template-rows: auto auto auto auto;
        }
        
        #detalleIncumplimientoContainer {
            grid-column: 1;
            grid-row: 1;
        }

        #adjuntosComponentContainer {
            grid-column: 1;
            grid-row: 2;
        }

        #alegacionModuloContainer {
            grid-column: 1;
            grid-row: 3;
        }

        #alegacionGSDefinitivaContainer {
            grid-column: 1;
            grid-row: 4;
            flex-direction: column;
        }
    }

    :host([data-type="consultaResultados"]) .notConsultaResultados {
        display: none !important;
    }


    /* Configuración específica para consultaResultados */
    :host([data-type="consultaResultados"]) .alegaciones-grid {
        grid-template-columns: 1fr !important;
        grid-template-rows: 1fr !important;
    }

    :host([data-type="consultaResultados"]) #detalleIncumplimientoContainer {
        grid-column: 1 !important;
        grid-row: 1 !important;
    }

    :host([data-type="consultaResultados"]) .dual-table-header, 
    :host([data-type="consultaAlegaciones"]) .dual-table-header{
        display: none !important;
    }

    .vistaAlegaciones{
        visibility: hidden !important;
    }

    </style>
`;