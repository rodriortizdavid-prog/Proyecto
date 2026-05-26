export const mainTemplate = `
    <div id="calendar"></div>
    <slot name="HomeModalComponentSlot"></slot>
`;

export const componentStyle = `
    <style>
        /* === CONTENEDOR PRINCIPAL === */
        #calendar {
            width: 99vw;
            max-width: none;
            height: 89vh;
            margin: 0 auto;
            font-family: Arial, sans-serif;
        }

        /* === HEADER Y TOOLBAR === */
        .fc-header-toolbar {
            gap: 0.5rem !important;
            margin-top: 1rem !important;
            display: flex !important;
        }

        .fc-header-toolbar .fc-button-group {
            gap: 0.5rem !important;
        }

        .fc-header-toolbar button {
            margin-top: 0 !important;
            margin-left: 0 !important;
            margin-right: 0 !important;
        }

        .fc-toolbar-title {
            text-transform: capitalize;
        }

        /* === ENCABEZADOS DE COLUMNAS === */
        .fc-col-header-cell {
            background-color: rgb(222, 206, 232) !important;
            color: #000 !important;
            font-weight: bold !important;
            padding: 0.75rem 0.5rem !important;
            border: 1px solid #dee2e6 !important;
            text-align: center !important;
            position: sticky !important;
            top: 0 !important;
            z-index: 10 !important;
        }

        .fc-col-header-cell-cushion {
            text-decoration: none !important;
            text-transform: uppercase !important;
            color: #000 !important;
            font-size: 0.875rem !important;
            font-weight: bold !important;
        }

        /* === BOTONES === */
        .custom-calendar-button {
            background-color: rgb(222, 206, 232) !important;
            border-color: rgb(222, 206, 232) !important;
            color: #000 !important;
            font-weight: bold !important;
            padding: 0.375rem 0.75rem !important;
            border-radius: 0.375rem !important;
            font-size: 0.875rem !important;
            transition: all 0.2s ease !important;
        }

        .btn {
            background-color: rgb(222, 206, 232) !important;
            border-color: rgb(222, 206, 232) !important;
            font-weight: bold;
        }

        button {
            margin: 10px 0;
            padding: 5px 10px;
            font-size: 1rem;
            cursor: pointer;
        }

        /* === DÍA ACTUAL === */
        .fc-day-today {
            background-color: rgb(250, 234, 255) !important;
            border-color: rgb(166, 21, 227) !important;
        }

        .fc-day-today .fc-daygrid-day-number {
            background-color: rgb(166, 21, 227) !important;
            color: white !important;
            border-radius: 50% !important;
            width: 2rem !important;
            height: 2rem !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            margin: 0.25rem !important;
        }
        /* === EVENTOS === */
        .fc-daygrid-event {
            margin-bottom: 2px !important;
        }
        
        .fc-daygrid-day-events {
            margin-top: 4px !important;
        }
        
        .fc-event {
            margin-bottom: 1px !important;
        }

        /* Estilos para texto de eventos */
        .fc-event-title {
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
            max-width: 100% !important;
            font-size: 0.75rem !important;
            line-height: 1.2 !important;
        }

        .fc-daygrid-event-harness {
            margin-bottom: 1px !important;
        }

        .fc-event-main {
            padding: 1px 2px !important;
        }
    </style>
`;