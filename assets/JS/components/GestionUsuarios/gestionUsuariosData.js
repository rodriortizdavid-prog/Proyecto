import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ['getUsuarios', '../code/controller/GestionUsuariosController.php/recursos'],
    ['getListNoUsuarios', '../code/controller/GestionUsuariosController.php/noUsuarios'],
    ['getListRoles', '../code/controller/GestionUsuariosController.php/listRoles'],
    ['guardarUsuario', '../code/controller/GestionUsuariosController.php/usuario']
]);

export class gestionUsuariosData extends DataHelperBase {

    async getUsuarios() {
        var url = urlMap.get('getUsuarios');
        var json = await super.getJson(url);
        return json;
    }

    async getListNoUsuarios() {
        var url = urlMap.get('getListNoUsuarios');
        var json = await super.getJson(url);
        return json;
    }

    async getListRoles() {
        var url = urlMap.get('getListRoles');
        var json = await super.getJson(url);
        return json;
    }

    async guardarUsuarios(usuarios) {
        var url = urlMap.get('guardarUsuario');          // mismo endpoint /usuario
        var requestOptions = {
            method: 'POST',                              // siempre POST ahora
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuarios })           // { usuarios: [...] }
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }


}