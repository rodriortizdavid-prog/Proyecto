import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `
    <div class="dual-table-wrapper hidden-fade" id="divtablaIncurrido" tabindex="0">
        <table class="" id="tablaIncurrido" keys=on sortableClass="btnOrdenar1">
            <thead>
                <tr>
                    <th defaultSort="asc" sort="asc">
                        <article>Persona${sortButtonUp}</article> 
                    </th>
                    <th>
                        <article>Expendiente${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Incurrido${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Total (€)${sortButtonRight}</article>
                    </th>
                </tr>
            </thead>
            <tbody id="tbodyIncurrido"></tbody>
        </table>
    </div>
`;

export const IncurridorowTemplate = `
    <tr>
        <td>{persona}</td>
        <td>{expendiente}</td>
        <td>{incurrido}</td>
        <td>{total}</td>
    </tr>
`;

export const componentStyle = `
<style>
    :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        background: white;
    }

    .dual-table-wrapper {
        min-height: 25vh !important;
        height: auto !important;
        overflow-y: auto !important;
        border-radius: 0.375rem;
        padding: 0rem !important;
    }

    #tablaIncurrido {
        width: 100% !important;
        table-layout: fixed;
    }

    #tablaIncurrido td {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .hidden-fade {
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.3s ease;
    }

    .visible-fade {
        opacity: 1;
        pointer-events: auto;
    }
</style>
`;