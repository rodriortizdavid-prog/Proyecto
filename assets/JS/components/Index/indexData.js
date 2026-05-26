import { DataHelperBase } from '../DataHelperBase.js?v=20260220_1';
import { log } from '../Logger.js?v=20260220_1';

const urlMap = new Map([
    ["verificarCredenciales", "code/controller/IndexController.php/verificarCredenciales"],
    ["completarLoginSeleccion", "code/controller/IndexController.php/completarLoginSeleccion"],
    ["checkUsuario", "code/controller/IndexController.php/checkUsuario"],
    ["comprobarIguales", "code/controller/IndexController.php/comprobarIguales"],
    ["cambiarPass", "code/controller/IndexController.php/cambiarPass"],
    ["comprobarSolicitudCodigo", "code/controller/IndexController.php/comprobarSolicitudCodigo"],
    ["comprobarCodigo", "code/controller/IndexController.php/comprobarCodigo"],
    ["borrarCodigo", "code/controller/IndexController.php/borrarCodigo"],
    ["getPermisosVisibilidad", "code/controller/permisosVisibilidadesController.php/getPermisosVisibilidadSesion"],
]);

export class IndexData extends DataHelperBase {

    async verificarCredenciales(usuario, password) {
        const url = urlMap.get("verificarCredenciales");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, password })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async completarLoginConSeleccion(proyecto, rolCod, rolDesc, rolMask) {
        const url = urlMap.get("completarLoginSeleccion");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ proyecto, rolCod, rolDesc, rolMask })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async checkUsuario(usuario) {
        const url = urlMap.get("checkUsuario");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async comprobarIguales(usuario, contraseñaNueva) {
        const url = urlMap.get("comprobarIguales");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, contraseñaNueva })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async cambiarPass(usuario, contraseñaActual, contraseñaNueva, codigo) {
        const url = urlMap.get("cambiarPass");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, contraseñaActual, contraseñaNueva, codigo: codigo ?? "" })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async comprobarSolicitudCodigo(usuario) {
        const url = urlMap.get("comprobarSolicitudCodigo");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async comprobarCodigo(codigo) {
        const url = urlMap.get("comprobarCodigo");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigo })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async borrarCodigo(codigo) {
        const url = urlMap.get("borrarCodigo");
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codigo })
        };
        return super.getJsonWithOptions(url, requestOptions);
    }

    async getPermisosVisibilidad() {
        const url = urlMap.get("getPermisosVisibilidad");
        const requestOptions = {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        };
        return super.getJsonWithOptions(url, requestOptions);
    }
}