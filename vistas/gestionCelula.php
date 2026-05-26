<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Gestion de Celulas</title>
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

        <!-- CONTENIDO CON DOS TABLAS -->
        <div class="dual-table-content">
            <gestion-asignaciones-component data-role="<?php echo $_SESSION['rol']; ?>">
                <pagination-component slot="paginationComponent"></pagination-component>
                <search-filter data-placeholder="Célula..." slot="searchComponent"></search-filter>
                    <asignacion-recursos-component slot="recursosComponentSlot"></asignacion-recursos-component>
            </gestion-asignaciones-component>         
        </div> 
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página ?>
</body>

</html>