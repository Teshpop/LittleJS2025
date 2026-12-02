// ---------------------------------------------------------------------------
// Selector de niveles: muestra los niveles de cada pack, el progreso del pack,
// distingue los completados (Scenes/Progress.js) y permite empezar cualquiera.
// Extiende MenuScreen para reutilizar su título, colores, fade-in, botón y la
// corrección del ratón por la curvatura del CRT.
//
// Controles: flechas/WASD o ratón para elegir, Enter/Espacio/clic para jugar,
// Q/E (o RePág/AvPág) para cambiar de página/pack, Escape para volver.
// ---------------------------------------------------------------------------

const LEVEL_GRID = { cols: 5, rows: 3, tile: 58, gap: 12 };

const levelSelectScene = () => {
    new LevelSelectScreen({ onBack: () => RequestScene("menu") });
}

class LevelSelectScreen extends MenuScreen
{
    constructor({onBack})
    {
        super({title: "levels", onBack});

        // Una página por cada bloque de cols*rows niveles de cada pack
        const perPage = LEVEL_GRID.cols * LEVEL_GRID.rows;
        this.pages = [];
        for (const pack of LevelRegistry.packs.values())
            for (let i = 0; i < pack.levels.length; i += perPage)
                this.pages.push({pack, start: i, levels: pack.levels.slice(i, i + perPage)});

        // Se abre seleccionando el primer nivel sin completar de la campaña
        const startLevel = Progress.getNextLevel(MAIN_PACK);
        const page = Math.max(0, this.pages.findIndex(p => p.levels.includes(startLevel)));
        this.setPage(page, this.pages[page] ? this.pages[page].levels.indexOf(startLevel) : 0);
    }

    // Reconstruye los elementos interactivos de la página: casillas, Back y flechas
    setPage(index, tileIndex = 0)
    {
        this.page = index;
        const page = this.pages[index];
        const item = (props) => ({hover: 0, rect: null, ...props});

        this.buttons = page ? page.levels.map((levelId, i) => item({
            kind: "tile",
            levelId,
            number: page.start + i + 1,
            onPress: () => {
                RequestScene(levelId);
                playBackgroundMusic();
            },
        })) : [];
        this.tileCount = this.buttons.length;
        this.backIndex = this.tileCount;

        this.buttons.push(item({kind: "back", label: "Menu", onPress: () => RequestScene("menu")}));
        if (this.pages.length > 1) {
            this.buttons.push(item({kind: "prev", onPress: () => this.changePage(-1)}));
            this.buttons.push(item({kind: "next", onPress: () => this.changePage(1)}));
        }

        const tile = clamp(tileIndex, 0, this.tileCount - 1);
        this.lastTile = this.tileCount ? tile : -1;
        this.selected = this.tileCount ? tile : this.backIndex;
        this.layoutSize = null;
    }

    changePage(direction)
    {
        const n = this.pages.length;
        if (n < 2) return;
        this.setPage((this.page + direction + n) % n, Math.max(this.lastTile, 0));
    }

    select(index)
    {
        this.selected = index;
        if (this.buttons[index].kind === "tile") this.lastTile = index;
    }

    // Las flechas de página no cierran la pantalla; el resto de acciones sí
    press(index)
    {
        const b = this.buttons[index];
        if (b && (b.kind === "prev" || b.kind === "next")) return b.onPress();
        super.press(index);
    }

    layout()
    {
        const W = mainCanvasSize.x;
        const {cols, rows, tile, gap} = LEVEL_GRID;

        this.titleSize = 64;
        this.titleY = 56;
        this.subtitleY = 102;
        this.barY = 122;

        // Rejilla centrada en su zona aunque la página tenga menos filas
        const gridTop = 146;
        const gridH = rows * tile + (rows - 1) * gap;
        const usedRows = Math.max(1, Math.ceil(this.tileCount / cols));
        const usedH = usedRows * tile + (usedRows - 1) * gap;
        const top = gridTop + (gridH - usedH) / 2;
        const left = (W - (cols * tile + (cols - 1) * gap)) / 2;
        this.infoY = gridTop + gridH + 24;

        this.buttons.forEach((b, i) => {
            if (b.kind === "tile")
                b.rect = {x: left + (i % cols) * (tile + gap), y: top + Math.floor(i / cols) * (tile + gap), w: tile, h: tile};
            else if (b.kind === "back")
                b.rect = {x: (W - 240) / 2, y: this.infoY + 28, w: 240, h: 50};
            else
                b.rect = {x: W / 2 + (b.kind === "prev" ? -185 : 155), y: this.subtitleY - 15, w: 30, h: 30};
        });
    }

    // Casilla vecina en la rejilla; desde la última fila se baja a Back
    neighbour(direction)
    {
        const {cols} = LEVEL_GRID;
        const n = this.tileCount, i = this.selected;
        const b = this.buttons[i];

        if (b.kind !== "tile")
            return (n && (b.kind !== "back" || direction === "up")) ? this.lastTile : i;

        switch (direction) {
            case "left":  return i > 0 ? i - 1 : i;
            case "right": return i < n - 1 ? i + 1 : i;
            case "up":    return i - cols >= 0 ? i - cols : i;
            case "down":
                if (i + cols < n) return i + cols;
                if (Math.floor(i / cols) < Math.floor((n - 1) / cols)) return n - 1;
                return this.backIndex;
        }
        return i;
    }

    update()
    {
        this.ensureLayout();
        if (this.pressed) return;

        // Ratón (corrigiendo la curvatura del CRT)
        const hovered = this.buttonAt(crtScreenToCanvas(mousePosScreen));
        if (hovered >= 0 && (mouseDeltaScreen.x || mouseDeltaScreen.y || mouseWasPressed(0)))
            this.select(hovered);
        document.body.style.cursor = hovered >= 0 ? "pointer" : "";
        if (hovered >= 0 && mouseWasPressed(0))
            return this.press(hovered);

        // Teclado (LittleJS emula WASD como flechas)
        if (keyWasPressed("KeyQ") || keyWasPressed("PageUp"))   return this.changePage(-1);
        if (keyWasPressed("KeyE") || keyWasPressed("PageDown")) return this.changePage(1);

        const direction =
            keyWasPressed("ArrowLeft")  ? "left"  :
            keyWasPressed("ArrowRight") ? "right" :
            keyWasPressed("ArrowUp")    ? "up"    :
            keyWasPressed("ArrowDown")  ? "down"  : null;
        if (direction) this.select(this.neighbour(direction));

        if (keyWasPressed("Enter") || keyWasPressed("Space"))
            return this.press(this.selected);
        if (this.onBack && keyWasPressed("Escape"))
        {
            this.pressed = true;
            this.onBack();
        }
    }

    render()
    {
        const ctx = overlayContext;
        const W = mainCanvasSize.x;
        this.ensureLayout();

        ctx.save();
        ctx.globalAlpha = clamp((time - this.spawnTime) / .35);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        this.renderTitle(ctx, W / 2);

        // Pack y progreso: "FRACTA  3/10"
        const page = this.pages[this.page];
        ctx.font = `15px ${UI_FONT}`;
        ctx.fillStyle = UI_COLORS.textDim;
        if (page)
        {
            ctx.fillText(`${page.pack.name}   ${Progress.countCompleted(page.pack.id)}/${page.pack.levels.length}`.toUpperCase(), W / 2, this.subtitleY, 290);
            this.renderProgressBar(ctx, W, page.pack);
        }
        else
            ctx.fillText("NO LEVELS FOUND", W / 2, this.subtitleY + 120);

        this.buttons.forEach((b, i) => {
            const selected = i === this.selected;
            if (b.kind === "tile") this.renderTile(ctx, b, selected);
            else if (b.kind === "back") this.renderButton(ctx, b, selected);
            else this.renderArrow(ctx, b, selected);
        });

        this.renderInfo(ctx, W);
        ctx.restore();
    }

    // Barra de progreso del pack: un segmento por nivel, blanco si está completado
    renderProgressBar(ctx, W, pack)
    {
        const n = pack.levels.length;
        const barW = 290, barH = 8, gap = n > 30 ? 0 : 3;
        const segW = (barW - gap * (n - 1)) / n;
        const x0 = (W - barW) / 2, y = this.barY - barH / 2;
        pack.levels.forEach((id, i) => {
            ctx.fillStyle = Progress.isCompleted(id) ? UI_COLORS.text : UI_COLORS.button;
            ctx.fillRect(x0 + i * (segW + gap), y, segW, barH);
        });
        ctx.lineWidth = 1;
        ctx.strokeStyle = UI_COLORS.buttonHover;
        ctx.strokeRect(x0 - 2, y - 2, barW + 4, barH + 4);
    }

    // Casilla de nivel. Pendiente: azul como los botones del menú.
    // Completada: blanca (el color del jugador) con el número en azul y un check.
    renderTile(ctx, b, selected)
    {
        b.hover = lerp(b.hover, selected ? 1 : 0, .25);
        const done = Progress.isCompleted(b.levelId);
        const s = 1 + .08 * b.hover;
        const r = b.rect;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const w = r.w * s, h = r.h * s;

        ctx.beginPath();
        ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 10);
        ctx.fillStyle = done ? UI_COLORS.text : selected ? UI_COLORS.buttonHover : UI_COLORS.button;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = selected ? UI_COLORS.text : done ? UI_COLORS.textDim : UI_COLORS.buttonHover;
        ctx.stroke();

        // Seleccionada: contorno exterior (visible también sobre las blancas)
        if (b.hover > .05)
        {
            ctx.beginPath();
            ctx.roundRect(cx - w / 2 - 4, cy - h / 2 - 4, w + 8, h + 8, 13);
            ctx.globalAlpha *= b.hover;
            ctx.strokeStyle = UI_COLORS.text;
            ctx.stroke();
            ctx.globalAlpha /= b.hover;

            // Marcador rojo de selección
            const m = 6 * b.hover;
            ctx.fillStyle = UI_COLORS.accent;
            ctx.fillRect(cx - w / 2 + 7, cy - h / 2 + 7, m, m);
        }

        ctx.font = `${20 * s}px ${UI_FONT}`;
        ctx.fillStyle = done ? UI_COLORS.button : selected ? UI_COLORS.text : UI_COLORS.textDim;
        ctx.fillText(String(b.number), cx, cy + 1);

        // Check en la esquina inferior derecha
        if (done)
        {
            const x = cx + w / 2 - 14, y = cy + h / 2 - 12;
            ctx.beginPath();
            ctx.moveTo(x - 5, y);
            ctx.lineTo(x - 1.5, y + 3.5);
            ctx.lineTo(x + 5, y - 4);
            ctx.strokeStyle = UI_COLORS.button;
            ctx.lineWidth = 2.5;
            ctx.lineCap = ctx.lineJoin = "round";
            ctx.stroke();
        }
    }

    // Flecha para cambiar de página/pack (solo si hay más de una)
    renderArrow(ctx, b, selected)
    {
        b.hover = lerp(b.hover, selected ? 1 : 0, .25);
        const r = b.rect;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const d = b.kind === "prev" ? -1 : 1;
        const size = 7 * (1 + .15 * b.hover);

        ctx.beginPath();
        ctx.moveTo(cx + d * size, cy);
        ctx.lineTo(cx - d * size * .7, cy - size);
        ctx.lineTo(cx - d * size * .7, cy + size);
        ctx.closePath();
        ctx.fillStyle = selected ? UI_COLORS.text : UI_COLORS.textDim;
        ctx.fill();
    }

    // Nombre del nivel seleccionado (o del último seleccionado)
    renderInfo(ctx, W)
    {
        const b = this.buttons[this.lastTile];
        const level = b && LevelRegistry.get(b.levelId);
        if (!level) return;

        ctx.font = `16px ${UI_FONT}`;
        ctx.fillStyle = UI_COLORS.text;
        ctx.fillText(level.name.toUpperCase(), W / 2, this.infoY, W - 60);
    }
}
