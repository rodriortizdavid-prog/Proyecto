<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>
<!DOCTYPE html>
    <html>
    <head>
        <title>Incurridos - Incumplimiento de Incurridos</title>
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
        <consulta-incurridos-filtro-component data-type="incumplimientoIncurridos"
        data-page-action="<?= htmlspecialchars(basename($_SERVER['PHP_SELF'])) ?>">
            <export-to-excel slot="exportToExcelComponent"></export-to-excel>
            <consulta-incurridos-search-component slot="consultaIncurridosSearchComponent" data-type="incumplimientoIncurridos">
                <my-select slot="selectComponent" class="sortedSelect" id="miSelect" data-onload="true" values="GS, ALMA"></my-select>

                <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                    data-hide-Tooltip="false" data-button-show="false" data-editable="false" emit="true"
                    class="controlForm consultaIncurridosTextArea" id="PersonaTextArea" slot="Persona">
                </text-area-component>

                <date-picker-multiple slot="datePickerMultipleComponent" id="consultaIncurridoSearchDatepicker"
                    emit=true>
                    <date-picker slot="datePickerComponent1" data-label-text="Fecha inicio"
                        data-default-date="firstCurrentWeek" emit>
                    </date-picker>
                    <date-picker slot="datePickerComponent2" data-label-text="Fecha fin"
                        data-default-date="today" emit>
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
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="eighthComponent"></search-filter>
                    <my-select slot="selectComponent" id="miSelect" data-onload="true" values="Activos,Todos"
                        default="Activos">
                    </my-select>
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
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Search..."
                        slot="sixthComponent"></search-filter>
                    <choice-dynamic slot="choiceComponent"></choice-dynamic>
                </data-picker>
                <my-select slot="savedSearchSelect" id="savedSearchSelect" data-placeholder="Seleccionar..."  data-allow-empty="true"></my-select>

            </consulta-incurridos-search-component>
            
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Eid"
                slot="searchEidComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Persona..."
                slot="searchPersonaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Expediente IBD..."
                slot="searchExpedienteIbdComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Célula..."
                slot="searchCelulaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fecha..."
                slot="searchFechaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Calendario..."
                slot="searchCalendarioComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Horas Esperadas..."
                slot="searchHorasEsperadasComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Horas Reales..."
                slot="searchHorasRealesComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Diferencias Horas..."
                slot="searchDiferenciasHorasComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Estado..."
                slot="searchEstadoComponent"></search-filter>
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