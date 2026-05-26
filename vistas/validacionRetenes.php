<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>

<!DOCTYPE html>
<html>

<head>
    <title>Mis Retenes - Validación de Retenes</title>
    <?php
        require_once 'config/resources/headResources.php';
        AssetCSSManager::renderStyles();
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
            <validacion-retenes data-mode="Por Validar" data-rol=<?php echo json_encode($_SESSION['rol']); ?>>
                <!-- SELECT -->
                <my-select slot="selectComponent" id="miSelect" data-onload="true"
                    values="Por Validar,Validados,Rechazados"></my-select>
                <!-- SEARCH FILTER -->
                <search-filter class="searchValidation" data-placeholder="Filtro..." slot="searchComponent">
                </search-filter>
                <!-- DATE PICKER MULTIPLE -->
                <date-picker-multiple slot="datePickerMultipleComponent" id="validacionDatepicker" emit=true>
                    <date-picker slot="datePickerComponent1" data-label-text="Desde"
                        data-default-date="firstPreviousMonth" emit></date-picker>
                    <date-picker slot="datePickerComponent2" data-label-text="Hasta"
                        data-default-date="lastPreviousMonth" emit></date-picker>
                </date-picker-multiple>
                <!-- ACTUACIONES -->
                <actuaciones-listado slot="actuacionesComponent" id="actuaciones1" data-type="consultaRechazados"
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