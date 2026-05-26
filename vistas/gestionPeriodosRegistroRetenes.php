<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Mis Retenes - Gestión de Periodos de Registro de Retenes</title>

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
                                         
                    <gestion-periodos data-rol=<?php echo json_encode($_SESSION['rol']); ?> id="registroRetenesPeriodoConsulta" data-mode="consultaRegistro">
                        <date-picker
                            id="periodosRegistroDatePicker"
                            class="controlForm clearFilterDatePickerYear onlyYearDatepicker onlything"
                            slot="datePickerComponent"
                            data-max-date="<?php echo date('Y-m', strtotime('first day of last month')); ?>"
                            data-default-date="<?php echo date('Y-m', strtotime('first day of last month')); ?>"
                            data-only-year="true"
                            data-label-text="Periodo: "
                            data-date-format="m/Y"
                            emit="true"
                        ></date-picker> 
                    </gestion-periodos>
            </div>
    </div>
        
      <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  
            echo "<script type='text/javascript'>";
            echo "var EID = " . json_encode($_SESSION['EID']) . ";";
            echo "</script>";
        ?>


</body>

</html>
