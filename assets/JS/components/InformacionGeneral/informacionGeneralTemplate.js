import { headersMap, sortButtonUp, sortButtonRight, } from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">
        <!-- Sección superior (60%) -->
        <div class="table-section height-50" id="VinfoRecursos1">
               <div class="dual-table-header">
                    <div class="title-search-group">
                        <h3 class="dual-table-title">Recursos</h3>
                        <slot name="searchComponent" id="filtrarRetenes"></slot>
                    </div>

                    <div class="button-group">
                        <slot name="selectComponent" id="selectComponent"></slot>
                    </div>
                </div>

            <div class="dual-table-wrapper" id="divtablaDisponibilidades0" tabindex="0">
               <table class="" id="tablaDinamica" keys=on sortableclass="btnOrdenar1">
                            <thead>
                                <tr>
                                    <th notExcel="true" class="notTodos">
                                        <img src="../assets/IMG/iconPersonaEngranaje.png" class="imgBtn imgReducida"
                                            alt="Imagen Boton">
                                    </th>
                                    <th>
                                        <article>EID<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                                        </article>
                                    </th>

                                    <th>
                                        <article>RECURSO<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                                        </article>
                                    </th>

                                    <th filter="false" type="numericoTexto">
                                        <article>CATEGORIA ACCENTURE<button class="btnOrdenar1"> <img
                                                    class="arrowRight"> </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>EXP<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>LOCAL.<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>RESPONSABLE<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>RLS<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>EMPRESA<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                                        </article>
                                    </th>

                                    <th filter="false">
                                        <article>BONIF<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false" type="date">
                                        <article>FEC. ALTA<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false" type="date">
                                        <article>FEC. BAJA<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false" type="date">
                                        <article>FEC. ALTA IBD<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>

                                    <th filter="false" type="date">
                                        <article>FEC. BAJA IBD<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>
                                    <th filter="false">
                                        <article>CELULA<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>
                                    <th filter="false">
                                        <article>ACTIVO<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>
                                    <th filter="false">
                                        <article>RLS<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>
                                    <th filter="false">
                                        <article>COMPLETO<button class="btnOrdenar1"> <img class="arrowRight">
                                            </button>
                                        </article>
                                    </th>
                                </tr>
                            </thead>
                            <tbody id="myTable" class="modificacionTr">
                            </tbody>
                        </table>
            </div>
        </div>

        <slot name="modalBajasComponent"></slot>
         
        <div class="table-section height-50" id="VinfoRecursos2">
            <slot name="detallesRecursoComponent" id="detallesRecursoComponent"></slot>
        </div>
    </div>


</div>
`;

export const componentStyle = `
    <style>
        #myTable tr {
            cursor: pointer;
        }

        .title-search-group {
            gap: 0rem !important;
        }

        #VinfoRecursos1 {
            min-height: 50vh;
        }

        #VinfoRecursos2 {
            overflow-y: auto;
        }


                /* Tamaño de las columnas */
                #tablaDinamica th:nth-child(1) { width: 3.75rem; }    /* Icono */
                #tablaDinamica th:nth-child(2) { width: 7.25rem; }    /* EID */
                #tablaDinamica th:nth-child(3) { width: 9.5rem; }   /* RECURSO */
                #tablaDinamica th:nth-child(4) { width: 9.8rem; }   /* CATEGORIA ACCENTURE */
                #tablaDinamica th:nth-child(5) { width: 4.5rem; }   /* EXPEDIENTE */
                #tablaDinamica th:nth-child(6) { width: 6rem; }   /* LOCALIDAD */
                #tablaDinamica th:nth-child(7) { width: 10rem; }   /* RESPONSABLE */
                #tablaDinamica th:nth-child(8) { width: 10rem; }    /* RLS */
                #tablaDinamica th:nth-child(9) { width: 7.5rem; }   /* EMPRESA */
                #tablaDinamica th:nth-child(10) { width: 4.25rem; }  /* BONIFICADO */
                #tablaDinamica th:nth-child(11) { width: 5.125rem; }  /* FECHA DE ALTA */
                #tablaDinamica th:nth-child(12) { width: 5.125rem; }  /* FECHA DE BAJA */
                #tablaDinamica th:nth-child(13) { width: 6.75rem; }  /* FECHA DE ALTA IBD */
                #tablaDinamica th:nth-child(14) { width: 6.75rem; }  /* FECHA DE BAJA IBD */
                #tablaDinamica th:nth-child(15) { width: 6.75rem; }  /* CELULA */
                #tablaDinamica th:nth-child(16) { width: 4.75rem; }  /* ACTIVO */
                #tablaDinamica th:nth-child(17) { width: 4.75rem; }  /* ES RLS */
                #tablaDinamica th:nth-child(18) { width: 6.75rem; }  /* ES COMPLETO */
        
                /* Aplicar el mismo ancho a las celdas del tbody */
                #tablaDinamica td:nth-child(1) { width: 3.75rem; }
                #tablaDinamica td:nth-child(2) { width: 7.25rem; }
                #tablaDinamica td:nth-child(3) { width: 9.5rem; }
                #tablaDinamica td:nth-child(4) { width: 9.8rem; }
                #tablaDinamica td:nth-child(5) { width: 4.5rem; }
                #tablaDinamica td:nth-child(6) { width: 6rem; }
                #tablaDinamica td:nth-child(7) { width: 10rem; }
                #tablaDinamica td:nth-child(8) { width: 10rem; }
                #tablaDinamica td:nth-child(9) { width: 7.5rem; }
                #tablaDinamica td:nth-child(10) { width: 4.25rem; }
                #tablaDinamica td:nth-child(11) { width: 5.125rem; }
                #tablaDinamica td:nth-child(12) { width: 5.125rem; }
                #tablaDinamica td:nth-child(13) { width: 6.75rem; }
                #tablaDinamica td:nth-child(14) { width: 6.75rem; }
                #tablaDinamica td:nth-child(15) { width: 6.75rem; }
                #tablaDinamica td:nth-child(16) { width: 4.75rem; }
                #tablaDinamica td:nth-child(17) { width: 4.25rem; }
                #tablaDinamica td:nth-child(18) { width: 6.75rem; }

        /* Configuración general de la tabla */
        #tablaDinamica {
            table-layout: fixed;
            width: 100%;
        }

        /* Opcional: truncar texto largo con ellipsis */
        #tablaDinamica th,
        #tablaDinamica td {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }    
    </style>
`;