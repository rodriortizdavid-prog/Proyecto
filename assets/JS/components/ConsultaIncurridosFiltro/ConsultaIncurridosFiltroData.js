import {
    DataHelperBase
} from '../DataHelperBase.js?v=20260415_2';
import {
    log
} from '../Logger.js?v=20260415_2';

const urlMap = new Map([
    ["obtenerDatos", "../code/controller/ConsultaIncurridosSearchController.php/obtenerConsulta"],
    ["obtenerRecursos", "../code/controller/ConsultaIncurridosSearchController.php/obtenerRecursos"],
    ["obtenerIncurridos", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncurridos"],
    ["obtenerCelulas", "../code/controller/ConsultaIncurridosSearchController.php/obtenerCelulas"],
    ["obtenerIncurridosPag", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncurridosPag"],
    ["obtenerIncurridosGS", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncurridosGS"],
    ["obtenerIncurridosGSAlma", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncurridosGSAlma"],
    ["obtenerIncumplimientoIncurridosPrincipal", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncumplimientoIncurridosPrincipal"],
    ["obtenerIncumplimientoIncurridos", "../code/controller/ConsultaIncurridosSearchController.php/obtenerIncumplimientoIncurridos"],
    ["subirArchivo", "../code/controller/ConsultaIncurridosSearchController.php/subirArchivo"],
    ["ejecutarCarga", "../code/controller/ConsultaIncurridosSearchController.php/ejecutarCarga"],
    ["verificarIncurridos", "../code/controller/ConsultaIncurridosSearchController.php/verificarIncurridos"],
    ["obtenerBusquedasGuardadas", "../code/controller/ConsultaIncurridosSearchController.php/obtenerBusquedasGuardadas"],
    ["guardarBusquedaGuardada", "../code/controller/ConsultaIncurridosSearchController.php/guardarBusquedaGuardada"],
    ["eliminarBusquedaGuardada", "../code/controller/ConsultaIncurridosSearchController.php/eliminarBusquedaGuardada"]
]);

export class ConsultaIncurridoData extends DataHelperBase {

    async obtenerConsulta(fechaFacturacionInicio = null, fechaFacturacionFin = null) {
        const url = urlMap.get("obtenerDatos");
        const body = JSON.stringify({
            fechaFacturacionInicio,
            fechaFacturacionFin
        });
        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerRecursos(tipoRecurso = null) {
        var url = urlMap.get("obtenerRecursos");
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tipoRecurso
            })
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerCelulas() {
        var url = urlMap.get("obtenerCelulas");
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        }
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncurridos(codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor) {
        var url = urlMap.get("obtenerIncurridos");
        var raw = JSON.stringify({
            codigo: codigos,
            persona: personas,
            celula: celulas,
            tipoDeHora: tipoDeHora,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            agruparPor: agruparPor
        });
        var requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };
        var json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncurridosPag(codigos, personas, celulas, tipoDeHora, fechaInicio, fechaFin, agruparPor,
        pageSize = 100, token = null, calcularTotal = false, invertirOrden = false, tipoConsulta = null) {
        const url = urlMap.get("obtenerIncurridosPag");
        const raw = JSON.stringify({
            codigo: codigos,
            persona: personas,
            celula: celulas,
            tipoDeHora: tipoDeHora,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            agruparPor: agruparPor,
            pageSize: pageSize,
            token: token,
            calcularTotal: calcularTotal,
            invertirOrden: invertirOrden,
            tipoConsulta: tipoConsulta
        });

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };

        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncurridosGSAlma(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, tipoConsulta, tareas) {
        const url = urlMap.get("obtenerIncurridosGSAlma");
        const raw = JSON.stringify({
            codigo: codigos,
            celula: celulas,
            tipoDeHora: tipoDeHora,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            tipoConsulta: tipoConsulta,
            tareas: tareas
        });

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };

        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncurridosGS(codigos, celulas, tipoDeHora, fechaInicio, fechaFin, peticionesJira, peticionesGadget, peticionesOtros, tipoConsulta) {
        const url = urlMap.get("obtenerIncurridosGS");
        const raw = JSON.stringify({
            codigo: codigos,
            celula: celulas,
            tipoDeHora: tipoDeHora,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            peticionesJira: peticionesJira,
            peticionesGadget: peticionesGadget,
            peticionesOtros: peticionesOtros,
            tipoConsulta: tipoConsulta
        });

        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };

        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncumplimientoIncurridosPrincipal() {
        const url = urlMap.get("obtenerIncumplimientoIncurridosPrincipal");
        const requestOptions = {
            method: 'GET', // Cambia a POST
            headers: { 'Content-Type': 'application/json' },
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerIncumplimientoIncurridos(codigos, celulas, fechaInicio, fechaFin, tipoConsulta, origenConsulta) {
        const url = urlMap.get("obtenerIncumplimientoIncurridos");
        const raw = JSON.stringify({
            codigo: codigos,
            celula: celulas,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            tipoConsulta: tipoConsulta,
            origenConsulta: origenConsulta
        });
        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async subirArchivo(file) {
        const url = urlMap.get("subirArchivo");
        const formData = new FormData();
        formData.append('archivo', file);
        const requestOptions = {
            method: 'POST',
            body: formData
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async ejecutarCarga(subcarpeta) {
        const url = urlMap.get("ejecutarCarga");
        const raw = JSON.stringify({
            subcarpeta: subcarpeta
        });
        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async consultaVerificarIncurridos(recursos, fechaInicio, fechaFin, mostrarOK) {
        const url = urlMap.get("verificarIncurridos");
        const raw = JSON.stringify({
            recurso: recursos,
            fechaInicio: fechaInicio,
            fechaFin: fechaFin,
            mostrarOK: mostrarOK
        });
        const requestOptions = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: raw
        };
        const json = await super.getJsonWithOptions(url, requestOptions);
        return json;
    }

    async obtenerBusquedasGuardadas(pageAction) {
        const url = urlMap.get("obtenerBusquedasGuardadas");
        const raw = JSON.stringify({
            pageAction: pageAction
        });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: raw
        };
        return await super.getJsonWithOptions(url, requestOptions);
    }

    async guardarBusquedaGuardada(pageAction, nombre, filter, busquedaId = null) {
        const url = urlMap.get("guardarBusquedaGuardada");
        const raw = JSON.stringify({
            pageAction: pageAction,
            nombre: nombre,
            filter: filter,
            busquedaId: busquedaId
        });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: raw
        };
        return await super.getJsonWithOptions(url, requestOptions);
    }

    async eliminarBusquedaGuardada(busquedaId) {
        const url = urlMap.get("eliminarBusquedaGuardada");
        const raw = JSON.stringify({ busquedaId: busquedaId });
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: raw
        };
        return await super.getJsonWithOptions(url, requestOptions);
    }
}