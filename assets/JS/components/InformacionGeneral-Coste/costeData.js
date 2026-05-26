import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
   ["obtenerCoste", "../code/controller/InformacionGeneralController.php/obtenerCoste"], //POST
]);

export class CosteData extends DataHelperBase {

    async obtenerCostes(codigoRecurso) {

        var url = urlMap.get("obtenerCoste");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigoRecurso })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }
}  