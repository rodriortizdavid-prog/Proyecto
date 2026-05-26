export const mainTemplate = `
   <fieldset id="drop-area">
      <legend>
         Adjuntos  
         <i class="fa fa-info-circle infoAdjunto" aria-hidden="true"></i>
      </legend>
      <div class="file-uploader">
         <div id="filePreview" class="file-preview-container" style="display: none;"></div>
      </div>
      <input 
         type="file" 
         id="fileInput" 
         class="d-none" 
         multiple 
         accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.zip" 
      />
   </fieldset>
`;

export const defaultStyle = `
   <style>
      /* Estilo para los módulos y contenedores */
      fieldset {
         border: 0.125rem solid rgb(166, 21, 227) !important;
         border-radius: 0.5rem;
         height: 100%;
         overflow: visible !important;
      }

      legend {
         width: auto;
         float: none !important;
         margin-bottom: 0rem !important;
         margin-left: 0.625rem;
         font-size: 1.0625rem;
         color: rgb(166, 21, 227);
      }

      :host {
         display: flex;
         flex-direction: column;
         height: 100%;
      }

      #drop-area {
         display: flex;
         flex-direction: column;
         height: 100%;
         cursor: pointer !important;
         overflow: hidden;
         background-color: rgb(250, 234, 255);
      }

      #drop-area.upload-disabled {
      background-color: white !important;
         cursor: default !important;
      }

      .file-uploader {
         border-radius: 0.5rem;
         width: 100%;
         height: 100%;
         padding-bottom: 0.5rem !important;
         padding-inline: 0.5rem !important;
         font-family: Arial, sans-serif;
         position: relative;
         display: flex;
         flex-direction: column;
         overflow: hidden;
         background-color: rgb(250, 234, 255) !important;
      }

      .file-uploader.upload-disabled {
         background-color: white !important;
         cursor: default !important;
      }

      .file-preview-container {
         margin-top: 0.1875rem;
         background-color: rgb(250, 234, 255);
         border-radius: 0.375rem;
         display: flex;
         flex-direction: column;
         gap: 0.625rem;
         flex: 1;
         overflow-y: auto !important;
         overflow-x: hidden;
         min-height: 0;
         max-height: 100%;
      }

      .file-preview-container.upload-disabled {
         background-color: white !important;
         cursor: default !important;
      }

      #infTipoArchivo {
         color: red;
      }

      .btn-upload,
      .upload-label {
         font-size: 0.75rem !important;
      }

      #drop-area.admin-disabled {
         cursor: default !important;
      }

      #drop-area.upload-disabled {
         display: flex !important;
         flex-direction: column !important;
         height: 100% !important;
         cursor: default !important;
         overflow: hidden !important;
         background: transparent !important;
      }

      #infoBox,
      #filePreview {
         cursor: default;
      }

      .cursor-pointer {
         cursor: pointer !important;
      }

      .file-uploader.highlight {
         border: 0.125rem dashed #a615e3;
         background-color: #fdf0ff;
         transition: background-color 0.2s ease;
      }

      .upload-box {
         display: flex;
         align-items: center;
         gap: 0.5rem;
      }

      .upload-box input[type="file"] {
         display: none;
      }

      .upload-box p {
         font-weight: bold;
      }

      .btn-upload {
         background-color: #666;
         color: white;
         padding: 0.3125rem 0.625rem;
         border: none;
         border-radius: 0.25rem;
         cursor: pointer;
      }

      .upload-label {
         flex-grow: 1;
         color: #555;
         font-size: 0.875rem;
      }

      .file-preview {
         min-width: 0;
         max-width: 100%;
         background-color: #fff;
         padding: 0.5rem;
         border: 0.0625rem solid rgba(107, 106, 106, 0.51);
         border-radius: 0.375rem;
         display: flex;
         flex-direction: row;
         justify-content: space-between;
         align-items: center;
         font-size: 0.75rem;
         box-shadow: 0 0.0625rem 0.1875rem rgba(0, 0, 0, 0.1);
         flex-shrink: 0;
         cursor: default !important;
         background-color: white !important;
      }

      .file-null {
         cursor: pointer !important;
      }
      
      .file-preview.upload-disabled {
         background-color: white !important;
         cursor: default !important;
      }

      .file-preview-container.upload-disabled {
         background-color: white !important;
         cursor: default !important;
      }

      .file-info {
         font-size: 0.75rem;
         margin-bottom: 0.3125rem;
         text-align: center;
         word-break: break-word;
      }

      .download-icon,
      .file-preview .download-icon {
         width: 1.5rem;
         height: 1.5rem;
         background-color: #a615e3;
         color: white;
         border-radius: 0.25rem;
         display: flex;
         justify-content: center;
         align-items: center;
         font-weight: bold;
         cursor: pointer;
      }

      .dropzone {
         margin-top: 0.5rem;
         font-size: 0.8125rem;
         color: #888;
         text-align: center;
      }

      .message-info {
         color: red;
         font-size: 0.75rem;
         margin-top: 0.3125rem;
      }

      .file-preview .actions {
         display: flex;
         gap: 0.5rem;
         margin-top: 0.3125rem;
      }

      .file-preview .download-icon,
      .file-preview .delete-icon,
      .file-preview .cancel-icon {
         width: 1.875rem;
         height: 1.875rem;
         font-size: 1.125rem;
         border-radius: 0.25rem;
         display: flex;
         justify-content: center;
         align-items: center;
         cursor: pointer;
      }

      .delete-icon {
         background-color: #666;
         color: white;
      }

      .delete-icon.marked {
         background-color: #a615e3;
      }

      .cancel-icon {
         background-color: transparent;
         border: 0.125rem solid #ccc;
         color: #ccc;
         font-weight: bold;
      }

      .file-status {
         color: red;
         font-size: 0.6875rem;
         margin-top: 0.25rem;
         text-align: center;
      }
   </style>
`;