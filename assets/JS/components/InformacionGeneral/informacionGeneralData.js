import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["Todos", "../code/controller/InformacionGeneralController.php/cargarRecursosTodos"], //POST
    ["Activos", "../code/controller/InformacionGeneralController.php/cargarRecursosActivos"], //POST
    ["Incompletos", "../code/controller/InformacionGeneralController.php/cargarRecursosIncompletos"], //POST
]);

export class InformacionGeneralData extends DataHelperBase {

    async obtenerRecursos(urlSelect) {

        var url = urlMap.get(urlSelect);

        var json = await super.getJson(url);

        return json;
    }

}