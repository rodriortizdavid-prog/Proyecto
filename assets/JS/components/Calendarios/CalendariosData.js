import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerDatos", "../code/controller/CalendariosController.php/obtenerDatosCalendarios"],
    ["crearCalendario", "../code/controller/CalendariosController.php/crearCalendario"],
    ["editarDatos", "../code/controller/CalendariosController.php/editarDatosCalendarios"],
    ["eliminarCalendario", "../code/controller/CalendariosController.php/eliminarCalendario"],
    ["eliminarAnioCalendario", "../code/controller/CalendariosController.php/eliminarAnioCalendario"]
]);

export class CalendariosData extends DataHelperBase {

    async obtenerCalendariosConAnio() {
        const url = urlMap.get("obtenerDatos");
        const requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerDatosCalendarios(idCalendario, anio) {
        const url = urlMap.get("obtenerDatos");
        const body = JSON.stringify({
            calendarioId: idCalendario,
            year: anio
        });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async crearCalendario(calendarioDesc) {
        const url = urlMap.get("crearCalendario");
        const body = JSON.stringify({
            calendarioDesc: calendarioDesc
        });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async editarDatosCalendarios(calendarioDesc, anio, diasArray) {
        const url = urlMap.get("editarDatos");
        const body = JSON.stringify({
            calendarioDesc: calendarioDesc,
            anio: anio,
            diasArray: diasArray
        });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async eliminarCalendario(calendarioId) {
        const url = urlMap.get("eliminarCalendario");
        const body = JSON.stringify({
            calendarioId: calendarioId
        });
        const requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async eliminarAnioCalendario(calendarioId, anio) {
        const url = urlMap.get("eliminarAnioCalendario");
        const body = JSON.stringify({
            calendarioId: calendarioId,
            year: anio
        });
        const requestOptions = {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}