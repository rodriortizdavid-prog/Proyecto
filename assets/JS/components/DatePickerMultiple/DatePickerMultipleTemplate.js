export const mainTemplate = `
    <div id="containerDatePickerMultiple">
        <slot name="datePickerComponent1" id="datePicker1"></slot>
        <slot name="datePickerComponent2" id="datePicker2"></slot>
    </div>
`;

export const componentStyle = `
    <style>
        #containerDatePickerMultiple{
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 20px;
        }

        /*  COLUMNA */
        :host(#componenteAñadirEventoCalendario) #containerDatePickerMultiple{
            display: flex !important;
            flex-direction: column !important;
            align-items: start !important;
            gap: 20px !important;
        }

        
        :host(#validacionDatepicker)  #containerDatePickerMultiple{
            margin-left: 1rem !important;
        }
            
        :host(#rechazadoDatepicker) #containerDatePickerMultiple {
            margin-left: 1rem;
        }

        :host(.ocultoDatepicker) #containerDatePickerMultiple {
            display: none !important;
        }

        :host(.sorted) {
            width: 55% !important;
        }

    </style>
`;