import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["cargarCelulas", "../code/controller/AsignacionController.php/celula"],
    ["cargarResponsables", "../code/controller/AsignacionController.php/celula/responsable"],
    ["cargarGrupoCelula", "../code/controller/AsignacionController.php/celula/grupo"],
    ["deleteCelula", "../code/controller/AsignacionController.php/celula"],
    ["confirmarNombreCelula", "../code/controller/AsignacionController.php/celula/confirmaNombre"]
]);

export class GestionAsignacionesData extends DataHelperBase {

    async obtenerCelulas(urlSelect) {

        var url = urlMap.get(urlSelect);
        var json = await super.getJson(url);
        return json;
    }

    async obtenerResponsables(urlSelect) {

        var url = urlMap.get(urlSelect);
        var json = await super.getJson(url);
        return json;
    }

    async obtenerGrupoCelula(urlSelect) {

        var url = urlMap.get(urlSelect);
        var json = await super.getJson(url);
        return json;
    }

    async eliminarCelula(urlSelect, celCode) {

        var url = urlMap.get(urlSelect);
        var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                celCode: celCode
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async confirmarNombreCelula(urlSelect, celula, celCode) {

        var url = urlMap.get(urlSelect);
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                celula: celula,
                celCode: celCode
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async sendCelula(method, data) {

        var url = urlMap.get("cargarCelulas");
        var requestOptions = {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
    
}