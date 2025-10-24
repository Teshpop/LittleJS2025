class Button extends EngineObject {
    constructor(pos = vec2(0)) {
        super(pos, vec2(1.5), tile(0), 0, RED);

        this.setCollision();
        this.tag = "button";

        this.isActive = false;
        this.wasActive = false;        // ← para detectar cambio
        this.isTouchingPlayer = false;
    }

    update() {
        super.update();

        // Detectar cambio de estado (activación reciente)
        if (this.isActive && !this.wasActive) {
            // Solo se ejecuta una vez por activación
            this.particle();
        }

        // Guardar estado actual para comparar en el siguiente frame
        this.wasActive = this.isActive;

        // Si en este frame no hubo contacto, desactiva
        if (!this.isTouchingPlayer) {
            this.setIsActive(false);
        }

        // Reinicia bandera para el siguiente frame
        this.isTouchingPlayer = false;
    }

    render() {
        super.render();

        if (!this.getIsActive()) {
            this.color = rgb(sin(time * 9) * 1, 0, 0);
        } else {
            this.color = rgb(1, 0, 0);
        }
    }

    collideWithObject(object) {
        super.collideWithObject(object);

        if (object.tag === "player") {
            this.isTouchingPlayer = true;
            this.setIsActive(true);
        }
    }

    particle() {
        new ParticleEmitter(
            this.pos,               // posición del emisor
            0,                      // ángulo
            0,                      // emitSize (0 = punto)
            0.1,                    // emitTime (vive poco)
            200,                    // emitRate (cantidad instantánea)
            PI,                     // emitConeAngle (pequeño abanico)
            undefined,              // tileInfo (sin textura)
            rgb(1, 0, 0),           // colorStartA
            rgb(1, 0.5, 0.1),       // colorStartB
            CLEAR_WHITE, CLEAR_WHITE, // colorEndA/B
            0.1,                    // particleTime (vida corta)
            1,                      // sizeStart
            0.5,                    // sizeEnd
            0.5,                    // speed
            0.1,                    // angleSpeed
            0.9,                    // damping
            1,                      // angleDamping
            0,                      // gravityScale
            PI/4,                   // particleConeAngle
            0.2,                    // fadeRate
            0.3,                    // randomness
            0,                      // collideTiles
            1,                      // additive (brillo)
            1,                      // randomColorLinear
            1                       // renderOrder
        );
    }

    getIsActive() { return this.isActive; }
    setIsActive(active) { this.isActive = active; }
}
