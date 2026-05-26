import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerIncumplimientos", "../code/controller/RegistroAlegacionesController.php/obtenerIncumplimientos"], //GET
    ["obtenerIncumplimientosConsultaResultados", "../code/controller/ConsultaResultadosController.php/obtenerIncumplimientosConsulta"], //POST
    ["obtenerIncumplimientosConsultaAlegaciones", "../code/controller/ConsultaAlegacionesController.php/obtenerIncumplimientosConsulta"] //POST
    
]);

export class IncumplimientosData extends DataHelperBase {

    async obtenerIncumplimientos(fecha) {
        var url = urlMap.get('obtenerIncumplimientos');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fecha)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async obtenerIncumplimientosConsulta(fecha) {
        var url = urlMap.get('obtenerIncumplimientosConsultaResultados');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fecha)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }

    async obtenerIncumplimientosConsultaAlegaciones(fecha) {
        var url = urlMap.get('obtenerIncumplimientosConsultaAlegaciones');
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fecha)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }
}