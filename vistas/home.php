<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';

    echo "<script type='text/javascript'>";
    echo "var rol = " . json_encode($_SESSION['rol']) . ";";
    echo "var menuStructure = " . json_encode($_SESSION['menuArray']) . ";";
    echo "</script>";
?>

<script>
    localStorage.setItem('menuStructure', JSON.stringify(menuStructure));
</script>

<!DOCTYPE html>
<html>

<head>
    <title>Home</title>
    <?php
        require_once 'config/resources/headResources.php';
        AssetCSSManager::renderStyles();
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
            <home-component data-role="<?php echo $_SESSION['rol']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
                 <home-modal-component slot="HomeModalComponentSlot">
 
                    <date-picker-multiple id="componenteAñadirEventoCalendario" slot="datePickerMultipleSlot">
                        <date-picker class="datePickerFechasColumna componenteEvento1 controlForm"
                            slot="datePickerComponent1" emit="true" data-label-text="Fecha de inicio del evento"
                            data-default-date="today"></date-picker>
                        <date-picker class="datePickerFechasColumna componenteEvento2 controlForm"
                            slot="datePickerComponent2" emit="true" data-label-text="Fecha de fin del evento"
                            data-default-date="today"></date-picker>
                    </date-picker-multiple>
 
                    <text-area-component emit="true" data-max-Area="true" data-hide-Tooltip="true" data-button-show="false" data-placeholder="Descripción del evento"
                        class="controlForm descripcionEvento" id="descripcionEvento" data-editable="true"
                        slot="descripcionEvento">
                    </text-area-component>
                </home-modal-component>
            </home-component>
        </div>
    </div>

    <?php AssetJSManager::renderScripts(); ?>
</body>

</html>