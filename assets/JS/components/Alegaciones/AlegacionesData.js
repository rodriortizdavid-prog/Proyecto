import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["insertAlegaciones", "../code/controller/RegistroAlegacionesController.php/insertAlegaciones"], //POST
    ["updateAlegaciones", "../code/controller/RegistroAlegacionesController.php/updateAlegaciones"], //PUT
]);

export class AlegacionesData extends DataHelperBase {

    async insertAlegacion(alegacion) {
        var url = urlMap.get('insertAlegaciones');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(alegacion)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async updateAlegacion(alegacion) {
        var url = urlMap.get('updateAlegaciones');
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(alegacion)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }
}