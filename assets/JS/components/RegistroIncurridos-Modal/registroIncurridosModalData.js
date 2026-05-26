import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerTarjetasJira", "../code/controller/RegistroIncurridosController.php/obtenerTarjetasJira"], //POST
    ["obtenerTarjetasGadget", "../code/controller/RegistroIncurridosController.php/obtenerTarjetasGadget"], //GET
    ["obtenerTarjetasOtros", "../code/controller/RegistroIncurridosController.php/obtenerTarjetasOtros"], //GET
    ["obtenerJiraTarjetasNoEncontradas", "../code/controller/RegistroIncurridosController.php/obtenerJiraTarjetasNoEncontradas"], //POST
    ["obtenerPeticionesFacturablesGadget", "../code/controller/ValoracionesGadgetController.php/obtenerPeticionesFacturablesGadget"] //GET
]);

export class RegistroIncurridosModalData extends DataHelperBase {

    async obtenerJiraTarjetas(dateInicio, dateFin, filtroEstado = 0) {
        var url = urlMap.get('obtenerTarjetasJira');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                dateInicio,
                dateFin,
                filtroEstado
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerGadgetTarjetas() {
        var url = urlMap.get('obtenerTarjetasGadget');
        var requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerOtrosTarjetas() {
        var url = urlMap.get('obtenerTarjetasOtros');
        var requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }



    async obtenerJiraTarjetasNoEncontradas(data) {
        var url = urlMap.get('obtenerJiraTarjetasNoEncontradas');
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerPeticionesFacturablesGadget() {
        var url = urlMap.get('obtenerPeticionesFacturablesGadget');
        var requestOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            },
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

}