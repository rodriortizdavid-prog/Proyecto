import {
    headersMap,
    sortButtonUp,
    sortButtonRight,
    sortButtonDown
} from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
<div class="table-header">
    <div class="title-search-group">
        <slot name="selectComponent"></slot>
        <slot name="searchComponent"></slot>
    </div>

    <div class="button-group">
        <button class="btn-save" id="botonRegistrarVisibilidad"><i class="fas fa-save"></i> Guardar Cambios</button>
        <button class="btn-add" id="cancelarCambios">Cancelar</button>
    </div>
</div>
  
<div class="table-wrapper" tabindex="0" id="divVisibilidadRoles">
    <table class="" id="tablaVisibilidadRoles" sortableclass="btnOrdenar1" keys="on">
        <thead></thead>
        <tbody id="tbodyVisibilidadRoles"></tbody>
    </table>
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
  
  /* Añadir estas propiedades */
  display: flex !important;
  flex-direction: column !important;
}

/* Asegura que la tabla tenga el comportamiento correcto */
#tablaVisibilidadRoles {
  width: 100% !important;
  table-layout: fixed !important;
  /* Añadir esta propiedad */
}

/* Mantén el encabezado fijo */
#tablaVisibilidadRoles thead {
  position: sticky !important;
  top: 0 !important;
  z-index: 1 !important;
  background-color: rgb(222, 206, 232) !important;
}
</style>
`;