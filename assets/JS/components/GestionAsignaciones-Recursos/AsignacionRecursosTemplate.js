export const mainTemplate = `

   <div class="table-section height-50">
                <div class="dual-table-header">
                    <div class="title-search-group">
                        <h3 class="dual-table-title">Recursos</h3>
                    </div>
                </div>

                <div class="dual-table-wrapper" id="divtablaRecurso" tabindex="0">
                    <table class="tablaGCelulas" id="tablaRecursos" sortableclass="btnOrdenar1" keys="on">
                        <thead>
                            <tr>
                                <th defaultSort="asc" sort="asc" filter="false">
                                    <article>EQUIPO<button class="btnOrdenar1"><img class="arrowUp"></button></article>
                                </th>
                                <th>
                                    <article>CÉLULA<button class="btnOrdenar1"><img class="arrowRight"></button>
                                    </article>
                                </th>
                                <th filter="false">
                                    <article>EID<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                                </th>
                                <th filter="false" type="numeric">
                                    <article>PORCENTAJE<button class="btnOrdenar1"><img class="arrowRight"></button>
                                    </article>
                                </th>
                                <th filter="false" type="date">
                                    <article>FECHA INICIO<button class="btnOrdenar1"><img class="arrowRight"></button>
                                    </article>
                                </th>
                                <th filter="false" type="date">
                                    <article>FECHA FINAL<button class="btnOrdenar1"><img class="arrowRight"></button>
                                    </article>
                                </th>
                            </tr>
                        </thead>
                        <tbody id="tablaRecursoTbody"></tbody>
                    </table>
                </div>
            </div>
`;

export const rowTemplate = `
        <tr>
            <td>{equipo}</td>
            <td>{celula}</td>
            <td>{eid}</td>
            <td>{porcentaje}</td>
            <td>{fecha_inicio}</td>
            <td>{fecha_final}</td>
        </tr>
`;

export const componentStyle = `
    <style>
  
    </style>
`;