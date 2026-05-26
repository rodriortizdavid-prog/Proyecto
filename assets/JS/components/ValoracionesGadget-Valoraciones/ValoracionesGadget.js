import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './ValoracionesGadgetTemplate.js?v=20260220_1';
import {
    ValoracionesGadgetData
} from './ValoracionesGadgetData.js?v=20260220_1';
import {
    ValoradosGadget
} from '../ValoracionesGadget-Valorados/Valorados.js?v=20260220_1';
import {
    EquiposGadget
} from '../ValoracionesGadget-Equipos/Equipos.js?v=20260220_1';
import {
    RegistroIncurridosModal
} from '../RegistroIncurridos-Modal/registroIncurridosModal.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    Export2Documents
} from '../Export2Documents/Export2Documents.js?v=20260220_1';


export class ValoracionesGadget extends HTMLElementBase {
    dataManager = new ValoracionesGadgetData();
    petSelected = null;
    version = null;

    /** @type {ValoradosGadget} */
    get valoradosComponent() {
        return this.shadowRoot.querySelector('slot[name="ValoradosComponentSlot"]').assignedElements()[0];
    }

    /** @type {EquiposGadget} */
    get equiposComponent() {
        return this.shadowRoot.querySelector('slot[name="EquiposComponentSlot"]').assignedElements()[0];
    }

    /** @type {RegistroIncurridosModal} */
    get modal() {
        return this.shadowRoot.querySelector('slot[name="ModalSlot"]').assignedElements()[0];
    }

    get table() {
        return this.shadowRoot.getElementById('ValoracionTable');
    }

    get tHead() {
        return this.table.tHead;
    }

    get tbody() {
        return this.shadowRoot.getElementById('tbodyValoracion');
    }

    get tfoot() {
        return this.shadowRoot.getElementById('tfootValoracion');
    }

    get totalRow() {
        return this.shadowRoot.querySelector('#tfootValoracion tr.total-row')
            || this.shadowRoot.querySelector('#tbodyValoracion tr.total-row');
    }

    get export2ExcelComponent() {
        return document.getElementById('Export2ExcelSlot');
    }

    get btnAddPeticionFacturable() {
        return this.shadowRoot.getElementById('btnAddPeticionFacturable');
    }

    get peticionFacturableLabel() {
        return this.shadowRoot.getElementById('peticionFacturableLabel');
    }



    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
    }

    connectedCallback() {
        this.addEventListener('historia-selected-event', this.onHistoriaSelected.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

    }

    disconnectedCallback() {

    }

    async _receiveExportToExcelEvent() {
        this.notyf.promptCheckboxes(
            "¿Qué excels deseas exportar?",
            [
                { value: 'valorados', label: 'Carga de Componentes Valorados', checked: true },
                { value: 'equipos', label: 'Carga Equipos', checked: true }
            ],
            async (selected) => {
                if (selected.includes('valorados')) {
                    await this._exportComponentesValorados();
                }
                if (selected.includes('equipos')) {
                    await this.equiposComponent._receiveExportToExcelEvent();
                }
            }, () => {
            // Si cancela, reestablecemos el botón de exportar para que pueda intentarlo de nuevo
            this.export2ExcelComponent._enableButton();
            }
        );
    }

    async _exportComponentesValorados() {
        await this.export2ExcelComponent.loadFromTemplate(
            '../assets/Templates/GADGET - Carga Componentes Valorados.xlsx'
        );
        const sheetNames = this.export2ExcelComponent.getWorksheetNames();
        const componentesSheet = sheetNames[0];
        const desgloseSheet = sheetNames[1];

        // ---- Hoja COMPONENTES: delegado a Valorados.js._fillComponentesSheet ----
        await this.valoradosComponent._fillComponentesSheet(this.export2ExcelComponent, componentesSheet);

        // ---- Hoja DESGLOSE: 1 fila por cada celda de mes con datos ----
        if (desgloseSheet) {
            const desgloseColNames = this.export2ExcelComponent.getWorksheetRowValues(desgloseSheet, 2);
            const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
            const currentYear = new Date().getFullYear();
            const rows = Array.from(this.tbody.querySelectorAll('tr')).filter(tr => tr.querySelector('td.aplicacion'));

            rows.forEach(tr => {
                const aplicacion = tr.querySelector('td.aplicacion')?.textContent.trim() ?? '';
                const modulo = tr.querySelector('td.modulo')?.textContent.trim() ?? '';
                const tecnologia = tr.querySelector('td.tecnologia')?.textContent.trim() ?? '';

                meses.forEach((mes, mesIdx) => {
                    const input = tr.querySelector(`td.${mes} input`);
                    if (!input || !input.value.trim()) return;

                    const unidades = input.value.trim();
                    const unidadesNum = Number(String(unidades).replace(',', '.'));

                    const excelRow = desgloseColNames.slice(1).map((colName, idx) => {
                        if (idx === 0) return this.valoradosComponent.petSelected?.idPeticion ?? '';
                        if (!colName) return '';
                        switch (colName) {
                            case 'APLICACIÓN': return aplicacion;
                            case 'MODULO': return modulo;
                            case 'TECNOLOGIA': return tecnologia;
                            case 'VERSION': return Number(this.valoradosComponent.petSelected?.version) || 0;
                            case 'AÑO': return currentYear;
                            case 'MES': return mesIdx + 1;
                            case 'UNIDADES': return isNaN(unidadesNum) ? unidades : unidadesNum;
                            default: return '';
                        }
                    });

                    this.export2ExcelComponent.addRowToWorksheet(desgloseSheet, excelRow);
                });
            });

            const unidadesColIdx = desgloseColNames.indexOf('UNIDADES');
            if (unidadesColIdx > 0) {
                this.export2ExcelComponent.changeColumnType(desgloseSheet, unidadesColIdx, '#,##0.00');
            }
        }

        await this.export2ExcelComponent.write('GADGET - Carga Componentes Valorados.xlsx');
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();

        componentTemplate.removeCurrentMonth(this.shadowRoot);

        this.loadData();

        this.btnAddPeticionFacturable.addEventListener('click', this.onAddPeticionFacturableClick.bind(this));

        tippy(this.btnAddPeticionFacturable, {
            flip: true,
            theme: 'custom-tooltip',
            content: 'Seleccionar petición facturable',
            placement: 'auto',
            trigger: 'mouseenter',
            maxWidth: '650px',
        });
    }

    async loadData() {
        this.tableManager.showStatusMessage("Cargando datos...");
        await this.modal.getPeticionesFacturablesGadget();
        this.tableManager.emptyTableBody();

        this.tableManager.showStatusMessage("Seleccione una petición para ver sus valoraciones.");
        this.btnAddPeticionFacturable.disabled = false;
        this.valoradosComponent.dataLoaded();
        this.equiposComponent.dataLoaded();
    }

    async onHistoriaSelected(event) {
        this.petSelected = event.detail;
        this.version = this.petSelected.version;
        try {
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage("Cargando datos de la petición seleccionada...");
            // Borrar el tfoot para evitar que se muestre el total de una petición anterior mientras se cargan los datos de la nueva petición
            if (this.tfoot) this.tfoot.innerHTML = '';
            
            this.valoradosComponent.changeStatusLoading();
            this.equiposComponent.changeStatusLoading();

            this.peticionFacturableLabel.textContent = `${this.petSelected.idPeticion}-${this.petSelected.version} ${this.petSelected.tarea} `;
            const componentesValorados = await this.dataManager.getComponentesValorados(this.petSelected.idPeticion);

            const valoracionesData = componentesValorados.data.valoraciones;
            const componentesValoradosData = componentesValorados.data.componentesValorados;
            const equiposData = componentesValorados.data.equipos;

            this.loadDataTable(valoracionesData);
            this.valoradosComponent.loadDataTable(this.petSelected, componentesValoradosData);
            this.equiposComponent.loadDataTable(this.petSelected, equiposData);
        } catch (error) {
            console.error("Error al cargar componentes valorados:", error);
        }
    }

    async loadDataTable(valoracionesData) {
        this.tableManager.emptyTableBody();
        if (this.tfoot) this.tfoot.innerHTML = '';

        if (valoracionesData.length === 0) {
            this.tableManager.showStatusMessage("No hay valoraciones para esta petición.");
            return;
        }

        const parseNum = v => { const s = String(v ?? ''); return s.includes(',') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s); };
        const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
        const mesActual = meses[new Date().getMonth()];

        this.tableManager.emptyTableBody();
        this.tableManager.renderTableBody(
          valoracionesData,
          (rowData) => componentTemplate.rowTemplate.stringFormat({
                APLICACION: rowData['Aplicación'] ?? '',
                MODULO: rowData['Módulo'] ?? '',
                TECNOLOGIA: rowData['Tecnología'] ?? '',
                VALORACION: rowData['Valoración'] != null && rowData['Valoración'] !== '' ? parseNum(rowData['Valoración']).toFixed(2).replace('.', ',') : '',
                TOTAL: '',
                ...Object.fromEntries(meses.map(mes => [mes, mes === mesActual ? (rowData['Valoración'] != null && rowData['Valoración'] !== '' ? parseNum(rowData['Valoración']).toFixed(2).replace('.', ',') : '') : '']))
          }),
          (rowData) => ({})
      );

        const totalValoracion = valoracionesData.reduce((sum, rowData) => {
            const val = rowData['Valoración'];
            return val != null && val !== '' ? sum + parseNum(val) : sum;
        }, 0);

        const totalValoracionFormatted = totalValoracion !== 0 ? totalValoracion.toFixed(2).replace('.', ',') : '';

        const totalRowTpl = document.createElement('template');
        totalRowTpl.innerHTML = componentTemplate.totalRowTemplate.stringFormat({
            VALORACION: totalValoracionFormatted,
            TOTAL: '',
            ...Object.fromEntries(meses.map(mes => [mes, '']))
        }).trim();
        this.tfoot.appendChild(totalRowTpl.content.firstElementChild);

        componentTemplate.removeCurrentMonth(this.shadowRoot);

        const monthClassNames = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

        const updateColumnTotal = (mesClass) => {
            const dataInputs = Array.from(this.tbody.querySelectorAll('tr'))
                .filter(tr => tr.querySelector('td.aplicacion'))
                .map(tr => tr.querySelector(`td.${mesClass} input.input-dia`))
                .filter(Boolean);

            const total = dataInputs.reduce((sum, inp) => {
                const val = parseFloat((inp.value || '').replace(',', '.'));
                return isNaN(val) ? sum : sum + val;
            }, 0);

            const totalInput = this.totalRow?.querySelector(`td.${mesClass} input.input-dia`);
            if (totalInput) {
                totalInput.value = total !== 0 ? this.formatHoras(total).replace('.', ',') : '';
            }
        };

        updateColumnTotal(mesActual.toLowerCase());

        const dataRows = Array.from(this.tbody.querySelectorAll('tr')).filter(tr => tr.querySelector('td.aplicacion'));
        dataRows.flatMap(tr => Array.from(tr.querySelectorAll('input.input-dia'))).forEach((input) => {
                const mesClass = monthClassNames.find(m => input.closest('td')?.classList.contains(m));

                input.addEventListener('input', () => {
                    input.value = input.value.replace(/[^0-9,]/g, '');

                    const partes = input.value.split(',');
                    if (partes.length > 2) {
                        input.value = partes[0] + ',' + partes[1];
                    }

                    const match = input.value.match(/^(\d*)(,\d{0,2})?/);
                    if (match) {
                        input.value = match[1] + (match[2] ?? '');
                    }

                    if (mesClass) updateColumnTotal(mesClass);
                    this.updateRowTotal(input.closest('tr'));
                    this.updateTotalRowTotal();
                });

                input.addEventListener('blur', () => {
                    if (input.value) {
                        const valorInput = parseFloat(input.value.replace(',', '.'));
                        if (!isNaN(valorInput)) {
                            input.value = this.formatHoras(valorInput).replace('.', ',');
                            if (valorInput === 0 || input.value === '0') {
                                input.value = '';
                            }
                        }
                    }

                    if (mesClass) updateColumnTotal(mesClass);
                    this.updateRowTotal(input.closest('tr'));
                    this.updateTotalRowTotal();
                });
            });

        dataRows.forEach(tr => this.updateRowTotal(tr));
        this.updateTotalRowTotal();
        this.tableManager.setToolTip();
    }

    updateRowTotal(tr) {
        if (!tr || tr.classList.contains('total-row')) return;
        const monthClassNames = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        const sum = monthClassNames.reduce((acc, m) => {
            const inp = tr.querySelector(`td.${m} input.input-dia`);
            if (!inp) return acc;
            const val = parseFloat((inp.value || '').replace(',', '.'));
            return isNaN(val) ? acc : acc + val;
        }, 0);

        const totalTd = tr.querySelector('td.total');
        if (!totalTd) return;
        totalTd.textContent = sum !== 0 ? this.formatHoras(sum).replace('.', ',') : '';

        const valoracionTd = tr.querySelector('td.tipoComponente');
        const valoracionNum = parseFloat((valoracionTd?.textContent ?? '').trim().replace(',', '.'));
        const mismatch = !isNaN(valoracionNum) && valoracionNum !== 0 && Math.abs(sum - valoracionNum) > 0.005;
        totalTd.classList.toggle('mismatch', mismatch);
    }

    updateTotalRowTotal() {
        const dataRows = Array.from(this.tbody.querySelectorAll('tr')).filter(tr => tr.querySelector('td.aplicacion'));
        const sum = dataRows.reduce((acc, tr) => {
            const val = parseFloat((tr.querySelector('td.total')?.textContent ?? '').replace(',', '.'));
            return isNaN(val) ? acc : acc + val;
        }, 0);

        const totalRow = this.totalRow;
        if (!totalRow) return;
        const totalTd = totalRow.querySelector('td.total');
        if (!totalTd) return;

        const formatted = sum !== 0 ? this.formatHoras(sum).replace('.', ',') : '';
        const strong = totalTd.querySelector('strong');
        if (strong) strong.textContent = formatted;
        else totalTd.textContent = formatted;

        const valoracionTd = totalRow.querySelector('td.tipoComponente');
        const valoracionNum = parseFloat((valoracionTd?.textContent ?? '').trim().replace(',', '.'));
        const mismatch = !isNaN(valoracionNum) && valoracionNum !== 0 && Math.abs(sum - valoracionNum) > 0.005;
        totalTd.classList.toggle('mismatch', mismatch);
    }

        //#region FORMAT HORAS
    formatHoras(valor) {
        const num = Number(valor);
        if (isNaN(num)) return '';
        if (Number.isInteger(num)) return num.toString();
        return parseFloat(num.toFixed(2)).toString().replace('.', ',');
    }
    
    async onAddPeticionFacturableClick() {

        if(!this.petSelected) {
            this.modal.openSearchModal();
        } else if(this.petSelected) {
            const idPeticion = this.petSelected.idPeticion;
            this.modal.openEditModal(idPeticion, null);
        }
    }


}

customElements.define("valoraciones-gadget-component", ValoracionesGadget); 