import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerPaginasPeriodos", "../code/controller/gestionPeriodosController.php/obtenerPaginasPeriodos"], //GET
    ["obtenerPeriodosRegistro", "../code/controller/GestionPeriodosRegistroController.php/obtenerPeriodos"], //POST
    ["obtenerPeriodos", "../code/controller/gestionPeriodosController.php/obtenerPeriodos"], //POST
    ["sendNewPeriodos", "../code/controller/gestionPeriodosController.php/sendNewPeriodos"], //POST
    ["sendNewPeriodosRegistro", "../code/controller/GestionPeriodosRegistroController.php/sendNewPeriodos"], //POST
    ["updatePeriodos", "../code/controller/gestionPeriodosController.php/updatePeriodos"], //POST
    ['updatePeriodosRegistro', "../code/controller/GestionPeriodosRegistroController.php/updatePeriodos"], //POST
    ["eliminarPeriodoRegistro", "../code/controller/GestionPeriodosRegistroController.php/eliminarPeriodo"], //POST
    ["eliminarPeriodo", "../code/controller/gestionPeriodosController.php/eliminarPeriodo"], //POST
]);

export class GestionPeriodosData extends DataHelperBase {

    
    async obtenerPaginasPeriodos() {

        var url = urlMap.get('obtenerPaginasPeriodos');
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerPeriodos(year, tipo) {

        var url = null;
        if(tipo === false) {
            url = urlMap.get('obtenerPeriodosRegistro');
        } else {
            url = urlMap.get('obtenerPeriodos');
        }


        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                year: year,
                tipo: tipo
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async saveDataPeriodos(tipo, data) {

        var url = null;
        if(tipo === false) {
            url = urlMap.get('sendNewPeriodosRegistro');
        } else {
            url = urlMap.get('sendNewPeriodos');
        }
        
       var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                    tipo: tipo,
                    data: data
                })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async updateDataPeriodos(tipo, data, id) {

        var url = null;
        if(tipo === false) {
            url = urlMap.get('updatePeriodosRegistro');
        } else {
            url = urlMap.get('updatePeriodos');
        }

     var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                    tipo: tipo,
                    data: data,
                    id: id
                })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async eliminarPeriodo(id, tipo) {
        var url = null;
        if(tipo === false) {
            url = urlMap.get('eliminarPeriodoRegistro');
        } else {
            url = urlMap.get('eliminarPeriodo');
        }

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: id
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

}