class Player extends EngineObject
{
    constructor(pos, size)
    {
        super(pos, size, tile(0), 0, WHITE);

        this.setCollision()

        this.renderOrder = 1;

        this.movementVelocity = 10.0;

        this.isActive = false;

        this.tag = "player"
    }

    update()
    {
        super.update();

        // update player
        if(this.isActive && !door.doorOpening)
        {
            this.movement();
        }
        else
        {
            this.velocity = vec2(0);
        }

    }

    setIsActive(active) { this.isActive = active; }

    movement()
    {
        const moveInput = keyDirection().clampLength(1);

        this.velocity = moveInput.scale(this.movementVelocity * timeDelta);
    }
}