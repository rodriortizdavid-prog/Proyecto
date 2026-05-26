<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>

    <title>Mis Recursos - Información General</title>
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

        <!-- CONTENIDO -->
        <informacion-general-component>
            
        <my-select slot="selectComponent" id="miSelect" data-onload="true" values="Todos,Activos,Incompletos" default="Activos"></my-select>      
        <search-filter class="searchValidation" data-placeholder="Filtro..." slot="searchComponent"></search-filter>
        <modal-bajas-component slot="modalBajasComponent">

            <my-select slot="selectComponentBajas" id="miSelect" data-biSelect="true" data-onload="true" values="Baja Recurso, Baja Medica, Otra Baja" default="Baja Recurso"></my-select>      

            <!-- BAJA RECURSO -->
            <date-picker id="componenteBajaRecurso" slot="datePickerBajaRecurso" class="controlForm" data-default-date="today"></date-picker>
            <!-- BAJA MÉDICA -->       
            <date-picker-multiple id="componenteBajaMedica" slot="datePickerBajaMedica" emit>
                <date-picker slot="datePickerComponent1" class="controlForm"
                    data-label-text="Fecha inicio baja:" data-default-date="today" emit>
                </date-picker>
                <date-picker slot="datePickerComponent2" class="controlForm"
                    data-label-text="Fecha fin baja:" data-default-date="lastCurrentMonth" emit>
                </date-picker>
            </date-picker-multiple>
            <!-- BAJA OTRO -->
            <text-area-component slot="textAreaOtros" data-default-Value="" data-max-area="true"  data-button-show="false" class="controlForm tituloDisponibilidad" 
            data-placeholder="Ingrese la razón de la baja..."></text-area-component>
        </modal-bajas-component>
        <detalles-recurso-component slot="detallesRecursoComponent">
            <celulas-component slot="celulasComponent"></celulas-component>
            <perfiles-component slot="perfilesComponent"></perfiles-component>
            <coste-component slot="costeComponent"></coste-component>
            <rentabilidad-component slot="rentabilidadComponent"></rentabilidad-component>

        </detalles-recurso-component>

        </informacion-general-component>
    </div>

    <?php 
        AssetJSManager::renderScripts();
        echo "<script type='text/javascript'>";
        echo "var EID = " . json_encode($_SESSION['EID']) . ";";
        echo "</script>";
    ?>
</body>

</html>