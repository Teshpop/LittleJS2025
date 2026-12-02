// ---------------------------------------------------------------------------
// Progreso del jugador: niveles completados, guardados en localStorage.
// Se identifica cada nivel por su id "<pack>/<nivel>" (ver LevelLoader.js).
// Para borrar el progreso desde la consola: Progress.reset()
// ---------------------------------------------------------------------------

const PROGRESS_STORAGE_KEY = "fracta.progress";

const Progress = {
    completed: new Set(),

    load() {
        try {
            const data = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || "{}");
            if (Array.isArray(data.completed)) this.completed = new Set(data.completed.map(String));
        } catch (error) {
            console.warn("[Progreso] No se pudo leer el progreso guardado", error);
        }
    },

    save() {
        try {
            localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ completed: [...this.completed] }));
        } catch (error) {
            console.warn("[Progreso] No se pudo guardar el progreso", error);
        }
    },

    isCompleted(levelId) { return this.completed.has(levelId); },

    markCompleted(levelId) {
        if (!levelId || this.completed.has(levelId)) return;
        this.completed.add(levelId);
        this.save();
    },

    countCompleted(packId) {
        const pack = LevelRegistry.getPack(packId);
        return pack ? pack.levels.filter(id => this.completed.has(id)).length : 0;
    },

    // Primer nivel sin completar del pack (o el primero si ya están todos)
    getNextLevel(packId) {
        const pack = LevelRegistry.getPack(packId);
        if (!pack || !pack.levels.length) return null;
        return pack.levels.find(id => !this.completed.has(id)) ?? pack.levels[0];
    },

    reset() {
        this.completed.clear();
        this.save();
    },
};

Progress.load();
