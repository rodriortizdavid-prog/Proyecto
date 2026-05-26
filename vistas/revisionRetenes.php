<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas
require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Mis Retenes - Revisión de Retenes</title>
    <?php
        require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
    ?>
</head>

<body>
    <div class="content">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
        </my-sidebar>

        <div class="table-component">
            <revision-retenes>
                        <search-filter class="" data-placeholder="Filtro..." slot="searchComponent"></search-filter>
            </revision-retenes>
        </div> <!-- FIN tabla-component -->
    </div>


    <?php 
        AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página
    ?>
</body>

</html>