class SecondaryDoor extends EngineObject {
    constructor(linkedButton, targetPos, pos, size = vec2(1)) {
        super(pos, size, tile(0), 0, rgb(0, 0.063, 0.161));

        this.setCollision();
        this.mass = 0; // static object

        this.targetPos = targetPos;

        this.linkedButton = linkedButton;

    }

    update() {
        super.update();
        if(this.linkedButton.getIsActive())
        {
            this.pos = this.targetPos;
        }
    }
}
