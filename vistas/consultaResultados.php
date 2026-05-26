<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>
<!DOCTYPE html>
<html>

<head>
    <title>ANS - Consulta de Resultados</title>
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
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>
        <div class="dual-table-content">
         <incumplimientos-component data-type="consultaResultados">

                        <date-picker
                            id="componenteEvento1"
                            class="controlForm clearFilterDatePicker onlything"
                            slot="datePickerComponent"
                            data-max-date="<?php echo date('Y-m', strtotime('first day of last month')); ?>"
                            data-default-date="<?php echo date('Y-m', strtotime('first day of last month')); ?>"
                            data-only-month="true"
                            data-label-text="Periodo"
                            data-date-format="m/Y"
                            emit="true"
                        ></date-picker>    
                        
                        
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Ind..." slot="searchIndicadorComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Cód Gadget..." slot="searchCodigoGadgetComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Mód Aplic..." slot="searchModuloAplicacionComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Título..." slot="searchTituloComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Nivel Agrupación..." slot="searchNivelAgrupacionComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Petición..." slot="searchTipoPeticionComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Servicio..." slot="searchServicioComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Rls..." slot="searchRlsComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Responsable..." slot="searchResponsableComponent"></search-filter>
                        <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Grado..." slot="searchGradoComponent"></search-filter>

                    <alegaciones-component data-type="consultaResultados" slot="AlegacionesSlot" id="alegacionesComponent" class='<?php echo ($_SESSION['rol'] !== 1) ? "checkBoxDisabled" : ""; ?>'>
                        <detalles-component data-type="consultaResultados" slot="detalleIncumplimiento" id="detalleIncumplimiento" class="detallesComponent"></detalles-component>
                    </alegaciones-component>
            </incumplimientos-component>
        </div>
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página ?>
</body>

</html>