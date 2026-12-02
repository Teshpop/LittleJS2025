function gameInit()
{
    // called once after the engine starts up
    // setup the game

    setCanvasFixedSize(canvasSize);
    setCameraScale(initialCameraScale);
    canvasClearColor = rgb(0, 0.027, 0.071);

    LoadScene("menu");

    // true: el overlay (UI de menú/créditos) también pasa por el shader CRT
    new PostProcessPlugin(televisionShader, true);
}

function gameUpdate()
{
    // called every frame at 60 frames per second
    // handle input and update the game state

    playerSplit();
    changePlayer();

    // Reset current level
    if(keyWasPressed("KeyR"))
    {
        LoadScene(currentLevel);
    }
}

function gameUpdatePost()
{
    // called after physics and objects are updated
    // setup camera and prepare for render

    // Cambio de escena solicitado durante el update de objetos (Goal)
    if (pendingScene)
    {
        LoadScene(pendingScene);
    }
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

// Los niveles (Levels/) y la fuente de la UI se cargan antes de arrancar el motor
Promise.all([loadLevelPacks(), loadUIFont()]).then(() => {
    engineInit(gameInit, gameUpdate, gameUpdatePost, gameRender, gameRenderPost);
});

