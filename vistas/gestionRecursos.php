<?php
require_once 'config/cache/noCache.php';

require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>

<!DOCTYPE html>
<html>

<head>
    <title>Configuración - Gestión de Recursos</title>
    <?php
        require_once 'config/resources/headResources.php';
    ?>

</head>


<body class="bodyOverflowAllow">
    <div class="triple-table-layout">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
        </my-sidebar>

        <div class="triple-table-content">
            <gestion-recursos-component>
                <search-filter data-placeholder="Recurso..." slot="searchComponent"></search-filter>
                <pagination-component slot="paginationComponent"></pagination-component>
                <gestion-recursos-calendarios-component slot="calendariosRecursosComponentSlot"></gestion-recursos-calendarios-component>
                <gestion-recursos-proyectos-component data-proyecto-id="<?php echo $_SESSION['proyectoId']; ?>" data-proyecto-desc="<?php echo $_SESSION['proyectoDesc']; ?>" slot="proyectosRecursosComponentSlot"></gestion-recursos-proyectos-component>
            </gestion-recursos-component>
        </div>
    </div>

    <?php AssetJSManager::renderScripts(); ?>

</body>

</html>
