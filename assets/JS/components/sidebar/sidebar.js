import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './sidebarTemplate.js?v=20260220_1';
import '../Sugerencia/sugerencia.js';   
   
class MySidebar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.selectedItem = null;

    this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle2}
        ${componentTemplate.componentTemplate}
        ${componentTemplate.componentStyle}
    `;  

    if(this.userProjectValue && parseInt(this.userProjectValue) !== 1) {
      this.shadowRoot.querySelector('sugerencia-component').remove();
    }
  }

  // Getters para elementos del DOM
  get navToggleOpen() {
    return this.shadowRoot.getElementById('nav-toggleOpen');
  }

  get navToggleClose() {
    return this.shadowRoot.getElementById('nav-toggleClose');
  }

  get navbar() {
    return this.shadowRoot.getElementById('navbar');
  }

  get bodyPadding() {
    return this.shadowRoot.getElementById('bodySB');
  }

  get navbarElement() {
    return this.shadowRoot.querySelector('.l-navbar');
  }

  get linkColor() {
    return this.shadowRoot.querySelectorAll('.nav__link');
  }

  get collapseBlocks() {
    return this.shadowRoot.querySelectorAll('.nav__link.collapse');
  }

  get allLinks() {
    return this.shadowRoot.querySelectorAll('nav a');
  }

  get tituloFormPage() {
    return this.shadowRoot.querySelector('.tituloFormPage');
  }

  get userProject() {
    return this.shadowRoot.getElementById('userProject');
  }

  get userProjectValue() {
      return this.dataset.userProjectValue || null;
  }
  
  get userProjectDesc() {
      return this.dataset.userProjectDesc || null;
  }

  get SugerenciaSlot() {
      return this.shadowRoot.querySelector('slot[name="SugerenciaSlot"]').assignedElements()[0];
  }


connectedCallback() {
  setTimeout(() => {
    this.generateDynamicMenu();
    this.initializeMenu();
    this.loadUserInfo();
  }, 0);
}

//#region GENERATE DYNAMIC MENU
generateDynamicMenu() {
  const menuContainer = this.shadowRoot.getElementById('menuContainer');
  const menuData = JSON.parse(localStorage.getItem('menuStructure'));

  if (!menuData || !Array.isArray(menuData)) {
    console.warn("No hay menú disponible en localStorage o formato inválido.");
    return;
  }

  // Limpiar contenedor antes de generar
  menuContainer.innerHTML = '';

  // Separar los menús
  const simpleMenus = menuData.filter(m => m.TipoMenu === 'Simple');
  const compoundMenus = menuData
  .filter(m => m.TipoMenu === 'Compuesto')
  .sort((a, b) => a.MenuOrden - b.MenuOrden); // orden normal
  

  let homeMenu;
  let logOutMenu;

  simpleMenus.find(m => {
    const accion = m.Submenus?.[0]?.Accion || '';
    if (accion.endsWith('()')) {
      // Extraer solo el nombre de la función sin paréntesis
      const functionName = accion.replace('()', '');
      // Verificar tanto con mayúsculas como minúsculas
      if (typeof this[functionName] === 'function') {
        logOutMenu = m;
      }
    } else {
      homeMenu = m;
    }
  });
 
  // Renderizar primero el Home (si existe)
if (homeMenu) {
  const submenu = homeMenu.Submenus[0];
  
  // Crear div contenedor con la clase nav__link
  const navLinkDiv = document.createElement('div');
  navLinkDiv.classList.add('nav__link');
  navLinkDiv.setAttribute('withSubmenu', 'false');
  
  // Crear el enlace dentro del div
  const a = document.createElement('a');
  a.classList.add('nav__logo', 'homeLink');
  a.id = homeMenu.MenuNombre.toLowerCase().replace(/\s+/g, '_');
  a.setAttribute('pageUrl', submenu.Accion);
  a.setAttribute('type', homeMenu.TipoMenu);
  a.href = `../vistas/${submenu.Accion}`;
  a.innerHTML = `
    <div class="menu-header">
      <span>
        <i class="${homeMenu.MenuIcono} nav__icon"></i>
        <p data-title="${submenu.Titulo}" class="pLink">${homeMenu.MenuNombre}</p>
      </span>
    </div>
  `;
  
  // Hacer que el div también sea clicable y redirija
  // para que el handler setActiveLink se ejecute y se vea el efecto visual
  navLinkDiv.addEventListener('click', (e) => {
    // Si el click fue directamente sobre el <a> dejamos que el flujo normal lo maneje
    const clickedAnchor = e.target.closest('a');
    if (clickedAnchor === a) return;

    // Evitar navegación inmediata y propagar un click al <a>
    e.preventDefault();
    e.stopPropagation();

    // Disparamos un click sintetico sobre el <a> para activar setActiveLink
    a.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });

  // Añadir el enlace al div contenedor
  navLinkDiv.appendChild(a);
  // Añadir el div contenedor al menú
  menuContainer.appendChild(navLinkDiv);
}

  // Renderizar los menús compuestos
  compoundMenus.forEach(menu => {
    const navLink = document.createElement('div');
    navLink.classList.add('nav__link', 'collapse');
    navLink.setAttribute('withSubmenu', true);

    const header = document.createElement('div');
    header.classList.add('menu-header');
    header.innerHTML = `
      <span>
        <i class="${menu.MenuIcono} nav__icon"></i>
        <p class="pLink">${menu.MenuNombre}</p>
      </span>
      <span><i class="fas fa-chevron-down collapse__link"></i></span>
    `;
    navLink.appendChild(header);

    const ul = document.createElement('ul');
    ul.classList.add('ulLinks', 'collapse__menu');

    menu.Submenus.forEach(sub => {
      if (!sub.Titulo || !sub.Accion) return;
      const a = document.createElement('a');
      a.href = `../vistas/${sub.Accion}`;
      a.classList.add('collapse__sublink', 'aLinks');
      a.id = `${menu.MenuNombre.toLowerCase().replace(/\s+/g, '_')}/${sub.Titulo.toLowerCase().replace(/\s+/g, '_')}`;
      a.textContent = sub.Titulo;
      a.setAttribute('pageUrl', sub.Accion);
      a.setAttribute('data-title', sub.Titulo);
      a.setAttribute('type', menu.TipoMenu);
      
      // Agregar data-menu-type para mejor identificación
      a.setAttribute('data-menu-type', 'compound-submenu');
      
      ul.appendChild(a);
    });

    navLink.appendChild(ul);
    menuContainer.appendChild(navLink);
  });

  // Finalmente, renderizar el Log Out (si existe)
  if (logOutMenu) {
  const submenu = logOutMenu.Submenus[0];
  
  // Crear div contenedor con la clase nav__link
  const navLinkDiv = document.createElement('div');
  navLinkDiv.classList.add('nav__link', 'collapse');
  navLinkDiv.setAttribute('withSubmenu', 'false');
  navLinkDiv.id = 'logOutLink';
  
  // Crear el enlace dentro del div
  const a = document.createElement('a');
  a.classList.add('nav__logo', 'homeLink');
  a.id = logOutMenu.MenuNombre.toLowerCase().replace(/\s+/g, '_');
  a.href = '#';
  a.onclick = (e) => {
    e.stopPropagation(); // Evitar duplicación
    this.logout();
  };
  a.innerHTML = `
    <div class="menu-header">
      <span>
        <i class="${logOutMenu.MenuIcono} nav__icon"></i>
        <p class="pLink">${logOutMenu.MenuNombre}</p>
      </span>
    </div>
  `;
  
  // Hacer que el div también sea clicable
  navLinkDiv.addEventListener('click', () => {
    this.logout();
  });
  
  // Añadir el enlace al div contenedor
  navLinkDiv.appendChild(a);
  // Añadir el div contenedor al menú
  menuContainer.appendChild(navLinkDiv);
}
}

  //#region CARGA INFO USUARIO
loadUserInfo() {
    const userName = this.shadowRoot.getElementById('userName');
    const userRole = this.shadowRoot.getElementById('userRole');
    
    // Obtener datos de los atributos del elemento
    const userNameData = this.getAttribute('data-user-name') || 'Usuario';
    const userRoleData = this.getAttribute('data-user-role') || 'Rol';
    
    if (userName) userName.textContent = userNameData;
    if (userRole) userRole.textContent = userRoleData;
    if (this.userProject) this.userProject.textContent = this.userProjectDesc;
}

  closeMenu() {
    if (this.navbar) this.navbar.classList.remove('expander');
    if (this.bodyPadding) this.bodyPadding.classList.remove('body-pd');
    if (this.navbarElement) this.navbarElement.classList.remove('expander');
    if (this.navToggleOpen) this.navToggleOpen.style.display = 'inline-block';
    if (this.navToggleClose) this.navToggleClose.style.display = 'none';
  }

 //#region MENU INITIALIZATION
  initializeMenu() {
    /*===== EXPANDER MENU  =====*/
    // Función reutilizable para cerrar el menú

    const closeMenuAction = () => {
      this.navbar.classList.remove('expander');
      if (this.bodyPadding) this.bodyPadding.classList.remove('body-pd');
    };
    // Función para desplazar el menú al elemento activo
    const scrollToActiveElement = () => {
      setTimeout(() => {
        const activeElement = this.shadowRoot.querySelector('.nav__link.active') || 
                            this.shadowRoot.querySelector('a.active');
        
        if (activeElement) {
          activeElement.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }, 100); // Pequeño retraso para asegurar que el menú esté expandido
    };
    // Función para controlar la apertura del menú lateral [MENU GENERAL]
    const showMenu = () => {
      if (this.navToggleOpen && this.navbar) {
        this.navToggleOpen.addEventListener('click', () => {
          this.navbar.classList.add('expander');
          if (this.bodyPadding) this.bodyPadding.classList.add('body-pd');
          // Desplazar al elemento activo
          scrollToActiveElement();

        });
      }
    };

    // Función para controlar el cierre del menú lateral [MENU GENERAL]
    const hideMenu = () => {
      if (this.navToggleClose && this.navbar) {
        this.navToggleClose.addEventListener('click', closeMenuAction);
      }
    };

    // Función para cerrar menú al hacer clic fuera del mismo [MENU GENERAL]
    const handleClickOutside = (event) => {
      if (this.navbar && this.navbar.classList.contains('expander')) {
        const isClickInsideSidebar = this.shadowRoot.contains(event.target) ||  this.contains(event.target);
        
        if (!isClickInsideSidebar) {
          closeMenuAction(); // Llamar la misma función
          
          // Cambiar los iconos de hamburguesa
          if (this.navToggleOpen && this.navToggleClose && this.navbarElement) {
            this.navbarElement.classList.remove('expander');
            this.navToggleOpen.style.display = 'inline-block';
            this.navToggleClose.style.display = 'none';
          }
        }
      }
    };

    document.addEventListener('click', handleClickOutside);

    // Ejecutar las funciones
    showMenu();
    hideMenu();

    /*===== CAMBIAR ICONO HAMBURGUESA POR X Y VICEVERSA =====*/
    if (this.navToggleOpen && this.navToggleClose && this.navbarElement) {
      this.navToggleOpen.addEventListener('click', () => {
        this.navbarElement.classList.add('expander');
        this.navToggleOpen.style.display = 'none';
        this.navToggleClose.style.display = 'inline-block';
      });

      this.navToggleClose.addEventListener('click', () => {
        this.navbarElement.classList.remove('expander');
        this.navToggleOpen.style.display = 'inline-block';
        this.navToggleClose.style.display = 'none';
      });
    }

    
    //#region ACTIVE LINK
    /*===== LINK ACTIVE =====*/
    // Función para manejar el estado activo de los enlaces del menú lateral [MENUS COLAPSABLES]
    const colorLink = (event) => {
      // Usar arrow function para mantener el contexto de 'this' (MySidebar)
      this.linkColor.forEach(l => {
        // Verificar si este nav__link contiene un enlace con clase active
        const hasActiveSublink = l.querySelector('a.active');
        const withSubmenu = event.currentTarget.getAttribute('withSubmenu');
        // Solo quitamos la clase 'active' si no tiene subenlaces activos Y no es activo por sí mismo
        if (l !== event.currentTarget && !hasActiveSublink && withSubmenu === "false") {
          l.classList.remove('active');
        }
      });
      event.currentTarget.classList.add('active');
    };
    
    //#region FOCUSOUT
    // Función para manejar el focusout de los enlaces del menú lateral [MENUS GENERALES]
    const handleFocusOut = (event) => {
      // Verificar si este nav__link no contiene un enlace con clase active
      const hasActiveSublink = event.currentTarget.querySelector('a.active');
      const withSubmenu = event.currentTarget.getAttribute('withSubmenu');
      // Solo quitamos la clase 'active' si no tiene subenlaces activos Y no es activo por sí mismo
      if (!hasActiveSublink && withSubmenu === "true") {
        event.currentTarget.classList.remove('active');
      }
    };
    
    // Agregar evento de click a cada enlace del menú
    this.linkColor.forEach(l => l.addEventListener('click', colorLink));
    
    // Agregar evento de focusout a cada enlace del menú (usando mouseleave como alternativa)
    this.linkColor.forEach(l => {
      // Hacer los elementos focusables
      l.setAttribute('tabindex', '0');
      l.addEventListener('focusout', handleFocusOut);
      // Alternativa con mouseleave para mejor experiencia de usuario
      l.addEventListener('mouseleave', handleFocusOut);
    });
    
    
    /*===== COLLAPSE MENU =====*/
    this.collapseBlocks.forEach(block => {
      block.addEventListener('click', function (e) {
        if (e.target.classList.contains('collapse__sublink')) return;
        
        const collapseMenu = block.querySelector('.collapse__menu');
        if (collapseMenu) {
          // Verificar si el menú ya está abierto          
          collapseMenu.classList.toggle('showCollapse');
          // Si no estaba abierto y ahora se está abriendo
        
        } else {
          e.target.closest(".nav__link").classList.add('active');
        }
        
        const collapseLinkIcon = block.querySelector('.collapse__link');
        if (collapseLinkIcon) {
          collapseLinkIcon.classList.toggle('rotate');
        }
      });
    });
        
    //#region ACTIVE LINK EN LOCALSTORAGE
    /*===== GUARDAR ENLACE ACTIVO EN LOCALSTORAGE =====*/  
    const setActiveLink = (e) => {
      // Prevenir la navegación inmediata para mostrar el efecto visual
      e.preventDefault();
      const clickedLink = e.currentTarget;
      const closestAnchor = clickedLink.closest('a');
      const navLink = clickedLink.closest('.nav__link');
    
      if(clickedLink.closest('.nav__link').classList.contains('collapse')) {
        this.linkColor.forEach(l => {
          l.classList.remove('active');
        });
      }
    
      this.shadowRoot.querySelectorAll('a').forEach(element => {
        element.classList.remove('active');
        element.classList.remove('clicked');
        element.classList.remove('clickedCompound');
      });
    
      // Eliminar clase navLinkUnique de todos los objetos
      this.shadowRoot.querySelectorAll('.navLinkUnique').forEach(element => {
        element.classList.remove('navLinkUnique');
      });
    
      // Verificar si es un submenu de menú compuesto
      const isCompoundSubmenu = clickedLink.classList.contains('collapse__sublink') || 
                               clickedLink.closest('.collapse__menu');
      
      // Verificar si es un menú principal compuesto
      const isCompoundMain = clickedLink.getAttribute('type') === 'Compuesto';
    
      if(isCompoundSubmenu || isCompoundMain) {
        clickedLink.classList.add('clickedCompound');
        clickedLink.classList.add('active');
        navLink.classList.add('active');
      } else {
        navLink.classList.add('clicked');
      }
    
      // Guardar en localStorage
      const linkId = clickedLink.getAttribute('id') || clickedLink.closest("a").getAttribute('id');
      localStorage.setItem('activeLink', linkId);
      
      const targetUrl = closestAnchor ? closestAnchor.href : null;
      // Si es un enlace de navegación (no logout), redirigir después del efecto visual
      if (targetUrl && targetUrl !== '#' && !targetUrl.includes('javascript:')) {
        setTimeout(() => {
          window.location.href = targetUrl;
        }, 150);
      }
    };
        
    this.allLinks.forEach(link => link.addEventListener('click', setActiveLink));
    // Al cargar la página, verifica si hay un enlace activo guardado en localStorage
    this.loadActiveLink();
  }

  //#region CARGA ENLACE ACTIVO
   loadActiveLink() {
    // 1. Obtener información de la página actual
    const pageName = window.location.pathname.split('/').pop();
    const pageNameWithoutFormat = pageName.replace('.php', '');
    
    // 2. Verificar si el enlace activo en localStorage coincide con la página actual
    const storedActiveLink = localStorage.getItem('activeLink');
    const activeLinkIdWithoutFormat = storedActiveLink ? (storedActiveLink.includes('/') ? storedActiveLink.split('/').pop() : storedActiveLink) : null;

    // 3. Si no hay enlace guardado o no coincide con la página actual, buscar y guardar el enlace correcto
    if (!activeLinkIdWithoutFormat || activeLinkIdWithoutFormat !== pageNameWithoutFormat) {
      const directLink = Array.from(this.shadowRoot.querySelectorAll('a')).find(a => a.getAttribute('pageUrl') === pageName);
      if (directLink) {
        localStorage.setItem('activeLink', directLink.getAttribute('id'));
      }
    }
    
    // 4. Obtener el ID del enlace activo (posiblemente actualizado en el paso anterior)
    const activeLinkId = localStorage.getItem('activeLink');
    if (!activeLinkId) return; // Salir si no hay enlace activo
    
    // 5. Buscar el enlace activo en el DOM
    const activeLink = this.shadowRoot.getElementById(activeLinkId);
    
    // 6. Procesar el enlace activo
    if (activeLink) {
      // Activar el elemento padre nav__link si existe
      const navLink = activeLink.closest('.nav__link');
      if (navLink) navLink.classList.add('active');
      
      // Expandir el menú colapsable si el enlace está dentro de uno
      const parentCollapse = activeLink.closest('.collapse__menu');
      if (parentCollapse) {
        // Mostrar el menú colapsado
        parentCollapse.classList.add('showCollapse');
        
        // Rotar el icono del menú colapsable
        const parentNavLink = parentCollapse.closest('.nav__link.collapse');
        if (parentNavLink) {
          const collapseLinkIcon = parentNavLink.querySelector('.collapse__link');
          if (collapseLinkIcon) collapseLinkIcon.classList.add('rotate');
        }
      } else {
        activeLink.closest('.nav__link').classList.add('navLinkUnique');
      }
      
      // Obtener y establecer el título de la página
      const pageTitle = this.findDataTitle(activeLink);
      if (this.tituloFormPage) this.tituloFormPage.textContent = pageTitle.toUpperCase();
      
      // Añadir la clase active al enlace si está en un submenu
      if (activeLink.closest('ul')) {
        activeLink.classList.add('active');
      }
    } else {
      // 7. Buscar el enlace directamente si no se encontró por ID
      const directLink = this.shadowRoot.querySelector(`a[id="${activeLinkId}"]`);
      if (directLink) {
        directLink.classList.add('active');
        
        // Actualizar el título de la página
        if (this.tituloFormPage) {
          this.tituloFormPage.textContent = this.findDataTitle(directLink).toUpperCase();
        }
      }
    }
  }

    // Añade esta función de utilidad dentro de tu clase MySidebar
  findDataTitle(element) {
    // Caso 1: El elemento mismo tiene el atributo
    if (element.hasAttribute('data-title')) {
      return element.getAttribute('data-title');
    }
    
    // Caso 2: Buscar en elementos <p> descendientes (como en el caso del Home)
    const pWithData = element.querySelector('p[data-title]');
    if (pWithData) {
      return pWithData.getAttribute('data-title');
    }
    
    // Caso 3: El texto del elemento como fallback
    return element.textContent.trim();
  }

  //#region LOGOUT
  logout() {
    
    try {
      // Eliminar el enlace activo del localStorage con verificación
      localStorage.removeItem("activeLink");
      localStorage.removeItem("menuStructure");
      
      // Realizar la petición para cerrar sesión
      fetch("../code/controller/IndexController.php/logOut")
        .then(() => {
          // Verificar nuevamente antes de redirigir
          if (localStorage.getItem("activeLink")) {
            localStorage.clear(); // Forzar limpieza completa si persiste
          }
          window.location.href = "../index.php";
        })
        .catch(err => {
          // Limpiar localStorage incluso con error
          localStorage.clear();
          window.location.href = "../index.php";
        });
    } catch (error) {
      // Intentar limpiar todo y redirigir
      try {
        localStorage.clear();
      } catch (e) {
      }
      window.location.href = "../index.php";
    }
  }


}

customElements.define('my-sidebar', MySidebar);