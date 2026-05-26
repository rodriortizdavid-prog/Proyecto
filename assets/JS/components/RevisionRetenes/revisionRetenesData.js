import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ['getRevisiones', '../code/controller/revisionRetenesController.php/obtenerDisponibilidades']
]);

export class revisionRetenesData extends DataHelperBase {

    async getRevision() {
        var url = urlMap.get('getRevisiones');
        var response = await fetch(url);
        var text = await response.text();
        try {
            return JSON.parse(text);
        } catch (e) {
            log('Respuesta no es JSON:', text);
            throw new Error('La respuesta del servidor no es JSON');
        }
    }
}