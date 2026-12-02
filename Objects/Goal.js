class Goal extends EngineObject
{
    constructor(pos, levelName = "menu") {
        super(pos, vec2(1.5), tile(0), 0, rgb(0, 0.027, 0.071));

        this.setCollision();

        this.renderOrder = -1;

        this.isActive = false;

        this.levelName = levelName;
    }

    update()
    {
        super.update();
    }

    getIsActive() {return this.isActive;}
    setIsActive(active) {this.isActive = active;}

    collideWithObject(object)
    {
        super.collideWithObject(object);

        // Solo el jugador activa la meta; muros, puertas y botones se ignoran
        if(object.tag === "player" && !this.isActive)
        {
            this.setIsActive(true);
            // Guarda el nivel como completado (Scenes/Progress.js)
            if (LevelRegistry.has(currentLevel)) Progress.markCompleted(currentLevel);
            // No se cambia de escena dentro de la colisión: se aplica al final del frame
            RequestScene(this.levelName);
        }
    }
}