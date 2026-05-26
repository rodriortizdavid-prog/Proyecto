<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Valoraciones Gadget</title>
    <?php
                require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
            ?>


</head>

<body class="bodyOverflowAllow">
    <div class="triple-table-layout">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>

        <!-- CONTENIDO CON TRES TABLAS -->
        <div class="triple-table-content">
           <valoraciones-gadget-component>
                <valorados-component slot="ValoradosComponentSlot">

                </valorados-component>

                <equipos-component slot="EquiposComponentSlot">

                </equipos-component>


                <registro-incurridos-modal-component slot="ModalSlot" id="ModalSlot" data-type="valoracionesGadget">
                    <my-select slot="selectComponent" id="miSelect" data-onload="true"
                        values="Jira, Gadget, Otras" default="Jira"></my-select>
                    <search-filter data-placeholder="Buscar..." slot="searchComponent" data-globalFilter="true"></search-filter>


                    <!-- SEARCH FILTERS MULTIPLES GADGET-->
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Peticion..."
                        slot="searchTipoPeticionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Codigo..."
                        slot="searchCodigoComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Titulo..."
                        slot="searchTituloComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Version..."
                        slot="searchVersionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Actividad..."
                        slot="searchTipoActividadComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Nivel Agrupacion..."
                        slot="searchNivelAgrupacionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fec Recepcion..."
                        slot="searchFecRecepcionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Servicio..."
                        slot="searchServicioComponent"></search-filter>                

                    <date-picker-multiple slot="datePickerMultipleComponent" id="validacionDatepicker" emit=true>
                        <date-picker slot="datePickerComponent1" data-min-date="08/05/2019" data-label-text="Desde" data-default-date="01/01/2026"
                            emit="true"></date-picker>
                        <date-picker slot="datePickerComponent2" data-min-date="08/05/2019" data-label-text="Hasta"
                            data-default-date="lastCurrentYear" emit="true"></date-picker>
                    </date-picker-multiple>

                    <pagination-component  slot="paginationComponent"></pagination-component>
                </registro-incurridos-modal-component>

            </valoraciones-gadget-component>    
        </div> 
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>

</body>

</html>