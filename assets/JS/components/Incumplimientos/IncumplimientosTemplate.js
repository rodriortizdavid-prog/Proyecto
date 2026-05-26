import {
        headersMap,
        sortButtonUp,
        sortButtonRight,
} from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
        <!-- SECCIÓN TABLA RECURSOS (60% del espacio) -->
        <div class="table-section height-50">
                <div class="dual-table-header">
                        <div class="title-search-group">
                                <button class="btn-save clearVisibility" id="clearSearchs"> <i
                                                class="fas fa-broom"></i> Limpiar Filtro(s) </button>
                                <slot name="datePickerComponent" id="datePickerComponent"></slot>
                        </div>

                        <div class="center-section">
                                <p id="periodo"></p>
                        </div>
                </div>

                <div class="dual-table-wrapper">
                        <div class="" id="" tabindex="0">
                                <table class="" id="tablaIncumplimientoAlegaciones" keys=on sortableClass="btnOrdenar1">
                                        <thead id="theadIncumplimientosAlegaciones">
                                                <tr id="trSearchFilters" data-NotGetHeaders="true">
                                                        <th class="colTH-indicador">
                                                                <slot name="searchIndicadorComponent"></slot>
                                                        </th>
                                                        <th class="colTH-codigo-gadget">
                                                                <slot name="searchCodigoGadgetComponent"></slot>
                                                        </th>
                                                        <th class="colTH-moduloaplicación">
                                                                <slot name="searchModuloAplicacionComponent"></slot>
                                                        </th>
                                                        <th class="colTH-titulo">
                                                                <slot name="searchTituloComponent"></slot>
                                                        </th>
                                                        <th class="colTH-NivelAgrupacion">
                                                                <slot name="searchNivelAgrupacionComponent"></slot>
                                                        </th>
                                                        <th class="colTH-TipoPeticion">
                                                                <slot name="searchTipoPeticionComponent"></slot>
                                                        </th>
                                                        <th class="colTH-Servicio">
                                                                <slot name="searchServicioComponent"></slot>
                                                        </th>
                                                        <th class="colTH-rls">
                                                                <slot name="searchRlsComponent"></slot>
                                                        </th>
                                                        <th class="colTH-responsable">
                                                                <slot name="searchResponsableComponent"></slot>
                                                        </th>
                                                        <th class="colTH-gradocumplimiento">
                                                                <slot name="searchGradoComponent"></slot>
                                                        </th>
                                                        <th notExcel="true" class="colTH-estado">
                                                                <slot name="searchEstadoComponent"></slot>
                                                        </th>
                                                </tr>

                                                <tr id="trNormalHeaders">
                                                        <th defaultSort="asc" sort="asc">
                                                                <article>${headersMap.get("indicador")}${sortButtonUp}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>${headersMap.get("codigo gadget")}${sortButtonRight}</article>
                                                        </th>
                                                        <th class="">
                                                                <article>
                                                                        ${headersMap.get("moduloaplicación")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>${headersMap.get("titulo")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>
                                                                        ${headersMap.get("nivelagrupacion")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>
                                                                        ${headersMap.get("tipopeticion")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>${headersMap.get("servicio")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>${headersMap.get("rls")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th class="">
                                                                <article>
                                                                        ${headersMap.get("responsable")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th type="percentOrText" class="">
                                                                <article>
                                                                        ${headersMap.get("gradocumplimiento")}${sortButtonRight}
                                                                </article>
                                                        </th>
                                                        <th filter="false" class="">
                                                                <article>${headersMap.get("estado")}</article>
                                                        </th>
                                                </tr>
                                        </thead>
                                        <tbody id="tbodyIncumplimientosAlegaciones"></tbody>
                                </table>
                        </div>
                </div>
        </div>
      
        <div class="table-section height-50" id="vInfoAlegaciones">
            <slot name="AlegacionesSlot" id="AlegacionesSlot"></slot>
        </div>
`;

export const rowTemplate = `
    <tr incumplimiento={incumplimiento}>
        <td data-tooltip="true" data-tooltipInfo="{descripcionAtributo}">{indicador}</td>
        <td>{codigogadget}</td>
        <td>{moduloaplicación}</td>
        <td>{titulo}</td>
        <td>{nivelagrupacion}</td>
        <td>{tipopeticion}</td>
        <td>{servicio}</td>
        <td>{rls}</td>
        <td>{responsable}</td>
        <td>{gradocumplimiento}</td>
        <td>{estado}</td>
    </tr>
`;

export const defaultStyle = `
    <style>

    .dual-table-header{
        height: 3.8rem !important;
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
    }

    .center-section {
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        text-align: center;
        pointer-events: none; /* Evita interferencias con otros elementos */
    }

    .title-search-group {
        display: flex;
        align-items: center;
        gap: 0.625rem; /* 10px */
        z-index: 1;
    }

     .clearVisibility {
        display: none !important;
     }

     #tablaIncumplimientoAlegaciones tbody tr {
        height: 2.08rem !important; /* 33.28px */
    }

    /* Estilos base para desktop */
    #tablaIncumplimientoAlegaciones .colTH-indicador {
        width: 5%;
        min-width: 5rem; /* 80px */
        max-width: 6.25rem; /* 100px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-codigo-gadget {
        width: 7%;
        min-width: 6.25rem; /* 100px */
        max-width: 9.375rem; /* 150px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-moduloaplicación {
        width: 7%;
        min-width: 7.5rem; /* 120px */
        max-width: 11.25rem; /* 180px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-titulo {
        width: 22%;
        min-width: 11.25rem; /* 180px */
        max-width: 21.875rem; /* 350px */
    }
        
    #tablaIncumplimientoAlegaciones .colTH-NivelAgrupacion {
        width: 9.5%;
        min-width: 6.25rem; /* 100px */
        max-width: 10rem; /* 160px */
    }

    #tablaIncumplimientoAlegaciones .colTH-TipoPeticion {
        width: 10%;
        min-width: 6.25rem; /* 100px */
        max-width: 10.625rem; /* 170px */
    }

    #tablaIncumplimientoAlegaciones .colTH-Servicio {
        width: 6%;
        min-width: 3.75rem; /* 60px */
        max-width: 6.25rem; /* 100px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-rls {
        width: 12.5%;
        min-width: 6.25rem; /* 100px */
        max-width: 10.625rem; /* 170px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-responsable {
        width: 10%;
        min-width: 7.5rem; /* 120px */
        max-width: 12.5rem; /* 200px */
    }
    
    #tablaIncumplimientoAlegaciones .colTH-gradocumplimiento {
        width: 5.5%;
        min-width: 5rem; /* 80px */
        max-width: 9.375rem; /* 150px */
    }

    #tablaIncumplimientoAlegaciones .colTH-estado {
        width: 5.5%;
        min-width: 3.75rem; /* 60px */
        max-width: 6.25rem; /* 100px */
    }

    /* Media queries para tablets */
    @media screen and (max-width: 64rem) { /* 1024px */
        #tablaIncumplimientoAlegaciones .colTH-titulo {
            width: 18%;
            min-width: 9.375rem; /* 150px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-moduloaplicación,
        #tablaIncumplimientoAlegaciones .colTH-TipoPeticion {
            width: 8%;
            min-width: 5.625rem; /* 90px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-responsable {
            width: 12%;
            min-width: 6.25rem; /* 100px */
        }
    }

    /* Media queries para móviles */
    @media screen and (max-width: 48rem) { /* 768px */
        /* Wrapper con scroll horizontal */
        .dual-table-wrapper {
            overflow-x: auto;
        }
        
        #tablaIncumplimientoAlegaciones {
            min-width: 50rem; /* 800px */
        }
        
        /* Ajustar columnas para móvil */
        #tablaIncumplimientoAlegaciones .colTH-indicador {
            width: 3.75rem; /* 60px */
            min-width: 3.75rem; /* 60px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-codigo-gadget {
            width: 5rem; /* 80px */
            min-width: 5rem; /* 80px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-moduloaplicación {
            width: 6.25rem; /* 100px */
            min-width: 6.25rem; /* 100px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-titulo {
            width: 9.375rem; /* 150px */
            min-width: 9.375rem; /* 150px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-NivelAgrupacion {
            width: 5rem; /* 80px */
            min-width: 5rem; /* 80px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-TipoPeticion {
            width: 5.625rem; /* 90px */
            min-width: 5.625rem; /* 90px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-Servicio {
            width: 3.75rem; /* 60px */
            min-width: 3.75rem; /* 60px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-rls {
            width: 5rem; /* 80px */
            min-width: 5rem; /* 80px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-responsable {
            width: 5.625rem; /* 90px */
            min-width: 5.625rem; /* 90px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-gradocumplimiento {
            width: 4.375rem; /* 70px */
            min-width: 4.375rem; /* 70px */
        }
        
        #tablaIncumplimientoAlegaciones .colTH-estado {
            width: 3.75rem; /* 60px */
            min-width: 3.75rem; /* 60px */
        }
    }

    /* Media queries para móviles pequeños */
    @media screen and (max-width: 30rem) { /* 480px */
        .dual-table-header {
            flex-direction: column;
            gap: 0.625rem; /* 10px */
        }
        
        .title-search-group {
            flex-direction: column;
            gap: 0.3125rem; /* 5px */
        }
        
        /* Ocultar columnas menos importantes en móviles muy pequeños */
        #tablaIncumplimientoAlegaciones .colTH-moduloaplicación,
        #tablaIncumplimientoAlegaciones .colTH-codigo-gadget {
            display: none;
        }
        
        #tablaIncumplimientoAlegaciones {
            min-width: 37.5rem; /* 600px */
        }
    }

    /* Ajustes para tablaNotRegistro - mantener responsive */
    .tablaNotRegistro .colTH-Servicio{
        width: 7% !important;
        min-width: 3.75rem; /* 60px */
        max-width: 6.25rem; /* 100px */
    }

    .tablaNotRegistro .colTH-NivelAgrupacion {
        width: 12.5% !important;
        min-width: 6.25rem; /* 100px */
        max-width: 10rem; /* 160px */
    }

    .tablaNotRegistro .colTH-rls {
        width: 14% !important;
        min-width: 6.25rem; /* 100px */
        max-width: 10.625rem; /* 170px */
    }
    
    /* Responsive para tablaNotRegistro */
    @media screen and (max-width: 48rem) { /* 768px */
        .tablaNotRegistro .colTH-Servicio{
            width: 3.75rem !important; /* 60px */
            min-width: 3.75rem !important; /* 60px */
        }

        .tablaNotRegistro .colTH-NivelAgrupacion {
            width: 5rem !important; /* 80px */
            min-width: 5rem !important; /* 80px */
        }

        .tablaNotRegistro .colTH-rls {
            width: 5rem !important; /* 80px */
            min-width: 5rem !important; /* 80px */
        }
    }

    .clickDisabledTable {
        pointer-events: none !important; /* Deshabilita clics y eventos */
        opacity: 0.5; /* Reduce la opacidad para indicar que está deshabilitado */
    }       

    div:focus {
        outline: none;
    }

    .imgIncumplimiento {
        padding: 0.125rem; /* 2px convertido a rem */
        border: 0.0625rem solid; /* 1px convertido a rem */
        border-radius: 0.3125rem; /* 5px convertido a rem */
        border-color: rgb(188, 93, 247) !important;
        width: 1.25rem; /* 20px convertido a rem */
        z-index: 0;
    }

    :host([data-type="consultaResultados"]) #vInfoAlegaciones {
        flex: 0.4 !important;
    }



    </style>
`;