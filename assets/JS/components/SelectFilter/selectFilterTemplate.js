export const mainTemplate = `
<div class="select-container">
  <input type="text" class="select-input" readonly />
  <span class="select-arrow">
    <svg viewBox="0 0 24 24" width="16" height="16">
      <path d="M7 10l5 5 5-5z" fill="currentColor"/>
    </svg>
  </span>

  <div class="dropdown">
    <div class="search-container">
      <slot name="selectSearchComponent"></slot>
    </div>
    <ul class="options-list"></ul>
  </div>
</div>
`;

export const defaultStyles = `
<style>
  :host {
    display: block;
    position: relative;
    width: 100%;
    min-width: 180px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  }

  :host(.td-SinEstilo) .select-input {
    box-shadow: none;
    padding: 0;
    border: none;
    background: transparent !important;
    appearance: none; /* Oculta los estilos nativos del sistema */
    pointer-events: none; /* Desactiva la interacción */    
    font-size: inherit;
  }

  :host(.td-SinEstilo) .select-arrow {
    display: none;
  }

  .select-container {
    position: relative;
    width: 100%;
  }

    .select-input {
        width: 100%;
        padding: 0.75rem 2.5rem 0.75rem 1rem;
        border: 0.125rem solid #e2e8f0;
        background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
        cursor: pointer;
        box-sizing: border-box;
        outline: none;
        border-radius: 0.4375rem;
        font-size: 0.9375rem;
        font-weight: 500;
        color: #334155;
        transition: border-color 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease;
        height: 1.9125rem;
    }

    .select-input:focus,
    .select-input.open {
        border-color: #86b7fe;
        box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
        background: #fff;
    }
        
  .select-arrow {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%) rotate(0deg);
    pointer-events: none;
    transition: transform 0.3s ease;
    color: rgb(222, 206, 232, 1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .select-arrow.open {
    transform: translateY(-50%) rotate(180deg);
  }

  .dropdown {
    position: fixed;
    background: white;
    border: 1px solid #e5e7eb;
    display: none;
    z-index: 9999;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
                0 10px 10px -5px rgba(0, 0, 0, 0.04);
    border-radius: 12px;
    overflow: hidden;
    max-height: 300px;
  }

  .dropdown.show {
    display: block;
  }

  .search-container {
    background: #f3e8ff;
    border-bottom: 1px solid #e5e7eb;
  }

  .options-list {
    margin: 0;
    padding: 0;
    list-style: none;
    max-height: 220px;
    overflow-y: auto;
  }

  .options-list li {
    padding: 12px 16px;
    cursor: pointer;
    position: relative;
    background: white;
    transition: background 0.15s ease;
  }

  /* HOVER VISUAL NORMAL */
  .options-list li:hover {
    background: rgb(222, 206, 232, 1);
    color: black;
  }

  /* 🔥 ESTADO DE TECLADO → desactiva el hover */
  .options-list.keyboard-mode li:hover {
    background: white !important;
    color: inherit !important;
  }

  /* HIGHLIGHT REAL (teclado o mouse) */
  .options-list li.highlighted {
    background: rgb(222, 206, 232, 1);
    color: black;
  }

  .selectedOption {
    background: #A615E3 !important;
    color: white !important;
  }

  .hint {
    color: black !important;
  }

  .options-list li .hint {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 12px;
    color: rgba(255,255,255,0.8);
    pointer-events: none;
    font-style: italic;
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  .options-list li:hover .hint,
  .options-list li.highlighted .hint {
    opacity: 1;
  }

  .no-options {
    padding: 12px;
    text-align: center;
    color: #888;
  }

</style>
`;