import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ['addEvent', '../code/controller/HomeController.php/AddEventos'],
    ['editEvent', '../code/controller/HomeController.php/ActualizarEventos'],
    ['deleteEvento', '../code/controller/HomeController.php/EliminarEventos']
]);

export class HomeModalData extends DataHelperBase {

    async saveEventoCalendario(method, data) {
        var url;

        if (method === 'POST') {
            url = urlMap.get("addEvent");
        } else if (method === 'PUT') {
            url = urlMap.get("editEvent");
        }

        var requestOptions = {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async deleteEventoCalendario(eventId) {
        var url = urlMap.get("deleteEvento");
        var requestOptions = {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: eventId
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

}