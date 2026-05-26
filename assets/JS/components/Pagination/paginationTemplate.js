export const mainTemplate = `
            <div class="pagination-container">
                <select id="pageSizeSelect" class="page-size-select" style="display: none;">
                    <option value="10">10</option>
                    <option value="20">20</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="200">200</option>
                    <option value="500">500</option>
                    <option value="1000">1000</option>
                </select>
                <button class="first btn-save">«</button>
                <button class="prev btn-save">‹</button>
                <span id="numeroPaginasSpan"></span>
                <button class="next btn-save">›</button>
                <button class="last btn-save">»</button>
                <span id="numeroFilas"></span>
            </div>
`;

export const defaultStyle = `
    <style>

        .pagination-container {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 0 1rem;
            margin: 0 1rem;
            margin-top: 0.5rem;
            margin-bottom: 0.5rem;
        }

        .page-size-select {
            padding: 0.25rem 0.5rem;
            border: 1px solid #ccc;
            border-radius: 4px;
            cursor: pointer;
        }
        #pageSizeSelect:disabled {
            background-color: #f0f0f0;
            cursor: not-allowed;
        }
            
        :host(.pagination-hidden) {
            display: none;
        }

    </style>
`;