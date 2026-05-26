export const mainTemplate = `
<div class="modal fade" id="modalBajas" tabindex="-1" aria-labelledby="modalBajasLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                
            <div class="d-flex flex-column">
                <h1 class="modal-title fs-5" id="modalBajasLabel">Gestión de Bajas</h1>
                <h3 class="modal-title fs-6" id="recursoNameBajas"></h3>
            </div>
                <div class="d-flex align-items-center gap-2">
                    <slot name="selectComponentBajas"></slot>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar">X</button>
                </div>
            </div>
            <div class="modal-body">
                <!-- Navegación de tipos de baja -->
                <!-- Contenido de los tabs -->
                <div class="tab-content">
                    <!-- Baja Recurso -->
                    <div class="tab-pane fade show active" id="nav-recurso" role="tabpanel" 
                         aria-labelledby="nav-recurso-tab">
                        <form id="formBajaRecurso" class="needs-validation" novalidate>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label for="tipoBajaRecurso" class="form-label">Tipo de baja</label>
                                    <input type="text" class="form-control" id="tipoBajaRecurso" 
                                           value="Baja Recurso" readonly>
                                </div>
                                <div class="col-md-6">
                                    <label for="idRecursoBajaR" class="form-label">ID Recurso</label>
                                    <input type="text" class="form-control" id="idRecursoBajaR" 
                                           name="idRecursoBajaR" readonly>
                                </div>
                                <div class="col-12">
                                    <label for="fechaBajaRecurso" class="form-label">Fecha prevista de baja</label>
                                    <slot name="datePickerBajaRecurso"></slot>
                                </div>
                            </div>
                        </form>
                    </div>

                    <!-- Baja Médica -->
                    <div class="tab-pane fade" id="nav-medica" role="tabpanel" 
                         aria-labelledby="nav-medica-tab">
                        <form id="formBajaMedica" class="needs-validation" novalidate>
                            <div class="row g-3">
                                <div class="col-md-6">
                                    <label for="tipoBajaMedica" class="form-label">Tipo de baja</label>
                                    <input type="text" class="form-control" id="tipoBajaMedica" 
                                           value="Baja Médica" readonly>
                                </div>
                                <div class="col-md-6">
                                    <label for="idRecursoBajaM" class="form-label">ID Recurso</label>
                                    <input type="text" class="form-control" id="idRecursoBajaM" 
                                           name="idRecursoBajaM" readonly>
                                </div>
                                <div class="col-12">
                                    <slot name="datePickerBajaMedica"></slot>
                                </div>
                                <div class="col-12">
                                    <div class="form-check">
                                        <input class="form-check-input" type="checkbox" 
                                               id="checkBajaLargaM" name="checkBajaLargaM">
                                        <label class="form-check-label" for="checkBajaLargaM">
                                            Baja de larga duración
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>

                    <!-- Otros -->
                    <div class="tab-pane fade" id="nav-otros" role="tabpanel" 
                         aria-labelledby="nav-otros-tab">
                        <form id="formOtros" class="needs-validation" novalidate>
                            <div class="row g-3">
                                <div class="col-12">
                                    <label for="idRecursoOtros" class="form-label">ID Recurso</label>
                                    <input type="text" class="form-control" id="idRecursoOtros" 
                                           name="idRecursoOtros" readonly>
                                </div>
                                <div class="col-12">
                                    <label for="textAreaOtros" class="form-label">Descripción de cambios</label>
                                    <slot name="textAreaOtros"></slot>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
                
                <!-- Botón unificado -->
                <div class="d-grid gap-2 mt-4">
                    <button type="button" class="saveBtn btn btn-primary" id="btnRegistrar">
                        Registrar Cambios
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
`;

export const componentStyle = `
<style>

   :host {
        font-family: Arial, sans-serif;
        display: contents !important;
        
        --primary-color: rgb(177, 65, 224);
        --primary-hover: rgb(166, 21, 227);
        --border-color: #e5e7eb;
        --text-color: #374151;
        --text-secondary: #6b7280;
        --background-light: #f9fafb;
        --danger-color: #ef4444;
        --disabled-bg: #f8f9fa;
        --disabled-text: #6c757d;
        --disabled-border: #dee2e6;
        
        --base-unit: 1rem;
        --small-padding: 0.5rem;
        --medium-padding: 0.75rem;
        --large-padding: 1rem;
        --button-height: 2rem;
        --input-height: 1.5rem;
    }

    .modal {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 1050;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
    }

    .modal.active {
        display: flex !important;
    }

    .modal-dialog {
        position: relative;
        max-width: 800px;
        width: 90%;
        margin: 20px;
    }

    .modal-content {
        background-color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        width: 100%;
    }

    .modal-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 1rem;
        border-bottom: 1px solid #e9ecef;
    }

    .modal-body {
        padding: 1rem;
    }

    .btn-close {
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0.25rem;
    }

    /* Estilos para los tabs */
    .nav-pills .nav-link {
        background: none;
        border: 1px solid #dee2e6;
        color: #6c757d;
        margin-right: 0.25rem;
    }

    .nav-pills .nav-link.active {
        background-color:#A615E3 !important;
        border-color:#A615E3 !important;
        color: white;
    }

    .form-control {
        width: 100%;
        padding: 0.375rem 0.75rem;
        border: 1px solid #ced4da;
        border-radius: 0.25rem;
    }

    /* Estilos para campos deshabilitados */
    .form-control[readonly] {
        background-color: var(--disabled-bg);
        color: var(--disabled-text);
        border-color: var(--disabled-border);
        cursor: not-allowed;
        opacity: 0.65;
    }

    .form-control[readonly]:focus {
        background-color: var(--disabled-bg);
        border-color: var(--disabled-border);
        box-shadow: none;
    }

    .form-check-input:checked {
        color: rgb(166, 21, 227) !important;
        border-color: rgb(166, 21, 227) !important;
        background-color: rgb(166, 21, 227) !important;
    }

    #formOtros .d-grid {
        margin-top: 2.5rem !important;
    }

    .btn {
        padding: 0.375rem 0.75rem;
        border-radius: 0.25rem;
        border: none;
        cursor: pointer;
    }

    .btn-primary {
        background-color:#A615E3 !important;
        color: white;
    }

    .btn-close {
            background: none;
            border: none;
            font-size: clamp(1rem, 2.5vw, 1.25rem);
            font-weight: bold;
            cursor: pointer;
            color: var(--text-secondary);
            width: clamp(0.5rem, 4vw, 2rem);
            height: clamp(0.5rem, 4vw, 2rem);
            border-radius: 0.375rem;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            flex-shrink: 0;
            decoration: none;
            outline: none !important;
        }

    .btn-close:hover {
        background: #fee2e2;
        color: var(--danger-color);
        transform: scale(1.1);
        outline: none !important;
    }

    .mt-4 {
        margin-top: 2.5rem !important;
    }
</style>
`;

