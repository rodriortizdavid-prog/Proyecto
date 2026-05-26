import {
    DataHelperBase
} from '../DataHelperBase.js';

const urlMap = new Map([
    ["insertSugerencia", "../code/controller/SugerenciaController.php/insertSugerencia"], // POST
    ["getMotivos",       "../code/controller/SugerenciaController.php/getMotivos"]        // GET
]);

export class SugerenciaData extends DataHelperBase {
    async insertSugerencia(descripcion, idMotivo) {
        const url = urlMap.get('insertSugerencia');
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ descripcion, idMotivo })
        };
        return await super.getJsonWithOptions(url, requestOptions);
    }

    async getMotivos() {
        return await super.getJson(urlMap.get('getMotivos'));
    }
}