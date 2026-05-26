import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';

const urlMap = new Map([
    ['getRecursos', '../code/controller/gestionRecursosController.php/recursos'],
    ['guardarRecursos', '../code/controller/gestionRecursosController.php/recurso'],
]);

export class gestionRecursosData extends DataHelperBase {

    async getRecursos() {
        var url = urlMap.get('getRecursos');
        var json = await super.getJson(url);
        return json;
    }

    async guardarRecursos(recursos) {
        var url = urlMap.get('guardarRecursos');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ recursos })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}
