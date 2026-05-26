export const mainTemplate = `
<div class="table-header">
    <div class="center-section">
        <button class="btn-save ms-5" id="estadoBTN">
            <span class="textEstado">
                <i class="fas fa-info-circle"></i> ESTADO ANS
            </span>
            <div class="spinner d-none" id="spinnerEstado"></div>
        </button>
       
        <button class="btn-add ms-5" id="previsionBTN">
            <span class="textPrevision">
                <i class="fas fa-calendar-alt"></i> PREVISION ENTREGA
            </span>
            <div class="spinner d-none" id="spinnerPrevisionEntrega"></div>
        </button>
    </div>
</div>

`;
export const componentStyle = `
<style>
    /* Asegura que el contenedor principal ocupe todo el espacio disponible */
    .table-component {
        height: calc(100vh - 4.75rem) !important;
        display: flex !important;
        flex-direction: column !important;
    }

    /* Ajusta el contenedor del wrapper */
    .table-wrapper {
        min-height: 36vh !important;
        flex: 1 1 auto !important;
        overflow-y: auto !important;
        position: relative !important;
        display: flex !important;
        flex-direction: column !important;
    }

    /* Estilos para los botones */
    .btn-save, .btn-add {
        width: 12rem;
        height: 3rem;
        min-width: 12rem;
        min-height: 3rem;
        padding: 0.5rem 1rem;
        font-size: 0.875rem;
        border-radius: 0.375rem;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    /* Spinner animado */
    .spinner {
        border: 3px solid rgba(255, 255, 255, 0.3);
        border-top: 3px solid white;
        border-radius: 50%;
        width: 1rem;
        height: 1rem;
        animation: spin 1s linear infinite;
        position: absolute;
        display: none; /* Oculto por defecto */
    }

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }
        to {
            transform: rotate(360deg);
        }
    }
</style>
`;