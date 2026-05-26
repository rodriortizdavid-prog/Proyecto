<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>
<!DOCTYPE html>
<html>

<head>
    <title>Mis Recursos - Entrevistados</title>
    <?php
            require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
            AssetCSSManager::renderStyles(); // Renderiza los estilos específicos de la página 
        ?>
</head>


<body>

    <div class="content">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>

        <div class="table-component">
            <entrevistados-component>
                <export-to-excel slot="exportToExcelComponent"></export-to-excel>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="PersonaEntrevistadas..."
                    slot="searchPersonasEntrevistadasComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tecnologia..."
                    slot="searchTecnologiaComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="PersonasEntrevistadores..."
                    slot="searchPersonasEntrevistadoresComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Comentarios..."
                    slot="searchComentariosComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Localidad..."
                    slot="searchLocalidadComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fecha..."
                    slot="searchFechaComponent"></search-filter>

                <modal-entrevistados-component slot="modalEntrevistadosComponent">
                    <text-area-component data-default-Value="" data-placeholder="" data-max-Area="true"
                        data-hide-Tooltip="true" data-button-show="false" emit="true"
                        class="controlForm entrevistadosTextArea" id="personaEntrevistadaTextArea"
                        slot="personaEntrevistada">
                    </text-area-component>
                    <text-area-component data-default-Value="" data-placeholder="" data-max-Area="true"
                        data-hide-Tooltip="true" data-button-show="false" emit="true"
                        class="controlForm entrevistadosTextArea" id="tecnologiaTextArea" slot="tecnologia">
                    </text-area-component>
                    <text-area-component data-default-Value="" data-placeholder="" data-max-Area="true"
                        data-hide-Tooltip="true" data-button-show="false" emit="true"
                        class="controlForm entrevistadosTextArea" id="personaEntrevistadoresTextArea"
                        slot="personaEntrevistadores">
                    </text-area-component>
                    <text-area-component data-default-Value="" data-placeholder="" data-max-Area="true"
                        data-hide-Tooltip="true" data-button-show="false" emit="true"
                        class="controlForm entrevistadosTextArea" id="comentariosTextArea" slot="comentarios">
                    </text-area-component>
                    <date-picker id="fechaPicker" class="controlForm" slot="fecha" data-label-text=""
                        data-default-date="today" emit="true">
                    </date-picker>
                    <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                        data-hide-Tooltip="true" data-button-show="false" emit="true"
                        class="controlForm entrevistadosTextArea" id="localidadTextArea" slot="localidad">
                    </text-area-component>
                </modal-entrevistados-component>
            </entrevistados-component>
        </div>

    </div>
    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>
</body>

</html>