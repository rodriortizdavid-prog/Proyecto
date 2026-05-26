export const mainTemplate = `
                <section id="divEquiPerf">
                    <div class="equiperf-grid">
                        <div class="table-component celulas-position" id="tablaCelulasInfGeneral">
                            <slot name="celulasComponent" id="celulasComponent"></slot>
                        </div>
                    
                        <div class="table-component perfiles-position" id="tablaPerfilesInfGeneral">
                            <slot name="perfilesComponent" id="perfilesComponent"></slot>
                        </div>

                        <div class="table-component rentabilidad-position" id="tablaRentabilidadInfGeneral">
                            <slot name="rentabilidadComponent" id="rentabilidadComponent"></slot>
                        </div>
            
                        <div class="table-component coste-position" id="tablaCosteInfGeneral">
                            <slot name="costeComponent" id="costeComponent"></slot>
                        </div>

                    </div>
                </section>
`;

export const componentStyle = `
    <style>

    #divEquiPerf {
        margin: 0 !important;
        max-width: none !important;
        min-width: none !important;
        height: calc(100% - 40px) !important; /* Altura fija menos el padding */
        display: none;
        flex-direction: column !important;
        overflow: visible !important;
        gap: 10px;
    }

    #divEquiPerf.mostrar {
        display: flex !important;
    }

    .equiperf-grid {
        display: grid;
        grid-template-columns: 1fr 1fr; /* Dos columnas iguales */
        grid-template-rows: 1fr 1fr; /* Dos filas iguales */
        gap: 15px;
        flex: 1;
        height: 100%;
        min-height: 600px;
    }

    /* Posicionamiento específico en el grid */
    .celulas-position {
        grid-column: 1;
        grid-row: 1;
    }

    .perfiles-position {
        grid-column: 2;
        grid-row: 1;
    }

    .rentabilidad-position {
        grid-column: 1;
        grid-row: 2;
    }

    .coste-position {
        grid-column: 2;
        grid-row: 2;
    }

    /* Asegurar que cada componente ocupe exactamente una celda del grid */
    .equiperf-grid > .table-component {
        min-height: 250px;
        max-height: none; /* Cambiar de 400px a none para que use todo el espacio disponible */
        border: 1px solid #ddd;
        border-radius: 4px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .table-wrapper {
        flex: 1 !important;
        overflow-y: auto !important;
        max-height: none !important; /* Cambiar para que use todo el espacio disponible */
    }

    </style>
`;