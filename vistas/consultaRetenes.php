<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Mis Retenes - Consulta de Retenes</title>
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
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>

        <!-- CONTENIDO -->
        <div class="dual-table-content">
            <validacion-retenes data-mode="consultaRetenes" data-rol=<?php echo json_encode($_SESSION['rol']); ?>>
                <!-- SEARCH FILTER -->
                <search-filter class="" data-placeholder="Filtro..." slot="searchComponent">
                </search-filter>
                <!-- DATE PICKER MULTIPLE -->
                <date-picker-multiple slot="datePickerMultipleComponent" id="validacionDatepicker" emit=true>
                    <date-picker slot="datePickerComponent1" data-label-text="Desde"
                        data-default-date="firstCurrentYear" emit></date-picker>
                    <date-picker slot="datePickerComponent2" data-label-text="Hasta" data-default-date="lastCurrentYear"
                        emit></date-picker>
                </date-picker-multiple>
                <!-- ACTUACIONES LISTADO -->
                <actuaciones-listado id="actuaciones1" data-type="consultaRechazados" slot="actuacionesComponent"
                    visible="false"></actuaciones-listado>
            </validacion-retenes>
        </div>
    </div>


    <?php 
        AssetJSManager::renderScripts();
        echo "<script type='text/javascript'>";
        echo "var EID = " . json_encode($_SESSION['EID']) . ";";
        echo "</script>";
    ?>
</body>

</html>