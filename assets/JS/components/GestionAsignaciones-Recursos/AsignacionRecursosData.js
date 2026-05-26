import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["cargarRecursos", "../code/controller/AsignacionController.php/recursos"],
]);

export class GestionAsignacionRecursosData extends DataHelperBase {

    async getRecursos(urlSelect) {

        var url = urlMap.get(urlSelect);
        var json = await super.getJson(url);
        return json;
    }

}