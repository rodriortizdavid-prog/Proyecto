<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Utilidades - Estado Programas</title>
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
            <program-status-component>
                <search-filter data-placeholder="Filtro..." slot="searchComponent"></search-filter>
            </program-status-component>
        </div>

    </div>
    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>
</body>

</html>