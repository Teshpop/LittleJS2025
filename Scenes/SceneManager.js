const LoadScene = (levelName) => {
    engineObjectsDestroy()
    instancesPlayer = [];
    buttons = [];
    door = null;

    currentLevel = levelName;

    switch(levelName)
    {
        case "menu":
            menuScene();
            break;

        case "credits":
            creditsScene();
            break;

        case "level_1":
            level1Scene();
            break;

        case "level_2":
            level2Scene();
            break;
    }
}