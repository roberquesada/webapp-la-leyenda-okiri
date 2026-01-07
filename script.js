// --- CONFIGURATION & DATA ---
const HP_LIMIT = 40;
const PP_LIMIT = 10;

const RACE_DATA = [
    {
        id: 'enano',
        name: 'Enano',
        height: '1.50m',
        weight: '90kg',
        hp: 35,
        pp: 1,
        desc: 'Bonos: FUE y CON (0)',
        bonusAttrs: ['FUE', 'CON'],
        extraPoints: 0
    },
    {
        id: 'elfo',
        name: 'Elfo',
        height: '1.90m',
        weight: '55kg',
        hp: 30,
        pp: 3,
        desc: 'Bonos: INT y VOL (0)',
        bonusAttrs: ['INT', 'VOL'],
        extraPoints: 0
    },
    {
        id: 'mediano',
        name: 'Mediano',
        height: '1.20m',
        weight: '45kg',
        hp: 25,
        pp: 2,
        desc: 'Bonos: AGI y DES (0) | +2 Puntos',
        bonusAttrs: ['AGI', 'DES'],
        extraPoints: 2
    },
    {
        id: 'humano',
        name: 'Humano',
        height: '1.80m',
        weight: '80kg',
        hp: 30,
        pp: 2,
        desc: 'Bonos: INT y DES (0) | +1 Punto',
        bonusAttrs: ['INT', 'DES'],
        extraPoints: 1
    }
];

// --- STATE MANAGEMENT ---
const defaultState = {
    general: {
        race: "",
        height: "",
        weight: "",
        level: 1,
        exp: 0,
        alignment: 0
    },
    vitals: {
        hpCurrent: 0,
        hpMax: 0,
        ppCurrent: 0,
        ppMax: 0
    },
    attributes: {
        FUE: { base: -2, extra: 0 },
        AGI: { base: -2, extra: 0 },
        DES: { base: -2, extra: 0 },
        INT: { base: -2, extra: 0 },
        VOL: { base: -2, extra: 0 },
        CON: { base: -2, extra: 0 }
    },
    equipment: {
        head: 'none',
        torso: 'none',
        legs: false,
        hands: false
    },
    weapons: {
        main: 'sin_armas',
        offhand_light: false,
        offhand_heavy: false,
        torch: false
    },
    spells: [],
    enemies: [],
    backpack: new Array(12).fill(""),
    coins: 0,
    egrid: [],
    chest: "",
    notes: ""
};

let appState = JSON.parse(localStorage.getItem('okiriAppState')) || JSON.parse(JSON.stringify(defaultState));

// --- INITIALIZATION ---
function init() {
    console.log("App Initialized");
    loadDataToUI();
    renderAttributes();
    renderSpells();
    renderEnemies();

    // Check if new character needed
    const hasData = appState.general.race && appState.general.race !== "";
    toggleGameActions(hasData);

    if (!hasData) {
        // Redirect to Settings default
        switchTab('tab-settings');
    }

    updateDerivedStats();

    // Auto-save listeners

    // Race inputs disabled
    document.getElementById('char-level').addEventListener('input', (e) => { appState.general.level = parseInt(e.target.value); saveState(); });
    document.getElementById('char-exp').addEventListener('input', (e) => { appState.general.exp = parseInt(e.target.value); saveState(); });
    document.getElementById('notes').addEventListener('input', (e) => { appState.notes = e.target.value; saveState(); });

    const chestEl = document.getElementById('storage-chest');
    if (chestEl) chestEl.addEventListener('input', (e) => { appState.chest = e.target.value; saveState(); });
}

function toggleGameActions(hasGame) {
    const btnNew = document.getElementById('btn-new-game');
    const btnExport = document.getElementById('btn-export');
    const btnImport = document.getElementById('btn-import');
    const btnDelete = document.getElementById('btn-delete');

    if (btnNew) {
        if (hasGame) {
            btnNew.disabled = true;
            if (btnExport) btnExport.disabled = false;
            // btnImport enabled
            if (btnDelete) btnDelete.disabled = false;
        } else {
            btnNew.disabled = false;
            if (btnExport) btnExport.disabled = true;
            if (btnDelete) btnDelete.disabled = true;
        }
    }
}


// --- CHARACTER CREATION WIZARD (2-STEP) ---
const ATTR_DESCRIPTIONS = {
    "FUE": "Se utiliza en la tiradas relacionadas con poner a prueba tu capacidad muscular: levantar objetos pesados, empujar, romper puertas, placar, etc. También se usa para calcular el daño de las armas 'pesadas'.",
    "AGI": "Movimientos de maniobra: saltar, esquivar, volteretas, mantener equilibrio, etc. Se usa para calcular el daño de las armas 'ligeras' y arrojadizas.",
    "DES": "Movimientos precisos y/o silenciosos: atacar, sigilo, abrir cerraduras, robar, trampas, reparaciones, costura, etc. Se usa para calcular el daño de las armas 'precisas' y a distancia (arcos y ballestas).",
    "INT": "Capacidad de aprender, procesar información y la memoria. Se utiliza para investigar, buscar, crear objetos, sanar heridas y conocimientos en general. Importante para la magia.",
    "VOL": "Es la medida de tu encanto natural, tu fuerza de voluntad y tu entereza mental. Te ayuda en interacciones sociales y a resistir el miedo o la manipulación.",
    "CON": "Se utiliza en las tiradas de aguante físico: resistir venenos, enfermedades, cansancio, frío, hambre, etc. Determina tus puntos de vida iniciales."
};

let wizRaceId = null;
let wizPoints = 0;
let wizAttrs = {};

function startNewGame() {
    if (appState.general.race) return; // Safety
    showCreationModal();
}

function showCreationModal() {
    const modal = document.getElementById('creation-modal');

    // Reset to Step 1
    document.getElementById('step-race').style.display = 'block';
    document.getElementById('step-attributes').style.display = 'none';

    wizRaceId = null;
    wizPoints = 0;

    renderRaceSelection();
    updateNextBtn();

    modal.classList.add('active');
}

function renderRaceSelection() {
    const container = document.getElementById('race-selection-container');
    container.innerHTML = '';

    RACE_DATA.forEach(race => {
        const card = document.createElement('div');
        card.className = 'race-card';
        card.id = `race-card-${race.id}`;
        card.onclick = () => selectWizRace(race.id);

        card.innerHTML = `
            <div class="race-title">${race.name}</div>
            <div class="race-stats">
                <div><span class="race-highlight">PV:</span> ${race.hp} | <span class="race-highlight">PP:</span> ${race.pp}</div>
                <div>${race.height}, ${race.weight}</div>
                <div style="margin-top:4px; font-style:italic;">${race.desc}</div>
            </div>
        `;
        container.appendChild(card);
    });
}

function selectWizRace(raceId) {
    wizRaceId = raceId;
    document.querySelectorAll('.race-card').forEach(el => el.classList.remove('selected'));
    document.getElementById(`race-card-${raceId}`).classList.add('selected');
    updateNextBtn();
}

function updateNextBtn() {
    const btn = document.getElementById('btn-next-step');
    if (wizRaceId) {
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
    } else {
        btn.style.opacity = "0.5";
        btn.style.pointerEvents = "none";
    }
}

function goToAttributeStep() {
    if (!wizRaceId) return;

    // Init Attributes for the Race
    const race = RACE_DATA.find(r => r.id === wizRaceId);

    // Base Points = 6 + Extra
    wizPoints = 6 + race.extraPoints;

    // Init temp attrs
    wizAttrs = {
        FUE: -2, AGI: -2, DES: -2, INT: -2, VOL: -2, CON: -2
    };

    // Apply Bonus (Start at 0)
    race.bonusAttrs.forEach(attr => {
        wizAttrs[attr] = 0;
    });

    renderWizAttributes();

    document.getElementById('step-race').style.display = 'none';
    document.getElementById('step-attributes').style.display = 'block';
}

function backToRaceStep() {
    document.getElementById('step-race').style.display = 'block';
    document.getElementById('step-attributes').style.display = 'none';
}

function renderWizAttributes() {
    const list = document.getElementById('creation-attributes-container');
    list.innerHTML = '';

    document.getElementById('creation-points').textContent = wizPoints;

    const attrs = ["FUE", "AGI", "DES", "INT", "VOL", "CON"];

    attrs.forEach(key => {
        const val = wizAttrs[key];
        const race = RACE_DATA.find(r => r.id === wizRaceId);
        const isBonus = race.bonusAttrs.includes(key);
        const minVal = isBonus ? 0 : -2;
        const maxVal = 1; // Cap at +1 for creation

        const div = document.createElement('div');
        div.className = 'stat-box';
        div.style.marginBottom = '0';
        div.style.padding = '0.5rem';

        // Color code value
        let color = 'var(--text-secondary)';
        if (val > 0) color = 'var(--accent-gold)';
        if (val === 0) color = 'var(--text-primary)';
        if (val < 0) color = 'var(--accent-red)';

        div.innerHTML = `
            <div style="display:flex; justify-content:center; align-items:center; margin-bottom:0.2rem;">
                <span class="stat-label" style="margin:0;">${key}</span>
                <i class="fas fa-question-circle" onclick="showAttrInfo('${key}')"></i>
            </div>
            <div class="flex-row" style="justify-content:center; margin-top:0.5rem;">
                <button class="btn-icon small" onclick="adjustWizAttr('${key}', -1, ${minVal})">-</button>
                <span style="font-size:1.4rem; font-weight:bold; width:30px; text-align:center; color:${color}">${val > 0 ? '+' + val : val}</span>
                <button class="btn-icon small" onclick="adjustWizAttr('${key}', 1, ${maxVal})">+</button>
            </div>
        `;
        list.appendChild(div);
    });

    updateFinishBtn();
}

function showAttrInfo(key) {
    const desc = ATTR_DESCRIPTIONS[key] || "Sin descripción disponible.";
    const titles = {
        "FUE": "FUERZA",
        "AGI": "AGILIDAD",
        "DES": "DESTREZA",
        "INT": "INTELIGENCIA",
        "VOL": "VOLUNTAD",
        "CON": "CONSTITUCIÓN"
    };

    document.getElementById('info-title').textContent = (titles[key] || key);
    document.getElementById('info-desc').textContent = desc;
    document.getElementById('info-modal').style.display = 'flex';
}

function closeInfoModal() {
    document.getElementById('info-modal').style.display = 'none';
}

function adjustWizAttr(attr, delta, limitVal) {
    const current = wizAttrs[attr];
    const next = current + delta;

    // Bounds Check
    // If delta positive: Check Max (1) and check Points
    if (delta > 0) {
        if (next > 1) return; // Hard Cap +1
        if (wizPoints <= 0) return; // No points
        wizPoints--;
    }
    // If delta negative: Check Min (limitVal)
    else {
        if (next < limitVal) return; // Below race start
        wizPoints++;
    }

    wizAttrs[attr] = next;
    renderWizAttributes();
}

function updateFinishBtn() {
    const btn = document.getElementById('btn-finish-creation');
    if (wizPoints === 0) {
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
        btn.innerHTML = `GUARDAR Y EMPEZAR`;
    } else {
        btn.style.opacity = "0.5";
        btn.style.pointerEvents = "none";
        btn.innerHTML = `GASTA LOS PUNTOS (${wizPoints})`;
    }
}


function finishCreation() {
    if (!wizRaceId) return;

    const race = RACE_DATA.find(r => r.id === wizRaceId);

    // Commit State
    appState.general.race = race.name;
    appState.general.height = race.height;
    appState.general.weight = race.weight;

    appState.vitals.hpMax = race.hp;
    appState.vitals.hpCurrent = race.hp;
    appState.vitals.ppMax = race.pp;
    appState.vitals.ppCurrent = race.pp;

    // Commit Attributes
    Object.keys(wizAttrs).forEach(k => {
        appState.attributes[k].base = wizAttrs[k];
        appState.attributes[k].extra = 0;
    });

    saveState();
    loadDataToUI();
    renderAttributes();
    updateDerivedStats();
    toggleGameActions(true);

    document.getElementById('creation-modal').classList.remove('active');

    // Auto switch to Hero tab
    switchTab('tab-character');
}

function cancelCreation() {
    document.getElementById('creation-modal').classList.remove('active');
    wizRaceId = null;
}

function resetCharacter() {
    if (confirm("⚠ PELIGRO ⚠\n\n¿Estás seguro de BORRAR toda la partida?\nSe borrarán todos los datos y tendrás que crear un personaje nuevo.")) {
        // Clear State
        appState = JSON.parse(JSON.stringify(defaultState));
        appState.backpack = new Array(12).fill("");
        localStorage.removeItem('okiriAppState');

        // Update UI
        loadDataToUI();
        renderAttributes();
        renderSpells();
        renderEnemies();
        toggleGameActions(false); // Enable 'New Game'

        alert("Partida borrada. Puedes crear una nueva en 'Ajustes'.");
        switchTab('tab-settings');
    }
}

// --- CONFIGURATION ---
function triggerImport() {
    if (appState.general.race) {
        if (!confirm("⚠ ATENCIÓN ⚠\n\nYa tienes una partida en curso.\nSi importas un archivo, SOBREESCRIBIRÁS los datos actuales.\n¿Deseas continuar?")) {
            return;
        }
    }
    document.getElementById('import-file').click();
}

function exportData() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    const date = new Date().toISOString().split('T')[0];
    downloadAnchor.setAttribute("download", `okiri_save_${date}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function importData(inputElement) {
    const file = inputElement.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const json = JSON.parse(e.target.result);
            if (json.general && json.vitals && json.attributes) {
                appState = json;
                saveState();
                alert("Partida importada correctamente.");
                location.reload();
            } else {
                throw new Error("Formato inválido: Faltan datos esenciales.");
            }
        } catch (err) {
            alert("Error al importar: Archivo inválido o corrupto.");
            console.error(err);
        }
    };
    reader.readAsText(file);
    inputElement.value = '';
}


// --- TAB SWITCHING ---
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const navButtons = document.querySelectorAll('.nav-item');
    navButtons.forEach(btn => {
        if (btn.getAttribute('onclick').includes(tabId)) {
            btn.classList.add('active');
        }
    });
}

function showWeaponTab(type) {
    document.querySelectorAll('.weapon-section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.subnav-btn').forEach(el => el.classList.remove('active'));

    if (type === 'dominant') {
        document.getElementById('weapon-dominant').classList.add('active');
    } else if (type === 'twohand') {
        document.getElementById('weapon-twohand').classList.add('active');
    } else if (type === 'offhand') {
        document.getElementById('weapon-offhand').classList.add('active');
    }

    if (event && event.target) event.target.classList.add('active');
}


// --- HELPER FOR STATS ---
// Rendering main Attr grid on Hero tab
// Rendering main Attr grid on Hero tab
function renderAttributes() {
    // Only updates values now, structure is static in HTML
    const keys = ["FUE", "AGI", "DES", "INT", "VOL", "CON"];

    keys.forEach(key => {
        const attr = appState.attributes[key];
        const total = (attr.base || 0) + (attr.extra || 0);

        const elBase = document.getElementById(`attr-base-${key}`);
        const elExtra = document.getElementById(`attr-extra-${key}`);
        const elTotal = document.getElementById(`attr-total-${key}`);

        if (elBase) elBase.textContent = attr.base;
        if (elExtra) elExtra.value = attr.extra;
        if (elTotal) {
            elTotal.textContent = total > 0 ? '+' + total : total;
            // Color logic for total
            if (total > 0) elTotal.style.color = 'var(--accent-gold)';
            else if (total < 0) elTotal.style.color = 'var(--accent-red)';
            else elTotal.style.color = 'var(--text-secondary)';
        }
    });
}


function updateAttr(attr, type, value) {
    appState.attributes[attr][type] = parseInt(value) || 0;
    saveState();
    renderAttributes(); // Re-render to update Totals
    updateDerivedStats();
}


function adjustStat(statId, delta) {
    if (statId === 'hp-max' || statId === 'pp-max') {
        if (delta > 0) {
            const label = statId === 'hp-max' ? 'VIDA MÁXIMA' : 'PODER MÁXIMO';
            if (!confirm(`¿Estás seguro de aumentar tu ${label} permanentemente?`)) return;
        }
    }
    if (statId === 'hp-current') {
        appState.vitals.hpCurrent += delta;
        if (appState.vitals.hpCurrent > appState.vitals.hpMax) appState.vitals.hpCurrent = appState.vitals.hpMax;
        if (appState.vitals.hpCurrent < 0) appState.vitals.hpCurrent = 0;

    } else if (statId === 'hp-max') {
        appState.vitals.hpMax += delta;
        if (appState.vitals.hpMax > HP_LIMIT) appState.vitals.hpMax = HP_LIMIT;
        if (appState.vitals.hpMax < 1) appState.vitals.hpMax = 1;
        if (appState.vitals.hpCurrent > appState.vitals.hpMax) appState.vitals.hpCurrent = appState.vitals.hpMax;

    } else if (statId === 'pp-current') {
        appState.vitals.ppCurrent += delta;
        if (appState.vitals.ppCurrent > appState.vitals.ppMax) appState.vitals.ppCurrent = appState.vitals.ppMax;
        if (appState.vitals.ppCurrent < 0) appState.vitals.ppCurrent = 0;

    } else if (statId === 'pp-max') {
        appState.vitals.ppMax += delta;
        if (appState.vitals.ppMax > PP_LIMIT) appState.vitals.ppMax = PP_LIMIT;
        if (appState.vitals.ppMax < 0) appState.vitals.ppMax = 0;
        if (appState.vitals.ppCurrent > appState.vitals.ppMax) appState.vitals.ppCurrent = appState.vitals.ppMax;
    }

    saveState();
    updateDerivedStats();
}


// --- SPELLS & ENEMIES ---

function renderSpells() {
    const list = document.getElementById('spells-list');
    if (!list) return;
    list.innerHTML = '';

    if (!appState.spells) appState.spells = [];

    if (appState.spells.length === 0) {
        list.innerHTML = '<div class="list-placeholder" style="color:var(--text-secondary); font-style:italic;">No tienes hechizos.</div>';
        return;
    }

    appState.spells.forEach((spell, index) => {
        const item = document.createElement('div');
        item.className = 'spell-item flex-row';
        item.innerHTML = `
            <input type="text" value="${spell.name}" placeholder="Nombre" onchange="updateSpell(${index}, 'name', this.value)" style="flex:2;">
            <input type="text" value="${spell.difficulty}" placeholder="Dificultad" onchange="updateSpell(${index}, 'difficulty', this.value)" style="flex:1;">
            <button class="btn-icon" onclick="removeSpell(${index})" style="color:var(--accent-red);"><i class="fas fa-trash"></i></button>
        `;
        list.appendChild(item);
    });
}

function addSpell() {
    if (!appState.spells) appState.spells = [];
    appState.spells.push({ name: "", difficulty: "" });
    saveState();
    renderSpells();
}

function updateSpell(index, field, value) {
    appState.spells[index][field] = value;
    saveState();
}

function removeSpell(index) {
    appState.spells.splice(index, 1);
    saveState();
    renderSpells();
}

function renderEnemies() {
    const list = document.getElementById('enemies-container');
    if (!list) return;
    list.innerHTML = '';

    if (!appState.enemies) appState.enemies = [];

    appState.enemies.forEach((enemy, index) => {
        const item = document.createElement('div');
        item.className = 'enemy-item grid-3';
        item.style.marginBottom = '5px';
        item.innerHTML = `
            <input type="text" value="${enemy.name}" placeholder="Nombre" onchange="updateEnemy(${index}, 'name', this.value)">
            <input type="text" value="${enemy.life}" placeholder="Vida" onchange="updateEnemy(${index}, 'life', this.value)">
            <input type="text" value="${enemy.mods}" placeholder="Mods" onchange="updateEnemy(${index}, 'mods', this.value)">
        `;
        // TODO: Add delete button for enemies (maybe long press or extra column? Keeping simple for now)
        list.appendChild(item);
    });
}

function addEnemy() {
    if (!appState.enemies) appState.enemies = [];
    appState.enemies.push({ name: "", life: "", mods: "" });
    saveState();
    renderEnemies();
}

function updateEnemy(index, field, value) {
    appState.enemies[index][field] = value;
    saveState();
}

// --- DICE ROLLER ---
function setAlignment(val) {
    appState.general.alignment = parseInt(val);
    saveState();
    updateAlignmentUI();
}

function updateAlignmentUI() {
    const val = appState.general.alignment || 0;
    // Clear active classes
    document.querySelectorAll('.align-step').forEach(el => {
        el.classList.remove('active');
        if (parseInt(el.dataset.val) === val) {
            el.classList.add('active');
        }
    });
}

function openDiceModal() {
    document.getElementById('dice-modal').classList.add('active');
    // Reset state
    document.getElementById('dice-result').textContent = "?";
    document.getElementById('dice-display-box').className = 'dice-box';
    document.getElementById('dice-message').textContent = "";
    document.getElementById('dice-breakdown').style.display = 'none';
}

function closeDiceModal() {
    document.getElementById('dice-modal').classList.remove('active');
}

function rollD10() {
    const elResult = document.getElementById('dice-result');
    const elBox = document.getElementById('dice-display-box');
    const elMsg = document.getElementById('dice-message');
    const elBreakdown = document.getElementById('dice-breakdown');

    // Reset before roll
    elBox.className = 'dice-box';
    elMsg.textContent = "Rodando...";
    elBreakdown.style.display = 'none';

    let cycles = 0;
    const maxCycles = 15;

    const interval = setInterval(() => {
        elResult.textContent = Math.floor(Math.random() * 10) + 1;
        cycles++;

        if (cycles >= maxCycles) {
            clearInterval(interval);
            finalizeRoll();
        }
    }, 80);
}

function finalizeRoll() {
    const roll = Math.floor(Math.random() * 10) + 1;
    const elResult = document.getElementById('dice-result');
    const elBox = document.getElementById('dice-display-box');
    const elMsg = document.getElementById('dice-message');
    const elBreakdown = document.getElementById('dice-breakdown');

    elResult.textContent = roll;

    if (roll === 1) {
        // Critical Failure
        elBox.classList.add('dice-crit-fail');
        elMsg.textContent = "¡PIFIA! (Fallo Automático)";
        elMsg.style.color = "var(--accent-red)";
    } else if (roll === 10) {
        // Critical Success
        elBox.classList.add('dice-crit-success');
        elMsg.textContent = "¡CRÍTICO! (Éxito Automático)";
        elMsg.style.color = "var(--accent-gold)";
    } else {
        // Normal
        elMsg.textContent = "Resultado Normal";
        elMsg.style.color = "var(--text-secondary)";

        // Show Breakdown
        renderDiceBreakdown(roll);
        elBreakdown.style.display = 'block';
    }
}

function renderDiceBreakdown(roll) {
    const list = document.getElementById('dice-attr-list');
    list.innerHTML = '';

    const attrs = ["FUE", "AGI", "DES", "INT", "VOL", "CON"];

    attrs.forEach(key => {
        const attrTotal = (appState.attributes[key].base || 0) + (appState.attributes[key].extra || 0);
        const finalVal = roll + attrTotal;

        const div = document.createElement('div');
        div.style.fontSize = "0.9rem";
        div.style.padding = "4px";
        div.style.borderBottom = "1px solid var(--border-color)";
        div.innerHTML = `
            <span style="font-weight:bold; color:var(--text-secondary);">${key}:</span> 
            <span style="font-weight:bold; color:var(--accent-gold); float:right;">${finalVal}</span>
        `;
        list.appendChild(div);
    });
}

const weaponStats = {
    'sin_armas': { attr: 'CON', tc: 0, dmg: 1 },
    'cuchillo': { attr: 'AGI', tc: 2, dmg: 4 },
    'daga': { attr: 'AGI', tc: 3, dmg: 4 },
    'espada_corta': { attr: 'DES', tc: 3, dmg: 5 },
    'espada': { attr: 'DES', tc: 3, dmg: 6 },
    'hacha': { attr: 'DES', tc: 2, dmg: 6 },
    'espadon': { attr: 'FUE', tc: 2, dmg: 8 },
    'hacha_doble': { attr: 'FUE', tc: 2, dmg: 8 }
};

function getAttrValue(attrName) {
    if (!appState.attributes[attrName]) return 0;
    return (appState.attributes[attrName].base || 0) + (appState.attributes[attrName].extra || 0);
}

function updateDerivedStats() {
    // Basic Vitals UI - Update numbers only
    const elHpCur = document.getElementById('hp-current-display');
    const elHpMax = document.getElementById('hp-max-display');
    const elPpCur = document.getElementById('pp-current-display');
    const elPpMax = document.getElementById('pp-max-display');

    if (elHpCur) elHpCur.textContent = appState.vitals.hpCurrent;
    if (elHpMax) elHpMax.textContent = appState.vitals.hpMax;

    if (elPpCur) elPpCur.textContent = appState.vitals.ppCurrent;
    if (elPpMax) elPpMax.textContent = appState.vitals.ppMax;

    // Combat Stats Calc
    const weaponKey = appState.weapons.main || 'sin_armas';
    const weapon = weaponStats[weaponKey] || weaponStats['sin_armas'];

    const attrVal = getAttrValue(weapon.attr);
    const fueVal = getAttrValue('FUE');

    let tc = attrVal + weapon.tc;
    let dmg = fueVal + weapon.dmg;

    // Shield modifiers
    if (appState.weapons.offhand_light) { tc -= 1; }
    if (appState.weapons.offhand_heavy) { tc -= 2; }

    // UI Update
    const elTc = document.getElementById('combat-tc');
    const elDmg = document.getElementById('combat-dmg');
    const elTcDet = document.getElementById('combat-tc-detail');

    if (elTc) elTc.textContent = tc;
    if (elDmg) elDmg.textContent = dmg;
    if (elTcDet) elTcDet.textContent = `Atrib (${weapon.attr}) + Arma (${weapon.tc})`;
}




function loadDataToUI() {
    // General
    const inputs = {

        'char-race': appState.general.race,
        'char-height': appState.general.height || "",
        'char-weight': appState.general.weight || "",
        'char-level': appState.general.level || 1,
        'char-exp': appState.general.exp || 0
    };

    for (const [id, value] of Object.entries(inputs)) {
        const el = document.getElementById(id);
        if (el) el.value = value;
    }

    // Notes
    const notesEl = document.getElementById('notes');
    if (notesEl) notesEl.value = appState.notes || "";

    updateAlignmentUI();

    // Vitals
    if (document.getElementById('hp-max-display')) document.getElementById('hp-max-display').textContent = appState.vitals.hpMax || 40;
    if (document.getElementById('hp-current-display')) document.getElementById('hp-current-display').textContent = appState.vitals.hpCurrent;
    if (document.getElementById('pp-max-display')) document.getElementById('pp-max-display').textContent = appState.vitals.ppMax || 10;
    if (document.getElementById('pp-current-display')) document.getElementById('pp-current-display').textContent = appState.vitals.ppCurrent;


    // Equipment Load
    if (document.getElementById('equip-head')) document.getElementById('equip-head').value = appState.equipment.head || 'none';
    if (document.getElementById('equip-torso')) document.getElementById('equip-torso').value = appState.equipment.torso || 'none';
    if (document.getElementById('equip-legs')) document.getElementById('equip-legs').checked = appState.equipment.legs;
    if (document.getElementById('equip-hands')) document.getElementById('equip-hands').checked = appState.equipment.hands;

    // Weapons Load (Radio)
    const wVal = appState.weapons.main || 'sin_armas';
    const radio = document.querySelector(`input[name="weapon-main"][value="${wVal}"]`);
    if (radio) radio.checked = true;

    if (document.getElementById('w-shield-light')) document.getElementById('w-shield-light').checked = appState.weapons.offhand_light;
    if (document.getElementById('w-shield-heavy')) document.getElementById('w-shield-heavy').checked = appState.weapons.offhand_heavy;
    if (document.getElementById('w-torch')) document.getElementById('w-torch').checked = appState.weapons.torch;

    // Chest Load
    if (document.getElementById('storage-chest')) document.getElementById('storage-chest').value = appState.chest || "";
    if (document.getElementById('inventory-coins')) document.getElementById('inventory-coins').value = appState.coins || 0;

    renderBackpack();
    renderEGrid();

}

// --- BACKPACK ---
function renderBackpack() {
    const container = document.getElementById('backpack-container');
    if (!container) return;
    container.innerHTML = '';

    if (!appState.backpack) appState.backpack = new Array(12).fill("");

    for (let i = 0; i < 12; i++) {
        const row = document.createElement('div');
        row.className = 'backpack-item';
        row.innerHTML = `
            <span class="backpack-num">${i + 1}.</span>
            <input type="text" value="${appState.backpack[i] || ''}" placeholder="Vacío" onchange="updateBackpack(${i}, this.value)">
        `;
        container.appendChild(row);
    }
}

function updateBackpack(index, value) {
    appState.backpack[index] = value;
    saveState();
}

function updateCoins(val) {
    appState.coins = parseInt(val) || 0;
    saveState();
}

// --- E-GRID ---
function renderEGrid() {
    const container = document.getElementById('egrid-container');
    if (!container) return;
    container.innerHTML = '';

    if (!appState.egrid) appState.egrid = [];

    for (let i = 1; i <= 140; i++) {
        const id = 'E' + String(i).padStart(3, '0');
        const isActive = appState.egrid.includes(id);

        const cell = document.createElement('div');
        cell.className = `e-cell ${isActive ? 'active' : ''}`;
        cell.textContent = id;
        cell.onclick = () => toggleECell(id);
        container.appendChild(cell);
    }
}

function toggleECell(id) {
    if (appState.egrid.includes(id)) {
        appState.egrid = appState.egrid.filter(x => x !== id);
    } else {
        appState.egrid.push(id);
    }
    saveState();
    renderEGrid();
}

function saveState() {
    localStorage.setItem('okiriAppState', JSON.stringify(appState));
}

function updateWeapon(type, value) {
    if (type === 'main') {
        appState.weapons.main = value;
    } else {
        appState.weapons[type] = value;
    }
    saveState();
    updateDerivedStats();
}

function updateEquip(type, value) {
    appState.equipment[type] = value;
    saveState();
}

// Run init
window.onload = init;
