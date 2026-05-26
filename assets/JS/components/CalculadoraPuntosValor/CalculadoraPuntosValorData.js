import { DataHelperBase } from '../DataHelperBase.js'
import { log } from '../Logger.js'

const urlMap = new Map([
    ["obtenerPuntosValor", "../code/controller/CalculadoraPuntosValorController.php/obtenerPuntosValor"],
    ["obtenerReferenciaMetodologia", "../code/controller/CalculadoraPuntosValorController.php/obtenerReferenciaMetodologia"]
]);

export class CalculadoraPuntosValorData extends DataHelperBase {
    
    async obtenerPuntosValor() {
        const url = urlMap.get("obtenerPuntosValor");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerReferenciaMetodologia() {
        const url = urlMap.get("obtenerReferenciaMetodologia");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }
}