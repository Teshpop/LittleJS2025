class Wall extends EngineObject
{
    constructor(pos = vec2(0), size = vec2(1)) {
        super(pos, size, tile(0), 0, rgb(0, 0.063, 0.161));

        this.setCollision();
        this.mass = 0;
    }
}