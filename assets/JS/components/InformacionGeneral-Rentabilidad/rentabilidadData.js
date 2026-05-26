import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
   ["obtenerRentabilidad", "../code/controller/InformacionGeneralController.php/obtenerRentabilidad"], //POST
]);

export class RentabilidadData extends DataHelperBase {

    async obtenerRentabilidad(codigoRecurso) {

        var url = urlMap.get("obtenerRentabilidad");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigoRecurso })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }
}  