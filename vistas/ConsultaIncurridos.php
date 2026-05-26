<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>
<!DOCTYPE html>
    <html>
    <head>
        <title>Incurridos - Consulta de Incurridos GS</title>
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
        <consulta-incurridos-filtro-component data-type="consultaGS" data-role="<?php echo $_SESSION['rol']; ?>" 
        data-page-action="<?= htmlspecialchars(basename($_SERVER['PHP_SELF'])) ?>">
            <export-to-excel slot="exportToExcelComponent"></export-to-excel>
            <consulta-incurridos-search-component slot="consultaIncurridosSearchComponent" data-type="consultaGS">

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
                 <text-area-component data-default-Value="" data-placeholder="" data-max-Area="false"
                    data-hide-Tooltip="false" data-button-show="false" data-editable="false" emit="true"
                    class="controlForm consultaIncurridosTextArea" id="TareasTextArea" slot="Tareas">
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

                <!-- DATA PICKER PETICIONES MODIFICADO -->
                <registro-incurridos-modal-component slot="ModalSlot" id="ModalSlot" data-type="consultaGS">
                    <my-select slot="selectComponent" id="miSelect" data-onload="true"
                        values="Jira, Gadget, Otras" default="Jira"></my-select>
                    <search-filter data-placeholder="Buscar..." slot="searchComponent" data-globalFilter="true"></search-filter>


                    <!-- SEARCH FILTER MULTIPLES JIRA -->
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tarjeta..."
                        slot="searchTipoTrabajoComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Clave..."
                        slot="searchClaveComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Padre..."
                        slot="searchPadreComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Gadget No Fact..."
                        slot="searchgadgetNoFacturableComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Gadget Fact..."
                        slot="searchGadgetFacturableComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Creada..."
                        slot="searchFechaCreacionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Modif..."
                        slot="searchFechaModificacionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Summary..."
                        slot="searchSummaryComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Owner..."
                        slot="searchOwnerComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Estado Tarjeta..."
                        slot="searchEstadoTarjetaComponent"></search-filter>


                    <!-- SEARCH FILTERS MULTIPLES GADGET-->
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Peticion..."
                        slot="searchTipoPeticionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Codigo..."
                        slot="searchCodigoComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Titulo..."
                        slot="searchTituloComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Actividad..."
                        slot="searchTipoActividadComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo de Trabajo..."
                        slot="searchTipoTrabajoComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fec Recepcion..."
                        slot="searchFecRecepcionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Servicio..."
                        slot="searchServicioComponent"></search-filter>

                    <!-- SEARCH FILTERS MULTIPLES OTROS-->
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo Peticion..."
                        slot="searchTipoPeticionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Gadget..."
                        slot="searchGadgetComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Descripcion..."
                        slot="searchDescripcionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipificacion..."
                        slot="searchTipificacionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Naturaleza..."
                        slot="searchNaturalezaComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Factura Empresas..."
                        slot="searchFacturaEmpresasComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Factura Gadget..."
                        slot="searchFacturaGadgetComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Plan Trabajo..."
                        slot="searchPlanTrabajoComponent"></search-filter>

                    <date-picker-multiple slot="datePickerMultipleComponent" id="validacionDatepicker" emit=true>
                        <date-picker slot="datePickerComponent1" data-min-date="08/05/2019" data-label-text="Desde" data-default-date="01/01/2026"
                            emit="true"></date-picker>
                        <date-picker slot="datePickerComponent2" data-min-date="08/05/2019" data-label-text="Hasta"
                            data-default-date="lastCurrentYear" emit="true"></date-picker>
                    </date-picker-multiple>
                    <choice-dynamic slot="choiceComponent"></choice-dynamic>

                    <pagination-component slot="paginationComponent"></pagination-component>
                </registro-incurridos-modal-component>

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
            
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo..."
                slot="searchTipoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Persona..."
                slot="searchPersonaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="EID..."
                slot="searchEidComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Expediente IBD..."
                slot="searchExpedienteIbdComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Célula..."
                slot="searchCelulaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo trabajo..."
                slot="searchTipoTrabajoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Proyecto Jira..."
                slot="searchProyectoJiraComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Padre..."
                slot="searchPadreComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tarea..."
                slot="searchTareaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tecnología..."
                slot="searchTecnologiaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Gadget no fact..."
                slot="searchGadgetNoFactComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Gadget fact..."
                slot="searchGadgetFactComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fecha..."
                slot="searchFechaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Horas..."
                slot="searchHorasComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo incurrido..."
                slot="searchTipoIncurridoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="ID ALMA..."
                slot="searchIdAlmaComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Traceability..."
                slot="searchTraceabilityComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Responsable..." 
                slot="searchResponsableComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Codigo..." 
                slot="searchCodigoComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Titulo..." 
                slot="searchTituloComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tipo de hora..." 
                slot="searchTipoDeHoraComponent"></search-filter>
            <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Info origen..." 
                slot="searchInfoOrigenComponent"></search-filter>

            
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