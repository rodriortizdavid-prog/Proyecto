// ==================== FRAGMENTOS PRIVADOS ====================
const _logoImg = `
    <div class="logo-container" aria-hidden="true">
        <img src="assets/IMG/iconPage.png" alt="Logo">
    </div>`;

const _usernameField = (autofocus = false) => `
    <label for="USERNAME">Usuario</label>
    <div class="input-with-button divUsername">
        <i class="fa fa-user field-icon" aria-hidden="true"></i>
        <input type="text" name="USERNAME" placeholder="Introduce tu usuario" id="USERNAME" required${autofocus ? ' autofocus' : ''} autocomplete="username">
        <button type="button" class="btnLimpiarUsuario d-none" id="btnLimpiarUsuario" title="Limpiar usuario" aria-label="Limpiar usuario">
            <i class="fa fa-times" aria-hidden="true"></i>
        </button>
    </div>`;

const _passwordField = `
    <label for="PASSWORD">Contraseña</label>
    <div class="input-with-button">
        <i class="fa fa-lock field-icon" aria-hidden="true"></i>
        <input type="password" name="PASSWORD_CURRENT" placeholder="Introduce tu contraseña" id="PASSWORD" required autocomplete="current-password">
    </div>`;

const _loginBtn = `
    <div class="btnLoginColor divSpinnerLogin" aria-hidden="false">
        <button type="button" class="btnLogin" id="btnLogin">
            <span id="loginText">INICIAR SESIÓN</span>
            <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconLogin" aria-hidden="true" id="spinnerLogin"></i>
        </button>
    </div>`;

const _forgotPasswordBtn = `
    <button type="button" class="d-none btnOlvidarPass" id="btnOlvidarPass" data-action="show-verification">¿Olvidaste tu contraseña?</button>`;

const _loginForm = (dataView, content) => `
    <div class="containerTotal containerLogin" id="containerLogin" data-view="${dataView}" role="region" aria-labelledby="loginTitle">
        ${_logoImg}
        <form class="formulario-container" method="post" novalidate>
            <h2 id="loginTitle" class="login-title">Bienvenido</h2>
            <p class="login-subtitle">Accede a tu cuenta</p>
            <p id="loginMsg" class="message messageHidden" aria-live="assertive"></p>
            ${content}
        </form>
    </div>`;

// ==================== TEMPLATES ====================
export const loginTemplate = _loginForm('login', `
    ${_usernameField(true)}
    ${_passwordField}
    <aside>
        ${_loginBtn}
        ${_forgotPasswordBtn}
    </aside>`);

export const loginTemplateProyectos = _loginForm('login-proyectos', `
    ${_usernameField()}
    <label for="PROJECT_SELECT">Proyecto</label>
    <select name="PROJECT_SELECT" id="PROJECT_SELECT" required>
    </select>
    ${_passwordField}
    <aside>
        ${_loginBtn}
        ${_forgotPasswordBtn}
    </aside>`);

export const primaryTemplate = _loginForm('login', `
    ${_usernameField(true)}
    ${_passwordField}
    <aside>
        ${_loginBtn}
        ${_forgotPasswordBtn}
    </aside>`);

export const seleccionTemplate = _loginForm('seleccion', `
    ${_usernameField()}
    <div id="projectSelectWrapper">
        <label for="PROJECT_SELECT">Proyecto</label>
        <select name="PROJECT_SELECT" id="PROJECT_SELECT">
        </select>
    </div>
    <div id="roleSelectWrapper" class="d-none">
        <label for="ROLE_SELECT">Rol</label>
        <select name="ROLE_SELECT" id="ROLE_SELECT">
        </select>
    </div>
    <aside>
        <div class="btnLoginColor divSpinnerLogin" aria-hidden="false">
            <button type="button" class="btnContinuar btnLogin" id="btnContinuar">
                <span id="loginText">CONTINUAR</span>
                <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconLogin" aria-hidden="true" id="spinnerLogin"></i>
            </button>
        </div>
        <button type="button" class="cancelarContraseña btnLogin btnSecundario" id="cancelarSeleccion">CANCELAR</button>
    </aside>`);

export const passwordExpiredTemplate = `
    <div class="containerTotal containerCaducada" id="containerCaducada" data-view="password-expired" role="region" aria-labelledby="expiredTitle">
        <div class="logo-container" aria-hidden="true">
            <img src="assets/IMG/iconPage.png" alt="Logo">
        </div>
        <form class="formulario-container formulario-caducada" method="post" novalidate>
            <h2 id="expiredTitle" class="login-title">Contraseña Caducada</h2>
            <p class="login-subtitle">Tu contraseña ha expirado. Crea una nueva.</p>
            <p id="errorCaducadaMsg" class="message messageHidden msgCaducada" aria-live="assertive"></p>

            <label for="contraseñaActual">Contraseña actual</label>
            <div class="input-with-button">
                <i class="fa fa-lock field-icon" aria-hidden="true"></i>
                <input type="password" name="PASSWORD_CURRENT" placeholder="Contraseña actual" id="contraseñaActual" required autocomplete="current-password">
            </div>

            <label for="contraseñaNueva">Contraseña nueva</label>
            <div class="input-with-button">
                <i class="fa fa-key field-icon" aria-hidden="true"></i>
                <input type="password" name="PASSWORD_NEW" placeholder="Contraseña nueva" id="contraseñaNueva" required autocomplete="new-password" minlength="8">
            </div>

            <label for="confirmacionContraseña">Confirmar contraseña</label>
            <div class="input-with-button">
                <i class="fa fa-check-circle field-icon" aria-hidden="true"></i>
                <input type="password" name="PASSWORD_CONFIRM" placeholder="Confirmar contraseña" id="confirmacionContraseña" required autocomplete="new-password">
            </div>

            <aside>
                <button type="button" class="contraseñaCaducadaReset btnLogin" id="contraseñaCaducadaReset">
                    <span id="caducadaText">ACEPTAR</span>
                    <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconCaducada" aria-hidden="true" id="spinnerCaducada"></i>
                </button>
                <button type="button" class="cancelarContraseña btnLogin btnSecundario" id="cancelarContraseña">CANCELAR</button>
            </aside>
        </form>
    </div>
`;

export const verificationCodeTemplate = `
    <div class="containerTotal containerCodigo" id="containerCodigo" data-view="verification" role="region" aria-labelledby="verificationTitle">
        <div class="logo-container" aria-hidden="true">
            <img src="assets/IMG/iconPage.png" alt="Logo">
        </div>
        <form class="formulario-container" method="post" novalidate>
            <h2 id="verificationTitle" class="login-title">Restablecer contraseña</h2>
            <p class="login-subtitle">Verifica tu identidad para continuar</p>

            <section class="divCodigo" id="divCodigo">
                <p id="obtenerCodeMsg" class="message messageHidden" aria-live="assertive"></p>
                <div id="codigoProjectWrapper" class="d-none">
                    <label for="CODIGO_PROJECT_SELECT">Proyecto</label>
                    <select name="CODIGO_PROJECT_SELECT" id="CODIGO_PROJECT_SELECT"></select>
                </div>
                <label for="usuarioCodigo">Usuario</label>
                <div class="input-with-button">
                    <i class="fa fa-user field-icon" aria-hidden="true"></i>
                    <input type="text" name="USER_FOR_CODE" placeholder="Usuario" id="usuarioCodigo" disabled aria-describedby="verificationHint" required>
                    <button type="button" class="btnLimpiarUsuario" id="btnCancelarRestablecer" title="Cancelar restablecimiento de contraseña" aria-label="Cancelar restablecimiento de contraseña">
                        <i class="fa fa-times" aria-hidden="true"></i>
                    </button>
                </div>

                <button type="button" class="btn btnObtenerCodigo" data-action="send-code" id="btnObtenerCodigo">
                    <span id="sendCodeText">ENVIAR CÓDIGO DE VERIFICACIÓN</span>
                    <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconSendCode" aria-hidden="true" id="spinnerIconSendCode"></i>
                </button>

                <label for="codigo">Código de verificación</label>
                <div class="input-with-button">
                    <i class="fa fa-shield field-icon" aria-hidden="true"></i>
                    <input type="text" name="VERIFICATION_CODE" placeholder="Código de 6 dígitos" id="codigo" inputmode="numeric" maxlength="6" pattern="[0-9]*" oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                </div>

                <aside class="btnLoginColor divSpinnerCheckCode">
                    <button type="button" class="confirmarCodigo btnLogin" id="confirmarCodigo">
                        <span id="codeText">VERIFICAR CÓDIGO</span>
                        <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconCode" aria-hidden="true" id="spinnerIconCode"></i>
                    </button>
                </aside>
            </section>

            <section class="divRestablecer d-none" id="divRestablecer" aria-hidden="true" data-section="reset">
                <p id="errorCodePassword" class="message messageHidden" aria-live="assertive"></p>
                <div class="fila filasContraseña">
                    <label for="contraseñaNuevaCodigo">Contraseña nueva</label>
                    <div class="input-with-button">
                        <i class="fa fa-key field-icon" aria-hidden="true"></i>
                        <input type="password" name="PASSWORD_NEW_CODE" placeholder="Contraseña nueva" id="contraseñaNuevaCodigo" required autocomplete="new-password">
                    </div>

                    <label for="confirmacionContraseñaCodigo">Confirmar contraseña</label>
                    <div class="input-with-button">
                        <i class="fa fa-check-circle field-icon" aria-hidden="true"></i>
                        <input type="password" name="PASSWORD_CONFIRM_CODE" placeholder="Confirmar contraseña" id="confirmacionContraseñaCodigo" required autocomplete="new-password">
                    </div>
                </div>

                <div class="fila">
                    <aside>
                        <button type="button" class="contraseñaCodigo btnLogin" id="enviarContraseñaConCodigo">
                            <span id="contraseñaCodeText">ACEPTAR</span>
                            <i class="fa fa-spinner fa-spin d-none spinnerIcon spinnerIconContraseñaCodigo" aria-hidden="true" id="spinnerIconContraseñaCodigo"></i>
                        </button>
                        <button type="button" class="cancelarContraseña btnLogin btnSecundario" id="cancelarContraseña">CANCELAR</button>
                    </aside>
                </div>
            </section>
        </form>
    </div>
`;

export const mainTemplate = `
    <link rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <div id="appView"></div>
`;

// ==================== STYLES ====================
export const componentStyle = `
    <style>

:host {
    --primary-color: rgb(140, 10, 200);
    --primary-gradient: linear-gradient(135deg, rgb(166, 21, 227) 0%, rgb(100, 10, 180) 100%);
    --accent-color: #ffcc00;
    --error-color: #e53e3e;
    --success-color: #38a169;
    --warning-color: #d69e2e;
    --input-border: rgba(210, 210, 220, 0.9);
    --text-primary: #1a202c;
    --text-secondary: #718096;
    --card-bg: rgba(255, 255, 255, 0.93);
    display: block;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial;
}

#appView {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
}

@keyframes cardEntrance {
    from { opacity: 0; transform: translateY(1.5rem) scale(0.97); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes fadeInScale {
    0%   { opacity: 0; transform: scale(0.85) translateY(-0.5rem); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
}

@keyframes fadeOutSlide {
    0%   { opacity: 1; transform: scale(1) translateY(0); }
    100% { opacity: 0; transform: scale(0.9) translateY(-0.75rem); }
}

@keyframes pulse {
    0%, 100% { transform: scale(1); }
    50%       { transform: scale(1.04); }
}

/* ── CARD ─────────────────────────────────────────────────────── */
.containerTotal {
    background: var(--card-bg);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border: 1px solid rgba(255, 255, 255, 0.65);
    width: 26rem;
    max-width: 92vw;
    padding: 2.25rem 2.5rem 2rem;
    border-radius: 1.5rem;
    box-sizing: border-box;
    box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.22),
        0 4px 20px rgba(140, 10, 200, 0.14);
    display: flex;
    flex-direction: column;
    align-items: center;
    animation: cardEntrance 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* ── LOGO ─────────────────────────────────────────────────────── */
.logo-container {
    display: flex;
    justify-content: center;
    margin-bottom: 1.25rem;
    width: 100%;
}

.logo-container img {
    width: 5rem !important;
    height: 5rem;
    object-fit: contain;
    filter: drop-shadow(0 4px 10px rgba(140, 10, 200, 0.25));
}

/* ── FORM ─────────────────────────────────────────────────────── */
.formulario-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    margin: 0;
    padding: 0;
}

.formulario-caducada {
    width: 100% !important;
}

.login-title {
    font-size: 1.6rem;
    font-weight: 700;
    color: var(--text-primary);
    text-align: center;
    margin: 0 0 0.2rem;
    letter-spacing: -0.02em;
}

.login-subtitle {
    font-size: 0.875rem;
    color: var(--text-secondary);
    text-align: center;
    margin: 0 0 1.25rem;
}

/* ── LABELS ───────────────────────────────────────────────────── */
.formulario-container label {
    font-size: 0.78rem;
    font-weight: 600;
    color: var(--text-secondary);
    margin-bottom: 0.35rem;
    display: block;
    text-transform: uppercase;
    letter-spacing: 0.06em;
}

/* ── INPUT WRAPPER ────────────────────────────────────────────── */
.input-with-button {
    position: relative;
    display: flex;
    align-items: center;
    margin-bottom: 1rem;
    height: 2.875rem;
    width: 100%;
}

.divUsername {
    width: 100% !important;
}

.field-icon {
    position: absolute;
    left: 0.875rem;
    top: 50%;
    transform: translateY(-50%);
    color: #c4c4d0;
    pointer-events: none;
    font-size: 0.875rem;
    z-index: 1;
    transition: color 0.2s ease;
}

/* ── INPUTS ───────────────────────────────────────────────────── */
.formulario-container input {
    width: 100%;
    padding: 0.75rem 0.875rem 0.75rem 2.375rem;
    margin-bottom: 1rem;
    border: 1.5px solid var(--input-border);
    border-radius: 0.625rem;
    font-size: 0.925rem;
    box-sizing: border-box;
    height: 2.875rem;
    color: var(--text-primary);
    background: #ffffff;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    outline: none;
}

.input-with-button input {
    width: 100%;
    padding-right: 2.5rem;
    padding-left: 2.375rem;
    margin-bottom: 0;
    height: 100%;
}

.formulario-container input:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(140, 10, 200, 0.1);
}

/* ── SELECT ───────────────────────────────────────────────────── */
.formulario-container select {
    width: 100%;
    padding: 0.75rem 0.875rem;
    margin-bottom: 1rem;
    border: 1.5px solid var(--input-border);
    border-radius: 0.625rem;
    font-size: 0.925rem;
    box-sizing: border-box;
    height: 2.875rem;
    background-color: #ffffff;
    cursor: pointer;
    color: var(--text-primary);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    outline: none;
}

.formulario-container select:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(140, 10, 200, 0.1);
}

/* ── CLEAR BUTTON ─────────────────────────────────────────────── */
.btnLimpiarUsuario, #btnCancelarRestablecer {
    position: absolute;
    right: 0.5rem;
    top: 50%;
    transform: translateY(-50%);
    background: transparent;
    border: none;
    color: #bbb;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: 50%;
    width: 1.75rem;
    height: 1.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    z-index: 1;
    font-size: 0.8rem;
}

.btnLimpiarUsuario:hover, #btnCancelarRestablecer:hover,
.btnLimpiarUsuario:focus-visible, #btnCancelarRestablecer:focus-visible {
    background-color: rgba(140, 10, 200, 0.08);
    color: var(--primary-color);
    outline: none;
}

/* ── PRIMARY BUTTONS ──────────────────────────────────────────── */
.btnLogin,
.btnNext,
.btnObtenerCodigo {
    color: white !important;
    background: var(--primary-gradient) !important;
    font-weight: 600;
    border: none !important;
    cursor: pointer;
    padding: 0 1rem;
    outline: none !important;
    font-size: 0.825rem !important;
    margin: 0 !important;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    border-radius: 0.625rem;
    transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease !important;
    box-shadow: 0 4px 16px rgba(140, 10, 200, 0.35) !important;
    height: 2.875rem !important;
    letter-spacing: 0.04em;
    width: 100%;
    position: relative;
    overflow: hidden;
}

.btnLogin, .btnNext {
    width: 100% !important;
}

.btnObtenerCodigo {
    width: 100% !important;
    margin-bottom: 1rem !important;
    margin-left: 0 !important;
}

.btnLoginColor {
    background: var(--primary-gradient) !important;
    border-radius: 0.625rem;
    box-shadow: 0 4px 16px rgba(140, 10, 200, 0.35) !important;
    height: 2.875rem !important;
    width: 100% !important;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease !important;
}

.divSpinnerLogin,
.divSpinnerCheckCode,
.divSpinnerContraseñaCodigo {
    width: 100% !important;
    height: 2.875rem !important;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
}

.divSpinnerCheckCode {
    width: 100% !important;
}

.btnLogin:hover,
.btnNext:hover,
.btnObtenerCodigo:hover,
.btnLoginColor:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(140, 10, 200, 0.45) !important;
    outline: none !important;
    opacity: 0.96;
}

.btnLogin:active,
.btnNext:active,
.btnObtenerCodigo:active {
    transform: translateY(0);
    box-shadow: 0 2px 8px rgba(140, 10, 200, 0.3) !important;
}

.btnLogin:focus-visible,
.btnNext:focus-visible,
.btnObtenerCodigo:focus-visible,
.btnLoginColor:focus-visible {
    outline: 2px solid rgba(140, 10, 200, 0.55) !important;
    outline-offset: 2px;
}

/* ── SECONDARY BUTTON ─────────────────────────────────────────── */
.btnSecundario {
    background: transparent !important;
    color: var(--primary-color) !important;
    border: 1.5px solid rgba(140, 10, 200, 0.5) !important;
    box-shadow: none !important;
}

.btnSecundario:hover {
    background: rgba(140, 10, 200, 0.05) !important;
    box-shadow: none !important;
    border-color: var(--primary-color) !important;
    transform: translateY(-1px);
}

/* ── FORGOT PASSWORD LINK ─────────────────────────────────────── */
.formulario-container a,
.formulario-container button.btnOlvidarPass {
    color: var(--primary-color);
    font-size: 0.82rem !important;
    text-decoration: none !important;
    font-weight: 600;
    background: transparent;
    border: none;
    cursor: pointer;
    opacity: 0.8;
    transition: opacity 0.2s ease;
    padding: 0;
    width: auto !important;
    height: auto !important;
    text-align: center;
}

.formulario-container a:hover,
.formulario-container button.btnOlvidarPass:hover {
    opacity: 1;
    background-color: transparent !important;
    color: var(--primary-color) !important;
}

.btnOlvidarPass {
    width: auto !important;
    border: none !important;
    background-color: transparent !important;
}

/* ── ASIDE ────────────────────────────────────────────────────── */
aside {
    display: flex !important;
    flex-direction: column;
    gap: 0.75rem;
    align-items: stretch;
    width: 100%;
    margin-top: 0.375rem;
}

/* ── SPINNER ──────────────────────────────────────────────────── */
.spinnerIcon {
    color: white !important;
    font-size: 1.25rem !important;
    position: absolute;
    top: 50%;
    left: 50%;
    /* translate es independiente de transform, no interfiere con fa-spin */
    translate: -50% -50%;
    z-index: 2;
    pointer-events: none;
}

/* ── VERIFICATION CODE ────────────────────────────────────────── */
.divCodigo {
    display: flex;
    flex-direction: column;
    width: 100%;
    align-items: flex-start;
}

.divCodigo label,
.divCodigo input,
.divCodigo .input-with-button,
.divCodigo button:not(.btnLimpiarUsuario),
.divCodigo .confirmarCodigo {
    width: 100% !important;
    margin-left: 0 !important;
}

#obtenerCodeMsg {
    width: 100%;
}

.divRestablecer {
    display: flex;
    flex-direction: column;
    width: 100%;
}

.fila {
    width: 100%;
    margin-bottom: 0.5rem;
}

.filasContraseña {
    display: flex;
    flex-direction: column;
}

.fila input[type="password"] {
    width: 100%;
    padding: 0.75rem 0.875rem 0.75rem 2.375rem;
    border: 1.5px solid var(--input-border);
    border-radius: 0.625rem;
    font-size: 0.925rem;
    box-sizing: border-box;
    height: 2.875rem;
    margin-bottom: 1rem;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.fila input[type="password"]:focus {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(140, 10, 200, 0.1);
}

/* ── MESSAGES ─────────────────────────────────────────────────── */
.message {
    font-size: 0.875rem;
    box-sizing: border-box;
    margin: 0 0 0.75rem !important;
    padding: 0.5rem 0.75rem;
    transition: opacity 0.25s ease, transform 0.25s ease;
    display: flex;
    align-items: center;
    border-radius: 0.5rem;
    visibility: visible;
    min-height: 2.75rem;
    height: 2.75rem;
}

.messageHidden {
    opacity: 0;
    margin: 0 0 0.75rem !important;
    padding: 0.5rem 0.75rem;
    box-sizing: border-box;
    visibility: visible;
    pointer-events: none;
    min-height: 2.75rem;
    height: 2.75rem;
}

.msgSuccess,
.msgError,
.msgWarning {
    font-weight: 600;
    font-style: italic;
    margin: 0 0 0.75rem !important;
    padding: 0.5rem 0.75rem;
    border-radius: 0.5rem;
    transition: opacity 0.25s ease, transform 0.25s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    border-left: 3px solid;
    background-color: rgba(255, 255, 255, 0.95);
    animation: fadeInScale 0.35s ease-out;
    height: 2.75rem;
    min-height: 2.75rem;
    display: flex;
    align-items: center;
    opacity: 1;
    width: 100%;
    word-break: break-word;
    font-size: 0.82rem !important;
}

.msgSuccess {
    color: var(--success-color);
    border-left-color: var(--success-color);
    background-color: rgba(56, 161, 105, 0.06);
}

.msgError {
    color: var(--error-color);
    border-left-color: var(--error-color);
    background-color: rgba(229, 62, 62, 0.05);
    animation: fadeInScale 0.35s ease-out, pulse 0.55s ease-in-out 0.35s;
}

.msgWarning {
    color: var(--warning-color);
    border-left-color: var(--warning-color);
    background-color: rgba(214, 158, 46, 0.06);
}

.msg-fade-out {
    animation: fadeOutSlide 0.45s ease-in-out forwards !important;
}

.msgSuccess:hover,
.msgError:hover,
.msgWarning:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

/* ── UTILITIES ────────────────────────────────────────────────── */
.d-none { display: none !important; }
.sr-only {
    position: absolute !important;
    width: 1px; height: 1px;
    padding: 0; margin: -1px;
    overflow: hidden;
    clip: rect(0,0,0,0);
    white-space: nowrap;
    border: 0;
}

span { font-size: 0.825rem !important; }

button { height: 2.875rem !important; }

#usuarioCodigo { background-color: white !important; }

/* ── RESPONSIVE ───────────────────────────────────────────────── */

/* Tablet grande / landscape móvil (≤ 56rem / 896px) */
@media (max-width: 56rem) {
    .containerTotal {
        width: 30rem;
        max-width: 90vw;
    }
}

/* Tablet pequeña (≤ 48rem / 768px) */
@media (max-width: 48rem) {
    .containerTotal {
        width: 28rem;
        max-width: 92vw;
        padding: 2rem 2rem 1.75rem;
    }
}

/* Móvil grande (≤ 40rem / 640px) */
@media (max-width: 40rem) {
    :host {
        overflow-y: auto;
    }

    #appView {
        align-items: flex-start;
        padding: 1.5rem 0;
        min-height: 100%;
    }

    .containerTotal {
        width: 94vw;
        max-width: 94vw;
        padding: 1.75rem 1.5rem 1.5rem;
        border-radius: 1.25rem;
    }

    .logo-container {
        margin-bottom: 1rem;
    }

    .logo-container img {
        width: 4.25rem !important;
        height: 4.25rem;
    }

    .login-title {
        font-size: 1.4rem;
    }

    .login-subtitle {
        font-size: 0.825rem;
        margin-bottom: 1rem;
    }

    .formulario-container label {
        font-size: 0.72rem;
    }

    .formulario-container input,
    .formulario-container select {
        font-size: 0.9rem;
        height: 2.75rem;
    }

    .input-with-button {
        height: 2.75rem;
    }

    .btnLogin,
    .btnNext,
    .btnObtenerCodigo,
    .btnLoginColor {
        font-size: 0.8rem !important;
        height: 2.75rem !important;
    }

    .divSpinnerLogin,
    .divSpinnerCheckCode,
    .divSpinnerContraseñaCodigo {
        height: 2.75rem !important;
    }

    .msgSuccess, .msgError, .msgWarning {
        font-size: 0.78rem !important;
        min-height: 2.5rem;
        height: 2.5rem;
    }

    .message,
    .messageHidden {
        min-height: 2.5rem;
        height: 2.5rem;
    }

    aside {
        gap: 0.625rem;
    }
}

/* Móvil estándar (≤ 30rem / 480px) */
@media (max-width: 30rem) {
    :host {
        overflow-y: auto;
        height: auto;
        min-height: 100vh;
    }

    #appView {
        align-items: flex-start;
        padding: 1rem 0 2rem;
        min-height: 100%;
    }

    .containerTotal {
        width: 100vw;
        max-width: 100vw;
        min-height: 100vh;
        border-radius: 0;
        padding: 2rem 1.25rem 2rem;
        box-shadow: none;
        border: none;
        justify-content: flex-start;
    }

    .logo-container {
        margin-bottom: 0.875rem;
    }

    .logo-container img {
        width: 3.75rem !important;
        height: 3.75rem;
    }

    .login-title { font-size: 1.3rem; }

    .login-subtitle {
        font-size: 0.8rem;
        margin-bottom: 0.875rem;
    }

    .formulario-container input,
    .formulario-container select {
        font-size: 1rem;
        padding: 0.875rem 0.875rem 0.875rem 2.375rem;
        height: 2.875rem;
    }

    .formulario-container select {
        padding: 0.875rem;
    }

    .input-with-button {
        height: 2.875rem;
    }

    .btnLogin,
    .btnNext,
    .btnObtenerCodigo,
    .btnLoginColor {
        height: 2.875rem !important;
        font-size: 0.8rem !important;
    }

    .divSpinnerLogin,
    .divSpinnerCheckCode,
    .divSpinnerContraseñaCodigo {
        height: 2.875rem !important;
    }
}

/* Móvil muy pequeño (≤ 22rem / 352px) */
@media (max-width: 22rem) {
    .containerTotal {
        padding: 1.75rem 1rem 1.75rem;
    }

    .login-title { font-size: 1.2rem; }

    .formulario-container label {
        font-size: 0.68rem;
    }

    .formulario-container input,
    .formulario-container select {
        font-size: 0.95rem;
    }

    .btnLogin,
    .btnNext,
    .btnObtenerCodigo {
        font-size: 0.75rem !important;
        letter-spacing: 0.02em;
    }

    .msgSuccess, .msgError, .msgWarning {
        font-size: 0.75rem !important;
    }
}

/* Altura reducida / teclado virtual abierto */
@media (max-height: 36rem) {
    :host {
        overflow-y: auto;
        height: auto;
    }

    #appView {
        align-items: flex-start;
        padding: 0.75rem 0;
        min-height: 100%;
    }

    .containerTotal {
        min-height: unset;
    }

    .logo-container {
        margin-bottom: 0.625rem;
    }

    .logo-container img {
        width: 3rem !important;
        height: 3rem;
    }

    .login-title { font-size: 1.2rem; }

    .login-subtitle { margin-bottom: 0.625rem; }
}

    </style>
`;