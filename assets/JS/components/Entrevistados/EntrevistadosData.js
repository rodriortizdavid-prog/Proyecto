import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["entrevistados", "../code/controller/EntrevistadosController.php/entrevistados"]
]);

export class EntrevistadosData extends DataHelperBase {

    async getEntrevistados() {

        var url = urlMap.get("entrevistados");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async insertEntrevistado(per_entre, tec, per_entres, coment, local, fecha) {

        var url = urlMap.get("entrevistados");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                PERSONAS_ENTREVISTADAS: per_entre,
                TECNOLOGIAS: tec,
                PERSONAS_ENTREVISTADORES: per_entres,
                COMENTARIOS: coment,
                LOCALIDAD: local,
                FECHA: fecha
            })
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async updateEntrevistado(id, per_entre, tec, per_entres, coment, local, fecha) {

        var url = urlMap.get("entrevistados");
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ID: id,
                PERSONAS_ENTREVISTADAS: per_entre,
                TECNOLOGIAS: tec,
                PERSONAS_ENTREVISTADORES: per_entres,
                COMENTARIOS: coment,
                LOCALIDAD: local,
                FECHA: fecha
            })
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async deleteEntrevistado(id) {
    
            var url = urlMap.get("entrevistados");
            var requestOptions = {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ID: id })
            }
            var json = await super.getJsonWithOptions(url, requestOptions);
            return json;
        }
}