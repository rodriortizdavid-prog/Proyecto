export const mainTemplate = `
    <div class="export-excel-container">
        <button id="buttonDescargaExcel" class="excel-button" tabindex="0" type="button" title="Excel">
            <div class="excel-icons">
                <i class="fas fa-download" id="excelIcon"></i> 
                <i class="fas fa-spinner fa-spin" aria-hidden="true" id="spinnerIcon"></i>
                <span class="excel-text">Excel</span>
            </div>
        </button>
    </div>
`;

export const componentStyle = `
    <style>
        :host {
            display: inline-block;
            margin: 0;
            padding: 0;
        }

        .export-excel-container {
            display: inline-flex;
            align-items: center;
            margin: 0;
            padding: 0;
        }

        .excel-button {
            background-color: transparent !important;
            color: white !important;
            border: none !important;
            outline: none !important;
            cursor: pointer !important;
            padding: 0.5rem !important;
            margin: 0 !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 0.875rem !important;
            transition: color 0.2s ease !important;
        }

        .excel-button:hover {
            color: #e5e7eb !important;
        }

        .excel-icons {
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 0.25rem !important;
            white-space: nowrap !important;
        }

        .excel-text {
            font-size: 0.875rem !important;
            font-weight: 500 !important;
        }

        .disabledExcel {
            color: #9ca3af !important;
            cursor: not-allowed !important;
        }

        .disabledExcel:hover {
            color: #9ca3af !important;
        }

        /* Spinner específico - SIN display: none !important */
        #spinnerIcon {
            color: white !important;
            font-size: 0.875rem !important;
        }

        /* Asegurar que la animación funcione */
        .fa-spin {
            animation: fa-spin 2s infinite linear !important;
        }

        @keyframes fa-spin {
            0% {
                transform: rotate(0deg);
            }
            100% {
                transform: rotate(360deg);
            }
        }

        /* Asegurar que no afecte al layout del padre */
        .export-excel-container * {
            box-sizing: border-box !important;
        }
    </style>
`;