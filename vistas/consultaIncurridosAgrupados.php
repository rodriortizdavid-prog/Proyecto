<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>

<!DOCTYPE html>
<html>

<head>
    <title>Incurridos - Consulta de Incurridos Agrupados</title>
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
        <consulta-incurridos-component>
                <!-- FILTROS DE BÚSQUEDA -->
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Petición..." slot="searchPeticionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Título..." slot="searchTipoTituloComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Petición..." slot="searchTipoPeticionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Nivel Agrupación..." slot="searchNivelAgrupacionComponent"></search-filter>
                <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Responsable..." slot="searchResponsableComponent"></search-filter>
                <!-- COMPONENTE INCURRIDOS -->
                <incurridos-component slot="incurridosComponent" id="incurridos1" visible="false"> </incurridos-component>
        </consulta-incurridos-component>
    </div>

    <?php 
        AssetJSManager::renderScripts();
        echo "<script type='text/javascript'>";
        echo "var EID = " . json_encode($_SESSION['EID']) . ";";
        echo "</script>";
    ?>
</body>

</html>