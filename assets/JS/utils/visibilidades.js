$(document).ready(function () {
    obtenerVisibilidades();
    function obtenerVisibilidades() {
        $.ajax({
            url: "../code/controller/visibilidadesController.php/obtenerVisibilidades",
            type: 'GET',
            contentType: "application/json",
            dataType: "json",
            success: function (res) {
                response = res.data.result;
                responseObejtos = res.data.resultObjetos;
                // forEach para poner displau hidden en los campos que no se quieren mostrar
                response.forEach(element => {
                    ['VET_DESC', 'MENWEB_DESC', 'OBJVET_DESC'].forEach(key => {
                        if (element[key] == 'VisibilidadCompleta') {
                            responseObejtos.forEach(elementObjetos => {
                                if (elementObjetos['OBJVET_VET_COD'] == element['VET_COD']) {
                                    // Si es el mismo mostramos los campos
                                        $('#' + elementObjetos['OBJVET_DESC']).css('display', 'block');        
                                }
                            });
                        } else {
                            $('#' + element[key]).css('display', 'none');
                        }
                        $('#' + element[key]).css('display', 'block');
                    });
                });
            },
            error: function (error) {
                console.log("🚀 ~ obtenerVisibilidades ~ error:", error)
            }
        });
    }
});