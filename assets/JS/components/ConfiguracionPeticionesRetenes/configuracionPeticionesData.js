import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ['obtenerPeticiones', '../code/controller/ConfiguracionPeticionesController.php/obtenerPeticiones'],
    ['obtenerModulos', '../code/controller/ConfiguracionPeticionesController.php/obtenerModulos'],
    ['guardarPeticion', '../code/controller/ConfiguracionPeticionesController.php/guardarPeticion'],
    ['eliminarPeticion', '../code/controller/ConfiguracionPeticionesController.php/eliminarPeticion'],
]);

export class ConfiguracionPeticionesData extends DataHelperBase {

    async getPeticiones() {
        var url = urlMap.get('obtenerPeticiones');
        var json = await super.getJson(url);
        return json;
    }

    async getModulos() {
        var url = urlMap.get('obtenerModulos');
        var json = await super.getJson(url);
        return json;
    }

    async sendPeticion(method, data) {
        var url = urlMap.get('guardarPeticion');
        var requestOptions = {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async eliminarPeticion(codigo) {
        var url = urlMap.get('eliminarPeticion');

        var requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                codigo: codigo
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}