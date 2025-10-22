class Player extends EngineObject
{
    constructor(pos, size)
    {
        super(pos, size, tile(0), 0, WHITE);

        this.setCollision()

        this.movementVelocity = 10.0;

        this.isActive = false;
    }

    update()
    {
        super.update();

        // update player
        if(this.isActive)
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