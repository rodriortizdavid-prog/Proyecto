import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ['obtenerEventosCalendario', '../code/controller/HomeController.php/ObtenerEventos']
]);

export class HomeData extends DataHelperBase {

    async getEventosCalendario() {

        var url = urlMap.get('obtenerEventosCalendario');
        var json = await super.getJson(url);
        return json;
    }

}