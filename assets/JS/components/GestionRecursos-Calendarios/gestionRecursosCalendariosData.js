import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';

const urlMap = new Map([
    ['getCalendarios', '../code/controller/gestionRecursosController.php/calendarios'],
    ['getCalendariosRecursos', '../code/controller/gestionRecursosController.php/calendariosRecursos'],
    ['guardarCalendariosRecursos', '../code/controller/gestionRecursosController.php/calendariosRecursos'],
]);

export class gestionRecursosCalendariosData extends DataHelperBase {
    async getCalendarios() {
        var url = urlMap.get('getCalendarios');
        var json = await super.getJson(url);
        return json;
    }

    async getCalendariosRecursos() {
        var url = urlMap.get('getCalendariosRecursos');
        var json = await super.getJson(url);
        return json;
    }

    async guardarCalendariosRecursos(calendariosRecursos) {
        var url = urlMap.get('guardarCalendariosRecursos');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ calendariosRecursos })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}
