import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["estadoANS", "../code/controller/UniversosEstadosController.php/obtenerEstadosANS"], //GET
    ["previsionEntrega", "../code/controller/UniversosEstadosController.php/obtenerPrevisionEntrega"], //GET
]);

export class UniversosData extends DataHelperBase {

    async getVisibilidadRolesMenus() {
        var url = urlMap.get('estadoANS');
        var json = await super.getJson(url);

        return json;
    }

    async getVisibilidadRolesVentanas() {
        var url = urlMap.get('previsionEntrega');
        var json = await super.getJson(url);

        return json;
    }


}