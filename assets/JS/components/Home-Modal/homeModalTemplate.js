// ========================
// TEMPLATE PRINCIPAL
// ========================
export const mainTemplate = `
    <div class="event-dialog-overlay" id="addEventModal">
        <div class="event-dialog-wrapper">
            <div class="event-dialog-panel">
                <!-- Header del Modal -->
                <div class="dialog-header">
                    <h5 class="dialog-title" id="addEventModalLabel">Añadir Evento</h5>
                    <button type="button" class="close-btn" aria-label="Cerrar">×</button>
                </div>
                
                <!-- Contenido del Modal -->
                <div class="dialog-content">
                    <form id="addEventForm">
                        <!-- Campo Título -->
                        <div class="field-group">
                            <label for="eventTitle" class="field-label">
                                Título del evento <span class="required-mark">*</span>
                            </label>
                            <input type="text" class="input-field" id="eventoTitulo" required>
                        </div>
                        
                        <!-- Campo Fechas -->
                        <div class="field-group">
                            <slot name="datePickerMultipleSlot"></slot>
                        </div>
                        
                        <!-- Campo Descripción -->
                        <div class="field-group">
                            <label for="eventDescription" class="field-label">Descripción del evento</label>
                            <slot name="descripcionEvento" id="descripcionEvento"></slot>
                        </div>
                        
                        <!-- Campo Apariencia/Color -->
                        <div class="field-group appearance-group">
                            <label for="Apariencia" class="field-label">Apariencia</label>
                            <input type="color" class="color-field" id="eventoApariencia" value="#a615e3">
                        </div>
                        
                        <!-- Campo Oculto ID -->
                        <div class="field-group hidden-field">
                            <input type="text" class="input-field" id="eventoID">
                        </div>
                    </form>
                </div>
                
                <!-- Acciones del Modal -->
                <div class="dialog-actions">
                    <button type="button" class="btn-save action-btn" id="btnGuardarEvento">Guardar</button>
                </div>
            </div>
        </div>
    </div>
`;

// ========================
// ESTILOS CSS
// ========================
export const componentStyle = `
<style>
    /* ==================== */
    /* OVERLAY Y BACKDROP   */
    /* ==================== */

        :host {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        width: 100% !important;
        height: 100% !important;
        z-index: -1 !important;
        pointer-events: none !important;
        opacity: 0 !important;
        visibility: hidden !important;
    }
    
    :host([modal-visible]) {
        z-index: 1000 !important;
        pointer-events: auto !important;
        opacity: 1 !important;
        visibility: visible !important;
    }

    
    button:disabled {
        cursor: not-allowed !important;
        opacity: 0.6 !important;
        pointer-events: none !important;
    }

    .event-dialog-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0, 0, 0, 0);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(0px);
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }
    
    .event-dialog-overlay.show {
        opacity: 1;
        visibility: visible;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(2px);
    }
    
    .event-dialog-overlay.show .event-dialog-wrapper {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
    
    /* ==================== */
    /* CONTENEDOR PRINCIPAL */
    /* ==================== */
    .event-dialog-wrapper {
        max-width: 520px;
        width: 95%;
        max-height: 85vh;
        overflow-y: auto;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        opacity: 0;
        transform: scale(0.8) translateY(-30px);
        transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    
    .event-dialog-panel {
        background: white;
        border-radius: 12px;
        overflow: hidden;
    }
    
    /* ==================== */
    /* HEADER DEL MODAL     */
    /* ==================== */
    .dialog-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.25rem;
        background: #f8f9fa;
        border-bottom: 1px solid #e9ecef;
    }
    
    .dialog-title {
        margin: 0;
        font-size: 1.3rem;
        font-weight: 600;
        color: #343a40;
    }
    
    .close-btn {
        background: none;
        border: none;
        font-size: 1.8rem;
        cursor: pointer;
        padding: 0;
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        color: #6c757d;
        transition: all 0.2s ease;
    }
    
    .close-btn:hover {
        background: #e9ecef;
        color: #495057;
        transform: rotate(90deg);
    }
    
    /* ==================== */
    /* CONTENIDO DEL MODAL  */
    /* ==================== */
    .dialog-content {
        padding: 1.5rem;
        padding-bottom: 0 !important;
    }
    
    /* ==================== */
    /* GRUPOS DE CAMPOS     */
    /* ==================== */
    .field-group {
        margin-bottom: 1.25rem;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.5s ease;
    }
    
    .hidden-field {
        display: none;
    }
    
    /* Margen específico para el campo de apariencia/color */
    .appearance-group {
        margin-top: 1.5rem;
    }
    
    /* Animaciones escalonadas de entrada */
    .event-dialog-overlay.show .field-group:nth-child(1) { 
        transition-delay: 0.2s;
        opacity: 1;
        transform: translateY(0);
    }
    
    .event-dialog-overlay.show .field-group:nth-child(2) { 
        transition-delay: 0.3s;
        opacity: 1;
        transform: translateY(0);
    }
    
    .event-dialog-overlay.show .field-group:nth-child(3) { 
        transition-delay: 0.4s;
        opacity: 1;
        transform: translateY(0);
    }
    
    .event-dialog-overlay.show .field-group:nth-child(4) { 
        transition-delay: 0.5s;
        opacity: 1;
        transform: translateY(0);
    }
    
    .event-dialog-overlay.show .field-group:nth-child(5) { 
        transition-delay: 0.6s;
        opacity: 1;
        transform: translateY(0);
    }
    
    /* ==================== */
    /* ETIQUETAS Y CAMPOS   */
    /* ==================== */
    .field-label {
        display: block;
        margin-bottom: 0.6rem;
        font-weight: 500;
        color: #495057;
        font-size: 0.95rem;
    }
    
    .required-mark {
        color: #dc3545;
    }
    
    /* Estilos base para campos de entrada */
    .input-field, 
    .textarea-field, 
    .color-field {
        display: block;
        width: 100%;
        padding: 0.6rem 0.8rem;
        font-size: 1rem;
        line-height: 1.5;
        color: #495057;
        background: #fff;
        border: 1px solid #ced4da;
        border-radius: 8px;
        transition: all 0.2s ease;
        box-sizing: border-box;
    }
    
    /* Estados de foco */
    .input-field:focus, 
    .textarea-field:focus, 
    .color-field:focus {
        border-color: #0d6efd;
        outline: none;
        box-shadow: 0 0 0 3px rgba(13, 110, 253, 0.1);
        transform: translateY(-1px);
    }
    
    /* Estilos específicos para textarea */
    .textarea-field {
        resize: vertical;
        min-height: 80px;
    }
    
    .no-resize {
        resize: none;
    }
    
    /* Estilos específicos para color picker */
    .color-field {
        height: 45px;
        padding: 0.25rem;
        cursor: pointer;
    }
    
    /* ==================== */
    /* ACCIONES DEL MODAL   */
    /* ==================== */
    .dialog-actions {
        display: flex;
        gap: 0.75rem;
        padding: 1.25rem;
        background: #f8f9fa;
        border-top: 1px solid #e9ecef;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.5s ease 0.7s;
    }

    .endButton {
        justify-content: flex-end !important;
        width: 100% !important;
    }
    .separateButtons {
        justify-content: space-between !important;
        width: 100% !important;
    }
    
    .event-dialog-overlay.show .dialog-actions {
        opacity: 1;
        transform: translateY(0);
    }
    
    /* ==================== */
    /* BOTONES DE ACCIÓN    */
    /* ==================== */
    .action-btn {
        padding: 0.6rem 1.5rem;
        font-size: 0.95rem;
        font-weight: 500;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        transition: all 0.2s ease;
        transform: translateY(0);
    }
    
    .action-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }
    
    /* Estilos específicos para cada tipo de botón */
    .secondary-btn {
        background: #6c757d;
        color: white;
    }
    
    .secondary-btn:hover {
        background: #5a6268;
    }
    
    .primary-btn {
        background: #0d6efd;
        color: white;
    }
    
    .primary-btn:hover {
        background: #0b5ed7;
    }
    
    /* ==================== */
    /* ANIMACIONES DE SALIDA*/
    /* ==================== */
    .event-dialog-overlay.closing {
        opacity: 0;
        visibility: hidden;
        background: rgba(0, 0, 0, 0);
        backdrop-filter: blur(0px);
    }
    
    .event-dialog-overlay.closing .event-dialog-wrapper {
        opacity: 0;
        transform: scale(0.8) translateY(30px);
    }
</style>
`;