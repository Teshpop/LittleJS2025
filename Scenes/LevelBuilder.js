// Construye en escena un nivel ya validado por LevelLoader.
// Reutiliza la sala estándar (initLevel) y los objetos existentes.
const buildLevel = (level) => {
    const toVec = (v) => vec2(v[0], v[1]);

    initLevel(toVec(level.player.pos), level.player.size);

    // Controles pintados en el suelo (se dibujan bajo todo lo demás)
    for (const h of level.hints)
        new FloorHint(h.type, toVec(h.pos));

    // Botones: los que tienen opensExit (por defecto) controlan la puerta de salida
    const buttonsById = {};
    for (const b of level.buttons) {
        const button = new Button(toVec(b.pos));
        buttonsById[b.id] = button;
        if (b.opensExit) buttons.push(button);
    }

    door = new Door(buttons);

    const goalPos = vec2(door.pos.x, door.pos.y + 1.5);
    new Goal(goalPos, LevelRegistry.getNextScene(level.id));

    for (const w of level.walls)
        new Wall(toVec(w.pos), toVec(w.size));

    // SecondaryDoor(botón, posición final, posición inicial, tamaño)
    for (const d of level.doors)
        new SecondaryDoor(buttonsById[d.button], toVec(d.to), toVec(d.from), toVec(d.size));

    // Botón para volver al menú (también con Escape)
    new LevelHUD();
}
