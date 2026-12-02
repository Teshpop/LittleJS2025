// ---------------------------------------------------------------------------
// Sistema de niveles — carga y validación
//
// Levels/manifest.yaml        -> lista de packs (carpetas)
// Levels/<pack>/pack.yaml     -> datos del pack + orden de sus niveles
// Levels/<pack>/<nivel>.yaml  -> definición declarativa de cada nivel
//
// El id de un nivel es "<pack>/<nivel>" (p. ej. "campaign/level_04").
// Los niveles inválidos se descartan con un error en consola y no entran en
// la secuencia del pack, así un archivo roto no rompe el resto del juego.
// ---------------------------------------------------------------------------

const LEVELS_ROOT = "Levels/";
const MAIN_PACK = "campaign";

const DEFAULT_PLAYER_POS = [0, -7];

const LevelRegistry = {
    packs: new Map(),   // packId  -> { id, name, author, onComplete, levels: [levelId] }
    levels: new Map(),  // levelId -> { id, pack, name, author, description, player, buttons, doors, walls, hints }

    has(levelId) { return this.levels.has(levelId); },
    get(levelId) { return this.levels.get(levelId); },
    getPack(packId) { return this.packs.get(packId); },

    getFirstLevel(packId) {
        const pack = this.packs.get(packId);
        return pack && pack.levels.length ? pack.levels[0] : null;
    },

    // Escena que se carga al completar un nivel: el siguiente del pack o, si es
    // el último, el "onComplete" del pack (menu por defecto).
    getNextScene(levelId) {
        const level = this.levels.get(levelId);
        const pack = level && this.packs.get(level.pack);
        if (!pack) return "menu";
        const index = pack.levels.indexOf(levelId);
        return pack.levels[index + 1] ?? pack.onComplete;
    },
};

const fetchYaml = async (path) => {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
    return jsyaml.load(await response.text(), { filename: path });
}

// --- Validación ------------------------------------------------------------

const LEVEL_KEYS = ["name", "author", "description", "player", "buttons", "doors", "walls", "hints"];

const isFiniteNum = (n) => typeof n === "number" && Number.isFinite(n);
const isVec2Array = (v) => Array.isArray(v) && v.length === 2 && v.every(isFiniteNum);

// Devuelve el nivel normalizado o lanza un Error con todos los problemas encontrados
const validateLevel = (data, id) => {
    const errors = [];
    const warnings = [];

    if (!data || typeof data !== "object" || Array.isArray(data))
        throw new Error(`${id}: el archivo no contiene un nivel (se esperaba un objeto YAML)`);

    for (const key of Object.keys(data))
        if (!LEVEL_KEYS.includes(key)) warnings.push(`clave desconocida "${key}" (se ignora)`);

    const list = (key) => {
        if (data[key] === undefined || data[key] === null) return [];
        if (!Array.isArray(data[key])) { errors.push(`"${key}" debe ser una lista`); return []; }
        return data[key];
    }

    const vecField = (obj, key, where, fallback) => {
        const value = obj[key] ?? fallback;
        if (!isVec2Array(value)) errors.push(`${where}: "${key}" debe ser [x, y] numérico`);
        return value;
    }

    // Jugador
    const player = data.player ?? {};
    const playerPos = vecField(player, "pos", "player", DEFAULT_PLAYER_POS);
    const playerSizeValue = player.size ?? playerSize;
    if (!isFiniteNum(playerSizeValue) || playerSizeValue <= 0) errors.push(`player: "size" debe ser un número > 0`);

    // Botones
    const ids = new Set();
    const buttonsData = list("buttons").map((b, i) => {
        const where = `buttons[${i}]`;
        if (!b || typeof b !== "object") { errors.push(`${where}: debe ser un objeto`); return null; }
        if (typeof b.id !== "string" || !b.id) errors.push(`${where}: falta "id"`);
        else if (ids.has(b.id)) errors.push(`${where}: id "${b.id}" repetido`);
        else ids.add(b.id);
        if (b.opensExit !== undefined && typeof b.opensExit !== "boolean") errors.push(`${where}: "opensExit" debe ser true o false`);
        return { id: b.id, pos: vecField(b, "pos", where), opensExit: b.opensExit ?? true };
    });
    if (!buttonsData.some(b => b && b.opensExit)) warnings.push("ningún botón abre la salida: la puerta se abrirá al empezar");

    // Compuertas secundarias
    const doorsData = list("doors").map((d, i) => {
        const where = `doors[${i}]`;
        if (!d || typeof d !== "object") { errors.push(`${where}: debe ser un objeto`); return null; }
        if (!ids.has(d.button)) errors.push(`${where}: el botón "${d.button}" no existe`);
        return {
            button: d.button,
            from: vecField(d, "from", where),
            to: vecField(d, "to", where),
            size: vecField(d, "size", where, [1, 1]),
        };
    });

    // Muros
    const wallsData = list("walls").map((w, i) => {
        const where = `walls[${i}]`;
        if (!w || typeof w !== "object") { errors.push(`${where}: debe ser un objeto`); return null; }
        return { pos: vecField(w, "pos", where), size: vecField(w, "size", where, [1, 1]) };
    });

    // Indicaciones de controles en el suelo (Objects/FloorHint.js)
    const hintTypes = Object.keys(FLOOR_HINTS);
    const hintsData = list("hints").map((h, i) => {
        const where = `hints[${i}]`;
        if (!h || typeof h !== "object") { errors.push(`${where}: debe ser un objeto`); return null; }
        if (!hintTypes.includes(h.type)) errors.push(`${where}: "type" debe ser uno de: ${hintTypes.join(", ")}`);
        return { type: h.type, pos: vecField(h, "pos", where) };
    });

    for (const warning of warnings) console.warn(`[Niveles] ${id}: ${warning}`);
    if (errors.length) throw new Error(`${id}:\n  - ${errors.join("\n  - ")}`);

    return {
        name: data.name !== undefined ? String(data.name) : id,
        author: data.author !== undefined ? String(data.author) : "",
        description: data.description !== undefined ? String(data.description) : "",
        player: { pos: playerPos, size: playerSizeValue },
        buttons: buttonsData,
        doors: doorsData,
        walls: wallsData,
        hints: hintsData,
    };
}

// --- Carga -----------------------------------------------------------------

const loadPack = async (packId) => {
    const folder = `${LEVELS_ROOT}${packId}/`;
    const packData = await fetchYaml(`${folder}pack.yaml`);

    if (!packData || !Array.isArray(packData.levels))
        throw new Error(`${packId}/pack.yaml: falta la lista "levels"`);

    const pack = {
        id: packId,
        name: packData.name !== undefined ? String(packData.name) : packId,
        author: packData.author !== undefined ? String(packData.author) : "",
        onComplete: packData.onComplete !== undefined ? String(packData.onComplete) : "menu",
        levels: [],
    };

    // Se cargan en paralelo pero se registran en el orden del pack
    const results = await Promise.allSettled(packData.levels.map(async (fileName) => {
        const id = `${packId}/${fileName}`;
        const data = await fetchYaml(`${folder}${fileName}.yaml`);
        return { id, ...validateLevel(data, id) };
    }));

    results.forEach((result, i) => {
        if (result.status === "fulfilled") {
            const level = { ...result.value, pack: packId };
            if (LevelRegistry.levels.has(level.id)) {
                console.error(`[Niveles] ${level.id}: aparece dos veces en el pack, se ignora la repetición`);
                return;
            }
            LevelRegistry.levels.set(level.id, level);
            pack.levels.push(level.id);
        } else {
            console.error(`[Niveles] No se pudo cargar ${packId}/${packData.levels[i]}\n${result.reason.message}`);
        }
    });

    LevelRegistry.packs.set(packId, pack);
}

// Carga todos los packs del manifiesto. Nunca rechaza: los errores se registran
// en consola para que el juego arranque igualmente.
const loadLevelPacks = async () => {
    try {
        const manifest = await fetchYaml(`${LEVELS_ROOT}manifest.yaml`);
        const packIds = (manifest && Array.isArray(manifest.packs)) ? manifest.packs.map(String) : [];
        if (!packIds.length) console.error(`[Niveles] ${LEVELS_ROOT}manifest.yaml no declara ningún pack`);

        const results = await Promise.allSettled(packIds.map(loadPack));
        results.forEach((result, i) => {
            if (result.status === "rejected")
                console.error(`[Niveles] No se pudo cargar el pack "${packIds[i]}"\n${result.reason.message}`);
        });
    } catch (error) {
        console.error(`[Niveles] No se pudo leer el manifiesto (¿se está sirviendo el juego por http?)\n${error.message}`);
    }
}
