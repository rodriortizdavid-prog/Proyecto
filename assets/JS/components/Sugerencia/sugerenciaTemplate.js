export const mainTemplate = `
    <div class="dt-buttons btnSugerencia">
        <button id="buttonDescargaSugerencia" class="" tabindex="0" type="button" title="Sugerencia">
        <div id="divIcons">
            <i class="fa-solid fa-comments" id="sugerenciaIcon"></i> 
            <i class="fa fa-spinner fa-spin" aria-hidden="true" id="spinnerIcon"></i>
            Sugerencias
        <div>
            </button>
    </div>
`;

export const componentStyle = `
    <style>

        #buttonDescargaSugerencia {
            background-color: transparent; /* Color de fondo azul */
            color: white;
            border:0;
            padding: 0.5rem !important;
            outline: none;
        }

        #divIcons{
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
        }

        .disabledSugerencia {
            color: #b3b3b3 !important; /* Color de texto gris */
            cursor: not-allowed; /* Cambia el cursor para indicar que está deshabilitado */
        }
            

    </style>
`;