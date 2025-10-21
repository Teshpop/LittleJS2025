class Player extends EngineObject
{
    constructor()
    {
        super(vec2(0), vec2(2), tile(0), 0, WHITE);

        this.movementVelocity = 10.0;
    }

    update()
    {
        super.update();

        // update player
        this.movement();
    }

    movement()
    {
        const moveInput = keyDirection().clampLength(1);

        this.velocity.x = moveInput.x * timeDelta * this.movementVelocity;
        this.velocity.y = moveInput.y * timeDelta * this.movementVelocity;
    }
}