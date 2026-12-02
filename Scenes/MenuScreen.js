// Pantalla de interfaz (menú, créditos) dibujada en el canvas overlay.
// game.js incluye el overlay en el post-proceso, así el shader CRT también afecta a la UI.
// Es un EngineObject: LoadScene la destruye junto con el resto de objetos.

const UI_FONT = 'Bungee';
const UI_COLORS = {
    button: '#001350',
    buttonHover: '#001970',
    text: '#ffffff',
    textDim: 'rgba(255, 255, 255, 0.55)',
    accent: '#ff0000',
};

// Carga la fuente antes de arrancar (la UI ya no usa el DOM, así que el navegador no la pediría).
// Nunca rechaza ni bloquea más de 1.5 s: sin red se usa la fuente de respaldo.
const loadUIFont = () => {
    if (!document.fonts) return Promise.resolve();
    const load = document.fonts.load(`40px ${UI_FONT}`).catch(() => {});
    const timeout = new Promise(resolve => setTimeout(resolve, 1500));
    return Promise.race([load, timeout]);
}

// Invierte el fish-eye del shader: posición en pantalla -> posición en el canvas sin distorsionar.
// Sirve para que el ratón acierte donde el jugador VE el botón.
const crtScreenToCanvas = (p) => {
    const w = mainCanvasSize.x, h = mainCanvasSize.y;
    const cx = p.x / w - .5, cy = p.y / h - .5;
    const r2 = cx * cx + cy * cy;
    const k = 1 / (1 - crtFishEyeStrength * r2);
    return vec2((cx * k + .5) * w, (cy * k + .5) * h);
}

class MenuScreen extends EngineObject
{
    // title: texto del título
    // texts: [string] líneas de texto bajo el título (opcional)
    // buttons: [{label, onPress}]
    // onBack: acción de Escape (opcional)
    constructor({title, texts = [], buttons = [], onBack = null})
    {
        super(vec2(), vec2());
        this.renderOrder = 1000;

        this.title = title.toUpperCase();
        this.texts = texts;
        this.buttons = buttons.map(b => ({...b, rect: null, hover: 0}));
        this.onBack = onBack;

        this.selected = 0;
        this.pressed = false;
        this.spawnTime = time;
        this.layoutSize = null;
    }

    // mainCanvasSize aún no es el tamaño fijo al crear la escena en gameInit:
    // el layout se (re)calcula cuando cambia
    ensureLayout()
    {
        if (this.layoutSize && this.layoutSize.x === mainCanvasSize.x && this.layoutSize.y === mainCanvasSize.y) return;
        this.layoutSize = mainCanvasSize.copy();
        this.layout();
    }

    // Coloca título, textos y botones centrados verticalmente (unidades del canvas: 500x500)
    layout()
    {
        const W = mainCanvasSize.x, H = mainCanvasSize.y;
        const titleSize = 72, textSize = 15, textLine = 30;
        const btnW = 240, btnH = 50, btnGap = 16;

        const textsH = this.texts.length ? this.texts.length * textLine + 30 : 0;
        const buttonsH = this.buttons.length * btnH + (this.buttons.length - 1) * btnGap;
        const totalH = titleSize + 60 + textsH + buttonsH;

        let y = (H - totalH) / 2;
        this.titleY = y + titleSize / 2;
        this.titleSize = titleSize;
        y += titleSize + 60;

        this.textLayout = this.texts.map((text, i) => ({text, y: y + i * textLine + textLine / 2, size: textSize}));
        y += textsH;

        this.buttons.forEach((b, i) => {
            b.rect = {x: (W - btnW) / 2, y: y + i * (btnH + btnGap), w: btnW, h: btnH};
        });
    }

    buttonAt(p)
    {
        return this.buttons.findIndex(({rect: r}) =>
            p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    }

    press(index)
    {
        if (this.pressed || !this.buttons[index]) return;
        this.pressed = true;
        this.buttons[index].onPress();
    }

    update()
    {
        this.ensureLayout();
        if (this.pressed || !this.buttons.length) return;

        // Ratón (corrigiendo la curvatura del CRT)
        const hovered = this.buttonAt(crtScreenToCanvas(mousePosScreen));
        if (hovered >= 0 && (mouseDeltaScreen.x || mouseDeltaScreen.y || mouseWasPressed(0)))
            this.selected = hovered;
        document.body.style.cursor = hovered >= 0 ? 'pointer' : '';
        if (hovered >= 0 && mouseWasPressed(0))
            return this.press(hovered);

        // Teclado (LittleJS emula W/S como flechas)
        const n = this.buttons.length;
        if (keyWasPressed('ArrowUp'))   this.selected = (this.selected - 1 + n) % n;
        if (keyWasPressed('ArrowDown')) this.selected = (this.selected + 1) % n;
        if (keyWasPressed('Enter') || keyWasPressed('Space'))
            return this.press(this.selected);
        if (this.onBack && keyWasPressed('Escape'))
        {
            this.pressed = true;
            this.onBack();
        }
    }

    destroy()
    {
        document.body.style.cursor = '';
        super.destroy();
    }

    render()
    {
        const ctx = overlayContext;
        const W = mainCanvasSize.x;
        this.ensureLayout();

        ctx.save();
        ctx.globalAlpha = clamp((time - this.spawnTime) / .35);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        this.renderTitle(ctx, W / 2);

        ctx.fillStyle = UI_COLORS.textDim;
        for (const t of this.textLayout)
        {
            ctx.font = `${t.size}px ${UI_FONT}`;
            ctx.fillText(t.text, W / 2, t.y, W - 60);
        }

        this.buttons.forEach((b, i) => this.renderButton(ctx, b, i === this.selected));
        ctx.restore();
    }

    // Título blanco con sombra roja; de vez en cuando se "fractura" un instante
    renderTitle(ctx, x)
    {
        const y = this.titleY;
        ctx.font = `${this.titleSize}px ${UI_FONT}`;
        ctx.shadowColor = UI_COLORS.accent;
        ctx.shadowOffsetX = ctx.shadowOffsetY = 3;
        ctx.shadowBlur = 4;
        ctx.fillStyle = UI_COLORS.text;

        const glitch = (time - this.spawnTime) % 4 > 3.85;
        if (!glitch)
        {
            ctx.fillText(this.title, x, y);
        }
        else
        {
            // Mitad superior e inferior desplazadas en sentidos opuestos
            const half = this.titleSize / 2 + 8;
            for (const [top, dx] of [[y - half, 5], [y, -5]])
            {
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, top, mainCanvasSize.x, half);
                ctx.clip();
                ctx.fillText(this.title, x + dx, y);
                ctx.restore();
            }
        }
        ctx.shadowColor = 'transparent';
    }

    renderButton(ctx, b, selected)
    {
        // Transición suave de la selección
        b.hover = lerp(b.hover, selected ? 1 : 0, .25);
        const s = 1 + .05 * b.hover;
        const r = b.rect;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const w = r.w * s, h = r.h * s;

        ctx.beginPath();
        ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 10);
        ctx.fillStyle = selected ? UI_COLORS.buttonHover : UI_COLORS.button;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = selected ? UI_COLORS.text : UI_COLORS.buttonHover;
        ctx.stroke();

        // Marcador rojo del botón seleccionado
        if (b.hover > .05)
        {
            const m = 8 * b.hover;
            ctx.fillStyle = UI_COLORS.accent;
            ctx.fillRect(cx - w / 2 + 18, cy - m / 2, m, m);
        }

        ctx.font = `${22 * s}px ${UI_FONT}`;
        ctx.fillStyle = selected ? UI_COLORS.text : UI_COLORS.textDim;
        ctx.fillText(b.label.toUpperCase(), cx, cy + 1);
    }
}
