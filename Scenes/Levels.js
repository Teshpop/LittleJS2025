const level1Scene = () => {
    initLevel();

    const button1 = new Button();
    buttons.push(button1);

    door = new Door(buttons)

    const goalPos = vec2(door.pos.x, door.pos.y + 1.5)
    new Goal(goalPos, "level_2")
}

const level2Scene = () => {
    initLevel();

    const button1 = new Button(vec2(5, 0));
    buttons.push(button1);
    const button2 = new Button(vec2(-5, 0))
    buttons.push(button2);

    door = new Door(buttons)

    const goalPos = vec2(door.pos.x, door.pos.y + 1.5)
    new Goal(goalPos, "menu")

    // Obstacles
    new SecondaryDoor(button1, vec2(4.9, -4), vec2(8, -4), vec2(1.8, 1))

    new Wall(vec2(2, -1), vec2(1, 7)) // B
    new Wall(vec2(5.5, 2), vec2(6, 1)) // A
    new Wall(vec2(3, -4), vec2(2, 1)) // C
    new Wall(vec2(7.3, -4), vec2(3, 1)) // D
}