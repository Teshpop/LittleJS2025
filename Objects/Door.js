class Door extends EngineObject {
    constructor(linkedButtons) {
        super(vec2(0, 8.2), vec2(2.5, 1.5), tile(0), 0, rgb(0, 0.063, 0.161));

        this.setCollision();
        this.mass = 0; // static object

        this.linkedButtons = linkedButtons;

        this.openSpeed = 1.2;

        this.delayOpenDoor = new Timer();
        this.delayOpenDoorActive = true;

        this.doorOpening = false;

        this.cameraEffects = new CameraEffects();
    }

    update() {
        super.update();

        const allButtonsActive = this.linkedButtons.every(button => button.getIsActive());

        if (allButtonsActive) {

            this.cameraEffects.applyShake();

            if (this.delayOpenDoorActive) {
                this.delayOpenDoor.set(2);
                this.delayOpenDoorActive = false;
            }

            if (this.delayOpenDoor.get() < 0) {
                // Mueve la puerta
                this.pos.x += timeDelta * this.openSpeed;

                const targetCamPos = vec2(0, 6);
                const targetCamScale = 65;
                this.cameraEffects.transitionTo(targetCamPos, targetCamScale, 0.08);
                this.cameraEffects.shake(0.05, 0.2)

                this.doorOpening = true;
            } else {
                this.cameraEffects.transitionTo(initialCameraPos, initialCameraScale, 0.08);

                this.delayOpenDoor.unset();

                this.doorOpening = false;
            }
        }

        this.cameraEffects.update();
    }
}
