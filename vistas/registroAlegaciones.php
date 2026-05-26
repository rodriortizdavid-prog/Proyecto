<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>
<!DOCTYPE html>
<html>

<head>
    <title>ANS - Registro de Alegaciones</title>
    <?php
        require_once 'config/resources/headResources.php';
        AssetCSSManager::renderStyles();
    ?>
</head>

<body class="">
    <div class="dual-table-layout">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
            <export-to-documents slot="ExportDocumentsSlot" id="Export2DocumentsSlot"></export-to-documents>
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>
        <div class="dual-table-content">
            <incumplimientos-component data-type="registroAlegaciones">
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Ind..."
                    slot="searchIndicadorComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Cód Gadget..."
                    slot="searchCodigoGadgetComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Mód Aplic..."
                    slot="searchModuloAplicacionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Título..."
                    slot="searchTituloComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Nivel Agrupación..."
                    slot="searchNivelAgrupacionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Petición..."
                    slot="searchTipoPeticionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Servicio..."
                    slot="searchServicioComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Rls..."
                    slot="searchRlsComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Responsable..."
                    slot="searchResponsableComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Grado..."
                    slot="searchGradoComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Estado..."
                    slot="searchEstadoComponent"></search-filter>

                <alegaciones-component data-type="registroAlegaciones" slot="AlegacionesSlot" id="alegacionesComponent"
                    class='<?php echo ($_SESSION['rol'] !== 1) ? "checkBoxDisabled" : ""; ?>'>
                    <detalles-component slot="detalleIncumplimiento" id="detalleIncumplimiento"
                        class="detallesComponent">
                    </detalles-component>
                    <adjuntos-component data-notUpload="<?php echo ($_SESSION['rol'] === 1) ? 'true' : 'false'; ?>" data-uploadEnable="<?php echo ($_SESSION['rol'] === 1) ? 'false' : 'true'; ?>"
                        slot="adjuntosComponent" id="adjuntosComponent"></adjuntos-component>

                    <text-area-component slot="alegacionModulo" data-default-Value=""
                        data-editable="<?php echo ($_SESSION['rol'] === 1) ? 'false' : 'true'; ?>" data-placeholder=""
                        emit="true" data-max-Area="true" data-hide-Tooltip="true" data-button-show="false"
                        class="controlForm alegacionesTextArea" id="alegacionModuloTextArea">
                    </text-area-component>

                    <text-area-component data-default-Value=""
                        data-editable="<?php echo ($_SESSION['rol'] !== 1) ? 'false' : 'true'; ?>" data-placeholder=""
                        emit="true" data-max-Area="true" data-hide-Tooltip="true" data-button-show="false"
                        class="controlForm alegacionesAdminTextArea" id="alegacionGSTextArea" slot="alegacionGS">
                    </text-area-component>

                    <text-area-component data-default-Value=""
                        data-editable="<?php echo ($_SESSION['rol'] !== 1) ? 'false' : 'true'; ?>" data-placeholder=""
                        emit="true" data-max-Area="true" data-hide-Tooltip="true" data-button-show="false"
                        class="controlForm alegacionesAdminTextArea" id="alegacionDefinitivaTextArea"
                        slot="alegacionDefinitiva">
                    </text-area-component>
                </alegaciones-component>
            </incumplimientos-component>
        </div>
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página ?>
</body>

</html>