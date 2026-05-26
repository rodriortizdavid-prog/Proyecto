<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>
<!DOCTYPE html>
    <html>
    <head>
        <title>Incurridos - Consulta de Incurridos ALMA</title>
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
        <consulta-incurridos-filtro-component data-type="consultaAlma">
            <export-to-excel slot="exportToExcelComponent"></export-to-excel>
            <consulta-incurridos-search-component slot="consultaIncurridosSearchComponent">                
                <my-select slot="selectComponent" class="sortedSelect" id="miSelect" data-onload="true" values="GS, ALMA"></my-select>

                <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                    data-hide-Tooltip="false" data-button-show="false" data-editable="false" emit="true"
                    class="controlForm consultaIncurridosTextArea" id="PersonaTextArea" slot="Persona">
                </text-area-component>
                <date-picker-multiple slot="datePickerMultipleComponent" id="consultaIncurridoSearchDatepicker"
                    emit=true>
                    <date-picker slot="datePickerComponent1" data-label-text="Fecha inicio"
                        data-default-date="firstCurrentMonth" emit>
                    </date-picker>
                    <date-picker slot="datePickerComponent2" data-label-text="Fecha fin"
                        data-default-date="lastCurrentMonth" emit>
                    </date-picker>
                </date-picker-multiple>
                <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                    data-hide-Tooltip="false" data-button-show="false" data-editable="false" emit="true"
                    class="controlForm consultaIncurridosTextArea" id="PeticionesTextArea" slot="Peticiones">
                </text-area-component>
                <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                    data-hide-Tooltip="false" data-button-show="false" data-editable="false" emit="true"
                    class="controlForm consultaIncurridosTextArea" id="CelulasTextArea" slot="Celulas">
                </text-area-component>
                <data-picker slot="dataPickerPersonaComponent" data-type="Persona">
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="firstComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="secondComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="thirdComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fourthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fifthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="sixthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="seventhComponent"></search-filter>
                    <my-select slot="selectComponent" id="miSelect" data-onload="true" values="Activos,Todos"
                        default="Activos">
                    </my-select>
                    <choice-dynamic slot="choiceComponent"></choice-dynamic>
                </data-picker>
                <data-picker slot="dataPickerPeticionComponent" data-type="Peticion">
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="firstComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="secondComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="thirdComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fourthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fifthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="sixthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="seventhComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="eighthComponent"></search-filter>
                    <date-picker-multiple slot="datePickerComponent" id="peticionDatepicker" emit="true">
                        <date-picker slot="datePickerComponent1" data-label-text="Desde"
                            data-default-date="firstCurrentYear"emit>
                        </date-picker>
                        <date-picker slot="datePickerComponent2" data-label-text="Hasta" emit>
                        </date-picker>
                    </date-picker-multiple>
                    <choice-dynamic slot="choiceComponent"></choice-dynamic>
                </data-picker>
                <data-picker slot="dataPickerCelulaComponent" data-type="Celula">
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="firstComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="secondComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="thirdComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fourthComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="fifthComponent"></search-filter>
                    <choice-dynamic slot="choiceComponent"></choice-dynamic>
                </data-picker>
            </consulta-incurridos-search-component>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Persona..."
                slot="searchPersonanComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Expendiente..."
                slot="searchExpendienteComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo de Trabajo..."
                slot="searchTipoTrabajoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Responsable..."
                slot="searchResponsableComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fecha..."
                slot="searchFechaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Incurrido..."
                slot="searchIncurridoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo incurrido..."
                slot="searchTipoIncurridoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Petición..."
                slot="searchPeticionComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Título..."
                slot="searchTituloComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Info origen..."
                slot="searchInfoOrigenComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Célula..."
                slot="searchCelulaComponent"></search-filter>
            <pagination-component slot="paginationComponent"></pagination-component>
        </consulta-incurridos-filtro-component>
    </div>

    <?php 
        AssetJSManager::renderScripts();
        echo "<script type='text/javascript'>";
        echo "var EID = " . json_encode($_SESSION['EID']) . ";";
        echo "</script>";
    ?>
</body>

    </html>