// Direcciones en orden de preferencia: derecha (comportamiento original), izquierda, arriba, abajo
const splitDirections = [vec2(1, 0), vec2(-1, 0), vec2(0, 1), vec2(0, -1)];
// Distancia entre centros, en múltiplos del tamaño del jugador (1.5 = original; 1.0 = más pegado)
const splitDistances = [1.5, 1.0];

// ¿Algún sólido estático (muro, puerta) o, si se pide, otro jugador ocupa esta zona?
const isAreaBlocked = (pos, size, includePlayers) => {
    return engineObjects.some(o =>
        !o.destroyed && o.isSolid &&
        (o.mass === 0 || (includePlayers && o.tag === "player")) &&
        isOverlapping(pos, size, o.pos, o.size));
}

// Busca una posición donde el clon quepa sin solaparse y sin muros entre él y el original
const findSplitPosition = (player, newSize) => {
    for (const distance of splitDistances)
    {
        for (const dir of splitDirections)
        {
            const spawnPos = player.pos.add(dir.scale(player.size.x * distance));

            // Franja entre el original y el clon: evita aparecer al otro lado de un muro delgado
            const delta = spawnPos.subtract(player.pos);
            const pathPos = player.pos.add(delta.scale(0.5));
            const pathSize = vec2(abs(delta.x), abs(delta.y)).add(newSize);

            if (!isAreaBlocked(spawnPos, newSize, true) && !isAreaBlocked(pathPos, pathSize, false))
            {
                return spawnPos;
            }
        }
    }
    return null;
}

const playerSplit = () => {
    if (keyWasPressed("KeyP") || keyWasPressed("KeyX"))
    {
        if (instancesPlayer.length < 5)
        {
            const lastPlayer = instancesPlayer[currentIndex];

            if(lastPlayer)
            {
                // Nueva posición y tamaño
                const newSize = lastPlayer.size.scale(0.75);
                const spawnPos = findSplitPosition(lastPlayer, newSize);

                if (!spawnPos)
                {
                    console.log("Sin espacio para dividirse");
                    return;
                }

                lastPlayer.setIsActive(false);

                // Crear nuevo instancia
                const currentPlayer = new Player(spawnPos, newSize);
                currentPlayer.setIsActive(true);

                instancesPlayer.push(currentPlayer);

                // Actualizar posesion del jugador
                currentIndex = instancesPlayer.length - 1;
            }
        }
        else
        {
            console.log("Máxima separación");
        }
    }
}

const changePlayer = () => {
    if(keyWasPressed("KeyO") || keyWasPressed("KeyZ"))
    {
        // En menú/créditos no hay jugadores: evita currentIndex = NaN (x % 0)
        if (instancesPlayer.length === 0) return;

        currentIndex = (currentIndex + 1) % instancesPlayer.length;
        for(let i = 0; i < instancesPlayer.length; i++)
        {
            instancesPlayer[i].setIsActive(i === currentIndex);
        }
    }
}
