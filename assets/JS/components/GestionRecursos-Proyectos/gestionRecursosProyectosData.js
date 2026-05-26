import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';

const urlMap = new Map([
    ['getProyectosRecursos', '../code/controller/gestionRecursosController.php/proyectosRecursos'],
    ['guardarProyectosRecursos', '../code/controller/gestionRecursosController.php/proyectosRecursos'],
]);

export class gestionRecursosProyectosData extends DataHelperBase {
    async getProyectosRecursos() {
        var url = urlMap.get('getProyectosRecursos');
        var json = await super.getJson(url);
        return json;
    }

    async guardarProyectosRecursos(proyectosRecursos) {
        var url = urlMap.get('guardarProyectosRecursos');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ proyectosRecursos })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}
