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

    const button1 = new Button(vec2(3, 0));
    buttons.push(button1);
    const button2 = new Button(vec2(-3, 0))
    buttons.push(button2);

    door = new Door(buttons)

    const goalPos = vec2(door.pos.x, door.pos.y + 1.5)
    new Goal(goalPos, "menu")
}