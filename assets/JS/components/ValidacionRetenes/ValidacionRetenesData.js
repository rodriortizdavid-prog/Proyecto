import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerDisponibilidades", "../code/controller/ValidacionRetenesController.php/obtenerDisponibilidades"], //GET
    ["obtenerDisponibilidadesValidadas", "../code/controller/ValidacionRetenesController.php/obtenerDisponibilidadesValidadas"], //POST
    ["obtenerDisponibilidadesRechazadas", "../code/controller/ValidacionRetenesController.php/obtenerDisponibilidadesRechazadas"], //GET
    ["obtenerDisponibilidadesConsultaRetenes", "../code/controller/consultaRetenesController.php/obtenerDisponibilidades"], //POST
    ["validarDisponibilidad", "../code/controller/ValidacionRetenesController.php/validarDisponibilidad"], //PUT
    ["rechazarDisponibilidad", "../code/controller/ValidacionRetenesController.php/rechazarDisponibilidad"] //PUT
    ,["formateoEstadoDisponibilidad", "../code/controller/ValidacionRetenesController.php/formateoEstadoDisponibilidad"] //PUT
]);

export class ValidacionRetenesData extends DataHelperBase {

    async obtenerDisponibilidades() {

        var url = urlMap.get('obtenerDisponibilidades');

        var json = await super.getJson(url);

        return json;
    }

    async obtenerDisponibilidadesValidadas(fechaInicio, fechaFin) {
        
        var fechaInicioFormatted = this.formatDate(fechaInicio);
        var fechaFinFormatted = this.formatDate(fechaFin);

        var url = urlMap.get("obtenerDisponibilidadesValidadas")

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicioFormatted,
                fechaFin: fechaFinFormatted
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async obtenerDisponibilidadesRechazadas(fechaInicio, fechaFin) { 
    
        var fechaInicioFormatted = this.formatDate(fechaInicio);
        var fechaFinFormatted = this.formatDate(fechaFin);

        var url = urlMap.get('obtenerDisponibilidadesRechazadas');

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicioFormatted,
                fechaFin: fechaFinFormatted
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async obtenerDisponibilidadesRetenes(fechaInicio, fechaFin) {
    
        var fechaInicioFormatted = this.formatDate(fechaInicio);
        var fechaFinFormatted = this.formatDate(fechaFin);

        var url = urlMap.get('obtenerDisponibilidadesConsultaRetenes');

        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                fechaInicio: fechaInicioFormatted,
                fechaFin: fechaFinFormatted
            })
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async validarDisponibilidad(codigosDisponibilidad) {

        var url = urlMap.get("validarDisponibilidad")

        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(codigosDisponibilidad)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async rechazarDisponibilidad(codigosDisponibilidad) {
        var url = urlMap.get("rechazarDisponibilidad")
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(codigosDisponibilidad)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async formateoEstadoDisponibilidad(codigosDisponibilidad) {
        var url = urlMap.get("formateoEstadoDisponibilidad")
        var requestOptions = {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(codigosDisponibilidad)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }


    formatDate(dateString) {
        const [day, month, year] = dateString.split('/');
        const date = new Date(year, month - 1, day);

        const year2 = date.getFullYear();
        const month2 = String(date.getMonth() + 1).padStart(2, '0');
        const day2 = String(date.getDate()).padStart(2, '0');
        return `${year2}-${month2}-${day2}`;
    }
}