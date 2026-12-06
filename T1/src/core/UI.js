export class UI {

    constructor(handleEvent) {
        this.handleEvent = handleEvent;
        this.container = document.querySelector("#screen-container");
    }

    show({ title, message, image = null, actions = [], passive = false }) {

        this.container.classList.toggle('passive', passive);

        this.container.innerHTML = `
            <main class="screen">
                <h1>${title}</h1>
                ${image ? `<img class="screen-image" src="${image}" alt="${title}">` : ""}
                <p>${message}</p>
                <div class="controls">
                    ${actions.map(action => `
                        <button data-event="${action.event}">
                            ${action.label}
                        </button>
                    `).join("")}
                </div>
            </main>
        `;

        this.registerEvents();
    }

    registerEvents() {

        this.container.querySelectorAll("[data-event]")
            .forEach(button => {
                button.addEventListener("click", () => {
                    this.handleEvent({
                        type: button.dataset.event
                    });
                });
            });
    }

    clear() {
        this.container.classList.remove('passive');
        this.container.innerHTML = "";
    }
}