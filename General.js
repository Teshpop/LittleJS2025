let instancesPlayer = [];
let playerSize = 2;
let currentIndex = 0;

const canvasSize = vec2(500, 500)
const initialCameraPos = vec2(0, 0)
const initialCameraScale = 28

// Scenes
let currentLevel = "menu";
let buttons = [];
let door;

// Music
const backgroundMusic = new SoundWave("./Assets/Music/Fell.mp3")

const initLevel = () => {
    setCameraPos(initialCameraPos);
    setCameraScale(initialCameraScale);

    instancesPlayer = [];
    buttons = [];
    door = null;

    // Setup first player
    const firstInstace = new Player(vec2(0, -7), vec2(playerSize));
    firstInstace.setIsActive(true);
    instancesPlayer.push(firstInstace);

    new Wall(vec2(5.6, 10), vec2(9, 5)) //top R
    new Wall(vec2(-5.6, 10), vec2(9, 5)) //top L
    new Wall(vec2(9, 0), vec2(1.5, 20)) //left
    new Wall(vec2(-9, 0), vec2(1.5, 20)) //right
    new Wall(vec2(0, -11), vec2(20, 5)) //bottom
}