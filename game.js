let instancesPlayer = [];
let playerSize = 2;
let currentIndex = 0;

function gameInit()
{
    // called once after the engine starts up
    // setup the game

    const firstInstace = new Player(vec2(0), vec2(playerSize));
    firstInstace.setIsActive(true);
    instancesPlayer.push(firstInstace);
}

function gameUpdate()
{
    // called every frame at 60 frames per second
    // handle input and update the game state

// Dividir personaje
    if (keyWasPressed("KeyP"))
    {
        if (instancesPlayer.length < 5)
        {
            const lastPlayer = instancesPlayer[currentIndex];
            lastPlayer.setIsActive(false);

            // Nueva posición y tamaño
            const newSize = lastPlayer.size.scale(0.75);
            const offset = vec2(lastPlayer.size.x * 1.5, 0); // aparece a la derecha
            const spawnPos = lastPlayer.pos.add(offset);

            // Crear nuevo fragmento
            const currentPlayer = new Player(spawnPos, newSize);
            currentPlayer.setIsActive(true);

            instancesPlayer.push(currentPlayer);

            // Actualizar índice al nuevo fragmento
            currentIndex = instancesPlayer.length - 1;
        }
        else
        {
            console.log("Máxima separación");
        }
    }

    // Cambiar posesion
    if(keyWasPressed("KeyO"))
    {
        currentIndex = (currentIndex + 1) % instancesPlayer.length;
        for(let i = 0; i < instancesPlayer.length; i++)
        {
            instancesPlayer[i].setIsActive(i === currentIndex);
        }
    }
}

function gameUpdatePost()
{
    // called after physics and objects are updated
    // setup camera and prepare for render
}

function gameRender()
{
    // called before objects are rendered
    // draw any background effects that appear behind objects
}

function gameRenderPost()
{
    // called after objects are rendered
    // draw effects or hud that appear above all objects
}

engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);

