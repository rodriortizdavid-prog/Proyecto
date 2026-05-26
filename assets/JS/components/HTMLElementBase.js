import { log } from '../components/Logger.js?v=20260220_1';

export class HTMLElementBase extends HTMLElement {

    // #region Getters and setters for attributes:

    get visible() {
        return this.getAttribute("visible");
    }

    get emit() {

        if (this.hasAttribute('emit')) {
            const valor = this.getAttribute('emit');
            if (valor === 'true' || valor === '' || valor === '1') {
                return true;
            }
        }

        return false;
    }

    // #endregion

    // #region HTMLElement:

    constructor() {
        super();

        if (this.constructor == HTMLElementBase) {
            throw new Error("HTMLElementBase abstract class can't be instantiated.");
        }

        //this.attachShadow({ mode: "open" });
    }

    attributeChangedCallback(attrName, oldVal, newVal) {

        if (attrName === 'visible') {
            if (newVal == 'false') {
                this.style.display = 'none';
            } else {
                this.style.display = '';
            }
        }
    }

    // #endregion

    // #region Class Methods:

    isVisible() {
        return this.visible !== "false";
    }

    showComponent() {
        this.removeAttribute('visible');
    }

    hideComponent() {
        this.setAttribute('visible', 'false');
    }

    // #endregion
}