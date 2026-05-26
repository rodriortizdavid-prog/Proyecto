export const componentStyle = `
    <style>
        * {
            box-sizing: border-box;
        }

        #myInput {
            background-image: url('../assets/IMG//searchicon.png');
            background-position: 10px 10px;
            background-repeat: no-repeat;
            width: 300px;
            font-sizse: 16px;
            padding: 12px 20px 12px 40px;
            border: 1px solid #ddd;
            margin-bottom: 0rem;
            height: 40px;
        }

        :host(.searchValidation) #myInput {
            margin-left: 1rem;
        }

        :host(.searchConsulta) #myInput {
            margin-left: 0rem !important;
        }

        .disabledFilter {
            color: #b3b3b3 !important; /* Color de texto gris */
            cursor: not-allowed; /* Cambia el cursor para indicar que está deshabilitado */
        }

        .disabledFilter::placeholder {
            color: #b3b3b3 !important; /* Color de texto gris */
        }

        :host(.searchSort) #myInput {
            background-image: none !important; /* Elimina la imagen de fondo */
            font-size: 10.5px; /* Cambia este valor al tamaño que desees */
            background-position: 0px 0px;
            background-repeat: no-repeat !important; 
            padding: 12px 2px 12px 10px;
            width: 98% !Important; /* Cambia este valor al ancho que desees */
        }

        :host(.searchLarge) #myInput {
            width: 450%;
            font-size: 16px;
            padding: 12px 20px 12px 40px;
        }

        :host(.search-input) #myInput {
            width: 100% !important;
            padding: 14px 16px !important;
            border: none !important;
            outline: none !important;
            background: transparent !important;
            font-size: 14px !important;
        }

        :host(.search-inputIcon) #myInput {
            background-image: url('../assets/IMG//searchicon.png');
            background-position: 10px 10px;
            background-repeat: no-repeat;
            width: 100% !important;
            padding: 12px 20px 12px 40px;
            border: none !important;
            outline: none !important;
            font-size: 14px !important;
        }

        :host(.searchOculto) #myInput {
            display: none !important;
        }

    </style>
`;


export const mainTemplate = `
    <input type="search" id="myInput" placeholder="{placeholder}" title="{title}">
`;