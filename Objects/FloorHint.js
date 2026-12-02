// Indicaciones de controles "pintadas" en el suelo de la sala (UI diegética).
// Se dibujan con Canvas 2D en mainContext: esa capa queda por encima del fondo y por
// debajo de todo lo que pinta WebGL (muros, jugador, botones), así que los objetos
// pasan por encima como si fuera el suelo, y el shader CRT las afecta como al resto.
// Se declaran en el YAML del nivel: hints: [{ type: move, pos: [x, y] }]

const FLOOR_HINT_COLORS = {
    line: [0, 25, 112],      // #001970 (UI)
    fill: [0, 16, 41],       // color de los muros
    lit: [255, 255, 255],    // tecla pulsada
    accent: [255, 0, 0],     // rojo de los botones
};

// Cada tipo: teclas (inputData code) que lo iluminan y función de dibujo en unidades locales (y hacia arriba)
const FLOOR_HINTS = {
    move: {
        keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
        draw(h) {
            const caps = [
                ['ArrowUp',    0,     .7, 0,       'W'],
                ['ArrowLeft', -1.4, -.7, -PI / 2, 'A'],
                ['ArrowDown',  0,    -.7, PI,      'S'],
                ['ArrowRight', 1.4, -.7, PI / 2,  'D'],
            ];
            for (const [key, x, y, angle, alt] of caps)
            {
                const lit = h.glow(key);
                h.keycap(x, y, lit, alt);
                h.triangle(x, y, .4, angle, h.legend(lit));
            }
        },
    },
    split: {
        keys: ['KeyP', 'KeyX'],
        draw(h) {
            const lit = h.glow('KeyP', 'KeyX');
            h.keycap(-1.8, 0, lit, 'X', 'P');
            // Un fragmento grande -> dos pequeños
            const c = h.mix(FLOOR_HINT_COLORS.line, FLOOR_HINT_COLORS.lit, lit);
            h.square(0, 0, 1, c);
            h.triangle(1.05, 0, .3, PI / 2, h.legend(lit));
            const gap = .1 + .25 * lit;
            h.square(1.85 - gap, 0, .7, c);
            h.square(2.6 + gap, 0, .7, c);
        },
    },
    switch: {
        keys: ['KeyO', 'KeyZ'],
        draw(h) {
            const lit = h.glow('KeyO', 'KeyZ');
            h.keycap(-1.8, 0, lit, 'Z', 'O');
            // Fragmento activo (claro) <-> inactivo (oscuro); al pulsar se intercambian
            const on = h.mix(FLOOR_HINT_COLORS.line, FLOOR_HINT_COLORS.lit, .35 + .65 * lit);
            const off = FLOOR_HINT_COLORS.line;
            h.square(0, 0, .8, lit > .5 ? off : on);
            h.square(2.2, 0, .8, lit > .5 ? on : off);
            const c = h.legend(lit);
            h.triangle(1.1, .22, .24, -PI / 2, c);
            h.triangle(1.1, -.22, .24, PI / 2, c);
        },
    },
    restart: {
        keys: ['KeyR'],
        draw(h) {
            const lit = h.glow('KeyR');
            h.keycap(-.9, 0, lit, '', 'R');
            const c = h.mix(FLOOR_HINT_COLORS.line, FLOOR_HINT_COLORS.lit, lit);
            h.arc(.7, 0, .45, .6, 2 * PI - .5, c);
        },
    },
};

class FloorHint extends EngineObject
{
    constructor(type, pos)
    {
        super(pos, vec2());
        this.type = FLOOR_HINTS[type];
        this.glowLevel = {};          // brillo suavizado por tecla
        this.spawnTime = time;
    }

    update()
    {
        for (const key of this.type.keys)
            this.glowLevel[key] = lerp(this.glowLevel[key] || 0, keyIsDown(key) ? 1 : 0, .3);
    }

    render()
    {
        const ctx = mainContext;
        ctx.save();
        // Se "enciende" al empezar el nivel con un pequeño parpadeo
        const t = (time - this.spawnTime) / .6;
        ctx.globalAlpha = t >= 1 ? 1 : clamp(t) * (sin(t * 40) > -.3 ? 1 : .3);
        this.type.draw(this.helpers(ctx));
        ctx.restore();
    }

    // Primitivas en unidades locales del hint (mundo, y hacia arriba)
    helpers(ctx)
    {
        const S = cameraScale;
        const pt = (x, y) => worldToScreen(vec2(this.pos.x + x, this.pos.y + y));
        const css = ([r, g, b]) => `rgb(${r | 0},${g | 0},${b | 0})`;

        const h = {
            glow: (...keys) => Math.max(...keys.map(k => this.glowLevel[k] || 0)),
            mix: (a, b, p) => a.map((v, i) => v + (b[i] - v) * p),
            // Tono de letras y flechas: más claro que el contorno para que se lea a través del CRT
            legend: (lit) => h.mix(FLOOR_HINT_COLORS.line, FLOOR_HINT_COLORS.lit, .45 + .55 * lit),

            keycap(x, y, lit, alt = '', label = '') {
                const p = pt(x, y), s = 1.3 * S;
                ctx.beginPath();
                ctx.roundRect(p.x - s / 2, p.y - s / 2, s, s, .2 * S);
                ctx.fillStyle = css(h.mix(FLOOR_HINT_COLORS.fill, FLOOR_HINT_COLORS.line, lit));
                ctx.fill();
                ctx.lineWidth = .07 * S;
                ctx.strokeStyle = css(h.mix(FLOOR_HINT_COLORS.line, FLOOR_HINT_COLORS.lit, lit));
                ctx.stroke();

                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = css(h.legend(lit));
                if (label)
                {
                    ctx.font = `${.7 * S}px ${UI_FONT}`;
                    ctx.fillText(label, p.x, p.y + .03 * S);
                }
                if (alt)
                {
                    // Tecla alternativa, pequeña en la esquina como en un teclado real
                    ctx.font = `${.34 * S}px ${UI_FONT}`;
                    ctx.fillText(alt, p.x + .38 * S, p.y - .36 * S);
                }
            },

            square(x, y, size, color) {
                const p = pt(x, y), s = size * S;
                ctx.fillStyle = css(color);
                ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
            },

            // Triángulo que apunta hacia arriba girado "angle" (en sentido horario en pantalla)
            triangle(x, y, size, angle, color) {
                const p = pt(x, y), s = size * S;
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(angle);
                ctx.beginPath();
                ctx.moveTo(0, -s * .6);
                ctx.lineTo(s * .6, s * .4);
                ctx.lineTo(-s * .6, s * .4);
                ctx.closePath();
                ctx.fillStyle = css(color);
                ctx.fill();
                ctx.restore();
            },

            // Arco (ángulos de pantalla, sentido horario) con punta de flecha al final
            arc(x, y, radius, start, end, color) {
                const p = pt(x, y), r = radius * S;
                ctx.beginPath();
                ctx.arc(p.x, p.y, r, start, end);
                ctx.lineWidth = .13 * S;
                ctx.strokeStyle = css(color);
                ctx.stroke();

                const tip = vec2(p.x + r * Math.cos(end), p.y + r * Math.sin(end));
                const dir = vec2(-Math.sin(end), Math.cos(end)); // tangente en sentido horario
                const s = .34 * S;
                ctx.save();
                ctx.translate(tip.x, tip.y);
                ctx.rotate(Math.atan2(dir.x, -dir.y));
                ctx.beginPath();
                ctx.moveTo(0, -s * .6);
                ctx.lineTo(s * .6, s * .4);
                ctx.lineTo(-s * .6, s * .4);
                ctx.closePath();
                ctx.fillStyle = css(color);
                ctx.fill();
                ctx.restore();
            },
        };
        return h;
    }
}
