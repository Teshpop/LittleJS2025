class CameraEffects {
    constructor(initialPos = cameraPos, initialScale = cameraScale) {
        this.cameraPos = initialPos;
        this.cameraScale = initialScale;

        this.targetPos = initialPos;
        this.targetScale = initialScale;
        this.transitionSpeed = 0.08;

       
        this.shakeAmount = 0;
        this.shakeDuration = 0;
        this.shakeOffset = vec2(0, 0);
    }

    update() {
        this.applyShake();
        this.updateTransition();

        setCameraPos(this.cameraPos.add(this.shakeOffset));
        setCameraScale(this.cameraScale);
    }

    transitionTo(targetCamPos, targetCamScale, transitionSpeed = 0.08) {
        this.targetPos = targetCamPos;
        this.targetScale = targetCamScale;
        this.transitionSpeed = transitionSpeed;
    }

    updateTransition() {
        this.cameraPos = this.cameraPos.lerp(this.targetPos, this.transitionSpeed);
        this.cameraScale = lerp(this.cameraScale, this.targetScale, this.transitionSpeed);
    }

    shake(intensity, duration) {
        this.shakeAmount = intensity;
        this.shakeDuration = duration;
    }

    applyShake() {
        if (this.shakeDuration > 0) {
            this.shakeDuration -= timeDelta;
            const t = Math.max(this.shakeDuration, 0);
            const decay = t / (t + 0.01); // suavizado progresivo

            this.shakeOffset = vec2(
                (Math.random() * 2 - 1) * this.shakeAmount * decay,
                (Math.random() * 2 - 1) * this.shakeAmount * decay
            );
        } else {
            this.shakeOffset = vec2(0, 0);
        }
    }
}
