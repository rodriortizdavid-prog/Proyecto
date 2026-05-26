<?php
require_once 'config/cache/noCache.php'; // <-- cacheo de páginas

require_once 'config/assets/assetsJSManager.php'; // <-- gestor de assets (JS)
require_once 'config/assets/assetsCSSManager.php'; // <-- gestor de assets (CSS)
?>

<!DOCTYPE html>
<html>

<head>
    <title>Incurridos - Registro de Incurridos</title>
    <?php
                require_once 'config/resources/headResources.php'; // <-- recursos comunes (CSS/JS externos y propios)
            ?>

</head>

<body>
    <div class="content">
        <!-- MENU -->
        <my-sidebar data-user-name="<?php echo $_SESSION['name']; ?>"
            data-user-role="<?php echo $_SESSION['rolDesc']; ?>" data-user-project-desc="<?php echo $_SESSION['proyectoDesc']; ?>" data-user-project-value="<?php echo $_SESSION['proyectoId']; ?>">

            <?php if ((string) ($_SESSION['proyectoId'] ?? '') === '1') { ?>
                <export-to-documents slot="ExportDocumentsSlot" id="Export2DocumentsSlot"></export-to-documents>
            <?php } ?>
            <export-to-excel slot="ExportExcelSlot" id="Export2ExcelSlot" data-custom-download="true"></export-to-excel>
        </my-sidebar>

        <div class="table-component">
            <registro-incurridos-component data-recurdesc="<?php echo $_SESSION['name']; ?>" data-recurcod="<?php echo $_SESSION['recurcod']; ?>" data-user-project="<?php echo $_SESSION['proyectoId']; ?>">

                <data-picker slot="dataPickerPersonaComponent" data-source="RegistroIncurridos" data-type="Persona">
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

                <registro-incurridos-modal-component slot="ModalSlot" id="ModalSlot" data-user-project="<?php echo $_SESSION['proyectoId']; ?>">
                <my-select
                    slot="selectComponent"
                    id="miSelect"
                    data-onload="true"
                    values="<?php echo ((string) ($_SESSION['proyectoId'] ?? '') === '2') ? 'Gadget, Otras' : 'Jira, Gadget, Otras'; ?>"
                    default="<?php echo ((string) ($_SESSION['proyectoId'] ?? '') === '2') ? 'Gadget' : 'Jira'; ?>">
                </my-select>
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
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Nivel Agrupacion..."
                        slot="searchNivelAgrupacionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Fec Recepcion..."
                        slot="searchFecRecepcionComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Servicio..."
                        slot="searchServicioComponent"></search-filter>
                    <search-filter class="searchSort" data-loaddisabled="true" data-placeholder="Tarea..."
                        slot="searchTareaComponent"></search-filter>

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

                    <pagination-component slot="paginationComponent"></pagination-component>
                </registro-incurridos-modal-component>

                <date-picker slot="datePickerComponent" class="weekDatePicker" data-week-date-picker="true"
                    data-label-text="" data-default-date="today" data-min-date="01/01/2026" emit></date-picker>
            </registro-incurridos-component>
        </div>
    </div>

    <?php AssetJSManager::renderScripts(); // Renderiza los scripts específicos de la página  ?>

</body>

</html>