import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerCalendarioRecurso", "../code/controller/RegistroIncurridosController.php/obtenerCalendarioRecurso"], //POST
    ["obtenerRecursos", "../code/controller/RegistroIncurridosController.php/obtenerRecursos"], //POST
    ["obtenerTecnologias", "../code/controller/RegistroIncurridosController.php/obtenerTecnologias"], //GET
    ["obtenerIncurridos", "../code/controller/RegistroIncurridosController.php/obtenerIncurridos"], //POST
    ["guardarIncurridos", "../code/controller/RegistroIncurridosController.php/guardarIncurridos"], //POST
    ["copyWeek", "../code/controller/RegistroIncurridosController.php/copyWeek"], //POST
    ["obtenerIncurridosToExport", "../code/controller/RegistroIncurridosController.php/obtenerIncurridosToExport"], //POST
]);

export class RegistroIncurridosData extends DataHelperBase {
    async obtenerCalendarioRecurso(fechaInicio, recurCod = null) {
        var url = urlMap.get('obtenerCalendarioRecurso');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fecha: fechaInicio, recurCod: recurCod })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerTecnologias() {
        var url = urlMap.get('obtenerTecnologias');
        var requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncurridos(fecha, recurCod = null) {
        var url = urlMap.get('obtenerIncurridos');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fecha: fecha, recurCod: recurCod })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async enviarIncurridos(registros, fecha, recurCod = null) {
        var url = urlMap.get('guardarIncurridos');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ registros: registros, fecha: fecha, recurCod: recurCod })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }


    async copyWeek(fecha, recurCod = null) {
        var url = urlMap.get('copyWeek');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fecha: fecha, recurCod: recurCod })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async getDataForExcelExport(startDate, endDate, recurCod = null) {
        var url = urlMap.get('obtenerIncurridosToExport');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json' },
            body: JSON.stringify({ start: startDate, end: endDate, recurCod: recurCod })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerRecursos(tipoRecurso = null) {
        var url = urlMap.get("obtenerRecursos");
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tipoRecurso
            })
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}