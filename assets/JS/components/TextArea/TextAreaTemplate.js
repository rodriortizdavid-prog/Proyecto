export const mainTemplate = `
    <div id="textAreaContainer">
        <div id="text-container" class="editable-container">
            <input id="editable-input" class="editable editable-input" type="text" value="Texto inicial"/>
            <textarea id="editable-max-textarea" wrap="soft" class="editable editable-input editable-max-textarea"></textarea>
            <button id="edit-button" class="btn btnActivo">Editar</button>
        </div>

        <!-- Capa semitransparente que cubre toda la página -->
        <div id="editable-layer" class="editable-layer hidden">
            <textarea id="editable-textarea" class="editable-textarea"></textarea>
        </div>
    </div>
`;

export const componentStyle = `
    <!-- TIPPY -->
    <script src="https://unpkg.com/@popperjs/core@2"></script>
    <script src="https://unpkg.com/tippy.js@6"></script>
    <script src="https://unpkg.com/tippy.js@6.3.1/dist/tippy-bundle.umd.min.js"></script>

        <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css" rel="stylesheet"
            integrity="sha384-KK94CHFLLe+nY2dmCWGMq91rCGa5gtU4mk92HdvYe+M/SXH301p5ILy+dN9+nJOZ" crossorigin="anonymous">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
        <style>

        .editable-container{
            display: flex;
            flex-direction: column; /* Cambiar a columna para textarea grande */
            height: 100%; /* Usar altura completa disponible */
        }        

        /*  FORM CONTROL */
        :host(.controlForm) input,
        :host(.controlForm) #editable-max-textarea{
            display: block;
            width: 100%;
            padding: 0.375rem 0.75rem !important;
            font-size: 1rem !important;
            font-weight: 400 !important;
            line-height: 1.5 !important;
            color: #212529;
            background-color: #fff;
            background-clip: padding-box;
            border: 1px solid #ced4da;
            border-radius: 0.375rem;
            transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
            padding: 0.25rem 0.5rem;
            font-size: 0.75rem !important;
            border-radius: 0.25rem;
            text-overflow: ellipsis !important;
        }

        :host(.controlForm) #editable-max-textarea{
            flex: 1; /* Usar espacio disponible */
            height: 100% !important; /* Altura completa */
            min-height: 6rem; /* Altura mínima */
            max-height: none !important; /* Remover restricción máxima */
            resize: none;
        }

        :host(.descripcionEvento){
            height: 5rem !important;
        }

        .editable {
            outline: none !important;
            border: none;
            padding: 5px;
            color: #333;
            text-align: left;
            border-radius: 5px;
        }

        #editable-input:not(:focus) {
            text-overflow: ellipsis;
            overflow: hidden;
            white-space: nowrap;
        }
        #editable-input:focus {
            text-overflow: unset;
            overflow: auto;
            white-space: normal;
        }

        input.editable-input {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis !important;
        }

        .editable:focus {
            outline: none;
        }

        .readOnlyTextArea {
            background-color:rgb(214, 218, 222) !important;
            border-color: #ccc !important;
            width: 100%;
        }

        /* Capa semitransparente que cubre toda la página */
        .editable-layer {
            position: fixed;
            /* Cubre toda la página */
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            /* Fondo semitransparente */
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        }

        .editable-layer.hidden {
            display: none;
            /* Se oculta la capa cuando no se necesita */
        }

        .editable-textarea {
            width: 60%;
            height: 20rem;
            max-height: 20rem;
            padding: 1rem;
            font-size: 1.1rem;
            font-family: 'Arial', sans-serif;
            border-radius: 10px;
            outline: none !important;
            resize: none;
            border-radius: 30px;
            border: 3px solid rgb(166, 21, 227);
            box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease-in-out;
            overflow-y: auto; /* Asegura que el contenido adicional sea desplazable */
        }

        :host(.td-SinEstilo) input{
            border: none;
            background: transparent !important;
            appearance: none; /* Oculta los estilos nativos del sistema */
            pointer-events: none; /* Desactiva la interacción */
            width: 100%;
        }

        :host(.td-SinEstiloHabilitado) input{
            border: none !important;
            border-color: transparent !important;
            background: transparent !important;
            appearance: none; /* Oculta los estilos nativos del sistema */
            width: 100%;
        }

        :host(.disabledInput) input{
            border-color: transparent !important; 
            border: none !important;
            outline: none !important;
            background-color: var(--bs-secondary-bg) !important;
            box-shadow: none !important;
        }

        :host(.camposSinEstiloTextArea) input{
            background: transparent !important;
            appearance: none; /* Oculta los estilos nativos del sistema */
        }

        :host(.alegacionesTextArea) #editable-max-textarea{
            flex: 1;
            height: 100% !important;
            min-height: 0rem !important;
            max-height: none !important; /* Remover restricción */
        }

        :host(.alegacionesAdminTextArea) #editable-max-textarea{
            flex: 1;
            height: 100% !important;
            min-height: 0rem;
            max-height: none !important; /* Remover restricción */
        }

        /* Asegurar que el componente use toda la altura disponible */
        :host {
            display: flex;
            flex-direction: column;
            height: 100%;
        }

        #textAreaContainer {
            display: flex;
            flex-direction: column;
            height: 100%;
        }

        :host(.entrevistadosTextArea) #editable-max-textarea{
            height: 5rem;
            max-height: 5rem;
        }

        :host(.consultaIncurridosTextArea) #editable-max-textarea{
            height: 5rem;
            max-height: 5rem;
        }

        #edit-button {
            height: 2rem; /* Ajusta la altura del botón */
            padding: 0.25rem 0.5rem; /* Ajusta el padding interno */
            font-size: 0.875rem; /* Ajusta el tamaño de la fuente */
            margin-left: 0.5rem; /* Añade un margen a la izquierda */
            background-color: rgb(166, 21, 227) !important ; /* Establece el color de fondo */
            color: white !important; /* Establece el color del texto */
        }

        .max-textarea-layer textarea {
            height: 30rem !important; /* Ajusta la altura del textarea */
            max-height: 30rem !important; /* Ajusta la altura del textarea */
        }

        :host(.alegacionesMaxAreas) textarea {
            margin-top: 10rem !important; /* Añade un margen superior */
            height: 10rem !important; /* Ajusta la altura del textarea */
        }

        /* Personalización del scrollbar */
        .editable-textarea::-webkit-scrollbar {
            width: 8px; /* Ancho del scrollbar */
        }

        .editable-textarea::-webkit-scrollbar-thumb {
            background-color: rgb(166, 21, 227); /* Color del scrollbar */
            border-radius: 10px; /* Bordes redondeados */
        }

        .editable-textarea::-webkit-scrollbar-thumb:hover {
            background-color: rgb(140, 18, 200); /* Color al pasar el mouse */
        }

        .editable-textarea::-webkit-scrollbar-track {
            background: #f1f1f1; /* Fondo del track del scrollbar */
            border-radius: 10px; /* Bordes redondeados del track */
            margin: 20px; /* Reduce el espacio del track para hacerlo más bajo */
        }

        :host(.tituloDisponibilidad) #editable-max-textarea {
            height: 8rem !important; /* Ajusta la altura del textarea */
            max-height: 8rem !important; /* Ajusta la altura del textarea */
        }


        


    </style>
`;
