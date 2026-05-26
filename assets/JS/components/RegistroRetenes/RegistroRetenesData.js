import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerFechasServidor", "../code/controller/RegistroRetenesController.php/obtenerFechasServidor"], //GET
    ["obtenerPeticiones", "../code/controller/RegistroRetenesController.php/obtenerPeticiones"], //GET
    ["obtenerDisponibilidades", "../code/controller/RegistroRetenesController.php/obtenerDisponibilidades"], //POST
    ["saveDataDisponibilidades", "../code/controller/RegistroRetenesController.php/SaveNewDataDisponibilidades"], //POST
    ["updateDataDisponibilidades", "../code/controller/RegistroRetenesController.php/UpdateDataDisponibilidades"], //PUT
    ["deleteDisponibilidad", "../code/controller/RegistroRetenesController.php/DeleteDisponibilidad"], //DELETE
]);

export class RegistroRetenesData extends DataHelperBase {

    async obtenerFechasServidor() {
        var url = urlMap.get('obtenerFechasServidor');
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify()
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerPeticiones() {
        var url = urlMap.get('obtenerPeticiones');
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify()
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async obtenerDisponibilidades() {
        var url = urlMap.get('obtenerDisponibilidades');
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify()
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async saveDataDisponibilidades(disponibilidadesArray) {
        var url = urlMap.get('saveDataDisponibilidades');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(disponibilidadesArray)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async updateDataDisponibilidades(disponibilidadesArray) {
        var url = urlMap.get('updateDataDisponibilidades');
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(disponibilidadesArray)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async deleteDisponibilidad(disponibilidadCod){
        var url = urlMap.get('deleteDisponibilidad');
        var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ disponibilidadCod })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }
}