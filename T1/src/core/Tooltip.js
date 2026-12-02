import { KEYS_CONFIG } from "../entity/key.config.js";

export class Tooltip {
    constructor() {
        this.box = document.createElement('div');
        this.box.id = "box";
        this.box.style.minWidth = "200px";
        this.box.style.padding = "6px 14px";
        this.box.style.top = "0";
        this.box.style.left = "0";
        this.box.style.position = "fixed";
        this.box.style.backgroundColor = "rgba(234, 230, 224, 0.31)";
        this.box.style.backdropFilter = "blur(10px)"
        this.box.style.fontSize = "12px";
        this.box.style.borderRadius = "0 15px 15px 15px";
        this.box.style.color = "white";
        this.box.style.fontFamily = "Roboto, sans-serif";

        this.textnode = document.createTextNode("");
        this.box.appendChild(this.textnode);
        document.body.appendChild(this.box);

        this.keyBox = document.createElement('div')
        this.box.appendChild(this.keyBox)

        this.hud = document.createElement('div');
        this.hud.className = 'playerHud';
            this.hud.innerHTML = `
            <div class="name">Vida: </div>
            <div class="health-bar">
                <div class="fill"></div>
            </div>
        `;
                
        this.box.appendChild(this.hud)

        this.keys = []
    }

    addMessage(newText) {
        this.textnode.nodeValue = newText;
    }

    updateKeys(keys) {
        this.keys = keys

        const div = document.createElement('div')
            div.style.display = "flex"
            div.style.justifyContent = "center"
            div.style.textAlign = "center"
            div.style.gap = "10px"
            div.style.margin = "10px"

        this.keys.forEach((key, i) => {
            const textnode = document.createTextNode(i+1)
            const keyDiv = document.createElement('div')
                keyDiv.style.backgroundColor = KEYS_CONFIG[key].color;
                keyDiv.style.width = "15px"
                keyDiv.style.height = "15px"
                keyDiv.style.borderRadius = "50%"
                keyDiv.style.padding = "10px"
            keyDiv.appendChild(textnode)
            div.appendChild(keyDiv)
        })

        this.keyBox.replaceChildren(div)
    }

    update(opt) {
        const { fps, life } = opt   

        // atualiza hud da vida
        const fill = this.hud.querySelector(".fill")
        const perc = Math.floor((life / 5) * 100);
        fill.style.width = `${perc}%`

        this.textnode.textContent = (`${fps} FPS`)
    }

    add(text) {

        return

        var textnode = document.createTextNode(text);
        this.box.appendChild(textnode);
        //this.addParagraph();
    }

    hide() {
        this.textnode.nodeValue = "";
        this.box.style.backgroundColor = "rgba(0,0,0,0)";
    }

    changeStyle(backcolor, fontColor, size = "26px", font = "sans-serif") {
        this.box.style.backgroundColor = backcolor;
        this.box.style.color = fontColor;
        this.box.style.fontFamily = font;
        this.box.style.fontSize = size;
    }
}