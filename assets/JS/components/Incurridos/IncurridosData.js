import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerDatos", "../code/controller/ConsultaIncurridosController.php/obtenerIncurridos"]
]);

export class IncurridoData extends DataHelperBase {
    async obtenerIncurridos(peticiones) {
        var url = urlMap.get("obtenerDatos");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}