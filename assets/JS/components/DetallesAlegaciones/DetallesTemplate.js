export const mainTemplate = `
    <div class="contenedorDetalles"></div>
`;


export const defaultStyle = `
   <style>


    .contenedorDetalles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(9.375rem, 1fr)); /* 150px convertido a rem */
        width: 100%;
        padding: 0.625rem; /* 10px convertido a rem */
        box-sizing: border-box;
        overflow-y: auto;
        max-height: 15rem; /* Limitar altura del contenedor */
    }

    .contenedorDetallesConsulta {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(15.625rem, 1fr)) !important; /* 250px convertido a rem */
        width: 100%;
        padding: 0.625rem; /* 10px convertido a rem */
        box-sizing: border-box;
        overflow-y: auto;
        gap: 3rem;
        max-height: 15rem; /* Limitar altura del contenedor */
    }

    .campo {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
        padding: 0.125rem; /* 2px convertido a rem */
        min-width: 6.25rem; /* 100px convertido a rem */
        max-width: 100%;
        word-wrap: break-word; /* Evita que el texto se desborde */
    }
    
    .campo .descripcion {
        font-size: 0.625rem; /* 10px convertido a rem */
        color: #555;
    }
    
    .campo .valor {
        font-size: 1rem; /* 16px convertido a rem */
        font-weight: bold;
        color: rgb(166, 21, 227);
    }
    
    @media (max-width: 56.25rem) { /* 900px convertido a rem */
        .contenedorDetalles {
            grid-template-columns: repeat(auto-fit, minmax(8.125rem, 1fr)); /* 130px convertido a rem */
        }
    }
    
    @media (max-width: 37.5rem) { /* 600px convertido a rem */
        .contenedorDetalles {
            grid-template-columns: repeat(auto-fit, minmax(9.375rem, 1fr)); /* 150px convertido a rem */
        }
    }

   </style>
`;

