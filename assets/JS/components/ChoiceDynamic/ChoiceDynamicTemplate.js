export const mainTemplate = `
<div class="choice-dynamic-container">
    <div class="header-section">
        <div class="status-text" id="statusText">
            No se ha seleccionado ningún elemento
        </div>
        <div class="controls-container">
            <button class="clear-all-btn hidden" id="clearAllBtn">
                Limpiar todo
            </button>
            <div class="sort-controls">
                <span class="sort-label">Orden:</span>
                <button class="sort-btn active" id="sortInsertionBtn" data-sort="insertion">
                    Inserción
                </button>
                <button class="sort-btn" id="sortAlphabeticalBtn" data-sort="alphabetical">
                    Alfabético
                </button>
            </div>
        </div>
    </div>
    
    <div class="choices-wrapper">
        <select multiple id="choicesSelect" class="choices-select"></select>
    </div> 
</div>
`;

export const componentStyle = `
<style>
.choice-dynamic-container {
    width: 100%;
    min-height: 80px;
    border: 1px solid #ddd;
    border-radius: 4px;
    padding: 10px;
    background-color: #fff;
    font-family: Arial, sans-serif;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;
    flex-wrap: wrap;
    gap: 10px;
}

.status-text {
    font-size: 14px;
    color: #333;
    margin: 0;
    font-weight: normal;
}

.controls-container {
    display: flex;
    gap: 10px;
    align-items: center;
}

.sort-controls {
    display: flex;
    gap: 5px;
    align-items: center;
}

.sort-label {
    font-size: 12px;
    color: #666;
    margin-right: 8px;
}

.sort-btn {
    padding: 5px 10px;
    border: 1px solid #ccc;
    background: #f5f5f5;
    font-size: 12px;
    border-radius: 3px;
    cursor: pointer;
    color: #333;
}

.sort-btn:hover {
    background-color: #e5e5e5;
}

.sort-btn.active {
    background-color: #007bff;
    color: white;
    border-color: #007bff;
}

.clear-all-btn {
    padding: 5px 12px;
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 3px;
    font-size: 12px;
    cursor: pointer;
}

.clear-all-btn:hover {
    background-color: #c82333;
}

.clear-all-btn.hidden {
    display: none;
}

.choices-wrapper {
    min-height: 3rem;
}

.choices-select {
    display: none;
}

/* Choices.js styling - colores consistentes con el proyecto */
.choices[data-type*="select-multiple"] .choices__inner {
    min-height: 3rem;
    max-height: 10vh;
    border: 1px solid #ccc;
    background-color: #fff;
    border-radius: 0.25rem;
    padding: 0.5rem;
}

.choices__list--multiple {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    height: calc(10vh - 1rem);
    overflow-y: auto;
}

.choices__list--multiple .choices__item {
    background-color: #f8f9fa !important;
    border: 1px solid #dee2e6 !important;
    color: #495057 !important;
    border-radius: 15px !important;
    padding: 4px 8px !important;
    font-size: 12px !important;
    margin: 0 !important;
    display: inline-flex !important;
    align-items: center !important;
    gap: 4px !important;
    height: 45% !important;
}

.choices__list--multiple .choices__item[data-type="Persona"] {
    background-color: #e3f2fd !important;
    border-color: #90caf9 !important;
    color: #1976d2 !important;
}

.choices__list--multiple .choices__item[data-type="Peticion"] {
    background-color: #f3e5f5 !important;
    border-color: #ce93d8 !important;
    color: #7b1fa2 !important;
}

.choices__list--multiple .choices__item[data-type="Celula"] {
    background-color: #e8f5e9 !important;
    border-color: #a5d6a7 !important;
    color: #2e7d32 !important;
}

.choices__list--multiple .choices__item[data-type="consultaGS-JIRA"] {
    background-color: #fff3e0 !important;
    border-color: #ffb74d !important;
    color: #ef6c00 !important;
}

.choices__list--multiple .choices__item[data-type="consultaGS-GADGET"] {
    background-color: #e8f0fe !important;
    border-color: #4f83ff !important;
    color: #0b3d91 !important;
}

.choices__list--multiple .choices__item[data-type="consultaGS-OTROS"] {
    background-color: #f3e8ff !important;
    border-color: #a855f7 !important;
    color: #6b21a8 !important;
}
    
.choices__button {
    background: transparent !important;
    border: none !important;
    color: #999 !important;
    font-size: 16px !important;
    font-weight: bold !important;
    width: 16px !important;
    height: 16px !important;
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;
    margin-left: 4px !important;
    cursor: pointer !important;
    line-height: 1 !important;
}

.choices__button:hover {
    color: #dc3545 !important;
}

/* Hide input and dropdown */
.choices__input {
    display: none !important;
}

.choices__list--dropdown {
    display: none !important;
}

.choices[data-type*="select-multiple"]:after {
    display: none !important;
}

/* Responsive */
@media (max-width: 768px) {
    .header-section {
        flex-direction: column;
        align-items: stretch;
    }
    
    .controls-container {
        justify-content: center;
    }
}
</style>
`;