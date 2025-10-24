class Player extends EngineObject
{
    constructor(pos, size)
    {
        super(pos, size, tile(0), 0, rgb(0, 0.027, 0.071));

        this.setCollision()

        this.renderOrder = 1;

        this.movementVelocity = 10.0;

        this.isActive = false;

        this.tag = "player"

        this.color = rgb(1, 1, 1)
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

    render()
    {
        super.render();

        this.color = this.isActive ? rgb(1, 1, 1) : rgb(0.5, 0.5, 0.5)


        if(this.velocity.x === 0 && this.velocity.y ===0){
            this.idleAnimation();
        }
        else
        {
            this.movementAnimation()
        }
    }

    movement()
    {
        const moveInput = keyDirection().clampLength(1);

        this.velocity = moveInput.scale(this.movementVelocity * timeDelta);
    }

    idleAnimation()
    {
        const s = sin(time*9) * 0.05;
        const size = vec2(this.size.x - s, this.size.y + s);
        const pos = this.pos;
        drawRect(pos, size, this.color)
    }

    movementAnimation()
    {
        const s = sin(time*9) * 0.1;
        let size = this.size;

        if(this.velocity.x != 0)
        {
            size = vec2(this.size.x + 0.1, this.size.y - s);
        }
        else if(this.velocity.y != 0)
        {
            size = vec2(this.size.x - s, this.size.y + 0.1);
        }
        drawRect(this.pos, size, this.color)
    }

    setIsActive(active) { this.isActive = active; }
}