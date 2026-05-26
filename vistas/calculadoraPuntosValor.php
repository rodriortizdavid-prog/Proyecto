<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas
require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
    <html>
    <head>
        <title>Puntos Valor - Calculadora de Puntos Valor</title>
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
            <calculadora-puntos-valor-component>
                <export-to-excel slot="exportToExcelComponent"></export-to-excel>
                <calculadora-puntos-valor-search slot="calculadoraPuntosValorSearchComponent">
                    <my-select slot="selectTecnologia" id="selectTecnologia" data-onload="false"></my-select>
                    <my-select slot="selectMetodologia" id="selectMetodologia" data-onload="false"></my-select>
                    <my-select slot="selectComplejidad" id="selectComplejidad" data-onload="false"></my-select>
                </calculadora-puntos-valor-search>
                <search-filter data-placeholder="Search..." data-loaddisabled="true" slot="searchComponent"></search-filter>
            </calculadora-puntos-valor-component>
        </div> 
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>

</body>

</html>