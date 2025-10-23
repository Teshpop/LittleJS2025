class Wall extends EngineObject
{
    constructor(pos, size) {
        super(pos, size, tile(0), 0, rgb(0, 0.063, 0.161));

        this.setCollision();
        this.mass = 0;
    }
}