import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["cargaPeticiones", "../code/controller/CargaPeticionesController.php/cargaPeticiones"]
]);

export class CargaPeticionesData extends DataHelperBase {

    //Metodo para cargar la ultima hora del gadget
    async cargaUltimaHoraGadget() {
        log("cargaUltimaHoraGadget()");
        var url = urlMap.get("cargaPeticiones");
        var requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    //Metodo para subir las peticiones al servidor para insertarlas o actualizarlas
    async cargaPeticiones(datos) {
        var url = urlMap.get("cargaPeticiones");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                data: datos
            })
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    //Metodo corta los datas y subirlos por multihilo 
    async cargaPeticionesEnLotes(datos, concurrency = 4) {
        log("cargaPeticionesEnLotes()");
        const batchSize = Math.ceil(datos.length / concurrency);
        const batches = [];
        for (let i = 0; i < datos.length; i += batchSize) {
            batches.push(datos.slice(i, i + batchSize));
        }

        const results = new Array(batches.length);
        let idx = 0;

        async function worker() {
            while (idx < batches.length) {
                const i = idx++;
                const res = await this.cargaPeticiones(batches[i]);
                results[i] = res;
            }
        }

        await Promise.all(
        Array.from({ length: concurrency }, () => worker.call(this))
        );

        return results;
    }
}