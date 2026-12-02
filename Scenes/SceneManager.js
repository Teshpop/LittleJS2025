let pendingScene = null;

// Escenas que no son niveles. Los niveles se cargan desde Levels/ (ver LevelLoader.js)
const systemScenes = {
    menu: () => menuScene(),
    credits: () => creditsScene(),
    levels: () => levelSelectScene(),
};

// Pide un cambio de escena desde dentro del bucle de objetos (p. ej. una colisión).
// Se aplica al final del frame en gameUpdatePost.
const RequestScene = (levelName) => {
    pendingScene = levelName;
}

const LoadScene = (levelName) => {
    engineObjectsDestroy()
    instancesPlayer = [];
    currentIndex = 0;
    buttons = [];
    door = null;
    pendingScene = null;

    currentLevel = levelName;

    if (systemScenes[levelName])
    {
        systemScenes[levelName]();
    }
    else if (LevelRegistry.has(levelName))
    {
        buildLevel(LevelRegistry.get(levelName));
    }
    else
    {
        console.error(`LoadScene: la escena "${levelName}" no existe; se vuelve al menú`);
        currentLevel = "menu";
        menuScene();
    }
}
