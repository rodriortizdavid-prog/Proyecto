import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerCelulas", "../code/controller/InformacionGeneralController.php/obtenerCelulas"], //POST
    ["obtenerOpcionesSelectCelulas", "../code/controller/InformacionGeneralController.php/obtenerOpcionesSelectCelulas"], //GET
    ["borrarCelula", "../code/controller/InformacionGeneralController.php/borrarCelula"], //DELETE
    ["saveCelula", "../code/controller/InformacionGeneralController.php/saveCelula"], //POST o PUT
    ["obtenerCelulasExcel", "../code/controller/InformacionGeneralController.php/celulasExcel"] //POST
]);

export class CelulasData extends DataHelperBase {

    async obtenerCelulas(codigoRecurso) {

        var url = urlMap.get("obtenerCelulas");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigoRecurso })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async obtenerOpcionesSelectCelulas() {
        var url = urlMap.get("obtenerOpcionesSelectCelulas");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json; 
    }

    async borrarCelulaRecurso(data) {
        var url = urlMap.get("borrarCelula");
        var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json; 
    }

    async saveCelula(method, data) {
        var url = urlMap.get("saveCelula");
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        };
    
        const json = await super.getJsonWithOptions(url, options);
    
        return json;
    }

    async obtenerCelulasExcel(CODES) {
        var url = urlMap.get("obtenerCelulasExcel");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ CODES })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json; 
    }
}  