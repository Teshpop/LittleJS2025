class Button extends EngineObject {
    constructor(pos = vec2(0)) {
        super(pos, vec2(1), tile(0), 0, RED);

        this.setCollision();
        this.tag = "button";

        this.isActive = false;
        this.isTouchingPlayer = false; // ← nuevo
    }

    update() {
        super.update();

        // Si en este frame no hubo contacto, desactiva
        if (!this.isTouchingPlayer) {
            this.setIsActive(false);
        }

        // Reinicia bandera para el siguiente frame
        this.isTouchingPlayer = false;
    }

    collideWithObject(object) {
        super.collideWithObject(object);

        if (object.tag) {
            if (object.tag === "player") {
                this.isTouchingPlayer = true;  // ← se toca este frame
                this.setIsActive(true);
            }
        } else {
            console.error("Object does not have tag property");
        }
    }

    getIsActive() { return this.isActive; }
    setIsActive(active) { this.isActive = active; }
}
