export const mainTemplate = `
    <div class="dt-buttons btnDocuments">
        <button id="buttonDescargaDocuments" class="" tabindex="0" type="button" title="Documento">
        <div id="divIcons">
            <i class="fas fa-book" id="documentoIcon"></i> 
            <i class="fa fa-spinner fa-spin" aria-hidden="true" id="spinnerIcon"></i>
            Manual
        <div>
            </button>
    </div>
`;

export const componentStyle = `
    <style>

        #buttonDescargaDocuments{
            background-color: transparent; /* Color de fondo azul */
            color: white;
            border:0;
            outline: none;
        }

        #divIcons{
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 5px;
        }

        .disabledDocuments {
            color: #b3b3b3 !important; /* Color de texto gris */
            cursor: not-allowed; /* Cambia el cursor para indicar que está deshabilitado */
        }
            

    </style>
`;


