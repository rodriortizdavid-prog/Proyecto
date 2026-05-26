import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["obtenerDatosProcesos", "../code/controller/EstadoProgramasController.php/obtenerEstadoProgramas"]
]);

export class EstadoProgramasData extends DataHelperBase {
    
    async obtenerDatosProcesos() {
        log("obtenerDatosProcesos()");

        var url = urlMap.get("obtenerDatosProcesos");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                Procesos: [
                    "Generador_InformeSDPs",
                    "CopiadorFicherosTemporalesDeSistemaGS",
                    "Actualizador_FACT_COPY_Recursos_Peticiones",
                    "ActualizacionInfoIBD",
                    "ImportacionDatosDesdeIBD",
                    "CargadorCMDesdeGEPAD",
                    "ActualizadorSolicitudesSOPSBO",
                    "CargadorSCARABDesdeGEPAD",
                    "GestionarAltasyBajasRecursosEXEProject",
                    "ImportadorIncurridosALMA_FACT_COPY",
                    "ImportadorPestañaEquipoGADGET",
                    "CreadorSOPsBajasRecursos",
                    "EnviadorCorreosSMTPEW",
                    "ActualizadorSolicitudesSGU"
                  ]
            })
        };

    var json = await super.getJsonWithOptions(url, requestOptions);
    return json;
    }
}