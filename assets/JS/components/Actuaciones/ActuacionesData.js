import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerActuacionesSinValidar", "../code/controller/ValidacionRetenesController.php/obtenerActuacionesSinValidar"], //GET
    ["obtenerActuacionesValidadas", "../code/controller/ValidacionRetenesController.php/obtenerActuacionesValidadas"], //POST
    ["obtenerActuacionesRechazadas", "../code/controller/ValidacionRetenesController.php/obtenerActuacionesRechazadas"], //GET
    ["obtenerActuacionesRetenesConsulta", "../code/controller/consultaRetenesController.php/obtenerActuaciones"], //POST
    ["obtenerActuacionesRegistroRetenes", "../code/controller/RegistroRetenesController.php/obtenerActuacionesRegistroRetenes"], //GET
    ["saveDataActuaciones", "../code/controller/RegistroRetenesController.php/saveDataActuaciones"], //POST
    ["updateDataActuaciones", "../code/controller/RegistroRetenesController.php/UpdateDataActuaciones"], //PUT
    ["deleteActuacion", "../code/controller/RegistroRetenesController.php/DeleteActuacion"], //DELETE

]);

export class ActuacionesData extends DataHelperBase {

    async obtenerActuacionesSinValidar() {

        var url = urlMap.get('obtenerActuacionesSinValidar');

        var json = await super.getJson(url);

        return json;
    }

    async obtenerActuacionesValidadas(fechaInicio, fechaFin) {

        var url = urlMap.get('obtenerActuacionesValidadas');

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicio,
                fechaFin: fechaFin
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async obtenerActuacionesRechazadas(fechaInicio, fechaFin) {

        
        var url = urlMap.get('obtenerActuacionesRechazadas');

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicio,
                fechaFin: fechaFin
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async obtenerActuacionesRetenes(fechaInicio, fechaFin) {

        var url = urlMap.get('obtenerActuacionesRetenesConsulta');

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicio,
                fechaFin: fechaFin
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async obtenerActuacionesRegistroRetenes() {

        var url = urlMap.get('obtenerActuacionesRegistroRetenes');

        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify()
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async saveDataActuaciones(actuacionesArray) {
        var url = urlMap.get('saveDataActuaciones');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(actuacionesArray)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        console.log("🚀 ~ ActuacionesData ~ saveDataActuaciones ~ json:", json)

        return json;
    }

    async updateDataActuaciones(actuacionesArray) {
        var url = urlMap.get('updateDataActuaciones');
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(actuacionesArray)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async deleteActuacion(actuacionCod){
        var url = urlMap.get('deleteActuacion');
        var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ actuacionCod })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }
}