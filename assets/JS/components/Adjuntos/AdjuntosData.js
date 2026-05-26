import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["getAdjuntos", "../code/controller/RegistroAlegacionesController.php/getAdjuntos"], //GET
    ["downloadFile", "../code/controller/RegistroAlegacionesController.php/downloadFile"], //GET
    ["saveAdjuntos", "../code/controller/RegistroAlegacionesController.php/saveAdjuntos"], //POST
    ["deleteAdjuntos", "../code/controller/RegistroAlegacionesController.php/deleteAdjuntos"] //DELETE
]);

export class AdjuntosData extends DataHelperBase {
        
    async getAdjuntos(adjuntosID) {
        try {    
            const url = urlMap.get('getAdjuntos');
            const requestOptions = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({adjuntosID})
            };
            const json = await super.getJsonWithOptions(url, requestOptions);
            return json;
        } catch (error) {
            throw error;
        }
    }

    async downloadFile(id) {
        try {
            // Obtener la URL base del mapa
            let url = urlMap.get('downloadFile');
            // Agregar el ID como parámetro en la URL
            url += `?idArchivo=${encodeURIComponent(id)}`;

            // Realizar la solicitud y obtener la respuesta
            const response = await fetch(url);
            // const json = await super.getJson(url);
            return response;
        } catch (error) {
            // Manejo de errores
            throw error; // Re-lanzar el error para que pueda ser manejado por el llamador
        }
    }

      async saveAdjuntos(id, adjuntosDataAdded) {
        try {
            // Convertir el Map a un array para enviar al backend
            const adjuntosArray = Array.from(adjuntosDataAdded.values());
    
            const url = urlMap.get('saveAdjuntos');
            const requestOptions = {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    claveIncumplimiento: id,
                    adjuntosDataAdded: adjuntosArray
                })
            };
            const json = await super.getJsonWithOptions(url, requestOptions);
            return json;
        } catch (error) {
            throw error;
        }
    }
    
    async deleteAdjuntos(adjuntosDataDeleted) {
          try {
            const url = urlMap.get('deleteAdjuntos');
            const requestOptions = {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    adjuntosDataDeleted: adjuntosDataDeleted
                })
            };
            const json = await super.getJsonWithOptions(url, requestOptions);    
            return json;
        } catch (error) {
            throw error;
        }
    }
}