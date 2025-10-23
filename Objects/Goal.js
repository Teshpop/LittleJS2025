class Goal extends EngineObject
{
    constructor(pos, levelName = "menu") {
        super(pos, vec2(1.5), tile(0), 0, rgb(0, 0.027, 0.071));

        this.setCollision();

        this.renderOrder = -1;

        this.isActive = false;

        this.levelName = levelName;
    }

    update()
    {
        super.update();
    }

    getIsActive() {return this.isActive;}
    setIsActive(active) {this.isActive = active;}

    collideWithObject(object)
    {
        super.collideWithObject(object);

        if(object.tag != null)
        {

            this.setIsActive(object.tag === "player");
            console.log("cambio de nivel")
            LoadScene(this.levelName)
        }
        else
        {
            console.error("Object does not have tag property")
        }
    }
}