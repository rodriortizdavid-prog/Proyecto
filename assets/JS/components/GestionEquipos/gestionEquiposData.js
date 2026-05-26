import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["Equipos", "../code/controller/EquipoController.php/equipo"],
    ["cargarResponsables", "../code/controller/EquipoController.php/responsable"],
    ["cargarNegocios", "../code/controller/EquipoController.php/negocio"],
    ["confirmarNombreEquipo", "../code/controller/EquipoController.php/equipo/confirmaNombre"]
]);

export class GestionEquiposData extends DataHelperBase {

    async getEquipos() {

        var url = urlMap.get("Equipos");
        var json = await super.getJson(url);
        return json;
    }

    async getResponsables() {
        var url = urlMap.get("cargarResponsables");
        var json = await super.getJson(url);
        return json;
    }

    async getNegocios() {
        var url = urlMap.get("cargarNegocios");
        var json = await super.getJson(url);
        return json;
    }

    async eliminarEquipo(equipoCode) {
        var url = urlMap.get("Equipos");
        var requestOptions = {
            method: "DELETE",
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                equipoCode: equipoCode
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;
    }

    async confirmNameEquipo(nombreEquipo, equipoCode) {
        var url = urlMap.get("confirmarNombreEquipo");
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombreEquipo: nombreEquipo,
                equipoCode: equipoCode === undefined ? '' : equipoCode
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async guardarEquipo(action, equipoData) {
        var url = urlMap.get("Equipos");
        var requestOptions = {
            method: action,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(equipoData)
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}