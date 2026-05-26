export const mainTemplate = `
    <div id="containerDatePicker">
        <label id="date-label">{dateLabel}</label>
        <input type="text" id="fecha" placeholder="DD/MM/YYYY" maxlength="10" 
       class="fechasValidacion fechaFin form-control form-control-sm"
       pattern="\d{0,2}/?\d{0,2}/?\d{0,4}">
    </div>
`;

export const componentStyle = `
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css" rel="stylesheet"
        integrity="sha384-KK94CHFLLe+nY2dmCWGMq91rCGa5gtU4mk92HdvYe+M/SXH301p5ILy+dN9+nJOZ" crossorigin="anonymous">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
    <style>
        #containerDatePicker{
            display: flex;
            align-items: center;
            gap: 10px;
        }

        :host(.weekDatePicker) #containerDatePicker{
            gap: 0px !important;
        }
        
        :host(.datePickerFechasColumna) #containerDatePicker{
            flex-direction: column !important;
        }

        label {
            flex-shrink: 0;
            white-space: nowrap;
        }
    
        :host(.datePickerFechasColumna){
            width: 100%;
        }
    
        :host(.componenteEvento2) label{
            margin-right:64.5%;
        }
  
        :host(.componenteEvento1) label{
            margin-right:60%;
        }    

        :host(.inputForm) input{
            background-color: transparent;
            border: 0;
            margin: 0;
            padding: 0;
            padding-left: 10px;
            margin-bottom: 10px;
        }

        :host(.inputForm) input:focus{
           outline:none;       
        }
        

        /*  FORM CONTROL */
        :host(.controlForm) input{
            display: block;
            width: 100%;
            padding: 0.375rem 0.75rem;
            font-size: 1rem;
            font-weight: 400;
            line-height: 1.5;
            color: #212529;
            background-color: #fff;
            background-clip: padding-box;
            border: 1px solid #ced4da;
            border-radius: 0.375rem;
            transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
            padding: 0.25rem 0.5rem;
            font-size: 0.875rem;
            border-radius: 0.25rem;
        }

        :host(.controlForm) input:focus {
            color: #212529;
            background-color: #fff;
            border-color: #86b7fe;
            outline: 0;
            box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        }

        :host(.controlForm) input::placeholder {
            color: #6c757d;
            opacity: 1;
        }

        :host(.controlForm) input:disabled,
        :host(.controlForm) input[readonly] {
            background-color: #e9ecef;
            opacity: 1;
        }

        :host(.td-SinEstilo) input {
            border: none;
            background: transparent !important;
            appearance: none; /* Oculta los estilos nativos del sistema */
            pointer-events: none; /* Desactiva la interacción */
            width: 100%;
            font-size: inherit;
        }
            
        :host(.dateClosed) input {
            color: red;
        }

        :host(.clearFilterDatePicker) input {
            padding: 0.5rem !important;
        }

        :host(.noGapDatePicker) #containerDatePicker {
            gap: 0px;
        }

        :host(.noGapDatePicker) #date-label {
            margin-right: 0.5rem;
        }

        :host(.onlything) input {
            background-color: #ffffff !important;
        }

        :host input.disabled {
            background-color: #e9ecef !important;
            pointer-events: none;
        }

        
        </style>
`;
