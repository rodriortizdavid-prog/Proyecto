<?php
require_once 'config/cache/noCache.php';
require_once 'config/assets/assetsJSManager.php';
require_once 'config/assets/assetsCSSManager.php';
?>

<!DOCTYPE html>
<html>

<head>
    <title>Calendarios</title>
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
        </my-sidebar>

        <div class="table-component">
            <calendarios-component>
                <my-select slot="selectCalendariosComponent" id="miSelectCalendarios" data-onload="false"></my-select>
                <my-select slot="selectYearsComponent" id="miSelectYears" data-onload="false"></my-select>
            </calendarios-component>
        </div> 
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>

</body>

</html>