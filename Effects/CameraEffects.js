class CameraEffects {
    constructor(initialPos = cameraPos, initialScale = cameraScale) {
        this.cameraPos = initialPos;
        this.cameraScale = initialScale;

        this.targetPos = initialPos;
        this.targetScale = initialScale;
        this.transitionSpeed = 0.08;

        // Shake
        this.shakeAmount = 0;
        this.shakeDuration = 0;
        this.shakeOffset = vec2(0, 0);
    }

    // Llama esta función cada frame (por ejemplo, desde el update global)
    update() {
        this.applyShake();
        this.updateTransition();

        // Actualiza posición y escala de la cámara
        setCameraPos(this.cameraPos.add(this.shakeOffset));
        setCameraScale(this.cameraScale);
    }

    // Define una nueva transición de cámara
    transitionTo(targetCamPos, targetCamScale, transitionSpeed = 0.08) {
        this.targetPos = targetCamPos;
        this.targetScale = targetCamScale;
        this.transitionSpeed = transitionSpeed;
    }

    // Actualiza suavemente la posición y escala hacia su objetivo
    updateTransition() {
        this.cameraPos = this.cameraPos.lerp(this.targetPos, this.transitionSpeed);
        this.cameraScale = lerp(this.cameraScale, this.targetScale, this.transitionSpeed);
    }

    // Activa un shake temporal
    shake(intensity, duration) {
        this.shakeAmount = intensity;
        this.shakeDuration = duration;
    }

    // Calcula el desplazamiento del shake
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
