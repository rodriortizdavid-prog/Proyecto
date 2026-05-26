import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["forecast", "../code/controller/forecastController.php/obtenerAll"], //GET
]);

export class ForecastData extends DataHelperBase {

    async getVisibilidadRolesMenus() {
        var url = urlMap.get('forecast');
        var json = await super.getJson(url);

        return json;
    }

}