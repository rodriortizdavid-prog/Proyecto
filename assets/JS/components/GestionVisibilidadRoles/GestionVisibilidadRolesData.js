import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["Menus", "../code/controller/GestionVisibilidadRolesController.php/obtenerVisibilidadRolesMenus"], //GET
    ["Ventanas", "../code/controller/GestionVisibilidadRolesController.php/obtenerVisibilidadRolesVentanas"], //GET
    ["Permisos Visibilidad", "../code/controller/GestionVisibilidadRolesController.php/obtenerVisibilidadRolesPermisosVisibilidad"],  //GET
    ["updateVisibilidadRolesMenu", "../code/controller/GestionVisibilidadRolesController.php/updateVisibilidadRolesMenu"], //POST
    ["updateVisibilidadRolesVentana", "../code/controller/GestionVisibilidadRolesController.php/updateVisibilidadRolesVentana"], //POST
    ["updateVisibilidadRolesPermisoVisibilidad", "../code/controller/GestionVisibilidadRolesController.php/updateVisibilidadRolesPermisoVisibilidad"]  //POST
]);

export class GestionVisibilidadRolesData extends DataHelperBase {

    async getVisibilidadRolesMenus() {
        var url = urlMap.get('Menus');
        var json = await super.getJson(url);

        return json;
    }

    async getVisibilidadRolesVentanas() {
        var url = urlMap.get('Ventanas');
        var json = await super.getJson(url);

        return json;
    }

    async getVisibilidadRolesPermisosVisibilidad() {
        var url = urlMap.get('Permisos Visibilidad');
        var json = await super.getJson(url);

        return json;
    }

    async updatedVisibilidad(method, visibilidad) {
        var url = urlMap.get(method);
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(visibilidad)
        };
        
        var json = await super.getJsonWithOptions(url, requestOptions);
        
        return json;
    }

}