import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './DatePickerTemplate.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';

export class DatePicker extends HTMLElementBase {

    // #region Class variables:
    static DATE_FORMAT = "DD/MM/YYYY";
    static DATE_FORMAT_BBDD = "YYYY-MM-DD";

    fechaAntigua = null; // Almacena la fecha previa
    ignoreInputEvent = false; // Flag para evitar disparar eventos innecesarios
    fpInstance = null; //Flatpickr
    mesActual = null; // Mes actual
    añoActual = null; // Año actual
    mesFormateado = null; // Mes formateado
    fechaAntiguaValida = null; // Fecha antigua válida
    _emitEnabled = false; // Controla si se emiten eventos o no
    currentMonday = null;
    currentSunday = null;
    isSelectingWeek = false;

    // #endregion

    // #region Getters and setters for attributes:

    get labelText() {
        return this.dataset.labelText;
    }

    get defaultDate() {
        return this.dataset.defaultDate;
    }

    get firstDay() {
        return this.dataset.firstDay;
    }

    get lastDay() {
        return this.dataset.lastDay;
    }

    get keyPress() {
        return this.dataset.keyPress;
    }

    get minDate() {
        return this.dataset.minDate;
    }

    get maxDate() {
        return this.dataset.maxDate;
    }

    get onlytMonth() {
        return this.dataset.onlyMonth;
    }

    get onlyYear() {
        return this.dataset.onlyYear;
    }

    get WeekDatePicker() {
        return this.dataset.weekDatePicker;
    }
    // #endregion

    // #region Properties to store references to DOM elements in the component's template:

    get $fechaInicio() {
        return this.shadowRoot.getElementById("fechaInicio")
    }

    get $inputDate() {
        return this.shadowRoot.getElementById("fecha")
    }

    // #endregion

    // #region HTMLElement:

    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
    }

    connectedCallback() {
        this.#render();
        this.#initDatePicker();
    }

    // #endregion

    // #region Event Handlers:   

    //#region ONLY MONTH CHANGED
    _onlyMonthInputChanged(event) {
        // Solo permitir números y /
        let valor = event.target.value.replace(/[^0-9\/]/g, '');

        if (valor.length > 7) {
            valor = valor.slice(0, 7);
            event.target.value = valor;
        }

        // Actualizar el valor del campo
        event.target.value = valor;


        // Si hay letras, revertir
        if (/[a-zA-Z]/.test(valor)) {
            event.target.value = this.fechaAntiguaValida;
            return;
        }

        // No permitir más de una barra
        if ((valor.match(/\//g) || []).length > 1) {
            event.target.value = this.fechaAntiguaValida;
            return;
        }

        // Si se escribe solo una barra al principio, borrarla
        if (valor.length === 1 && valor === "/") {
            event.target.value = "";
            return;
        }

        // Insertar automáticamente barra después de 2 dígitos (MM)
        if (/^\d{2}$/.test(valor)) {
            if (this.fechaAntiguaValida && this.fechaAntiguaValida.endsWith("/") && !valor.endsWith("/")) {
                event.target.value = valor;
            } else {

                if (valor > "12") {
                    valor = "12";
                } else if (valor === "00") {
                    valor = "01";
                }

                event.target.value = valor + "/";
            }
            this.fechaAntiguaValida = event.target.value;
            return;
        }

        // Insertar automaticamente un 0 al principio si el campo es solo un digito + barra
        if (/^\d\/$/.test(valor)) {
            event.target.value = `0${valor}`;
            this.fechaAntiguaValida = event.target.value;
            return;
        }


        // Si la expresión es MM/YYYY
        if (/^\d{2}\/\d{4}$/.test(valor)) {
            let [mes, año] = valor.split("/");

            // Validar mes
            if (parseInt(mes) > 12) mes = "12";
            if (mes === "00") mes = "01";

            // Si el año es 0000, se cambia al año actual
            if (año === "0000") {
                año = new Date().getFullYear().toString();
            }

            // El año no puede ser mayor al actual
            if (parseInt(año) > new Date().getFullYear()) {
                año = new Date().getFullYear().toString();
            }

            event.target.value = `${mes}/${año}`;
            this.#onlyMonthProcessarFecha(event.target.value);
            this.fechaAntiguaValida = event.target.value;
            return;
        }

        this.fechaAntiguaValida = event.target.value;
    }

    //#region ONLY YEAR CHANGED
    _onlyYearInputChanged(event) {
        // Solo permitir números
        let valor = event.target.value.replace(/[^0-9]/g, '');

        if (valor.length > 4) {
            valor = valor.slice(0, 4);
            event.target.value = valor;
        }
        // Actualizar el valor del campo
        event.target.value = valor;
        // Si hay letras, revertir
        if (/[a-zA-Z]/.test(valor)) {
            event.target.value = this.fechaAntiguaValida;
            return;
        }
        this.fechaAntiguaValida = event.target.value;
        // Si la expresión es YYYY
        if (/^\d{4}$/.test(valor)) {
            let año = valor;
            // Si el año es 0000, se cambia al año actual
            if (año === "0000") {
                año = new Date().getFullYear().toString();
                event.target.value = año;
                this.fechaAntiguaValida = event.target.value;
            }

            this.#onlyYearProcessarFecha(event.target.value);
            return;
        }
    }

    //#region INPUT CHANGED
    _inputChanged(event) {
        // Solo se permiten numeros y / como caracteres, si se ingresa otro caracter se borra
        let valor = event.target.value;
        valor = valor.replace(/[^0-9\/]/g, '');


        // Actualizar el valor del campo de entrada después de eliminar los caracteres no permitidos
        event.target.value = valor;

        if (/[a-zA-Z]/.test(valor)) {
            event.target.value = this.fechaAntiguaValida;
            return;
        }

        // Compobar que cada parte tenga el numero de digitos correctos
        let [dia, mes, año] = valor.split("/");

        if ((dia && (dia.length > 2 || !/^\d+$/.test(dia))) ||
            (mes && (mes.length > 2 || !/^\d+$/.test(mes))) ||
            (año && (año.length > 4 || !/^\d+$/.test(año))) ||
            (valor.match(/\//g) || []).length > 2) { // Nueva validación para evitar más de dos barras
            // Si la fecha antigua son dos numeros, y valor son 3, añadimos una barra antes del tercer numero
            if (/^\d{2}$/.test(this.fechaAntiguaValida) && /^\d{3}$/.test(valor)) {
                event.target.value = `${valor.slice(0, 2)}/${valor.slice(2)}`;
                return;
            }

            // Lo mismo para el mes
            if (/^\d{2}\/\d{2}$/.test(this.fechaAntiguaValida) && /^\d{2}\/\d{3}$/.test(valor)) {
                event.target.value = `${valor.slice(0, 5)}/${valor.slice(5)}`;
                return;
            }

            const cursorPos = event.target.selectionStart; // Guardar la posición del cursor
            event.target.value = this.fechaAntiguaValida;
            // Restaurar la posición del cursor
            if (['deleteContentBackward', 'deleteContentForward'].includes(event.inputType)) {
                const offset = event.inputType === 'deleteContentBackward' ? 1 : 0;
                event.target.setSelectionRange(cursorPos + offset, cursorPos + offset);
            } else {
                event.target.setSelectionRange(cursorPos - 1, cursorPos - 1);
            }
            return;
        }

        // Si el valor es / y no hay nada escrito borrar
        if (valor.length === 1 && valor === "/") {
            event.target.value = "";
            return;
        }

        // Si el valor tiene // quitamos la última y no continuamos
        if (valor.endsWith("//")) {
            valor = valor.slice(0, -1);
            // Si despues de borrar una / si estaba // solo queda en el input una /, la borramos
            if (valor === "/") {
                valor = valor.slice(0, -1);
            }
            event.target.value = valor;
            return;
        }

        // Si la cadena es \d{2} añadir un / al final (DIA)
        if (/^\d{2}$/.test(valor)) {
            // Si la fecha antigua termina en / y la nueva no, no añadimos / ya que indica que se está borrando
            if (this.fechaAntiguaValida && this.fechaAntiguaValida.endsWith("/") && !valor.endsWith("/")) {
                event.target.value = valor;
            } else {
                event.target.value = valor + "/"; // Valor Inicial
            }
            this.fechaAntiguaValida = event.target.value;
            return;
        }

        // Si la expresión es \d{1,2}\/\d{2} y si el mes es mayor a 12 ponemos el valor a 12 y añadimos un / al final (MES)
        if (/^\d{1,2}\/\d{2}$/.test(valor)) {
            // Si la fecha antigua tiene // y la nueva no, no continuamos
            if (this.fechaAntiguaValida.includes("//") && !valor.includes("//")) {
                event.target.value = this.fechaAntiguaValida;
                return;
            }

            let [dia, mes] = valor.split("/");
            // Si la fecha antigua termina en / y la nueva no, no añadimos / ya que indica que se está borrando
            if (this.fechaAntiguaValida && this.fechaAntiguaValida.endsWith("/") && !valor.endsWith("/")) {
                event.target.value = `${dia}/${mes}`;
            } else {
                event.target.value = `${dia}/${mes}/`; // Valor Inicial
            }

            this.fechaAntiguaValida = event.target.value;
            return;
        }

        // Verificamos si la fecha antigua tiene formato d{1}//d{1,4} (un dígito, luego dos barras y 1-4 dígitos)
        if (/^\d{1}\/\/\d{1,4}$/.test(this.fechaAntiguaValida) && /^\d{2}\/\/\d{1,4}$/.test(valor)) {
            // Posicionamos el cursor entre las dos barras en la nueva fecha
            event.target.setSelectionRange(3, 3);
        }

        // Si la cadena es \d{1,2}\/\d{1,2}\/\d{4} y si el año es mayor a 9999 ponemos el valor a 9999 y llamamos a procesarFecha
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) {
            let [dia, mes, año] = valor.split("/");
            if (parseInt(año) > 9999) {
                año = "9999";
            }
            if (parseInt(mes) > 12) {
                mes = "12";
            }

            // Si el dia o mes son 00, se cambian a 01
            if (dia === "00") {
                dia = "01";
            }

            if (mes === "00") {
                mes = "01";
            }

            // Si el año es 0000 se cambia al año actual
            if (año === "0000") {
                año = new Date().getFullYear().toString();
            }

            // Verificar si el día es válido para el mes y año dados
            let fecha = new Date(parseInt(año), parseInt(mes) - 1, parseInt(dia));
            // Comprobar si el día de la fecha creada coincide con el día ingresado
            if (fecha.getDate() !== parseInt(dia)) {
                // Si el día no es válido, ajustar al último día del mes
                // Crear una nueva fecha con el día 0 del mes siguiente, lo que ajusta al último día del mes actual
                fecha = new Date(parseInt(año), parseInt(mes), 0);
                // Obtener el último día válido del mes
                dia = fecha.getDate();
            }

            // Asignar el valor final al input
            const cursorPos = event.target.selectionStart; // Guardar la posición del cursor
            event.target.value = `${dia}/${mes}/${año}`;
            event.target.setSelectionRange(cursorPos, cursorPos); // Restaurar la posición del cursor

            this.#procesarFecha(event.target.value);
            this.fechaAntiguaValida = event.target.value;
            return;
        }

        this.fechaAntiguaValida = event.target.value;
    }

    //#region BLUR CHANGED
    _blurChange(event) {

        if (this.fechaAntiguaValida instanceof Date) {
            // Convertir la fecha a una cadena en formato 'DD/MM/YYYY'
            this.fechaAntiguaValida = moment(this.fechaAntiguaValida).format(DatePicker.DATE_FORMAT);
        }


        if (this.$inputDate.value === this.fechaAntiguaValida) {
            return;
        }


        this.$inputDate.value = this.fechaAntiguaValida;
        // En los dias y meses de un solo digito se añade un 0 delante

        // Si la fecha antigua es null o no tiene el formato correcto, no hacemos nada
        if (!this.fechaAntiguaValida || !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(this.fechaAntiguaValida)) {
            return;
        }

        let [dia, mes, año] = this.fechaAntiguaValida.split("/");

        if (dia && dia.length === 1) {
            dia = `0${dia}`;
        }

        if (mes && mes.length === 1) {
            mes = `0${mes}`;
        }

        const valorMax = `${dia}/${mes}/${año}`;

        // Aqui no comprobamos la fecha
        if (valorMax.length !== 10) {
            this.styleError();
            return;
        }
        // Comprobamos que la fecha sea válida
        else {
            // Comprobar si la el mes es mayor a 12, si lo es se pone a 12
            let [dia, mes, año] = this.fechaAntiguaValida.split("/");
            if (parseInt(mes) > 12) {
                mes = "12";
            }

            // Ponemos 2 digitos al dia y al mes si solo tiene 1
            if (dia && dia.length === 1) {
                if (dia === "0") {
                    dia = "01";
                } else {
                    dia = `0${dia}`;
                }
            }

            if (mes && mes.length === 1) {
                if (mes === "0") {
                    mes = "01";
                } else {
                    mes = `0${mes}`;
                }
            }

            // Verificar si el día es válido para el mes y año dados
            let fecha = new Date(parseInt(año), parseInt(mes) - 1, parseInt(dia));
            // Comprobar si el día de la fecha creada coincide con el día ingresado
            if (fecha.getDate() !== parseInt(dia)) {
                // Si el día no es válido, ajustar al último día del mes
                // Crear una nueva fecha con el día 0 del mes siguiente, lo que ajusta al último día del mes actual
                fecha = new Date(parseInt(año), parseInt(mes), 0);
                // Obtener el último día válido del mes
                dia = fecha.getDate();
            }
            // Asignar el valor final al input
            this.$inputDate.value = `${dia}/${mes}/${año}`;
            // Comprobar si la fecha se ha modificado
            if (this.fechaAntiguaValida !== this.$inputDate.value) {
                this.styleChange();
            }
            this.#procesarFecha(this.$inputDate.value);
        }
    }

    // #endregion

    // #region Private Methods:
    /**
     * Método para renderizar el contenido del componente.
     */
    //#region RENDER
    #render() {
        var mainTemplate = componentTemplate.mainTemplate.stringFormat({
            dateLabel: this.labelText
        });

        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle2}
            ${componentTemplate.componentStyle}
        `;

        var template = document.createElement('template');
        template.innerHTML = mainTemplate;
        var div = template.content.cloneNode(true);

        if (this.labelText == null) {
            div.querySelector('#date-label').remove();
        }

        this.shadowRoot.appendChild(div);
    }
    //#region INIT DATEPICKER
    #initDatePicker() {

        var fechaActual = new Date();

        switch (this.defaultDate) {
            case "today":
                break;
            case "yesterday":
                fechaActual.setDate(fechaActual.getDate() - 1); // Restar un día
                break;
            case "tomorrow":
                fechaActual.setDate(fechaActual.getDate() + 1); // Sumar un día
                break;
            case "FirstCurrentWeek": {
                const day = fechaActual.getDay();
                const diff = (day === 0 ? -6 : 1) - day;
                fechaActual.setDate(fechaActual.getDate() + diff);
                break;
            }
            case "LastCurrentWeek": {
                const day2 = fechaActual.getDay();
                const diff2 = (day2 === 0 ? -6 : 1) - day2;
                fechaActual.setDate(fechaActual.getDate() + diff2 + 6);
                break;
            }
            case "firstCurrentMonth":
                fechaActual.setDate(1); // Día 1
                break;
            case "lastCurrentMonth":
                fechaActual.setMonth(fechaActual.getMonth() + 1); // Mes siguiente
                fechaActual.setDate(0); // Establecer el día como 0, lo que ajusta a último día del mes anterior
                break;
            case "firstPreviousMonth":
                fechaActual.setMonth(fechaActual.getMonth() - 1); // Mes anterior
                fechaActual.setDate(1); // Día 1
                break;
            case "lastPreviousMonth":
                fechaActual.setDate(0); // Establecer el día como 0, lo que ajusta a último día del mes anterior
                break;
            case "firstCurrentYear":
                fechaActual.setMonth(0); // Mes 1
                fechaActual.setDate(1); // Día 1
                break;
            case "lastCurrentYear":
                fechaActual.setFullYear(fechaActual.getFullYear() + 1); // Establecer el año siguiente
                fechaActual.setMonth(0); // Establecer el mes como enero (0)
                fechaActual.setDate(0); // Establecer el día como 0, lo que ajusta a último día del mes anterior (diciembre)
                break;
            case "firstCurrentWeek":
                var day = fechaActual.getDay();
                var diff = (day === 0 ? -6 : 1) - day;
                fechaActual.setDate(fechaActual.getDate() + diff);
                break;
            case "max":
                fechaActual.setFullYear(10000); // Año 10000
                fechaActual.setMonth(0); // Establecer el mes como enero (0)
                fechaActual.setDate(0); // Establecer el día como 0, lo que ajusta a último día del mes anterior (diciembre)
                break;
            default:
                let fechaValida = moment(this.defaultDate, DatePicker.DATE_FORMAT, true).isValid();
                if (fechaValida) {
                    fechaActual = moment(this.defaultDate, DatePicker.DATE_FORMAT).format(DatePicker.DATE_FORMAT)
                } else {
                    fechaActual = null;
                }
        }

        this.#initCampoFecha(fechaActual); // Cambia el valor por defecto según sea necesario
    }
    /*
     * Método para encapsular la lógica de flatConsulta.
     */
    //#region INIT CAMPO FECHA
    #initCampoFecha(defaultDate) {

        let config;
        this.fechaAntigua = defaultDate;
        this.mesActual = new Date(this.minDate).getMonth() + 1;
        // Obtiene el año actual del objeto 'PeriodoDesdeFormateado'
        this.añoActual = new Date(this.minDate).getFullYear();
        // Formatea el mes actual para asegurar que tenga dos dígitos
        this.mesFormateado = this.mesActual < 10 ? `0${this.mesActual}` : this.mesActual;
        this.fechaAntiguaValida = defaultDate;

        if (this.onlytMonth) {
            // Si el campo es solo mes/año, desactivamos la interacción con el input
            const styleGlobal = document.createElement('style');
            styleGlobal.textContent = `
            .flatpickr-current-month .numInputWrapper {
                pointer-events: none; /* Desactiva la interacción */
            }
            `;
            document.head.appendChild(styleGlobal);

            // El campo solo permite mes/año Modificamos ls fecha default de year-month a month/year
            defaultDate = this.defaultDate;
            if (/^\d{4}-\d{2}$/.test(this.defaultDate)) {
                // Si el formato es YYYY-MM, lo convertimos a MM/YYYY
                const [year, month] = this.defaultDate.split("-");
                defaultDate = `${month}/${year}`;
            }

            config = {
                defaultDate: defaultDate,
                locale: "es", // Asegúrate de que el archivo de idioma está cargado
                allowInput: false,
                maxDate: this.maxDate,

                plugins: [
                    new monthSelectPlugin({
                        shorthand: true, // Muestra "Jul" en lugar de "Julio"
                        dateFormat: "m/Y", // Valor que se guarda (ej: "07/2025")
                        altFormat: "F Y" // Texto visible en el input (ej: "Julio 2025")
                    })
                ],
                onChange: (selectedDates, dateStr, instance) => {
                    this.fechaAntiguaValida = dateStr;
                    this._blurChange();
                }

            };

        } else if (this.onlyYear) {

            // Desactiva la interacción con el input
            const styleGlobal = document.createElement("style");
            styleGlobal.textContent = `
                .onlyYearDatepicker .flatpickr-current-month .numInputWrapper {
                    pointer-events: none;
                }
                .onlyYearDatepicker .flatpickr-yearSelect {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 0.5rem;
                    padding: 0.5rem;
                }
                .onlyYearDatepicker .flatpickr-yearSelect .year-option {
                    cursor: pointer;
                    padding: 0.5rem;
                    border-radius: 0.25rem;
                    text-align: center;
                }
                .onlyYearDatepicker .flatpickr-yearSelect .year-option:hover {
                    background: #efefef;
                }
                /* Ocultar select y label de mes */
                .onlyYearDatepicker .flatpickr-current-month .flatpickr-monthDropdown-months,
                .onlyYearDatepicker .flatpickr-current-month .cur-month {
                    display: none !important;
                }
            `;
            // ...existing code...
            document.head.appendChild(styleGlobal);

            // Ajustamos defaultDate
            let defaultDate = this.defaultDate;
            if (/^\d{4}$/.test(this.defaultDate)) {
                defaultDate = this.defaultDate;
            }

            // Configuración del flatpickr SOLO AÑO
            config = {
                defaultDate: defaultDate,
                locale: "es",
                allowInput: false,

                // Plugin casero de grid de años
                plugins: [
                    (function yearSelectPlugin(pluginConfig = {}) {
                        return function (fp) {
                            let config = Object.assign({
                                    dateFormat: "Y",
                                    altFormat: "Y",
                                    yearsPerView: 12
                                },
                                pluginConfig
                            );

                            function buildYearGrid(centerYear) {
                                const container = document.createElement("div");
                                container.className = "flatpickr-yearSelect";

                                const half = Math.floor(config.yearsPerView / 2);
                                const start = centerYear - half;
                                const end = start + config.yearsPerView - 1;

                                for (let y = start; y <= end; y++) {
                                    const btn = document.createElement("div");
                                    btn.textContent = y;
                                    btn.className = "year-option";
                                    btn.addEventListener("click", () => {
                                        const date = new Date(y, 0, 1);
                                        fp.setDate(date, true);
                                        fp.close();
                                    });
                                    container.appendChild(btn);
                                }
                                return container;
                            }

                            function refreshGrid(year) {
                                const oldGrid = fp.calendarContainer.querySelector(".flatpickr-yearSelect");
                                if (oldGrid) oldGrid.remove();
                                fp.calendarContainer.appendChild(buildYearGrid(year));
                            }

                            return {
                                onReady() {

                                    // 🔹 Añadir la clase al contenedor del calendario
                                    fp.calendarContainer.classList.add('onlyYearDatepicker');

                                    fp.calendarContainer.querySelector(".flatpickr-days").style.display = "none";
                                    fp.calendarContainer.querySelector(".flatpickr-weekdays").style.display = "none";
                                    refreshGrid(fp.currentYear);
                                    fp.set("dateFormat", config.dateFormat);
                                    fp.set("altFormat", config.altFormat);

                                    const prev = fp.calendarContainer.querySelector(".flatpickr-prev-month");
                                    const next = fp.calendarContainer.querySelector(".flatpickr-next-month");

                                    prev.addEventListener("click", () => {
                                        fp.currentYear -= config.yearsPerView;
                                        refreshGrid(fp.currentYear);
                                    });

                                    next.addEventListener("click", () => {
                                        fp.currentYear += config.yearsPerView;
                                        refreshGrid(fp.currentYear);
                                    });
                                },
                                onOpen() {
                                    refreshGrid(fp.currentYear);
                                },
                                onValueUpdate(selectedDates, dateStr, instance) {
                                    if (selectedDates.length > 0) {
                                        const year = selectedDates[0].getFullYear();
                                        instance.input.value = year;
                                    }
                                },
                            };
                        };
                    })()
                ],

                onChange: (selectedDates, dateStr, instance) => {
                    this.fechaAntiguaValida = dateStr;
                    this._blurChange();
                },
            };

        } else if (this.WeekDatePicker) {

            // Añadir estilos globales para la selección de semana si no existen
            if (!document.getElementById('flatpickr-week-selected-style')) {
                const style = document.createElement('style');
                style.id = 'flatpickr-week-selected-style';
                style.textContent = `
                    .flatpickr-day.week-selected {
                        background: rgb(166, 21, 227) !important;
                        color: white;
                        border-radius: 0;
                        border-color: rgb(222, 206, 232, 1) !important;
                    }
                    .flatpickr-day.week-selected.start {
                        border-radius: 4px 0 0 4px;
                    }
                    .flatpickr-day.week-selected.end {
                        border-radius: 0 4px 4px 0;
                    }
                    .flatpickr-day.today {
                        border: none !important;
                        box-shadow: none !important;
                    }
                `;
                document.head.appendChild(style);
            }

            config = {
                dateFormat: "d/m/Y",
                locale: flatpickr.l10ns.es,
                defaultDate: defaultDate,
                minDate: this.minDate,
                onChange: (selectedDates) => {
                    if (!selectedDates.length) return;
                    this.selectWeek(selectedDates[0]);
                },
                onDayCreate: (_, __, ___, dayElem) => {
                    if (!this.currentMonday || !this.currentSunday) return;

                    const date = dayElem.dateObj;
                    if (!date) return;

                    if (date >= this.currentMonday && date <= this.currentSunday) {
                        dayElem.classList.add("week-selected");

                        if (date.getTime() === this.currentMonday.getTime()) {
                            dayElem.classList.add("start");
                        }
                        if (date.getTime() === this.currentSunday.getTime()) {
                            dayElem.classList.add("end");
                        }
                    }
                }
            };
        } else {
            config = {
                defaultDate: defaultDate,
                dateFormat: "d/m/Y",
                locale: "es",
                allowInput: true,
                onChange: (selectedDates, dateStr, instance) => {
                    this.fechaAntiguaValida = dateStr;
                    this._blurChange();
                }
            };
        }

        if (this.minDate != null && this.minDate != null) {
            config.minDate = this.minDate;
            config.maxDate = this.maxDate;
        }

        // Agregar la opción enable solo si this.firstDay y lastDay es true
        const FIRST_DAY_OF_MONTH = 1;

        function isLastDayOfMonth(date) {
            const nextDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
            return nextDay.getDate() === 1;
        }

        if (this.firstDay) {
            config.enable = [
                function (date) {
                    // Permite solo el primer día del mes
                    return date.getDate() === FIRST_DAY_OF_MONTH;
                }
            ];
        } else if (this.lastDay) {
            config.enable = [
                function (date) {
                    // Permite solo el último día del mes
                    return isLastDayOfMonth(date);
                }
            ];
        }

        // Inicializar flatpickr con la configuración generada
        this.fpInstance = this.$inputDate.flatpickr(config);

        if (this.onlytMonth) {
            this.$inputDate.setAttribute('placeholder', 'MM/YYYY');
            // Cuando el usuario borra el texto, vuelve a poner el placeholder correcto
            this.$inputDate.addEventListener('input', () => {
                if (this.$inputDate.value === '') {
                    this.$inputDate.setAttribute('placeholder', 'MM/YYYY');
                }
            });

            this.$inputDate.addEventListener('input', this._onlyMonthInputChanged.bind(this));

        } else if (this.onlyYear) {
            this.$inputDate.setAttribute('placeholder', 'YYYY');
            // Cuando el usuario borra el texto, vuelve a poner el placeholder correcto
            this.$inputDate.addEventListener('input', () => {
                if (this.$inputDate.value === '') {
                    this.$inputDate.setAttribute('placeholder', 'YYYY');
                }
            });
            this.$inputDate.addEventListener('input', this._onlyYearInputChanged.bind(this));
        } else {
            this.$inputDate.addEventListener('input', this._inputChanged.bind(this));
        }

        this.$inputDate.addEventListener('blur', this._blurChange.bind(this));

        let clickCount = 0; // Contador de clics
        let lastClickTime = 0; // Tiempo del último clic

        // Añade un evento 'mousedown' al elemento de entrada de fecha
        this.$inputDate.addEventListener('mousedown', function (event) {
            // event.preventDefault(); // Evita que se seleccione el texto al hacer doble clic       
            const currentTime = new Date().getTime();
            if (currentTime - lastClickTime < 300) {
                clickCount++;
            } else {
                clickCount = 1;
            }
            lastClickTime = currentTime;

            if (clickCount === 3) {
                event.target.select();
                clickCount = 0;
            }
        });

        // Añade un evento 'dblclick' al elemento de entrada de fecha
        this.$inputDate.addEventListener('dblclick', function (event) {
            const input = event.target; // Obtiene el elemento de entrada que disparó el evento
            const value = input.value; // Obtiene el valor del campo de entrada
            const parts = value.split('/'); // Divide el valor en partes usando '/' como separador

            // Define las posiciones de inicio y fin para día, mes y año
            const dayStart = 0;
            const dayEnd = parts[0] ? parts[0].length : 0;
            const monthStart = dayEnd + 1;
            const monthEnd = parts[1] ? monthStart + parts[1].length : monthStart;
            const yearStart = monthEnd + 1;
            const yearEnd = parts[2] ? yearStart + parts[2].length : yearStart;

            const cursorPos = input.selectionStart; // Obtiene la posición actual del cursor

            // Selecciona la parte correspondiente del valor según la posición del cursor
            if (cursorPos >= dayStart && cursorPos < dayEnd) {
                input.setSelectionRange(dayStart, dayEnd); // Selecciona el día
            } else if (cursorPos >= monthStart && cursorPos < monthEnd) {
                input.setSelectionRange(monthStart, monthEnd); // Selecciona el mes
            } else if (cursorPos >= yearStart && cursorPos <= yearEnd) {
                input.setSelectionRange(yearStart, yearEnd); // Selecciona el año
            }
        });

        // CORRECCIONES PARA BLUR NO SALGA MM/YYYY o YYYY
        if (this.onlytMonth) {
            this.$inputDate.setAttribute('placeholder', 'MM/YYYY');
            if (config.defaultDate) {
                let value = config.defaultDate;
                // Si el valor tiene formato YYYY-MM, lo convertimos a MM/YYYY
                if (/^\d{4}-\d{2}$/.test(value)) {
                    const [year, month] = value.split("-");
                    value = `${month}/${year}`;
                }
                // Si el valor tiene formato MM/YYYY, lo dejamos igual
                if (/^\d{2}\/\d{4}$/.test(value)) {
                    this.$inputDate.value = value;
                    this.fechaAntiguaValida = value;
                }
            }
        }
        if (this.onlyYear) {
            this.$inputDate.setAttribute('placeholder', 'YYYY');
            if (config.defaultDate) {
                let year = config.defaultDate;
                // Si el valor tiene formato año-mes, extrae solo el año
                if (/^\d{4}-\d{2}$/.test(year)) {
                    year = year.split('-')[0];
                }
                if (/^\d{4}\/\d{2}$/.test(year)) {
                    year = year.split('/')[0];
                }
                if (/^\d{4}$/.test(year)) {
                    this.$inputDate.value = year;
                    this.fechaAntiguaValida = year;
                }
            }
        }
    }

    /**
     * Método para manejar la fecha ingresada o seleccionada.
     */

    //#region SELECT WEEK
    selectWeek(date) {
        if (this.isSelectingWeek) return;
        this.isSelectingWeek = true;

        const day = date.getDay();

        this.currentMonday = new Date(date);
        const diff = (day === 0 ? -6 : 1) - day;
        this.currentMonday.setDate(date.getDate() + diff);

        this.currentSunday = new Date(this.currentMonday);
        this.currentSunday.setDate(this.currentMonday.getDate() + 6);

        // IMPORTANTE: no disparar onChange otra vez
        this.fpInstance.setDate(this.currentMonday, false);

        const daysText = {
            inicioSemana: this.formatDate(this.currentMonday),
            finSemana: this.formatDate(this.currentSunday)
        };

        requestAnimationFrame(() => {
            this.dispatchEvent(new CustomEvent('date-picker-week-input', {
                detail: daysText,
                bubbles: true,
                composed: true
            }));
            this.isSelectingWeek = false;
        });

        this.fpInstance.jumpToDate(this.currentMonday);
        this.fpInstance.redraw();
    }

    selectWeekWithOutEvent(date) {
        const day = date.getDay();
        this.currentMonday = new Date(date);
        const diff = (day === 0 ? -6 : 1) - day;
        this.currentMonday.setDate(date.getDate() + diff);

        this.currentSunday = new Date(this.currentMonday);
        this.currentSunday.setDate(this.currentMonday.getDate() + 6);
        this.fpInstance.setDate(this.currentMonday, false);
        this.fpInstance.jumpToDate(this.currentMonday);
        this.fpInstance.redraw();
    }



    formatDate(date) {
        const d = String(date.getDate()).padStart(2, "0");
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const y = date.getFullYear();
        return `${d}/${m}/${y}`;
    }
    

    //#region ONLY MONTH PROCESSAR
    #onlyMonthProcessarFecha(fecha) {
        // Validar el formato de fecha MM/YYYY
        const fechaValida = moment(fecha, "MM/YYYY", true).isValid();

        if (!fechaValida) {
            this.styleError();
            return;
        }

        if (fecha !== this.fechaAntigua) {
            if (this.emit) {
                // Emitir evento personalizado
                const event = new CustomEvent('date-picker-input', {
                    detail: this.$inputDate.value, // Enviar el mensaje en el detalle del evento
                    bubbles: true, // Permitir que el evento suba por el DOM
                    composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
                });
                this.dispatchEvent(event);
            }

            this.fechaAntigua = fecha;
            const fechaFormateada = moment(fecha, "MM/YYYY").format("MM/YYYY");

            this.ignoreInputEvent = true;
            this.fpInstance.setDate(fechaFormateada, true);

            setTimeout(() => {
                this.ignoreInputEvent = false;
            }, 100);
        }
    }

    //#region ONLY YEAR PROCESSAR
    #onlyYearProcessarFecha(fecha) {
        // Validar el formato de fecha YYYY
        const fechaValida = moment(fecha, "YYYY", true).isValid();
        if (!fechaValida) {
            this.styleError();
            return;
        }
        if (fecha !== this.fechaAntigua) {
            if (this.emit) {
                // Emitir evento personalizado
                const event = new CustomEvent('date-picker-input', {
                    detail: this.$inputDate.value, // Enviar el mensaje en el detalle del evento
                    bubbles: true, // Permitir que el evento suba por el DOM
                    composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
                });
                this.dispatchEvent(event);
            }
            this.fechaAntigua = fecha;

            const fechaFormateada = moment(fecha, "YYYY").format("YYYY");
            this.ignoreInputEvent = true;
            this.fpInstance.setDate(fechaFormateada, true);
            setTimeout(() => {
                this.ignoreInputEvent = false;
            }, 100);
        }
    }

    #procesarFecha(fecha) {
        // Check if fecha is a special date string
        let processedDate = fecha;
        if (typeof fecha === 'string' && !moment(fecha, DatePicker.DATE_FORMAT, true).isValid()) {
            // Process special date strings
            let fechaActual = new Date();

            switch (fecha) {
                case "today":
                    break;
                case "yesterday":
                    fechaActual.setDate(fechaActual.getDate() - 1);
                    break;
                case "tomorrow":
                    fechaActual.setDate(fechaActual.getDate() + 1);
                    break;
                case "FirstCurrentWeek": {
                    const day = fechaActual.getDay();
                    const diff = (day === 0 ? -6 : 1) - day;
                    fechaActual.setDate(fechaActual.getDate() + diff);
                    break;
                }
                case "LastCurrentWeek": {
                    const day2 = fechaActual.getDay();
                    const diff2 = (day2 === 0 ? -6 : 1) - day2;
                    fechaActual.setDate(fechaActual.getDate() + diff2 + 6);
                    break;
                }
                case "firstCurrentMonth":
                    fechaActual.setDate(1);
                    break;
                case "lastCurrentMonth":
                    fechaActual.setMonth(fechaActual.getMonth() + 1);
                    fechaActual.setDate(0);
                    break;
                case "firstPreviousMonth":
                    fechaActual.setMonth(fechaActual.getMonth() - 1);
                    fechaActual.setDate(1);
                    break;
                case "lastPreviousMonth":
                    fechaActual.setDate(0);
                    break;
                case "firstCurrentYear":
                    fechaActual.setMonth(0);
                    fechaActual.setDate(1);
                    break;
                case "lastCurrentYear":
                    fechaActual.setFullYear(fechaActual.getFullYear() + 1);
                    fechaActual.setMonth(0);
                    fechaActual.setDate(0);
                    break;
                case "firstCurrentWeek":
                    var day = fechaActual.getDay();
                    var diff = (day === 0 ? -6 : 1) - day;
                    fechaActual.setDate(fechaActual.getDate() + diff);
                    break;
                case "max":
                    fechaActual.setFullYear(10000);
                    fechaActual.setMonth(0);
                    fechaActual.setDate(0);
                    break;
                default:
                    return; // Exit if not a valid date format or special string
            }

            processedDate = moment(fechaActual).format(DatePicker.DATE_FORMAT);
        }

        const fechaValida = moment(processedDate, DatePicker.DATE_FORMAT, true).isValid();
        if (!fechaValida) {
            this.styleError();
            return;
        }

        if (processedDate !== this.fechaAntigua) {
            if (this.emit) {
                // Emitir evento personalizado
                const event = new CustomEvent('date-picker-input', {
                    detail: this.$inputDate.value, // Enviar el mensaje en el detalle del evento
                    bubbles: true, // Permitir que el evento suba por el DOM
                    composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
                });
                this.dispatchEvent(event);
            }

            this.fechaAntigua = processedDate;
            const fechaFormateada = moment(processedDate, DatePicker.DATE_FORMAT).format(DatePicker.DATE_FORMAT);

            this.ignoreInputEvent = true;
            this.fpInstance.setDate(fechaFormateada, true);

            setTimeout(() => {
                this.ignoreInputEvent = false;
            }, 100);
        }
    }

    _envioEmit(valor) {
        // Emitir evento personalizado
        const event = new CustomEvent('date-picker-input', {
            detail: valor, // Enviar el mensaje en el detalle del evento
            bubbles: true, // Permitir que el evento suba por el DOM
            composed: true, // Asegurarse de que atraviese los límites de Shadow DOM
        });
        this.dispatchEvent(event);
    }



    // #endregion

    // #region Public Methods:

    getValue() {
        return this.$inputDate.value;
    }

    getValueFormatBBDD() {
        return this.$inputDate.value == "" ? "" : moment(this.$inputDate.value, DatePicker.DATE_FORMAT).format(DatePicker.DATE_FORMAT_BBDD);
    }

    getValueDate() {
        return this.$inputDate.value == "" ? "" : moment(this.$inputDate.value, DatePicker.DATE_FORMAT).toDate();
    }

    setValue(value) {
        this.#procesarFecha(value);
    }

    setValueOnDefault() {
        this.#procesarFecha(this.defaultDate);
    }

    setValueWithOutEmit(value) {
        this.$inputDate.removeEventListener('input', this._inputChanged.bind(this));
        this.$inputDate.value = value;
        if (this.fpInstance) {
            this.fpInstance.setDate(value, false); // Actualiza Flatpickr sin disparar eventos
        }
        this.fechaAntiguaValida = value; // Sincroniza la variable interna
        this.$inputDate.addEventListener('input', this._inputChanged.bind(this));
    }

    setWeekFromDateWithOutEmit(value) {
        // Poner la semana resaltada a partir de una fecha dada
        const fecha = moment(value, DatePicker.DATE_FORMAT, true);
        if (fecha.isValid()) {
            this.selectWeekWithOutEvent(fecha.toDate());
        }
    }

    setMinMax(fechas) {
        // Función auxiliar para extraer y formatear la fecha
        const formatFecha = (fecha) => {
            if (fecha && typeof fecha === 'object' && fecha.date) {
                fecha = fecha.date.split(' ')[0];
            }
            return (fecha && moment(fecha, DatePicker.DATE_FORMAT_BBDD, true).isValid()) ?
                moment(fecha, DatePicker.DATE_FORMAT_BBDD).format(DatePicker.DATE_FORMAT) :
                null;
        };

        const minDate = formatFecha(fechas.PERRET_FEC_DESDE);
        const maxDate = formatFecha(fechas.PERRET_FEC_HASTA);

        this.$inputDate.setAttribute('data-min-date', minDate || '');
        this.$inputDate.setAttribute('data-max-date', maxDate || '');
        this.$inputDate.setAttribute('data-default-date', minDate || '');

        if (this.fpInstance) {
            this.fpInstance.set('minDate', minDate || null);
            this.fpInstance.set('maxDate', maxDate || null);
        }

        this.setValue(minDate);
    }

    goToPreviousWeek() {
        if (!this.currentMonday || !this.currentSunday) return;
        // Restar 7 días al lunes actual
        const prevMonday = new Date(this.currentMonday);
        prevMonday.setDate(prevMonday.getDate() - 7);
        this.selectWeek(prevMonday);
    }
    
    goToNextWeek() {
        if (!this.currentMonday || !this.currentSunday) return;
        // Sumar 7 días al lunes actual
        const nextMonday = new Date(this.currentMonday);
        nextMonday.setDate(nextMonday.getDate() + 7);
        this.selectWeek(nextMonday);
    }

    focus() {
        this.$inputDate.focus();
    }

    styleError() {
        setTimeout(() => {
            this.$inputDate.style.backgroundColor = "#ff6575";
            setTimeout(() => {
                this.$inputDate.style.backgroundColor = "#fff";
            }, 3000);
        }, 500);
    }

    disabled() {
        this.$inputDate.disabled = true;
        this.$inputDate.classList.add('disabled');
    }

    enabled() {
        this.$inputDate.disabled = false;
        this.$inputDate.classList.remove('disabled');
    }
    // #endregion
}

customElements.define("date-picker", DatePicker);