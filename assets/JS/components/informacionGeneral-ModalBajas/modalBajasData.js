import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["sendBaja", "../code/controller/InformacionGeneralController.php/sendBaja"], //POST
]);

export class ModalBajasData extends DataHelperBase {

    async sendBaja(data) { 
        console.log("🚀 ~ ModalBajasData ~ sendBaja ~ data:", data)

        var url = urlMap.get("sendBaja");
        var requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            // Cambiar de { data: data } a solo data
            body: JSON.stringify(data)
        };

        var json = await super.getJsonWithOptions(url, requestOptions);

        return json;   
    }
}