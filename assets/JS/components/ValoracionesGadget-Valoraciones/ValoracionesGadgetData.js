import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerComponentesValorados", "../code/controller/ValoracionesGadgetController.php/obtenerComponentesValorados"], //POST
]);

export class ValoracionesGadgetData extends DataHelperBase {

    async getComponentesValorados(idPeticion) {
        var url = urlMap.get('obtenerComponentesValorados');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idPeticion,
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}