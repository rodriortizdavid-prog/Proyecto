<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas
require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<DOCTYPE html>
<html>
    <head>
        <title>Utilidades - Carga Peticiones</title>
               <?php
                require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
                AssetCSSManager::renderStyles(); // Renderiza los estilos específicos de la página 
                ?>
</head>
    <body style="overflow-y:auto !important; overflow-x:auto !important;">
        <!-- El nombre para coincidir con un elemento especifico en menu-->
        <div class="row">

        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">
                        <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot"></export-to-excel>
            </my-sidebar>
        
            <div class="col-md-12 col-sm-12 col-xs-12 mt-5 px-4">
                <article id="articuloFormEstado">
                    <div>
                        <carga-peticiones-component>
                        </carga-peticiones-component>
                    </div>
                </article>
            </div>
        </div>

             <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>

    </body>
</html>