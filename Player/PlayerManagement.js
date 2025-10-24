const playerSplit = () => {
    if (keyWasPressed("KeyP") || keyWasPressed("KeyX"))
    {
        if (instancesPlayer.length < 5)
        {
            const lastPlayer = instancesPlayer[currentIndex];

            if(lastPlayer)
            {
                lastPlayer.setIsActive(false);

                // Nueva posición y tamaño
                const newSize = lastPlayer.size.scale(0.75);
                const offset = vec2(lastPlayer.size.x * 1.5, 0); // aparece a la derecha
                const spawnPos = lastPlayer.pos.add(offset);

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
        currentIndex = (currentIndex + 1) % instancesPlayer.length;
        for(let i = 0; i < instancesPlayer.length; i++)
        {
            instancesPlayer[i].setIsActive(i === currentIndex);
        }
    }
}