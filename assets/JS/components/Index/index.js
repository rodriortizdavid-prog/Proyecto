import {
    IndexData
} from './indexData.js?v=20260323_1';
import * as componentTemplate from './indexTemplate.js?v=20260323_1';
import {
    sleep
} from '../Utils.js?v=20260323_1';
import {
    NotyfService
} from '../notyfService.js?v=20260323_1';

export class Index extends HTMLElement {

    dataManager = new IndexData();

    /** @type {NotyfService} */
    notyf = new NotyfService();

    usuarioActual;
    passwordActual;
    proyectosActuales;
    proyectoActual;
    rolActual;
    rolesProyectosData = {};

    // PAGINA LOGIN GETTERS
    get usuario() {
        return this.shadowRoot.getElementById("USERNAME");
    }

    get password() {
        return this.shadowRoot.getElementById("PASSWORD");
    }

    get btnLogin() {
        return this.shadowRoot.getElementById("btnLogin");
    }

    get projectSelect() {
        return this.shadowRoot.getElementById("PROJECT_SELECT");
    }

    get btnOlvidarPass() {
        return this.shadowRoot.querySelector(".btnOlvidarPass");
    }

    get btnLimpiarUsuario() {
        return this.shadowRoot.getElementById("btnLimpiarUsuario");
    }

    get btnContinuar() {
        return this.shadowRoot.getElementById("btnContinuar");
    }

    get roleSelect() {
        return this.shadowRoot.getElementById("ROLE_SELECT");
    }

    get roleSelectWrapper() {
        return this.shadowRoot.getElementById("roleSelectWrapper");
    }

    get projectSelectWrapper() {
        return this.shadowRoot.getElementById("projectSelectWrapper");
    }

    get loginText() {
        return this.shadowRoot.getElementById("loginText");
    }

    get spinnerIconLogin() {
        return this.shadowRoot.getElementById("spinnerLogin");
    }

    // PAGINA CONTRASEÑA CADUCADA GETTERS
    get contraseñaActual() {
        return this.shadowRoot.getElementById("contraseñaActual");
    }

    get contraseñaNueva() {
        return this.shadowRoot.getElementById("contraseñaNueva");
    }

    get confirmacionContraseña() {
        return this.shadowRoot.getElementById("confirmacionContraseña");
    }

    get contraseñaCaducadaReset() {
        return this.shadowRoot.getElementById("contraseñaCaducadaReset");
    }

    get caducadaText() {
        return this.shadowRoot.getElementById("caducadaText");
    }

    get spinnerIconCaducada() {
        return this.shadowRoot.getElementById("spinnerCaducada");
    }

    // PAGINA CÓDIGO DE VERIFICACIÓN GETTERS
    get divCodigo() {
        return this.shadowRoot.getElementById("divCodigo");
    }

    get usuarioCodigo() {
        return this.shadowRoot.getElementById("usuarioCodigo");
    }

    get btnCancelarRestablecer() {
        return this.shadowRoot.getElementById("btnCancelarRestablecer");
    }

    get codigo() {
        return this.shadowRoot.getElementById("codigo");
    }

    get btnObtenerCodigo() {
        return this.shadowRoot.getElementById("btnObtenerCodigo");
    }

    get confirmarCodigo() {
        return this.shadowRoot.getElementById("confirmarCodigo");
    }

    get sendCodeText() {
        return this.shadowRoot.getElementById("sendCodeText");
    }

    get spinnerIconSendCode() {
        return this.shadowRoot.getElementById("spinnerIconSendCode");
    }

    //PAGINA CONTRASEÑA NUEVA CON CÓDIGO GETTERS

    get divRestablecer() {
        return this.shadowRoot.getElementById("divRestablecer");
    }

    get contraseñaNuevaCodigo() {
        return this.shadowRoot.getElementById("contraseñaNuevaCodigo");
    }

    get codeText() {
        return this.shadowRoot.getElementById("codeText");
    }

    get spinnerIconCode() {
        return this.shadowRoot.getElementById("spinnerIconCode");
    }

    get confirmacionContraseñaCodigo() {
        return this.shadowRoot.getElementById("confirmacionContraseñaCodigo");
    }

    get enviarContraseñaConCodigo() {
        return this.shadowRoot.getElementById("enviarContraseñaConCodigo");
    }

    get contraseñaCodeText() {
        return this.shadowRoot.getElementById("contraseñaCodeText");
    }

    get spinnerIconContraseñaCodigo() {
        return this.shadowRoot.getElementById("spinnerIconContraseñaCodigo");
    }

    // VARIOS
    get cancelarContraseña() {
        return this.shadowRoot.querySelectorAll(".cancelarContraseña");
    }

    // MSG ERRORS AND SUCCESS
    get loginMsg() {
        return this.shadowRoot.getElementById("loginMsg");
    }

    get errorCaducadaMsg() {
        return this.shadowRoot.getElementById("errorCaducadaMsg");
    }

    get obtenerCodeMsg() {
        return this.shadowRoot.getElementById("obtenerCodeMsg");
    }

    get errorCodePassword() {
        return this.shadowRoot.getElementById("errorCodePassword");
    }

    get message() {
        return this.shadowRoot.querySelectorAll(".message");
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this._keydownHandler = this._handleKeydown.bind(this);
        this.loadTemplate();
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;
        this.notyf = new NotyfService();
        this.renderView(componentTemplate.primaryTemplate);
    }

    renderView(template) {
        this.shadowRoot.getElementById("appView").innerHTML = template;
        this.addEventListeners();
    }

    //#region LOGIN
    // ========== FUNCIONALIDAD DE LOGIN ==========
    async handleLogin() {
        this.loginText.classList.add("d-none");
        this.spinnerIconLogin.classList.remove("d-none");

        const usuario = this.usuario?.value?.trim();
        const password = this.password?.value;

        this.clearMessages();

        if (!usuario || !password) {
            this.setMessage(this.loginMsg, "Por favor, rellene todos los campos.", 'msgError');
            this.loginText.classList.remove("d-none");
            this.spinnerIconLogin.classList.add("d-none");
            return;
        }

        try {
            const json = await this.dataManager.verificarCredenciales(usuario, password);
            if (json.code !== 200) {
                this.setMessage(this.loginMsg, "Error de conexión. Si el problema persiste, contacte con GESTIÓN DEL SERVICIO", 'msgError');
                this.loginText.classList.remove("d-none");
                this.spinnerIconLogin.classList.add("d-none");
                return;
            }

            const respuesta = json.data;
            this.usuarioActual = usuario;
            this.passwordActual = password;

            switch (respuesta.resultado) {
                case 0: {
                    if (respuesta.permisos) {
                        localStorage.setItem('permisosVisibilidad', JSON.stringify(respuesta.permisos));
                    }
                    window.location.href = 'vistas/home.php';
                    return;
                }
                case 1:
                    this.setMessage(this.loginMsg, "El usuario no existe", 'msgError');
                    this.password.value = "";
                    break;
                case 2:
                    this.proyectoActual = respuesta.proyecto;
                    this.renderView(componentTemplate.passwordExpiredTemplate);
                    this.setMessage(this.errorCaducadaMsg, "Contraseña caducada. Es necesario cambiarla.", 'msgWarning');
                    setTimeout(() => { try { this.contraseñaActual.focus(); } catch (e) {} }, 50);
                    return;
                case 3:
                    this.setMessage(this.loginMsg, "Contraseña incorrecta", 'msgError');
                    this.password.value = "";
                    this.btnOlvidarPass?.classList.remove("d-none");
                    break;
                case 4:
                    this.setMessage(this.loginMsg, "Error de conexión. Contacte con el administrador.", 'msgError');
                    break;
                case 6:
                    this.loginText.classList.remove("d-none");
                    this.spinnerIconLogin.classList.add("d-none");
                    this.renderView(componentTemplate.seleccionTemplate);
                    this.usuario.value = this.usuarioActual;
                    this.usuario.disabled = true;
                    this.populateSeleccionView(respuesta.rolesProyectos);
                    return;
                default:
                    this.setMessage(this.loginMsg, "Error inesperado. Si el problema persiste, contacte con GESTIÓN DEL SERVICIO", 'msgError');
            }
        } catch (error) {
            this.setMessage(this.loginMsg, "Error de conexión. Si el problema persiste, contacte con GESTIÓN DEL SERVICIO", 'msgError');
        }

        this.loginText.classList.remove("d-none");
        this.spinnerIconLogin.classList.add("d-none");
    }

    //#region SELECCIÓN PROYECTO/ROL
    populateSeleccionView(rolesProyectos) {
        const proyectoMap = new Map();
        rolesProyectos.forEach(r => {
            if (!proyectoMap.has(r.ID_PROYECTO)) {
                proyectoMap.set(r.ID_PROYECTO, { id: r.ID_PROYECTO, nombre: r.DESCRIPCION, roles: [] });
            }
            proyectoMap.get(r.ID_PROYECTO).roles.push({ cod: r.ROLUSU_COD, desc: r.ROLUSU_DESC, mask: r.ROLUSU_MASK });
        });

        this.rolesProyectosData = Object.fromEntries(proyectoMap);
        const proyectos = [...proyectoMap.values()];
        const hasMultipleProjects = proyectos.length > 1;

        if (hasMultipleProjects) {
            const select = this.projectSelect;
            if (select) {
                select.innerHTML = "";
                proyectos.forEach(p => {
                    const option = document.createElement('option');
                    option.value = p.id;
                    option.textContent = p.nombre;
                    select.appendChild(option);
                });
                select.addEventListener("change", () => this.updateRoleSelect());
            }
        } else {
            this.projectSelectWrapper?.classList.add("d-none");
            this.proyectoActual = proyectos[0].id;
        }

        this.updateRoleSelect();
    }

    updateRoleSelect() {
        const proyectoId = this.projectSelect?.value || this.proyectoActual;
        const proyectoData = this.rolesProyectosData[proyectoId];
        if (!proyectoData) return;

        this.proyectoActual = proyectoId;
        const roles = proyectoData.roles;

        if (roles.length > 1) {
            const select = this.roleSelect;
            if (select) {
                select.innerHTML = "";
                roles.forEach(r => {
                    const option = document.createElement('option');
                    option.value = r.cod;
                    option.textContent = r.desc;
                    select.appendChild(option);
                });
            }
            this.roleSelectWrapper?.classList.remove("d-none");
        } else {
            this.roleSelectWrapper?.classList.add("d-none");
            this.rolActual = roles[0]?.cod;
        }
    }

    async handleSeleccionContinuar() {
        this.loginText.classList.add("d-none");
        this.spinnerIconLogin.classList.remove("d-none");

        const proyecto = this.projectSelect?.value || this.proyectoActual;
        const roles = this.rolesProyectosData[proyecto]?.roles ?? [];

        const selectedRole = (this.roleSelect && !this.roleSelectWrapper?.classList.contains("d-none"))
            ? roles.find(r => String(r.cod) === String(this.roleSelect.value))
            : roles[0];

        const rolCod = selectedRole?.cod;
        const rolDesc = selectedRole?.desc ?? '';
        const rolMask = selectedRole?.mask ?? null;

        if (!proyecto || !rolCod) {
            this.setMessage(this.loginMsg, "Por favor, seleccione proyecto y rol.", 'msgError');
            this.loginText.classList.remove("d-none");
            this.spinnerIconLogin.classList.add("d-none");
            return;
        }

        try {
            const json = await this.dataManager.completarLoginConSeleccion(proyecto, rolCod, rolDesc, rolMask);
            if (json.code !== 200) {
                this.setMessage(this.loginMsg, "Error de conexión. Si el problema persiste, contacte con GESTIÓN DEL SERVICIO", 'msgError');
                this.loginText.classList.remove("d-none");
                this.spinnerIconLogin.classList.add("d-none");
                return;
            }

            const respuesta = json.data;
            switch (respuesta.resultado) {
                case 0: {
                    console.log('Login completado con selección, obteniendo permisos de visibilidad...');
                    const permisosVisibilidad = await this.dataManager.getPermisosVisibilidad();
                    if (permisosVisibilidad.code === 200) {
                        localStorage.setItem('permisosVisibilidad', JSON.stringify(permisosVisibilidad.data));
                    }
                    window.location.href = 'vistas/home.php';
                    return;
                }
                case 2:
                    this.proyectoActual = proyecto;
                    this.renderView(componentTemplate.passwordExpiredTemplate);
                    this.setMessage(this.errorCaducadaMsg, "Contraseña caducada. Es necesario cambiarla.", 'msgWarning');
                    setTimeout(() => { try { this.contraseñaActual.focus(); } catch (e) {} }, 50);
                    return;
                default:
                    this.setMessage(this.loginMsg, "Error al completar el inicio de sesión. Inténtelo de nuevo.", 'msgError');
            }
        } catch (error) {
            console.log("Error en completarLoginConSeleccion:", error);
            this.setMessage(this.loginMsg, "Error de conexión. Si el problema persiste, contacte con GESTIÓN DEL SERVICIO", 'msgError');
        }

        this.loginText.classList.remove("d-none");
        this.spinnerIconLogin.classList.add("d-none");
    }

    handleLimpiarUsuario() {
        this.renderView(componentTemplate.primaryTemplate);
    }

    //#region CANCELAR RESTABLECER
    handleCancelReset() {
        this.renderView(componentTemplate.primaryTemplate);
    }

    //#region CAMBIAR CONTRASEÑA CADUCADA
    async handleChangeExpiredPassword() {

        this.caducadaText.classList.add("d-none");
        this.spinnerIconCaducada.classList.remove("d-none");

        const passwordActual = this.contraseñaActual.value;
        const contraseñaNueva = this.contraseñaNueva.value;
        const confirmacionContraseña = this.confirmacionContraseña.value;

        if (passwordActual === "" || contraseñaNueva === "" || confirmacionContraseña === "") {
            this.setMessage(this.errorCaducadaMsg, "Por favor, rellene todos los campos.", 'msgError');
            this.caducadaText.classList.remove("d-none");
            this.spinnerIconCaducada.classList.add("d-none");
            return;
        }

        const campos = [passwordActual, contraseñaNueva, confirmacionContraseña];

        const requisitos = this.checkPasswordRequirements(false, campos);
        if (!requisitos.resultado) {
            this.setMessage(this.errorCaducadaMsg, requisitos.error, 'msgError');
            this.caducadaText.classList.remove("d-none");
            this.spinnerIconCaducada.classList.add("d-none");
            return;
        }

        const jsonComprobar = await this.dataManager.comprobarIguales(this.usuarioActual, contraseñaNueva);
        let iguales = jsonComprobar.data;

        if (iguales === 1) {
            this.setMessage(this.errorCaducadaMsg, 'La contraseña nueva no puede ser igual a la actual', 'msgError');
            this.caducadaText.classList.remove("d-none");
            this.spinnerIconCaducada.classList.add("d-none");
            return;
        }

        const jsonCambio = await this.dataManager.cambiarPass(this.usuarioActual, passwordActual, contraseñaNueva, null);

        if (jsonCambio.code === 200) {
            this.renderView(componentTemplate.primaryTemplate);
            this.usuario.value = this.usuarioActual;
            this.setMessage(this.loginMsg, 'Contraseña cambiada correctamente. Por favor, inicie sesión de nuevo.', 'msgSuccess');
            this.password?.focus();
            return;
        } else {
            this.setMessage(this.errorCaducadaMsg, 'Error al cambiar la contraseña, por favor inténtelo de nuevo', 'msgError');
        }

        this.caducadaText.classList.remove("d-none");
        this.spinnerIconCaducada.classList.add("d-none");
    }

    //#region VALIDAR REQUISITOS CONTRASEÑA
    checkPasswordRequirements(esCodigo, campos) {
        const [contraseñaActual, contraseñaNueva, confirmacionContraseña] = campos;

        const requisitos = {
            tieneNumero: /\d/,
            tieneMinuscula: /[a-z]/,
            tieneMayuscula: /[A-Z]/,
            tieneEspecial: /[@\-_/()#$\.?!¿*]/,
            soloPermitidos: /^[0-9a-zA-Z@\-_/()#$\.?!¿*]+$/,
        };

        const mensajesError = {
            contraseñaIncorrecta: 'La contraseña actual no es correcta',
            mismaContraseña: 'La contraseña nueva no puede ser igual a la actual',
            contraseñasNoCoinciden: 'Las contraseñas no coinciden',
            longitudIncorrecta: 'La contraseña debe tener entre 8 y 20 caracteres',
            requisitosNoCumplidos: 'La contraseña debe contener mayúsculas, minúsculas, números y un carácter especial (@ - _ / ( ) # $ . ! ? ¿ *).',
            caracteresNoPermitidos: 'La contraseña contiene caracteres no permitidos'
        };

        const retornarError = (mensaje) => ({
            error: mensaje,
            resultado: false
        });

        if (!esCodigo) {
            if (contraseñaActual !== this.passwordActual) {
                return retornarError(mensajesError.contraseñaIncorrecta);
            }

            if (contraseñaActual === contraseñaNueva) {
                return retornarError(mensajesError.mismaContraseña);
            }
        }

        if (contraseñaNueva !== confirmacionContraseña) {
            return retornarError(mensajesError.contraseñasNoCoinciden);
        }

        if (contraseñaNueva.length < 8 || contraseñaNueva.length > 20) {
            return retornarError(mensajesError.longitudIncorrecta);
        }

        if (!requisitos.soloPermitidos.test(contraseñaNueva)) {
            return retornarError(mensajesError.caracteresNoPermitidos);
        }

        const requisitosIncumplidos = !requisitos.tieneNumero.test(contraseñaNueva) ||
            !requisitos.tieneMinuscula.test(contraseñaNueva) ||
            !requisitos.tieneMayuscula.test(contraseñaNueva) ||
            !requisitos.tieneEspecial.test(contraseñaNueva);

        if (requisitosIncumplidos) {
            return retornarError(mensajesError.requisitosNoCumplidos);
        }

        return { resultado: true };
    }

    //#region CANCELAR CONTRASEÑA
    handleCancelPassword() {
        this.renderView(componentTemplate.primaryTemplate);
    }

    //#region CODIGO
    // ========== FUNCIONALIDAD DE CÓDIGO DE VERIFICACIÓN ==========
    async handleForgotPassword() {
        this.usuarioActual = this.usuario?.value || this.usuarioActual;

        this.renderView(componentTemplate.verificationCodeTemplate);
        if (this.usuarioCodigo) this.usuarioCodigo.value = this.usuarioActual ?? "";
        if (this.codigo) this.codigo.value = "";

        setTimeout(() => { try { this.btnObtenerCodigo.focus(); } catch (e) {} }, 50);
    }

    //#region ENVIAR CÓDIGO
    async handleSendCode() {

        this.sendCodeText.classList.add("d-none");
        this.spinnerIconSendCode.classList.remove("d-none");

        let envioCodigo = await this.dataManager.comprobarSolicitudCodigo(this.usuarioActual);
        if (envioCodigo.data === 1) {
            this.setMessage(this.obtenerCodeMsg, "Código enviado correctamente al correo asociado", 'msgSuccess');
        } else if (envioCodigo.data === 2) {
            this.setMessage(this.obtenerCodeMsg, "Ya se ha enviado un código en los últimos 5 minutos", 'msgWarning');
        }

        this.sendCodeText.classList.remove("d-none");
        this.spinnerIconSendCode.classList.add("d-none");
    }

    //#region CONFIRMAR CÓDIGO
    async handleConfirmCode() {

        this.codeText.classList.add("d-none");
        this.spinnerIconCode.classList.remove("d-none");

        await sleep(500);
        const json = await this.dataManager.comprobarCodigo(this.codigo.value);
        switch (json.data) {
            case 1:
                this.setMessage(this.obtenerCodeMsg, "El código ha caducado, por favor solicite uno nuevo", 'msgError');
                break;
            case 2:
                this.clearMessages();
                this.divCodigo.classList.add("d-none");
                this.divRestablecer.classList.remove("d-none");
                setTimeout(() => { try { this.contraseñaNuevaCodigo.focus(); } catch (e) {} }, 50);
                break;
            case 3:
                this.setMessage(this.obtenerCodeMsg, "Código incorrecto, por favor inténtelo de nuevo", 'msgError');
                break;
            default:
                this.setMessage(this.obtenerCodeMsg, "Error al verificar el código, por favor inténtelo de nuevo", 'msgError');
                break;
        }

        this.codeText.classList.remove("d-none");
        this.spinnerIconCode.classList.add("d-none");
    }

    //#region NUEVA CONTRASEÑA CON CÓDIGO
    async handleSendNewPasswordWithCode() {

        this.contraseñaCodeText.classList.add("d-none");
        this.spinnerIconContraseñaCodigo.classList.remove("d-none");

        const contraseñaNuevaCodigo = this.contraseñaNuevaCodigo.value;
        const confirmacionContraseñaCodigo = this.confirmacionContraseñaCodigo.value;

        if (contraseñaNuevaCodigo === "" || confirmacionContraseñaCodigo === "") {
            this.setMessage(this.errorCodePassword, "Por favor, rellene todos los campos.", 'msgError');
            this.contraseñaCodeText.classList.remove("d-none");
            this.spinnerIconContraseñaCodigo.classList.add("d-none");
            return;
        }

        const requisitos = this.checkPasswordRequirements(true, [null, contraseñaNuevaCodigo, confirmacionContraseñaCodigo]);

        if (!requisitos.resultado) {
            this.setMessage(this.errorCodePassword, requisitos.error, 'msgError');
            this.contraseñaCodeText.classList.remove("d-none");
            this.spinnerIconContraseñaCodigo.classList.add("d-none");
            return;
        }

        const jsonComprobar = await this.dataManager.comprobarIguales(this.usuarioActual, contraseñaNuevaCodigo);
        let iguales = jsonComprobar.data;

        if (iguales === 1) {
            this.setMessage(this.errorCodePassword, 'La contraseña nueva no puede ser igual a las últimas 2 contraseñas', 'msgError');
            this.contraseñaCodeText.classList.remove("d-none");
            this.spinnerIconContraseñaCodigo.classList.add("d-none");
            return;
        }

        const jsoncambiarPass = await this.dataManager.cambiarPass(this.usuarioActual, null, contraseñaNuevaCodigo, this.codigo.value);

        if (jsoncambiarPass.code === 200) {

            if (jsoncambiarPass.data === 0) {
                this.setMessage(this.errorCodePassword, 'El código de verificación no es válido para este usuario', 'msgError');
                this.contraseñaCodeText.classList.remove("d-none");
                this.spinnerIconContraseñaCodigo.classList.add("d-none");
                return;
            }

            await this.dataManager.borrarCodigo(this.codigo.value);

            this.renderView(componentTemplate.primaryTemplate);
            this.usuario.value = this.usuarioActual;
            this.setMessage(this.loginMsg, 'Contraseña cambiada correctamente. Por favor, inicie sesión de nuevo.', 'msgSuccess');
            this.password?.focus();
            return;
        } else {
            this.setMessage(this.errorCodePassword, 'Error al cambiar la contraseña, por favor inténtelo de nuevo', 'msgError');
        }

        this.contraseñaCodeText.classList.remove("d-none");
        this.spinnerIconContraseñaCodigo.classList.add("d-none");
    }

    //#region UTILITIES
    // ========== MÉTODOS DE UTILIDAD ==========
    //#region ADD EVENT LISTENER
    addEventListeners() {
        this.btnLogin?.addEventListener("click", () => this.handleLogin());
        this.btnContinuar?.addEventListener("click", () => this.handleSeleccionContinuar());
        this.btnOlvidarPass?.addEventListener("click", () => this.handleForgotPassword());
        this.btnLimpiarUsuario?.addEventListener("click", () => this.handleLimpiarUsuario());
        this.btnCancelarRestablecer?.addEventListener("click", () => this.handleCancelReset());
        this.btnObtenerCodigo?.addEventListener("click", () => this.handleSendCode());
        this.confirmarCodigo?.addEventListener("click", () => this.handleConfirmCode());
        this.enviarContraseñaConCodigo?.addEventListener("click", () => this.handleSendNewPasswordWithCode());
        this.contraseñaCaducadaReset?.addEventListener("click", () => this.handleChangeExpiredPassword());
        this.cancelarContraseña?.forEach(el => el.addEventListener("click", () => this.handleCancelPassword()));
        this.shadowRoot.getElementById("cancelarSeleccion")?.addEventListener("click", () => this.handleCancelReset());
        this.addEnterKeyListeners();
    }

    addEnterKeyListeners() {
        const appView = this.shadowRoot.getElementById("appView");
        if (!appView) return;
        appView.removeEventListener("keydown", this._keydownHandler);
        appView.addEventListener("keydown", this._keydownHandler);
    }

    _handleKeydown(event) {
        if (event.key !== "Enter") return;
        const foco = this.shadowRoot.activeElement;

        if (this.btnContinuar) {
            if ([this.projectSelect, this.roleSelect, this.btnContinuar].includes(foco)) {
                event.preventDefault();
                this.handleSeleccionContinuar();
            }
        } else if (this.btnLogin) {
            if ([this.usuario, this.password, this.btnLogin].includes(foco)) {
                event.preventDefault();
                this.handleLogin();
            }
        } else if (this.contraseñaCaducadaReset) {
            if ([this.contraseñaActual, this.contraseñaNueva, this.confirmacionContraseña, this.contraseñaCaducadaReset].includes(foco)) {
                event.preventDefault();
                this.handleChangeExpiredPassword();
            }
        } else if (this.divCodigo && !this.divCodigo.classList.contains("d-none")) {
            if (foco === this.btnObtenerCodigo) {
                event.preventDefault();
                this.handleSendCode();
            } else if (foco === this.confirmarCodigo || foco === this.codigo) {
                event.preventDefault();
                this.handleConfirmCode();
            }
        } else if (this.divRestablecer && !this.divRestablecer.classList.contains("d-none")) {
            if ([this.enviarContraseñaConCodigo, this.confirmacionContraseñaCodigo, this.contraseñaNuevaCodigo].includes(foco)) {
                event.preventDefault();
                this.handleSendNewPasswordWithCode();
            }
        }
    }

    //#region MESSAGES
    setMessage(element, message, type) {

        this.clearMessages();

        element.classList.remove('msgSuccess', 'msgError', 'msgWarning');
        element.classList.remove('messageHidden');
        element.classList.add(type);

        element.textContent = message;
    }

    clearMessages() {
        this.message.forEach(messageElement => {
            messageElement.classList.add('messageHidden');
            messageElement.textContent = '';
            messageElement.classList.remove('msgSuccess', 'msgError', 'msgWarning');
        });
    }

}

customElements.define("index-login", Index);
