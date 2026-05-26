
export const mainTemplate = `
  <div class="upload-div">
    <div class="upload-widget">
        <p class="update-time">Última carga de Gadget: <span id="lastUpdate"></span></p>

        <button class="btn-upload-data" disabled>Carga Dato
        <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
        </button>

        <div class="file-area" id="fileArea">
            <span class="plus-icon">+</span>
            <span class="file-area-text">Arrastra tu archivo Excel aquí o haz clic para seleccionar</span>
            <input type="file" id="fileInput" accept=".xls,.xlsx"/>
        </div>

        <div class="file-info" id="fileInfo">
            <span class="file-icon" id="fileIcon"></span>
            <div class="file-details">
                <div id="fileName"></div>
                <div id="fileSize"></div>
            </div>
            <button class="btn-cancel" id="cancelBtn" title="Cancelar">✕</button>
        </div>
    </div>
  </div>
`;

export const componentStyle = `
 <style>
    .upload-div {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
      margin: 0;
    }

    .upload-widget {
      border-radius: 16px;
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
      padding: 32px;
      width: 1200px;
      max-width: 90%;
      text-align: center;
    }

    .update-time {
      font-size: 1rem;
      color: #666;
      margin-bottom: 24px;
      font-weight: bold;
    }

    .btn-upload-data {
      display: block;
      width: 100%;
      padding: 16px;
      margin-bottom: 28px;
      color: white;
      background: rgb(188, 93, 247);
      text-transform: uppercase;
      font-size: 1.1rem;
      letter-spacing: 1px;
      font-weight: bold;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      transition: background 0.3s ease;
    }
    
    .btn-upload-data:hover {
      background: rgb(138, 69, 181);
    }

    .btn-upload-data:disabled {
      background: #ccc;
      cursor: not-allowed;
    }

    .file-area {
      position: relative;
      border: 2px dashed #ccc;
      border-radius: 14px;
      padding: 60px 20px;
      cursor: pointer;
      transition: border-color 0.3s ease, color 0.3s ease, background-color 0.3s ease;
      color: #999;
      font-size: 1.05rem;
    }
    .file-area:hover {
      border-color: rgb(188, 93, 247);
      color: rgb(188, 93, 247);
    }
    .file-area.drag-over {
      border-color: rgb(188, 93, 247);
      background-color: rgba(188, 93, 247, 0.1);
      color: rgb(188, 93, 247);
    }
    .file-area.drag-over .plus-icon {
      transform: scale(1.2);
      transition: transform 0.3s ease;
    }
    .file-area.drag-over .file-area-text {
      font-weight: bold;
    }
    .file-area input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
      pointer-events: none;
    }
    .file-area .plus-icon {
      font-size: 3.5rem;
      margin-bottom: 10px;
      display: block;
    }

    .file-info {
      margin-top: 24px;
      display: none;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      background: #fafafa;
    }
    
    .file-info.active {
      display: flex;
    }
    
    .file-icon {
      font-size: 4rem;
      flex-shrink: 0;
    }
    
    .file-details {
      text-align: left;
      font-size: 1rem;
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex-grow: 1;
      margin-left: 16px;
    }
    
    .file-details div {
      word-break: break-all;
    }
    
    .btn-cancel {
      background: transparent;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #999;
      transition: color 0.2s;
    }
    
    .btn-cancel:hover {
      color: #333;
    }
 </style>
`;