<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TEXT AREA</title>
    <!-- BOOTSTRAP -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/css/bootstrap.min.css" rel="stylesheet"
        integrity="sha384-KK94CHFLLe+nY2dmCWGMq91rCGa5gtU4mk92HdvYe+M/SXH301p5ILy+dN9+nJOZ" crossorigin="anonymous">
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0-alpha3/dist/js/bootstrap.bundle.min.js"
        integrity="sha384-ENjdO4Dr2bkBIFxQpeoTz1HIcje39Wm4jDKdf19U8gI4ddQ3GYNS7NTKfAdVQSZe" crossorigin="anonymous">
    </script>

    <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.5.1/jquery.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.11.8/dist/umd/popper.min.js"
        integrity="sha384-I7E8VVD/ismYTF4hNIPjVp/Zjvgyol6VFvRkX/vR+Vc4jQkC+hVqc2pM8ODewa9r" crossorigin="anonymous">
    </script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/moment.js/2.29.1/moment.min.js"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.1.3/jszip.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.53/pdfmake.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.53/vfs_fonts.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <script src="https://code.jquery.com/ui/1.12.1/jquery-ui.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.17.4/xlsx.full.min.js"></script>

    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">

    <link rel="stylesheet" href="../assets/CSS/styles.css?v=<?php echo filemtime('../assets/CSS/styles.css'); ?>">
    <link rel="stylesheet"
        href="../assets/CSS/vistas/registroRetenes.css?v=<?php echo filemtime('../assets/CSS/vistas/registroRetenes.css'); ?>">

    <!-- TIPPY -->
    <script src="https://unpkg.com/@popperjs/core@2"></script>
    <script src="https://unpkg.com/tippy.js@6"></script>
    <script src="https://unpkg.com/tippy.js@6.3.1/dist/tippy-bundle.umd.min.js"></script>

    <link rel="icon" type="image/x-icon" href="../assets/IMG/iconPage.png">
    <!-- BLOQUEAR INSPECCIONAR ELEMENTO -->
    <script type="text/javascript">
        document.onkeydown = function (e) {
            if (event.keyCode == 123) {
                return false;
            }
            if (e.ctrlKey && e.shiftKey && (e.keyCode == 'I'.charCodeAt(0) || e.keyCode == 'i'.charCodeAt(0))) {
                return false;
            }
            if (e.ctrlKey && e.shiftKey && (e.keyCode == 'C'.charCodeAt(0) || e.keyCode == 'c'.charCodeAt(0))) {
                return false;
            }
            if (e.ctrlKey && e.shiftKey && (e.keyCode == 'J'.charCodeAt(0) || e.keyCode == 'j'.charCodeAt(0))) {
                return false;
            }
            if (e.ctrlKey && (e.keyCode == 'U'.charCodeAt(0) || e.keyCode == 'u'.charCodeAt(0))) {
                return false;
            }
            if (e.ctrlKey && (e.keyCode == 'S'.charCodeAt(0) || e.keyCode == 's'.charCodeAt(0))) {
                return false;
            }
        }
    </script>
</head>

<body style="overflow-y:hidden !important; overflow-x:hidden !important;">

    <div class="w-50 ms-5">
    <!-- hideTooltip -->
        <text-area-component data-placeholder='ESTILO 1' data-default-Value="CAMPOS HABILITADOS CON BOTON VISIBLE" class="my-2 ms-2"></text-area-component>

        <text-area-component data-placeholder='ESTILO 2' data-default-Value="CAMPOS HABILITADOS CON BOTON OCULTO" class="my-2 ms-2" data-button-Show="false"></text-area-component>

        <text-area-component data-placeholder='ESTILO 3' data-default-Value="CAMPOS DESHABILITADOS CON BOTON VISIBLE" data-editable="false" class="my-2 ms-2"></text-area-component>

        <text-area-component data-placeholder='ESTILO 4' data-default-Value="TOOLTIP OCULTO" data-hide-tooltip="true" class="my-2 ms-2"></text-area-component>
       
    </div>
        <style>
            .divAreas {
                display: flex;
                flex-direction: row;
                justify-content: space-between;
                margin-right: 100px;
            }

            label{
                margin-top: 150px !important;
            }
        </style>
    <div class="ms-5 my-5">

        <div class="divAreas">

            <text-area-component data-default-Value="TEXT AREA MAXIMIZADO  + BOTON VISIBLE + HABILITADO + TOOLTIP" data-editable="" data-placeholder="TEXT AREA MAXIMIZADO  + BOTON VISIBLE + HABILITADO" data-max-Area="true" data-hide-Tooltip="false" data-button-show="true" class="controlForm " id="alegacionDefinitivaTextArea" slot="alegacionDefinitiva"></text-area-component>

            <text-area-component data-default-Value="TEXT AREA MAXIMIZADO  + BOTON OCULTO + HABILITADO" data-editable="" data-placeholder="TEXT AREA MAXIMIZADO  + BOTON OCULTO + HABILITADO" data-max-Area="true" data-hide-Tooltip="true" data-button-show="false" class="controlForm my-2" id="alegacionDefinitivaTextArea" slot="alegacionDefinitiva"></text-area-component>

            <text-area-component data-default-Value="TEXT AREA MAXIMIZADO  + BOTON VISIBLE + DESHABILITADO" data-editable="false" data-placeholder="TEXT AREA MAXIMIZADO  + BOTON VISIBLE + DESHABILITADO" data-max-Area="true" data-hide-Tooltip="true" data-button-show="true" class="controlForm my-2" id="alegacionDefinitivaTextArea" slot="alegacionDefinitiva"></text-area-component>

            <text-area-component data-default-Value="TEXT AREA MAXIMIZADO  + BOTON OCULTO + DESHABILITADO + TOOLTIP" data-editable="false" data-placeholder="TEXT AREA MAXIMIZADO  + BOTON OCULTO + DESHABILITADO" data-max-Area="true" data-hide-Tooltip="false" data-button-show="false" class="controlForm my-2" id="alegacionDefinitivaTextArea" slot="alegacionDefinitiva"></text-area-component>

        </div>

    </div>

    <label class="ms-5"> LOS ESTILOS SE PUEDEN MODIFICAR CON CLASES DE ESTILO, ASI SE VERIAN AL PONERLOS DE BASE</label>
    </div>
    
    
</body>

<script src="../assets/JS/components/TextArea/TextArea.js" type="module"></script>

</html>