<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Mis Retenes - Registro de Retenes</title>
    <?php
        require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
        AssetCSSManager::renderStyles(); // Renderiza los estilos específicos de la página 
    ?>
</head>

<body>
    <div class="dual-table-layout">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
            <export-to-documents slot="ExportDocumentsSlot" id="Export2DocumentsSlot"></export-to-documents>
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>

        <!-- COMPONENTE PRINCIPAL -->
        <div class="dual-table-content">
            <registro-retenes-component>
                <modal-component slot="ModalSlot" id="ModalSlot">
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Modulo..."
                        slot="searchModuloComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Peticion..."
                        slot="searchTipoPeticionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Reten Puntual..."
                        slot="searchRetenPuntualComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Peticion..."
                        slot="searchPeticionComponent"></search-filter>

                    <date-picker id="componenteEvento1" class="controlForm noGapDatePicker" slot="slotDatePicker"
                        data-label-text="" data-date-format="m/Y" emit="true">
                    </date-picker>

                    <text-area-component data-default-Value="" data-placeholder="Titulo de la disponibilidad"
                        emit="true" data-source-page="modal" data-max-Area="false" data-multiline="false"
                        data-hide-Tooltip="false" data-button-show="false" class="controlForm tituloDisponibilidad"
                        id="tituloDisponibilidad" slot="tituloDisponibilidad">
                    </text-area-component>
                </modal-component>

                <actuaciones-listado id="actuaciones1" data-type="registroRetenes" slot="actuacionesComponent"
                    visible="false"></actuaciones-listado>
            </registro-retenes-component>
        </div>

    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  
    
        echo "<script type='text/javascript'>";
        echo "var EID = " . json_encode($_SESSION['EID']) . ";";
        echo "</script>";
    ?>

</body>

</html>