// ---------------------------------------------------------------------------
// HUD de partida: botón pequeño para volver al menú, dibujado en el overlay
// con el mismo estilo que los botones de MenuScreen (pasa por el filtro CRT).
// Clic en el botón o Escape -> menú. LevelBuilder lo crea en cada nivel y
// LoadScene lo destruye con el resto de objetos.
// ---------------------------------------------------------------------------

class LevelHUD extends EngineObject
{
    constructor()
    {
        super(vec2(), vec2());
        this.renderOrder = 1000;
        this.rect = {x: 22, y: 13, w: 84, h: 28};  // esquina superior izquierda, sobre el muro
        this.hover = 0;
        this.isHovered = false;
        this.pressed = false;
        this.spawnTime = time;
    }

    goToMenu()
    {
        if (this.pressed) return;
        this.pressed = true;
        RequestScene("menu");
    }

    update()
    {
        if (this.pressed) return;

        // Ratón (corrigiendo la curvatura del CRT)
        const p = crtScreenToCanvas(mousePosScreen), r = this.rect;
        this.isHovered = p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
        document.body.style.cursor = this.isHovered ? "pointer" : "";

        if ((this.isHovered && mouseWasPressed(0)) || keyWasPressed("Escape"))
            this.goToMenu();
    }

    destroy()
    {
        document.body.style.cursor = "";
        super.destroy();
    }

    render()
    {
        const ctx = overlayContext;
        const r = this.rect;
        this.hover = lerp(this.hover, this.isHovered ? 1 : 0, .25);
        const s = 1 + .05 * this.hover;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const w = r.w * s, h = r.h * s;

        ctx.save();
        ctx.globalAlpha = clamp((time - this.spawnTime) / .35);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.beginPath();
        ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 8);
        ctx.fillStyle = this.isHovered ? UI_COLORS.buttonHover : UI_COLORS.button;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = this.isHovered ? UI_COLORS.text : UI_COLORS.buttonHover;
        ctx.stroke();

        if (this.hover > .05)
        {
            const m = 5 * this.hover;
            ctx.fillStyle = UI_COLORS.accent;
            ctx.fillRect(cx - w / 2 + 9, cy - m / 2, m, m);
        }

        ctx.font = `${13 * s}px ${UI_FONT}`;
        ctx.fillStyle = this.isHovered ? UI_COLORS.text : UI_COLORS.textDim;
        ctx.fillText("MENU", cx + 4, cy + 1);
        ctx.restore();
    }
}
