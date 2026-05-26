import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerPerfiles", "../code/controller/InformacionGeneralController.php/obtenerPerfiles"], //POST
    ["obtenerOpcionesSelectPerfiles", "../code/controller/InformacionGeneralController.php/obtenerOpcionesSelectPerfiles"], //GET
    ["borrarPerfilRecurso", "../code/controller/InformacionGeneralController.php/borrarPerfilRecurso"], //DELETE
    ["savePerfil", "../code/controller/InformacionGeneralController.php/savePerfil"], //POST o PUT
    ["perfilesExcel", "../code/controller/InformacionGeneralController.php/perfilesExcel"] //POST
]);

export class PerfilesData extends DataHelperBase {

    async obtenerPerfiles(codigoRecurso) {

        var url = urlMap.get("obtenerPerfiles");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigoRecurso })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async obtenerOpcionesSelectPerfiles() {    
        
        var url = urlMap.get("obtenerOpcionesSelectPerfiles");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json; 
    }

    async borrarPerfilRecurso(data) {
        var url = urlMap.get("borrarPerfilRecurso");
         var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json; 
    }

    async savePerfil(method, data) {
        var url = urlMap.get("savePerfil");
        var requestOptions = {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerPerfilesExcel(codes) {
        var url = urlMap.get("perfilesExcel");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ CODES: codes })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}  