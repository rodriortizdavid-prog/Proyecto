export const componentTemplate = `
  <div class="containerSB" id="bodySB">
    <div class="NavbarContent">
      <div class="navbar-left">
        <i class="fas fa-bars nav__toggle" id="nav-toggleOpen"></i>
        <i class="fas fa-times nav__toggle" id="nav-toggleClose" style="display:none;"></i>
        <p id="namePageNav">GESTIÓN DEL SERVICIO</p>
        <img id="logoImg" src="../assets/img/iconPage.png" alt="Logo">
      </div>
      
      <div class="navbar-center">
        <h3 class="tituloFormPage">PÁGINA PRINCIPAL</h3>
      </div>
      
      <div class="navbar-right">
        <slot name="SugerenciaSlot">
            <sugerencia-component></sugerencia-component>
        </slot>
        <slot name="ExportDocumentsSlot"></slot>
        <slot name="ExportExcelSlot"></slot>
      </div>
    </div>

    <div class="l-navbar" id="navbar">
      <nav class="nav">
        <div>
          <div class="nav__list" id="menuContainer"></div>
        </div>

        <div class="userInfoSpace">
          <span class="nav__name" id="userName"></span><br>
          <span class="nav__role" id="userRole"></span>
          <span class="nav__project" id="userProject"></span>
        </div>
      </nav>
    </div>
  </div>
`;


export const componentStyle = `
                  <style>
            /*===== GOOGLE FONTS =====*/
            @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap");
            @import url("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css");
            
            /*===== VARIABLES CSS =====*/
            :host {
                --nav-width: 92px;
                --first-color: rgba(255,255,255,0.28);
                --hover-color: rgba(255,255,255,0.55);
                --bg-color: #DECEE8;
                --sub-color: #B6CEFC;
                --white-color: #FFF;
                --black-color: #000;
                --body-font: 'Poppins', sans-serif;
                --normal-font-size: 1rem;
                --small-font-size: .875rem;
                --large-font-size: 1.25rem;
                --z-fixed: 100;
                display: block;
                position: absolute;
                top: 0;
                left: 0;
                width: auto;
                height: auto;
                pointer-events: none;
            }
        
            /*===== BASE =====*/
            .containerSB *,
            .containerSB ::before,
            .containerSB ::after {
                box-sizing: border-box;
            }
            
            /*===== NAV TOGGLE ICONS =====*/
            .nav__toggle {
                font-size: 1.25rem;
                padding: .75rem;
                cursor: pointer;
                width: 40px; /* Ancho fijo para ambos iconos */
                display: inline-flex;
                justify-content: center;
                align-items: center;
            }
        
            #nav-toggleOpen,
            #nav-toggleClose {
                width: 40px; /* Mismo ancho para ambos */
                text-align: center;
                display: inline-flex;
                justify-content: center;
                align-items: center;
            }
        
            .containerSB {
                overflow: visible;
                position: relative;
                margin: 0;
                padding: 0;
                font-family: var(--body-font) !important;
                font-size: var(--normal-font-size) !important;
                transition: .5s;
                width: auto;
                height: auto;
                pointer-events: none;
            }
        
            .ulLinks {
                margin: 0;
                padding: 0;
                list-style: none;
            }
        
            .ulLinks a {
                padding-left: 15%;
                font-size: 80% !important;
            }
        
            .pLink {
                font-size: 109% !important;
                font-weight: 100 !important;
            }
        
            .nav__link p {
                font-size: 5rem;
            }
        
            /*===== ESTILOS PARA aLinks - CORREGIDO =====*/
            .aLinks {
                font-size: var(--small-font-size);
                color: var(--black-color);
                border-radius: 4px;
                text-decoration: none;
                padding: 8px 17px;
                display: block;
                transition: all 0.3s ease;
            }
        
            /* Hover normal (solo cuando NO está activo) */
            .aLinks:hover:not(.active):not(.clickedCompound) {
                background: var(--bg-color) !important;
                color: black !important;
            }
        
            /* Estados activos - MAYOR ESPECIFICIDAD */
            .collapse__menu .aLinks.active,
            .collapse__menu .aLinks.clickedCompound,
            .collapse__menu a[data-menu-type="compound-submenu"].active,
            .ulLinks .aLinks.active,
            .ulLinks .aLinks.clickedCompound,
            .aLinks.active,
            .aLinks.clickedCompound {
                background-color: rgb(158, 95, 180) !important;
                color: var(--white-color) !important;
            }
        
            /* Hover para elementos activos */
            .collapse__menu .aLinks.active:hover,
            .collapse__menu .aLinks.clickedCompound:hover,
            .ulLinks .aLinks.active:hover,
            .ulLinks .aLinks.clickedCompound:hover,
            .aLinks.active:hover,
            .aLinks.clickedCompound:hover {
                background-color: rgba(158, 95, 180, 0.8) !important;
                color: var(--white-color) !important;
            }
        
            #namePageNav{
                font-weight: bold;
            }
        
            #logoImg {
                margin-left: 0rem;
            }
        
            /*===== NAVBAR TIRA =====*/
            .NavbarContent {
                background-color: rgb(158, 95, 180) !important;
                color: white !important;
                padding: 10px 20px;
                display: flex;
                justify-content: space-between;
                align-items: center !important;
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                width: 100%;
                margin: 0;
                height: 3.75rem; /* Altura fija */
                pointer-events: auto;
            }
        
            .navbar-left {
                display: flex;
                align-items: center;
                gap: 1rem;
                flex-shrink: 0;
            }
        
            .navbar-center {
                display: flex;
                align-items: center;
                justify-content: center;
                flex: 1;
                gap: 1rem;
            }
        
            .navbar-right {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                flex-shrink: 0;
            }
        
            .NavbarContent h3 {
                font-size: 1.5rem;
                margin: 0;
                font-weight: bold;
                color: white;
            }
        
            .NavbarContent p {
                margin: 0;
                font-size: 0.875rem;
                font-weight: 500;
            }
        
            .NavbarContent img {
                height: 30px;
                margin: 0;
            }
        
            /* Asegurar que los slots no interfieran */
            slot {
                display: inline-block;
            }
        
            .NavbarContent p,
            .NavbarContent,
            button {
                margin: 0 !important;
            }
        
            /*===== l NAV =====*/
            .l-navbar {
                position: fixed;
                top: 0;
                left: -100%;
                width: var(--nav-width);
                height: 100vh;
                background-color: var(--bg-color);
                color: var(--white-color);
                padding: 0;
                transition: .5s;
                z-index: 999;
                pointer-events: auto;
            }
        
            .l-navbar nav > div:first-child {
                padding-top: 76px;
            }
        
            /*===== NAV =====*/
            .nav {
                height: 100%;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                overflow: hidden;
            }
        
            .nav__list {
                max-height: 75vh;
                overflow-y: auto;
                scrollbar-width: thin;
                scrollbar-color: rgb(158, 95, 180) var(--bg-color);                
                padding-right: 0.7rem; /* Separa la barra de scroll del contenido */
            }
        
            /* Personaliza el scroll del menú lateral */
            .nav__list::-webkit-scrollbar {
                width: 8px;
                background: var(--bg-color);
            }
        
            .nav__list::-webkit-scrollbar-thumb {
                background: var(--bg-color);
                border-radius: 4px;
            }
        
            .nav__list::-webkit-scrollbar-thumb:hover {
                background: var(--bg-color);
            }
        
            .nav__logo {
                color: black;
                font-weight: 600;
                text-decoration: none;
            }
        
            picture {
                padding-top: 3%;
                display: flex;
                align-items: center;
                flex-direction: row;
            }
        
            .nav__img {
                width: 20px;
                height: 20px;
                margin-left: 5px;
            }
        
            /*===== MENÚ PRINCIPAL =====*/
            .nav__link {
                column-gap: .75rem;
                padding: .75rem;
                color: var(--white-color);
                border-radius: .5rem;
                margin-bottom: 1rem;
                transition: .3s;
                cursor: pointer;
            }
        
            .active {
                background-color: var(--first-color) !important;
            }
        
            .active a,
            .active .nav__icon,
            .active .pLink,
            .active .collapse__link {
                color: black !important;
            }
        
            .nav__link:hover {
                background-color: var(--hover-color);
                color: white;
            }
        
            /* Encabezado */
            .menu-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 16px;
                margin-bottom: 10px;
                cursor: pointer;
                color: black;
            }
        
            .menu-header span {
                display: flex;
                align-items: center;
                gap: 5px;
            }
        
            .menu-header p {
                font-size: var(--small-font-size);
                padding: 0;
                margin: 0;
            }
        
            /*===== SUBMENÚS CONTRAÍDOS =====*/
            .collapse__menu {
                max-height: 0;
                overflow: hidden;
                transition: max-height 0.4s ease-in-out, padding 0.4s ease-in-out;
            }
        
            .collapse__sublink {
                display: block;
                width: 100%;
            }
        
            /* Expander menu */
            .expander {
                left: 0 !important;
                padding: 0.5rem 0.5rem 0.5rem 2rem !important;
                width: calc(var(--nav-width) + 13.25rem);
            }
        
            /* Show collapse */
            .showCollapse {
                max-height: 75rem;
                padding: .75rem 0rem;
                transition: max-height 0.4s ease-in-out, padding 0.4s ease-in-out;
            }
        
            /* Rotate icon */
            .rotate {
                transform: rotate(180deg);
            }
        
            /*===== USER INFO =====*/
            .nav__role {
                font-size: 0.9em;
                display: block;
                margin-top: 2px;
            }
        
            /*===== DESCARGAS =====*/
            .divIcons {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 5px;
            }
        
            /* DESCARGAS DOCUMENTOS */
            #buttonDescargaDocuments {
                background-color: transparent;
                color: white;
                border: 0;
                outline: none;
                cursor: pointer;
            }
        
            .disabledDocuments {
                color: #b3b3b3 !important;
                cursor: not-allowed;
            }
        
            /* DESCARGA EXCEL */
            #buttonDescargaExcel {
                background-color: transparent;
                color: white;
                border: 0;
                outline: none;
                cursor: pointer;
            }
        
            .disabledExcel {
                color: #b3b3b3 !important;
                cursor: not-allowed;
            }
        
            .userInfoSpace {
                padding: 1rem;
                color: black;
            }
        
            .homeLink {
                padding: 0 !important;
                margin: 0 !important;
            }
        
            .navLinkUnique {
                background-color: rgb(158, 95, 180) !important;
                color: var(--white-color) !important;   
            }
           
            .navLinkUnique:hover {
                background: var(--hover-color) !important;
                color: black !important;
            }
        
            .activeSimple:hover {
                background-color: rgb(158, 95, 180) !important;
                color: var(--white-color) !important;   
            }
        
            .nav__link.navLinkUnique:hover p,
            .nav__link.navLinkUnique:hover .nav__icon {
                color: black !important;
            }
           
            .navLinkUnique a {
                color: var(--white-color) !important;
            }
        
            .nav__link.navLinkUnique .nav__icon,
            .nav__link.navLinkUnique p {
                color: var(--white-color) !important;
            }
        
            /* HOVER DE INFO USUARIO */
            .userInfoSpace a:hover, .homeLink:hover {
                background: transparent !important;
                background-color: transparent !important;
                background-image: none !important;
            }
        
            /* ICONOS */
            .nav__icon, .collapse__link {
                margin-right: 0.5125rem;
            }
        
            /* Estilos específicos para clickedCompound */
            a.clickedCompound, 
            p.clickedCompound {
                color: var(--white-color) !important;
                background-color: rgb(158, 95, 180) !important;
            }
        
            a.clickedCompound:hover, 
            p.clickedCompound:hover {
                color: var(--white-color) !important;
                background-color: rgba(158, 95, 180, 0.8) !important;
            }
        
            /* Reglas específicas para sobrescribir otros estilos importantes */
            .nav__link.clicked .nav__icon,
            .nav__link.clicked .pLink,
            .nav__link.clicked p,
            .nav__link.clicked a,
            .nav__link.clicked .menu-header,
            .nav__link.clicked .menu-header *,
            .nav__link.clicked .homeLink,
            .nav__link.clicked .nav__logo {
                color: var(--white-color) !important;
            }
            
            /* Asegurar que el fondo también sea correcto */
            .nav__link.clicked {
                background-color: rgb(158, 95, 180) !important;
            }
        </style>
        `;