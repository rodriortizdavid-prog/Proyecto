import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './AdjuntosTemplate.js?v=20260220_1';
import {
    AdjuntosData
} from './AdjuntosData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

export class AdjuntosComponent extends HTMLElement {

    // #region Properties to store references to DOM elements in the component's template:
    dataManager = new AdjuntosData();
    adjuntoSeleccionados = [];
    adjuntoInput = null;
    componentType = null; // Para saber si es consultaAlegaciones o alegaciones
    dataAdjuntos = new Map();
    maxSize = 5 * 1024 * 1024; // 5MB
    insertedAttachments = []; // Para almacenar los adjuntos insertados

    /** @type {TableManager} */
    tableManager;

    get uploadEnabled() {
        return this.dataset.uploadenable; // Ojo: todo en minúsculas
    }

    get notUpload() {
        return this.dataset.notupload; // Ojo: todo en minúsculas
    }

    get adjuntoDisabled() {
        return this.shadowRoot.getElementById('adjuntoDisabled');
    }

    get fileInput() {
        return this.shadowRoot.getElementById('fileInput')
    }

    get filePreviewContainer() {
        return this.shadowRoot.getElementById('filePreview')
    }

    get messageInfo() {
        return this.shadowRoot.getElementById('message-info')
    }

    get fileUploader() {
        return this.shadowRoot.querySelector('.file-uploader');
    }

    get fileInfo() {
        return this.shadowRoot.getElementById('fileInfo')
    }

    get dropArea() {
        return this.shadowRoot.getElementById('drop-area')
    }

    get download() {
        return this.shadowRoot.getElementById('download')
    }

    get spanInfoAdjuntos() {
        return this.shadowRoot.querySelector('.infoAdjunto');
    }

    get data() {
        return JSON.parse(this._data);
    }

    set data(value) {
        this._data = JSON.stringify(value);
    }
    // #endregion

    // #region HTMLElement:

    constructor() {
        super();
        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }


    async connectedCallback() {
        // await this.loadData();
    }

    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
          ${defaultTemplate.defaultStyle}
          ${componentTemplate.mainTemplate}
          ${componentTemplate.defaultStyle}
        `;

        this.notyf = new NotyfService();

        if (this.notUpload === 'true') {
            this.dropArea.classList.add('upload-disabled');
            this.fileUploader.classList.add('upload-disabled');
            this.filePreviewContainer.classList.add('upload-disabled');
            return;
        }

        // Cargar los eventos después de que el DOM esté completamente cargado
        this.uploadEnabled === 'false' ?
            this.dropArea.classList.add('admin-disabled') :
            this.addEventListeners();
    }
    // #endregion

    // #region ADD EVENT LISTENERS: 
    addEventListeners() {

        this.initTippyInfoAdjunto();

        this.fileInput.addEventListener("change", async (e) => {
            if (e.target.files && e.target.files.length > 0) {
                this._loadAdjuntoInput(e.target.files);
            }
        });

        this.dropArea.addEventListener("click", (e) => {
            this.fileInput.click();

        });

        this.filePreviewContainer.addEventListener("click", (e) => {
            // Buscar el .file-preview más cercano al target
            const previewElement = e.target.closest('.file-preview');
            // Buscar el .file-info dentro de ese .file-preview
            const infoElement = previewElement ? previewElement.querySelector('.file-info') : null;

            if (
                previewElement &&
                infoElement &&
                !infoElement.classList.contains('file-null')
            ) {
                e.stopPropagation();
            }
        });

        this.dropArea.addEventListener("drop", async (e) => {
            e.preventDefault();
            this._loadAdjuntoInput(e.dataTransfer.files); // <-- Pasa todos los archivos
        });

        this.dropArea.addEventListener("dragover", (e) => {
            e.preventDefault();
            this.dropArea.style.borderColor = "#999";
        });

        this.dropArea.addEventListener("dragleave", () => {
            this.dropArea.style.borderColor = "#ccc";
        });
    }

    //#region LOAD ADJUNTO INPUT
    _loadAdjuntoInput(files) {
        // files puede ser un FileList o un array de archivos
        if (!files || files.length === 0) return;

        // Comprobar que no hay mas de 4 archivos contando con los que ya están en el componente
        const existingFiles = this.filePreviewContainer.querySelectorAll('.file-preview');
        if (existingFiles.length + files.length > 4) {
            this.notyf.warning('Límite de archivos alcanzado: No se pueden añadir más de 4 archivos adjuntos a la alegación.');
            return;
        }

        const existingFileNames = Array.from(existingFiles).filter(fileDiv => fileDiv.fileData).map(fileDiv => fileDiv.fileData.ADJUNTO_NOMBRE);

        for (const file of files) {
            if (existingFileNames.includes(file.name)) {
                this.notyf.warning(`El archivo "${file.name}" ya está adjunto. Por favor, elige un archivo diferente.`);
                return;
            }
        }

        this._showFiles(files);

        // EVENTO PARA MOSTRAR BOTONES DE GUARDAR Y CANCELAR
        const event = new CustomEvent('adjuntos-component-fileChange', {
            detail: true,
            bubbles: true, // Permitir que el evento suba por el DOM
            composed: false, // Asegurarse de que atraviese los límites de Shadow DOM
        });
        this.dispatchEvent(event);

        // Limpiar el input de archivo después de seleccionar (si viene del input)
        if (this.fileInput) this.fileInput.value = "";
    };

    //#region SHOW FILES
    async _showFiles(files) {
        // Limpiar el contenedor de vista previa antes de mostrar los archivos
        this.filePreviewContainer.style.display = "flex";
        // Array para almacenar los archivos que no se pueden procesar por exceder el tamaño máximo
        const filesExeced = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];

            if (file.size > this.maxSize) {
                filesExeced.push(file.name);
                continue; // Saltar archivos que exceden el tamaño
            }

            // Ocultamos file-null si existe
            const fileNull = this.filePreviewContainer.querySelector('#file-null');
            if (fileNull) {
                const preview = this.filePreviewContainer.querySelector('.file-preview');
                if (preview) preview.remove();
            }

            const fileDiv = document.createElement('div');
            fileDiv.className = 'file-preview added-file';
            fileDiv.fileData = file; // <--- Agrega esta línea
            fileDiv.innerHTML = `
                <div class="file-info">
                    <strong>${file.name}</strong>
                    ${
                        file.size >= 1024 * 1024
                            ? (file.size / (1024 * 1024)).toFixed(2) + ' MB'
                            : (file.size / 1024).toFixed(1) + ' KB'
                    }
                </div>
                <div class="actions">
                    <div class="file-status"> Archivo no guardado </div>
                    <div class="download-icon" title="Descargar">&#x2B07;</div>
                    ${this.uploadEnabled !== 'false' ? `<div class="delete-icon removeFile" title="Eliminar">&#10006;</div>` : ''}
                </div>
            `;

            if (this.componentType === 'consultaAlegaciones') {
                // Ocultamos el icono de eliminar si es consultaAlegaciones
                const deleteIcon = fileDiv.querySelector('.removeFile');
                if (deleteIcon) {
                    deleteIcon.style.display = 'none';
                }
            }

            this.filePreviewContainer.appendChild(fileDiv);

            // EVENTOS 
            const removeIcon = fileDiv.querySelector('.removeFile');
            if (removeIcon) { // <-- Añade esta comprobación
                removeIcon.addEventListener('click', () => {

                    this.notyf.confirm(
                        `¿Confirma que desea eliminar el archivo ${file.name}?`,
                        async () => {
                                this._removeNewFile(fileDiv);
                            },
                            () => {
                                // Acción al cancelar (opcional)
                            }
                    );
                });
            }

            const downloadIcon = fileDiv.querySelector('.download-icon');
            downloadIcon.addEventListener('click', () => {
                this._downloadFile(false, file);
            });

            // Hacer scroll al final del contenedor de vista previa
            this.filePreviewContainer.scrollTop = this.filePreviewContainer.scrollHeight
        }

        // Mostrar mensaje de error si hay archivos que exceden el tamaño máximo
        if (filesExeced.length > 0) {
            const nombresNegrita = filesExeced.map(nombre => `<strong>${nombre}</strong>`).join(', ');
            this.notyf.error(`Los siguientes archivos exceden el tamaño máximo de 5MB: ${nombresNegrita}`);
        }
    }

    //#region REMOVE NEW FILE
    _removeNewFile(fileDiv) {
        // Eliminar el elemento del DOM
        fileDiv.remove();

        const filePreview = this.filePreviewContainer;
        const remainingFiles = filePreview.querySelectorAll('.file-preview');
        const hasFiles = remainingFiles.length > 0;
        // Ocultar el contenedor si no hay archivos
        filePreview.style.display = hasFiles ? "flex" : "none";
        // Si no quedan archivos añadidos ni marcados para eliminar, dispara el evento de cambio
        if (!filePreview.querySelector('.deleted-file') && !filePreview.querySelector('.added-file')) {
            this.dispatchEvent(new CustomEvent('adjuntos-component-fileChange', {
                detail: false,
                bubbles: true,
                composed: false,
            }));
        }

        // Si no quedan archivos, mostrar el mensaje de "No hay archivos adjuntos"
        if (remainingFiles.length === 0) {
            const noFilesDiv = document.createElement('div');
            noFilesDiv.className = 'file-preview file-null';
            if (this.notUpload === true) {
                noFilesDiv.classList.add('upload-disabled');
            }
            noFilesDiv.innerHTML = `
                <div id="file-null" class="file-info file-null">
                    <strong>No hay archivos adjuntos para esta alegación.</strong>
                </div>
            `;
            filePreview.appendChild(noFilesDiv);
            filePreview.style.display = "block"; // Mostrar el contenedor si no hay archivos
            if (this.uploadEnabled !== 'false') {
                filePreview.classList.add('cursor-pointer');
            }
        } else {
            filePreview.classList.remove('cursor-pointer');
        }
    }

    //#region DOWNLOAD FILE
    async _downloadFile(loaded, adjunto) {
        this._eventAdjuntoDownload(true);
        if (loaded === false) {
            // Descargar el archivo nuevo desde el input
            const file = adjunto;
            const blob = new Blob([file], {
                type: file.type
            });
            const url = URL.createObjectURL(blob); // Crear un único Object URL
            const enlace = document.createElement('a');
            enlace.href = url;
            enlace.download = file.name; // Asegúrate de usar un nombre válido para el archivo
            enlace.click();
            URL.revokeObjectURL(url); // Liberar la URL del objeto temporal
            this._eventAdjuntoDownload(false);
        } else if (loaded === true) {
            try {
                const response = await this.dataManager.downloadFile(parseInt(adjunto));
                const reader = response.body.getReader();
                const stream = new ReadableStream({
                    start(controller) {
                        function push() {
                            reader.read().then(({
                                done,
                                value
                            }) => {
                                if (done) {
                                    controller.close();
                                    return;
                                }
                                controller.enqueue(value);
                                push();
                            });
                        }
                        push();
                    }
                });

                const responseStream = new Response(stream);
                // Si la respuesta no fue exitosa, intentamos parsear el error como JSON
                if (!response.ok) {
                    const json = await response.json();
                    throw new Error(json.error);
                }

                const contentType = response.headers.get('Content-Type');
                const contentDisposition = response.headers.get('Content-Disposition');
                const filename = contentDisposition ?
                    contentDisposition.match(/filename="(.+)"/)[1] :
                    'archivo_descargado';

                const blob = await responseStream.blob();

                // Crear un enlace temporal para descargar el archivo
                const enlace = document.createElement('a');
                const urlBlob = URL.createObjectURL(blob);
                enlace.href = urlBlob;
                enlace.download = filename;
                enlace.click();
                URL.revokeObjectURL(urlBlob); // Liberar la URL del objeto temporal

                this._eventAdjuntoDownload(false);
            } catch (error) {
                await sleep(1200);
                this._eventAdjuntoDownload(false);
                this.notyf.error('Error al descargar el archivo: No ha sido posible descargar el archivo, intentelo de nuevo.');
            }
        }
    }
    //#region EVENT ADJUNTO DOWNLOAD
    _eventAdjuntoDownload(value) {
        this.dispatchEvent(new CustomEvent('adjuntos-component-download', {
            detail: value,
            bubbles: true,
            composed: false
        }));
    }
    // #endregion

    // #region Class Methods:

    //#region SET ADJUNTOS DATA
    async setAdjuntosData(filtrados) {
        try {
            const json = await this.dataManager.getAdjuntos(filtrados);

            let data = json.data;

            // Si data es un objeto, convertirlo en array
            if (typeof data === 'object' && data !== null && !Array.isArray(data)) {
                data = Object.values(data);
            }

            if (Array.isArray(data)) {
                // Agrupar por ID_ALEGACION en un Map
                const agrupado = new Map();
                for (const item of data) {
                    const clave = parseInt(item.ID_ALEGACION);
                    if (!agrupado.has(clave)) agrupado.set(clave, []);
                    agrupado.get(clave).push(item);
                }
                this.dataAdjuntos = agrupado;
            } else if (data instanceof Map) {
                this.dataAdjuntos = data;
            }

            this.removeEventListeners();

            return true;
        } catch (error) {
            return false;
        }
    }
    //#region REMOVE EVENT LISTENERS
    removeEventListeners() {

        // Funcion para eliminar los event listeners del componente
        this.fileInput.removeEventListener("change", this._loadAdjuntoInput);
        this.dropArea.removeEventListener("click", this._loadAdjuntoInput);
        this.filePreviewContainer.removeEventListener("click", this._loadAdjuntoInput);
        this.dropArea.removeEventListener("drop", this._loadAdjuntoInput);
        this.dropArea.removeEventListener("dragover", this._loadAdjuntoInput);
        this.dropArea.removeEventListener("dragleave", this._loadAdjuntoInput);
        const removeIcons = this.filePreviewContainer.querySelectorAll('.removeFile');
        removeIcons.forEach(icon => {
            icon.removeEventListener('click', this._removeNewFile);
        });

    }


    //#region LOAD ADJUNTOS DATA
    loadAdjuntosData(clave, componentType) {

        this.componentType = componentType;

        if (this.componentType === 'consultaAlegaciones') {
            this.spanInfoAdjuntos.style.display = 'none'; // Ocultar el span si es consultaAlegaciones
        }

        // Si la clave es un número, la convertimos a cadena para evitar problemas de comparación
        if (typeof clave === 'number') {
            clave = String(clave);
        }

        // Limpiamos el contenedor de vista previa antes de mostrar los archivos adjuntos
        const filePreview = this.filePreviewContainer;
        filePreview.innerHTML = "";

        // Obtener los adjuntos directamente del Map usando la clave numérica
        const claveInt = parseInt(clave);
        const adjuntos = this.dataAdjuntos.get(claveInt) || [];

        // Si existen adjuntos para la clave dada, los mostramos
        if (adjuntos.length > 0) {
            filePreview.classList.remove('cursor-pointer');
            adjuntos.forEach((archivo, idx) => {
                // Creamos un div para mostrar la información del archivo
                const fileDiv = document.createElement('div');
                fileDiv.className = 'file-preview';
                fileDiv.fileData = archivo; // Guardamos el objeto archivo en el div para referencia futura

                // Mostramos el nombre y el tamaño del archivo en formato legible (KB o MB)
                fileDiv.innerHTML = `
                    <div class="file-info">
                        <strong>${archivo.ADJUNTO_NOMBRE}</strong>
                        (${archivo.ADJUNTO_SIZE >= 1024 * 1024
                            ? (archivo.ADJUNTO_SIZE / (1024 * 1024)).toFixed(2) + ' MB'
                            : (archivo.ADJUNTO_SIZE / 1024).toFixed(1) + ' KB'})
                    </div>
                    <div class="actions">
                        <div class="file-status"> </div>
                        <div class="download-icon" title="Descargar">&#x2B07;</div>
                        ${this.uploadEnabled !== 'false' ? `<div class="delete-icon deleteFile" title="Eliminar">&#128465;</div>` : ''}
                    </div>
                `;

                if (this.componentType === 'consultaAlegaciones') {
                    // Ocultamos el icono de eliminar si es consultaAlegaciones
                    const deleteIcon = fileDiv.querySelector('.deleteFile');
                    if (deleteIcon) {
                        deleteIcon.style.display = 'none';
                    }
                }

                // EVENTOS
                // Evento para eliminar el archivo (marcarlo como eliminado visualmente)
                const deleteIcon = fileDiv.querySelector('.deleteFile');
                const fileStatus = fileDiv.querySelector('.file-status');
                if (deleteIcon) { // <-- Añade esta comprobación
                    deleteIcon.addEventListener('click', () => {

                        // Comprobar si el archivo ya está marcado para eliminar
                        if (fileDiv.classList.contains('deleted-file')) {
                            // Cambiamos el color del icono a transparente
                            deleteIcon.style.backgroundColor = "#666";
                            fileStatus.textContent = "";
                            fileDiv.classList.remove('deleted-file');

                            this._comprobarAdjuntos();

                            return; // Si ya está marcado, no hacemos nada más
                        }

                        deleteIcon.style.backgroundColor = "red";
                        fileStatus.textContent = "Archivo marcado para eliminar";
                        fileDiv.classList.add('deleted-file');
                        const event = new CustomEvent('adjuntos-component-fileChange', {
                            detail: true,
                            bubbles: true,
                            composed: false,
                        });
                        this.dispatchEvent(event);
                    });
                }

                // Evento para descargar el archivo
                const downloadIcon = fileDiv.querySelector('.download-icon');
                downloadIcon.addEventListener('click', () => {
                    this._downloadFile(true, archivo.ID);
                });

                filePreview.appendChild(fileDiv);
            });
            filePreview.style.display = "flex";
            filePreview.style.overflow = "auto"; // Permitir scroll si hay muchos archivos
        } else {
            // Creamos un div para mostrar que no hay archivos adjuntos
            const noFilesDiv = document.createElement('div');
            noFilesDiv.className = 'file-preview file-null';
            if (this.notUpload === 'true') {
                noFilesDiv.classList.add('upload-disabled');
            }
            noFilesDiv.innerHTML = `
                <div id="file-null" class="file-info file-null">
                    <strong>No hay archivos adjuntos para esta alegación.</strong>
                </div>
            `;
            filePreview.appendChild(noFilesDiv);

            this.dispatchEvent(new CustomEvent('adjuntos-component-uploaded', {
                detail: false,
                bubbles: true,
                composed: false,
            }));

            filePreview.style.display = "block"; // Ocultar el contenedor si no hay archivos
            filePreview.style.overflow = "auto"; // Evitar que se muestre el scroll

            if (this.uploadEnabled !== 'false' && this.notUpload !== 'true') {
                filePreview.classList.add('cursor-pointer');
            }
        }
    }
    //#region COMPROBAR ADJUNTOS
    _comprobarAdjuntos() {
        // Comprobar si hay archivos añadidos o eliminados
        const addedFiles = this.filePreviewContainer.querySelectorAll('.added-file');
        const deletedFiles = this.filePreviewContainer.querySelectorAll('.deleted-file');

        const hasChanges = addedFiles.length > 0 || deletedFiles.length > 0;
        this.dispatchEvent(new CustomEvent('adjuntos-component-fileChange', {
            detail: hasChanges,
            bubbles: true,
            composed: false,
        }));
    }
    //#region GET VALUE ADDED/DELETED
    async getValueAdded() {
        const addedFiles = this.filePreviewContainer.querySelectorAll('.added-file');
        const mapAddedFiles = new Map();

        // Función auxiliar para convertir a base64
        const fileToBase64 = (file) => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result.split(',')[1]); // Solo el base64, sin el encabezado data:
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        };

        for (const fileDiv of addedFiles) {
            const file = fileDiv.fileData;
            if (!file) continue;
            const base64 = await fileToBase64(file);
            mapAddedFiles.set(file.name, {
                nombre: file.name,
                longitud: file.size,
                tipo: file.type,
                base64: base64,
            });
        }

        return mapAddedFiles;
    }
    //#region GET VALUE DELETED
    async getValueDeleted() {
        const deletedFiles = this.filePreviewContainer.querySelectorAll('.deleted-file');
        const arrayDeletedFiles = [];
        for (const fileDiv of deletedFiles) {
            const file = fileDiv.fileData;
            if (!file) continue;

            arrayDeletedFiles.push(file.ID);
        }
        return arrayDeletedFiles;
    }
    //#region RESET ADJUNTOS DATA
    resetAdjuntosData(clave) {

        // Vaciar el input de archivo y el contenedor de vista previa
        this.fileInput.value = null;
        this.filePreviewContainer.style.display = "none";
        // Ocultar mensaje de archivo seleccionado

        this.loadAdjuntosData(clave);
    }
    //#region GET ADJUNTOS DATA
    getAdjuntosData() {
        // Devuelve una copia de dataAdjuntos para evitar modificaciones externas
        return new Map(this.dataAdjuntos);
    }
    //#region EXECUTE ADJUNTOS
    async executeAdjuntos(claveIncumplimiento) {
        try {
            const adjuntosDataAdded = await this.getValueAdded();
            const adjuntosDataDeleted = await this.getValueDeleted();

            if (adjuntosDataAdded.size === 0 && adjuntosDataDeleted.length === 0) {
                return true;
            }
            // Primero eliminar, luego guardar
            let deleteOk = true;
            if (adjuntosDataDeleted.length > 0) {
                const deleteResp = await this.dataManager.deleteAdjuntos(adjuntosDataDeleted);
                deleteOk = deleteResp && deleteResp.code === 200;
            }

            let saveOk = true;
            if (adjuntosDataAdded.size > 0) {
                const saveResp = await this.dataManager.saveAdjuntos(claveIncumplimiento, adjuntosDataAdded);
                saveOk = saveResp && saveResp.code === 200;

                this.insertedAttachments = saveResp.data.data ? saveResp.data.data : [];
            }

            if (saveOk && adjuntosDataAdded.size > 0) {
                this.dispatchEvent(new CustomEvent('adjuntos-component-uploaded', {
                    detail: true,
                    bubbles: true,
                    composed: false,
                }));
            }

            // Actualiza el Map local si todo fue bien
            if (saveOk && deleteOk) {
                return true;
            }

            // Mensaje de error si algo falla
            return false;
        } catch (error) {
            return false;
        }
    }
    //#region  UPDATE ADJUNTOS MAP VALUES
    async updateAdjuntosMapValues(clave) {
        const claveInt = parseInt(clave); // Asegurar que la clave sea numérica
        const addedFiles = this.filePreviewContainer.querySelectorAll('.added-file');
        const deletedFiles = this.filePreviewContainer.querySelectorAll('.deleted-file');

        // Obtener la lista actual o inicializarla vacía
        const adjuntosActuales = this.dataAdjuntos.has(claveInt) ?
            this.dataAdjuntos.get(claveInt).filter(adj =>
                ![...deletedFiles].some(del => del.fileData && del.fileData.ID === adj.ID)
            ) : [];

        // Agregar nuevos archivos
        for (const fileDiv of addedFiles) {
            const file = fileDiv.fileData;

            let ID = null;

            const match = this.insertedAttachments.find(
                att => file.name === att.ADJUNTO_NOMBRE && file.type === att.ADJUNTO_TIPO
            );

            if (match) {
                ID = match.ID;
            }

            if (file) {
                const newFileData = {
                    ID: ID, // Usa nombre como ID temporal
                    ADJUNTO_NOMBRE: file.name,
                    ADJUNTO_SIZE: file.size,
                    ADJUNTO_TYPE: file.type,
                    ID_ALEGACION: claveInt
                };
                adjuntosActuales.push(newFileData);
            }
        }

        // Actualizar el Map
        this.dataAdjuntos.set(claveInt, adjuntosActuales);

        await sleep(1000);

        // Recargar visualmente
        this.loadAdjuntosData(claveInt);
    }


    initTippyInfoAdjunto() {

        // infoAdjunto
        const infoAdjunto = this.shadowRoot.querySelectorAll('.infoAdjunto');
        [...infoAdjunto].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Para adjuntar archivos, haga clic en el área del componente o arrastre los archivos sobre ella. El tamaño máximo permitido por archivo es de 5 MB y se pueden adjuntar hasta 4 archivos por alegación.',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });

    }

    // #endregion
}

customElements.define("adjuntos-component", AdjuntosComponent);