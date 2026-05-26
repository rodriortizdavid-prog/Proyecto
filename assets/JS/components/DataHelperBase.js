import { log } from './Logger.js?v=20260220_1';

export class DataHelperBase {

    constructor() {
        if (this.constructor == DataHelperBase) {
            throw new Error("DataHelperBase abstract class can't be instantiated.");
        }
    }

    async getJson(url) {
        const response = await fetch(url);
        return this._parseJson(response, url);
    }

    async getJsonWithOptions(url, requestOptions) {
        const response = await fetch(url, requestOptions);
        return this._parseJson(response, url);
    }

    async _parseJson(response, url) {
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch (e) {
            console.error(`❌ Respuesta no-JSON de [${url}] (status ${response.status}):\n`, text);
            throw e;
        }
    }
}