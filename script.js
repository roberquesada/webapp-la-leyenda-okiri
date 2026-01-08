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

const DEFAULT_ITEMS = {
    head: [
        { id: 'h_none', name: 'Nada', dmg: 0 },
        { id: 'h_light', name: 'Casco ligero', dmg: -1 },
        { id: 'h_heavy', name: 'Yelmo', dmg: -2, bonusAttr: 'INT', bonusVal: -1 }
    ],
    torso: [
        { id: 't_none', name: 'Nada', dmg: 0 },
        { id: 't_light', name: 'Armadura ligera', dmg: -1 },
        { id: 't_med', name: 'Armadura media', dmg: -2, bonusAttr: 'AGI', bonusVal: -1 },
        { id: 't_heavy', name: 'Armadura pesada', dmg: -3, bonusAttr: 'AGI', bonusVal: -2 }
    ],
    legs: [
        { id: 'l_none', name: 'Nada', dmg: 0 },
        { id: 'l_greaves', name: 'Grebas', dmg: -1 }
    ],
    hands: [
        { id: 'g_none', name: 'Nada', dmg: 0 },
        { id: 'g_bracers', name: 'Brazales', dmg: -1 }
    ],
    weapons: [
        { id: 'w_none', name: 'Sin armas', attr: 'CON', tc: 0, dmg: 1 },
        { id: 'w_knife', name: 'Cuchillo', attr: 'AGI', tc: 2, dmg: 4 },
        { id: 'w_dagger', name: 'Daga', attr: 'AGI', tc: 3, dmg: 4 },
        { id: 'w_shortsword', name: 'Espada corta / Maza', attr: 'DES', tc: 3, dmg: 5 },
        { id: 'w_sword', name: 'Espada / Cimitarra', attr: 'DES', tc: 3, dmg: 6 },
        { id: 'w_axe', name: 'Hacha', attr: 'DES', tc: 2, dmg: 6 },
        // Two Handed
        { id: 'w_greatsword', name: 'Espadón', attr: 'FUE', tc: 2, dmg: 8, twoHanded: true },
        { id: 'w_greataxe', name: 'Hacha doble filo', attr: 'FUE', tc: 2, dmg: 8, twoHanded: true }
    ],
    offhand: [
        { id: 'o_none', name: 'Nada', tc: 0 },
        { id: 'o_shield_s', name: 'Escudo ligero', tc: -1, loc: -2 },
        { id: 'o_shield_l', name: 'Escudo pesado', tc: -2, loc: -3 },
        { id: 'o_torch', name: 'Antorcha', tc: 0 }
    ],
    consumables: [
        { id: 'c_bread', name: 'Pan', type: 'consumable', effect: 'hp', val: 10, desc: 'Restaura +10 PV' },
        { id: 'c_cheese', name: 'Queso', type: 'consumable', effect: 'hp', val: 5, desc: 'Restaura +5 PV' }
    ]
};

// --- STATE MANAGEMENT ---
const defaultState = {
    general: {
        race: "",
        height: "",
        weight: "",
        level: 1,
        exp: 0,
        alignment: 0,
        dominantHand: "right" // 'right' or 'left'
    },
    equipment: {
        head: { name: "", active: false, bonusAttr: "", bonusVal: 0 },
        torso: { name: "", active: false, bonusAttr: "", bonusVal: 0 },
        legs: { name: "", active: false, bonusAttr: "", bonusVal: 0 },
        hands: { name: "", active: false, bonusAttr: "", bonusVal: 0 }, // Brazales/Guantes
        // Weapons
        isTwoHanded: false,
        mainHand: { name: "Sin armas", type: "weapon", dmg: 1, attr: "CON", tc: 0 },
        offHand: { name: "", type: "shield", active: false, bonusVal: 0 }, // Shield usually gives defense (TC) or nothing
        twoHand: { name: "", type: "weapon", dmg: 0, attr: "FUE", tc: 0 }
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
    spells: [],
    enemies: [],
    customItems: [], // { id, type: 'head'|'torso', name, dmg, bonusAttr, bonusVal }
    backpack: new Array(8).fill(null), // Changed to objects or null
    chest: [], // Array of items
    chestNotes: "", // Legacy chest text
    coins: 0,
    egrid: [],
    notes: ""
};

let appState = JSON.parse(localStorage.getItem('okiriAppState')) || JSON.parse(JSON.stringify(defaultState));

// --- MIGRATION & INIT ---
function migrateData() {
    // Migrate Backpack (Strings -> Objects)
    if (appState.backpack && appState.backpack.length > 0) {
        // Check if first element is string (or if any are strings)
        // safely map all
        appState.backpack = appState.backpack.map((item, idx) => {
            if (typeof item === 'string') {
                if (item === "") return null;
                return {
                    id: `mig_${Date.now()}_${idx}`,
                    name: item,
                    type: 'general',
                    desc: 'Objeto migrado'
                };
            }
            return item;
        });
    } else {
        appState.backpack = new Array(8).fill(null);
    }

    // Migrate Chest (String -> Array + Notes)
    if (typeof appState.chest === 'string') {
        const text = appState.chest;
        appState.chest = []; // Reset to array
        if (text && text.trim() !== "") {
            appState.chestNotes = text;
            // Optional: try to parse items? No, just keep as notes.
        }
    }
    if (!appState.chest) appState.chest = [];

    saveState();
}

// --- INITIALIZATION ---
function init() {
    console.log("App Initialized");
    migrateData();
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
let wizHand = "right"; // Default

function selectWizHand(hand) {
    wizHand = hand;
}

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
    appState.general.race = race.name;
    appState.general.height = race.height;
    appState.general.weight = race.weight;
    appState.general.dominantHand = wizHand;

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
        appState.backpack = new Array(8).fill("");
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

function openItemCreator() {
    document.getElementById('item-creator-modal').classList.add('active');
}

function closeItemCreator() {
    document.getElementById('item-creator-modal').classList.remove('active');
}

function createCustomItem() {
    const type = document.getElementById('ci-type').value;
    const name = document.getElementById('ci-name').value;
    const dmg = parseInt(document.getElementById('ci-dmg').value) || 0;
    const attr = document.getElementById('ci-attr').value;
    const val = parseInt(document.getElementById('ci-val').value) || 0;

    if (!name) {
        alert("El nombre es obligatorio.");
        return;
    }

    if (!appState.customItems) appState.customItems = [];

    let desc = "Objeto personalizado";
    let effect = null;

    if (type === 'consumable') {
        desc = `Restaura ${val} PV`;
        effect = 'hp';
    } else if (type === 'weapon') {
        desc = `Daño: ${dmg || '?'}`;
    }

    const newItem = {
        id: `cust_${Date.now()}`,
        name: name,
        type: type,
        dmg: dmg,
        tc: (['shield', 'head', 'torso', 'legs', 'hands'].includes(type)) ? (dmg || 0) : 0, // Armor usually maps dmg/tc logic
        rowDmg: (type === 'weapon') ? (dmg || 0) : 0, // Weapon dmg
        attr: (['weapon'].includes(type)) ? (attr !== 'none' ? attr : 'FUE') : null, // Weapon attr
        bonusAttr: (attr !== 'none' && !['weapon'].includes(type)) ? attr : null,
        bonusVal: val,
        val: val, // For consumables
        effect: effect,
        desc: desc,
        qty: 1
    };

    // Normalize stats based on type for combat engine
    if (type === 'weapon') {
        newItem.dmg = dmg;
        newItem.attr = attr !== '' ? attr : 'FUE';
    }

    if (!appState.customItems) appState.customItems = [];
    appState.customItems.push(newItem);

    // Add to specific list for referencing? 
    // Actually our new renderEquipment finds them in customItems array for the dropdown?
    // No, renderEquipment uses DEFAULT_ITEMS + customItems.
    // So we just save it.

    // BUT user also wants it in inventory probably?
    // "Quiero que al añadir un nuevo equipo me de la opción de equiparlo"
    // So we add it to inventory.

    addItemToInventory(newItem);

    saveState();
    closeItemCreator();

    // Refresh lists if needed
    // renderEquipment(); // handled by addItemToInventory

    // Reset Form
    document.getElementById('ci-name').value = '';
    document.getElementById('ci-dmg').value = 0;
    document.getElementById('ci-val').value = 0;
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
function renderAttributes() {
    const keys = ["FUE", "AGI", "DES", "INT", "VOL", "CON"];

    // First, Calculate Extras from Equipment
    // Reset extras
    let newExtras = { "FUE": 0, "AGI": 0, "DES": 0, "INT": 0, "VOL": 0, "CON": 0 };

    if (appState.equipment) {
        ['head', 'torso', 'legs', 'hands'].forEach(slot => {
            const item = appState.equipment[slot];
            if (item && item.active && item.bonusAttr && newExtras.hasOwnProperty(item.bonusAttr)) {
                newExtras[item.bonusAttr] += (parseInt(item.bonusVal) || 0);
            }
        });
    }

    keys.forEach(key => {
        const elBase = document.getElementById(`attr-base-${key}`);
        const elExtra = document.getElementById(`attr-extra-${key}`);
        const elTotal = document.getElementById(`attr-total-${key}`);

        let base = 0;
        if (appState.attributes && appState.attributes[key]) {
            base = appState.attributes[key].base;
            // Update appState extra
            appState.attributes[key].extra = newExtras[key];
        }

        if (elBase) elBase.textContent = base;

        // Update Extra Input (Make it read-only effectively)
        if (elExtra) {
            elExtra.value = newExtras[key];
            elExtra.disabled = true; // Make read-only
            elExtra.style.color = newExtras[key] !== 0 ? 'var(--accent-gold)' : 'var(--text-secondary)';
        }

        const total = base + newExtras[key];

        if (elTotal) {
            elTotal.textContent = total > 0 ? '+' + total : total;
            // Visual feedback
            if (newExtras[key] !== 0) {
                elTotal.style.color = 'var(--accent-gold)';
            } else {
                elTotal.style.color = 'var(--text-secondary)';
            }
        }
    });

    updateDerivedStats();
    saveState(); // Persist the calculated extras
}

function updateAttr(attr, type, value) {
    // We don't have appState.attributes anymore in the defaultState?
    // Wait, defaultState (step 490) DOES NOT have attributes object.
    // The previous code (step 500) tried to access appState.attributes[attr][type].
    // This would CRASH if attributes object doesn't exist.
    // Since we are using HTML inputs for 'Extra', we don't strictly need to store it in appState if we don't want to.
    // BUT we need persistence!
    // We should probably add 'attributes' to appState or store 'extra' values somewhere.
    // 'appState.general' has level, race, etc.
    // Let's add 'attributes' to appState to be safe, or just utilize the fact that we have inputs?
    // If we rely on inputs, we must save them.
    // Let's check `loadDataToUI` - it loaded 'inputs' map.
    // It did NOT load attr extras.

    // I should create appState.attributes to store these extras.
    if (!appState.attributes) appState.attributes = {};
    if (!appState.attributes[attr]) appState.attributes[attr] = { base: 0, extra: 0 };

    appState.attributes[attr][type] = parseInt(value) || 0;
    saveState();
    renderAttributes();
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
    } else if (statId === 'hp-max') {
        appState.vitals.hpMax += delta;
    } else if (statId === 'pp-current') {
        appState.vitals.ppCurrent += delta;
    } else if (statId === 'pp-max') {
        appState.vitals.ppMax += delta;
    }

    // Fix standard bound checks
    if (appState.vitals.hpCurrent > appState.vitals.hpMax) appState.vitals.hpCurrent = appState.vitals.hpMax;
    if (appState.vitals.hpCurrent < 0) appState.vitals.hpCurrent = 0;
    if (appState.vitals.hpMax > HP_LIMIT) appState.vitals.hpMax = HP_LIMIT;
    if (appState.vitals.hpMax < 1) appState.vitals.hpMax = 1;

    if (appState.vitals.ppCurrent > appState.vitals.ppMax) appState.vitals.ppCurrent = appState.vitals.ppMax;
    if (appState.vitals.ppCurrent < 0) appState.vitals.ppCurrent = 0;
    if (appState.vitals.ppMax > PP_LIMIT) appState.vitals.ppMax = PP_LIMIT;
    if (appState.vitals.ppMax < 0) appState.vitals.ppMax = 0;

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
    // Basic Vitals UI
    const elHpCur = document.getElementById('hp-current-display');
    const elHpMax = document.getElementById('hp-max-display');
    const elPpCur = document.getElementById('pp-current-display');
    const elPpMax = document.getElementById('pp-max-display');

    if (elHpCur) elHpCur.textContent = appState.vitals.hpCurrent;
    if (elHpMax) elHpMax.textContent = appState.vitals.hpMax;

    if (elPpCur) elPpCur.textContent = appState.vitals.ppCurrent;
    if (elPpMax) elPpMax.textContent = appState.vitals.ppMax;

    // Combat Stats Calc
    if (!appState.equipment) return; // Safety

    let weapon = null;
    let is2H = appState.equipment.isTwoHanded;

    // Determine active weapon
    if (is2H) {
        weapon = appState.equipment.twoHand;
    } else {
        weapon = appState.equipment.mainHand;
    }

    // Weapon Stats
    const wAttr = weapon.attr || 'CON';
    const wDmg = parseInt(weapon.dmg) || 0;
    const wTc = parseInt(weapon.tc) || 0; // New: Weapon TC

    // Character Stats
    const attrVal = getAttrValue(wAttr); // Base + Extra + Equipment Bonus
    const fueVal = getAttrValue('FUE');

    // Calculations
    // TC = Attribute + Weapon TC + Shield TC (+ Other bonuses?)
    // Dmg = FUE + Weapon Dmg

    let tc = attrVal + wTc;
    let dmg = fueVal + wDmg;

    // Offhand / Shield TC Bonus
    let shieldTxt = '';
    if (!is2H && appState.equipment.offHand && appState.equipment.offHand.active) {
        // Find the shield item to check for TC specifically or use bonusVal as standard
        // In new system, we map item.tc to appState.equipment.offHand.tc
        // But in `equipWeapon` we mapped item.tc to .tc
        // Wait, in `equipWeapon` for offhand, we set `tc`. 
        const shieldTc = parseInt(appState.equipment.offHand.tc) || 0;
        tc += shieldTc;
        if (shieldTc !== 0) shieldTxt = ` ${shieldTc > 0 ? '+' : ''}${shieldTc} (Escudo)`;
    }

    // UI Update
    const elTc = document.getElementById('combat-tc');
    const elDmg = document.getElementById('combat-dmg');
    const elTcDet = document.getElementById('combat-tc-detail');

    if (elTc) elTc.textContent = tc;
    if (elDmg) elDmg.textContent = dmg;
    if (elTcDet) {
        elTcDet.textContent = `Atrib ${wAttr} (${attrVal}) + Arma (${wTc})${shieldTxt}`;
    }
}




// --- EQUIPMENT LOGIC ---
// --- SMART EQUIPMENT LOGIC ---

const SLOT_CONFIG = {
    head: { label: "Cabeza (6+)", icon: "fa-helmet-safety" },
    torso: { label: "Torso (3-5)", icon: "fa-tshirt" },
    legs: { label: "Piernas (2)", icon: "fa-socks" },
    hands: { label: "Manos (1)", icon: "fa-hand-paper" },
    mainHand: { label: "Mano Dominante", icon: "fa-fist-raised" },
    offHand: { label: "Mano No Dom.", icon: "fa-shield-alt" }
};

function renderEquipment() {
    if (!appState.equipment) return;

    // Render Armor
    renderSmartSlot('area-armor', ['head', 'torso', 'legs', 'hands']);
    // Render Weapons
    renderSmartSlot('area-weapons', ['mainHand', 'offHand']);

    renderBackpack();
}

function renderSmartSlot(areaId, slots) {
    let containerId = (areaId === 'area-armor') ? 'equip-container-armor' : 'equip-container-weapons';
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    slots.forEach(slot => {
        const currentItem = appState.equipment[slot];
        const config = SLOT_CONFIG[slot];

        // Find compatible items in Backpack
        // We need a helper to check compatibility
        const backpackItems = appState.backpack.filter(i => i && isCompatible(i, slot));

        // Build Select Options
        let emptyLabel = "(Vacío)";
        if (slot === 'mainHand') {
            emptyLabel = "Sin Arma (CON) [D:1] [TC:0]";
        }
        let optionsHtml = `<option value="">${emptyLabel}</option>`;

        // Add current item as an option (marked selected)
        // BUT current item is NOT in backpack effectively (it's in slot).
        // So we just show it as selected. 
        // Wait, if we select "None", current goes to backpack.
        // If we select "Sword A" (from backpack), Current goes to backpack, Sword A comes to slot.
        // So the select list should be: [Current Item (Selected)] + [None] + [Backpack Items].

        const hasCurrent = (currentItem && currentItem.id && !currentItem.id.includes('none'));

        if (hasCurrent) {
            let label = currentItem.name;
            if (currentItem.dmg) label += ` [D:${currentItem.dmg}]`;
            if (currentItem.tc) label += ` [TC:${currentItem.tc}]`;
            if (currentItem.bonusAttr) label += ` [${currentItem.bonusAttr}:${currentItem.bonusVal}]`;
            optionsHtml += `<option value="current" selected>${label} (Equipado)</option>`;
        }

        backpackItems.forEach((bpItem, bpIdx) => {
            let label = bpItem.name;
            if (bpItem.dmg) label += ` [D:${bpItem.dmg}]`;
            if (bpItem.tc) label += ` [TC:${bpItem.tc}]`;
            optionsHtml += `<option value="${bpIdx}">${label}</option>`;
        });

        const div = document.createElement('div');
        div.className = 'equip-card';
        div.innerHTML = `
             <div class="equip-top-row">
                <div class="equip-icon-container" style="flex:0; margin-right:1rem;">
                    <i class="fas ${config.icon} fa-lg" style="${hasCurrent ? 'color:var(--accent-gold);' : ''}"></i>
                </div>
                <div style="flex:1;">
                    <span class="equip-label">${config.label}</span>
                    <select class="equip-select" onchange="handleSmartEquip('${slot}', this.value)">
                        ${optionsHtml}
                    </select>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

function isCompatible(item, slot) {
    if (!item) return false;
    const t = (item.type || item.name || "").toLowerCase();

    if (slot === 'head' && (t.includes('head') || t.includes('cabeza') || t.includes('casco'))) return true;
    if (slot === 'torso' && (t.includes('torso') || t.includes('pecho') || t.includes('armadura'))) return true;
    if (slot === 'legs' && (t.includes('legs') || t.includes('piernas') || t.includes('grebas'))) return true;
    if (slot === 'hands' && (t.includes('hands') || t.includes('manos') || t.includes('guantes'))) return true;

    if (slot === 'mainHand' && (t.includes('weapon') || t.includes('arma') || t.includes('espada') || t.includes('hacha') || t.includes('daga'))) return true;
    if (slot === 'offHand' && (t.includes('shield') || t.includes('escudo') || t.includes('offhand') || t.includes('antorcha'))) return true;

    // Fallback for "general" items or unmapped?
    // User might want to force equip?
    // For now, strict mapping is safer.
    return false;
}

function handleSmartEquip(slot, value) {
    if (value === 'current') return; // No change

    // 1. Unequip current if exists
    const currentItem = appState.equipment[slot];
    const hasCurrent = (currentItem && currentItem.id && !currentItem.id.includes('none'));

    if (hasCurrent) {
        // Move current to first empty backpack slot
        // Note: The "value" chosen might take a slot, so we swap?
        // If value === "", we just move current to BP.
        // If value === "index", we swap current with BP[index].

        if (value === "") {
            // Just unequip
            addToBackpack(currentItem);
            clearSlot(slot);
        } else {
            // Swap
            const bpIndex = parseInt(value);
            const newItem = appState.backpack[bpIndex];

            appState.backpack[bpIndex] = currentItem; // Put old item where new one was
            setSlot(slot, newItem);
        }
    } else {
        // Slot was empty
        if (value === "") {
            // Do nothing (Empty -> Empty)
        } else {
            // Equip from BP
            const bpIndex = parseInt(value);
            const newItem = appState.backpack[bpIndex];
            // Remove from BP (set null)
            appState.backpack[bpIndex] = null;
            setSlot(slot, newItem);
        }
    }

    saveState();
    renderEquipment();
    renderAttributes(); // Recalculate extras (which calls updateDerivedStats)
}

function clearSlot(slot) {
    if (slot === 'mainHand') {
        appState.equipment[slot] = { id: 'w_none', name: 'Sin armas', attr: 'CON', tc: 0, dmg: 1 };
    } else {
        appState.equipment[slot] = { id: slot + '_none', name: '', active: false };
    }
}

function setSlot(slot, item) {
    appState.equipment[slot] = item;
    appState.equipment[slot].active = true;
}

function addToBackpack(item) {
    if (!appState.backpack) appState.backpack = new Array(8).fill(null);

    // Stacking Logic for Consumables
    if (item.type === 'consumable') {
        // Find existing stack
        // match by name because IDs might be unique for instances
        const stackIdx = appState.backpack.findIndex(x => x && x.type === 'consumable' && x.name === item.name);

        if (stackIdx !== -1) {
            // Stack found
            if (!appState.backpack[stackIdx].qty) appState.backpack[stackIdx].qty = 1;
            appState.backpack[stackIdx].qty += 1;
            // "item" is merged, so we don't place it in a new slot.
            return;
        } else {
            // New stack, ensure qty = 1
            if (!item.qty) item.qty = 1;
        }
    }

    const idx = appState.backpack.findIndex(x => x === null || x === undefined || (typeof x === 'string' && x === ''));
    if (idx !== -1) {
        appState.backpack[idx] = item;
    } else {
        // Backpack full, try to expand? 
        if (appState.backpack.length < 12) {
            appState.backpack.push(item);
        } else {
            alert("Mochila llena. El objeto se ha movido al Baúl por seguridad.");
            if (!appState.chest) appState.chest = [];
            appState.chest.push(item);
        }
    }
}

// Modify addItemToInventory to prompt
function addItemToInventory(item) {
    // Check if compatible
    // For simplicity, just use name/type
    const slots = ['head', 'torso', 'legs', 'hands', 'mainHand', 'offHand'];
    let compatibleSlot = null;

    for (let s of slots) {
        if (isCompatible(item, s)) {
            compatibleSlot = s;
            break;
        }
    }

    if (compatibleSlot) {
        if (confirm(`¿Quieres equipar "${item.name}" en ${SLOT_CONFIG[compatibleSlot].label} ahora mismo?`)) {
            // Equip logic
            // Handle swap if needed
            const current = appState.equipment[compatibleSlot];
            const hasCurrent = (current && current.id && !current.id.includes('none'));

            if (hasCurrent) {
                addToBackpack(current);
            }
            setSlot(compatibleSlot, item);
            renderAttributes(); // Recalculate extras
            saveState();
            renderEquipment();
            return true;
        }
    }

    // Default: Add to backpack
    addToBackpack(item);
    saveState();
    renderBackpack();
    if (document.getElementById('equip-container-armor')) renderEquipment(); // Refresh if on equip tab
    return true;
}

// Override equipItem / equipFromBackpack are essentially replaced by handleSmartEquip
// But we might need standard "equipItem" for legacy calls? 
// Actually we replaced renderEquipment so old calls are gone.



function moveToChest(index) {
    const item = appState.backpack[index];
    if (!item) return;

    if (!appState.chest) appState.chest = [];
    appState.chest.push(item);
    appState.backpack[index] = null; // Empty the slot

    saveState();
    renderBackpack();
    renderChestUi(); // If visible
}

function moveToBackpack(chestIndex) {
    const item = appState.chest[chestIndex];
    if (!item) return;

    // Find empty slot
    const slotIdx = appState.backpack.findIndex(x => x === null);
    if (slotIdx === -1) {
        alert("La mochila está llena.");
        return;
    }

    appState.backpack[slotIdx] = item;
    appState.chest.splice(chestIndex, 1);

    saveState();
    renderBackpack();
    renderChestUi();
}

function dropItem(from, index) {
    if (!confirm("¿Seguro que quieres eliminar este objeto para siempre?")) return;

    if (from === 'backpack') {
        appState.backpack[index] = null;
    } else if (from === 'chest') {
        appState.chest.splice(index, 1);
    }
    saveState();
    renderBackpack();
    renderChestUi();
}

function consumeItem(index) {
    const item = appState.backpack[index];
    if (!item || item.type !== 'consumable') return;

    if (confirm(`¿Quieres consumir "${item.name}"? (${item.desc})`)) {
        // Apply Effect
        if (item.effect === 'hp') {
            appState.vitals.hpCurrent += item.val;
            if (appState.vitals.hpCurrent > appState.vitals.hpMax) {
                appState.vitals.hpCurrent = appState.vitals.hpMax;
            }
            alert(`Has recuperado ${item.val} PV.`);
        }

        // Reduce Quantity
        if (item.qty > 1) {
            item.qty -= 1;
        } else {
            appState.backpack[index] = null;
        }

        saveState();
        renderBackpack();
        loadDataToUI(); // To update HP display
    }
}

// Placeholder for equip logic
function equipFromBackpack(index) {
    const item = appState.backpack[index];
    if (!item) return;

    // We need to know target slot. 
    // IF item.type is defined, easy. 
    // If not, we might need to ask or guess. 
    // For now, let's assume manual assignment via a Prompt or future UI?
    // OR we infer from stats/name?
    // Let's prompt for now for flexibility:
    // "Equipar en: 1. Cabeza, 2. Torso..."

    // Actually, Advanced Inventory Plan said "Identifies target slot".
    // We should implement strict types on Items to make this work.
    // For migrated items, type is 'general'.

    alert("Función de equipar desde mochila en construcción. Implementando tipos de objetos...");
}

// Replaces updateEquipData
function equipItem(slot, itemId) {
    let item = null;
    if (slot === 'head') item = DEFAULT_ITEMS.head.find(i => i.id === itemId);
    if (slot === 'torso') item = DEFAULT_ITEMS.torso.find(i => i.id === itemId);
    if (slot === 'legs') item = DEFAULT_ITEMS.legs.find(i => i.id === itemId);
    if (slot === 'hands') item = DEFAULT_ITEMS.hands.find(i => i.id === itemId);

    // Check custom items
    if (!item && appState.customItems) {
        item = appState.customItems.find(i => i.id === itemId && i.type === slot);
    }

    if (item) {
        appState.equipment[slot] = {
            id: item.id,
            name: item.name,
            active: appState.equipment[slot] ? appState.equipment[slot].active : false,
            bonusAttr: item.bonusAttr || "",
            bonusVal: item.bonusVal || 0,
            dmg: item.dmg || 0 // Armor dmg reduction
        };
        renderAttributes(); // Recalculate extras
        saveState();
    }
}

function toggleEquip(slot) {
    appState.equipment[slot].active = !appState.equipment[slot].active;
    renderAttributes();
    saveState();
}

function toggleWeaponMode(mode, save = true) {
    const s1h = document.getElementById('weapon-1h-section');
    const s2h = document.getElementById('weapon-2h-section');

    if (mode === '2h') {
        if (s1h) s1h.style.display = 'none';
        if (s2h) s2h.style.display = 'block';
        if (save) appState.equipment.isTwoHanded = true;
    } else {
        if (s1h) s1h.style.display = 'block';
        if (s2h) s2h.style.display = 'none';
        if (save) appState.equipment.isTwoHanded = false;
    }

    if (save) {
        saveState();
        updateDerivedStats();
    }
}

// Replaces updateWeaponData
function equipWeapon(hand, itemId) {
    let item = null;
    let list = [];
    if (hand === 'main') list = DEFAULT_ITEMS.weapons;
    if (hand === '2h') list = DEFAULT_ITEMS.weapons.filter(w => w.twoHanded);
    if (hand === 'off') list = DEFAULT_ITEMS.offhand;

    item = list.find(i => i.id === itemId);

    if (item) {
        let slotKey = '';
        if (hand === 'main') slotKey = 'mainHand';
        if (hand === 'off') slotKey = 'offHand';
        if (hand === '2h') slotKey = 'twoHand';

        appState.equipment[slotKey] = {
            id: item.id,
            name: item.name,
            dmg: item.dmg || 0,
            attr: item.attr || (hand === 'off' ? '' : 'FUE'), // Default attr
            tc: item.tc || 0,
            active: slotKey === 'offHand' ? (appState.equipment.offHand?.active || false) : true
        };
        saveState();
        updateDerivedStats();
    }
}

function toggleOffHand() {
    appState.equipment.offHand.active = !appState.equipment.offHand.active;
    saveState();
    updateDerivedStats();
}


function modifyCoins(multiplier) {
    const input = document.getElementById('coin-transaction');
    if (!input) return;

    const val = parseInt(input.value);
    if (isNaN(val) || val <= 0) {
        alert("Introduce una cantidad válida mayor que 0.");
        return;
    }

    const delta = val * multiplier;
    const newTotal = (appState.coins || 0) + delta;

    if (newTotal < 0) {
        alert("No tienes suficientes monedas para realizar esta acción.");
        return; // Reject transaction
    }

    appState.coins = newTotal;
    saveState();

    // Update Display
    if (document.getElementById('coin-total')) {
        document.getElementById('coin-total').textContent = appState.coins;
    }

    // Clear input
    input.value = '';
}

// Replaces updateCoins if it existed, but we keep modifyCoins as primary.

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

    // Chest
    // const chestEl = document.getElementById('storage-chest'); // Moved to dedicated UI
    // if (chestEl) chestEl.value = appState.chest || ""; 
    renderChestUi();
    const chestNotesEl = document.getElementById('chest-notes');
    if (chestNotesEl) chestNotesEl.value = appState.chestNotes || "";

    // Coins
    if (document.getElementById('coin-total')) {
        document.getElementById('coin-total').textContent = appState.coins || 0;
    }

    updateAlignmentUI();
    renderEquipment(); // This handles all equipment/weapons/backpack logic

    // Vitals
    if (document.getElementById('hp-max-display')) document.getElementById('hp-max-display').textContent = appState.vitals.hpMax || 40;
    if (document.getElementById('hp-current-display')) document.getElementById('hp-current-display').textContent = appState.vitals.hpCurrent;
    if (document.getElementById('pp-max-display')) document.getElementById('pp-max-display').textContent = appState.vitals.ppMax || 10;
    if (document.getElementById('pp-current-display')) document.getElementById('pp-current-display').textContent = appState.vitals.ppCurrent;

    if (document.getElementById('pp-current-display')) document.getElementById('pp-current-display').textContent = appState.vitals.ppCurrent;

    // Attributes Load
    if (appState.attributes) {
        Object.keys(appState.attributes).forEach(key => {
            const data = appState.attributes[key];
            const elBase = document.getElementById(`attr-base-${key}`);
            const elExtra = document.getElementById(`attr-extra-${key}`);

            if (elBase) elBase.textContent = data.base;
            if (elExtra) elExtra.value = data.extra;
        });
    }

    renderAttributes(); // Init attributes UI
    renderSpells();
    renderEnemies();
    renderEGrid();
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


function renderItemStats(item) {
    if (!item.dmg && !item.bonusAttr && !item.tc) return '';
    let html = '<div style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.2rem;">';
    if (item.dmg) html += `<span style="margin-right:0.5rem;">Daño: ${item.dmg > 0 ? '+' : ''}${item.dmg}</span>`;
    if (item.tc) html += `<span style="margin-right:0.5rem;">TC: ${item.tc}</span>`;
    if (item.bonusAttr) html += `<span>${item.bonusAttr}: ${item.bonusVal > 0 ? '+' : ''}${item.bonusVal}</span>`;
    html += '</div>';
    return html;
}

// --- CHEST LOGIC ---
function renderChestUi() {
    const container = document.getElementById('chest-container');
    if (!container) return; // Need to create this in HTML
    container.innerHTML = '';

    if (!appState.chest) appState.chest = [];

    if (appState.chest.length === 0) {
        container.innerHTML = '<div style="font-style:italic; color:var(--text-secondary); text-align:center;">El baúl está vacío.</div>';
    }

    appState.chest.forEach((item, index) => {
        const div = document.createElement('div');
        div.style.marginBottom = '0.5rem';
        div.innerHTML = `
                <div style="padding:0.5rem; background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:4px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:bold; color:var(--text-primary);">${item.name}</span>
                        <div>
                            <button class="btn-icon small" title="Mover a Mochila" onclick="moveToBackpack(${index})"><i class="fas fa-shopping-bag"></i></button>
                            <button class="btn-icon small" title="Tirar" onclick="dropItem('chest', ${index})" style="color:var(--accent-red);"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                    ${renderItemStats(item)}
                </div>
            `;
        container.appendChild(div);
    });
}

function renderBackpack() {
    const backpackContainer = document.getElementById('backpack-container');
    if (!backpackContainer) return;

    backpackContainer.innerHTML = '';

    // Ensure at least 8 slots
    if (!appState.backpack) appState.backpack = new Array(8).fill(null);
    if (appState.backpack.length < 8) {
        const oldLen = appState.backpack.length;
        for (let i = 0; i < (8 - oldLen); i++) {
            appState.backpack.push(null);
        }
    }

    appState.backpack.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'item-card'; // New class for card style
        div.style.marginBottom = '0.5rem';

        if (!item) {
            // Empty Slot
            div.innerHTML = `
                <div style="padding:0.5rem; background:var(--bg-tertiary); border:1px dashed var(--border-color); color:var(--text-secondary); text-align:center; border-radius:4px;">
                    <small>Espacio ${index + 1} (Vacío)</small>
                </div>
            `;
        } else {
            // Filled Slot
            let qtyLabel = "";
            let actionBtn = "";

            if (item.qty && item.qty > 1) {
                qtyLabel = `<span style="background:var(--accent-gold); color:black; padding:0 0.4rem; border-radius:10px; font-size:0.8rem; margin-left:0.5rem;">x${item.qty}</span>`;
            }

            if (item.type === 'consumable') {
                actionBtn = `<button class="btn-icon small" title="Usar" onclick="consumeItem(${index})"><i class="fas fa-apple-alt"></i></button>`;
            } else {
                actionBtn = getEquipButton(index, item);
            }

            div.innerHTML = `
                <div style="padding:0.5rem; background:var(--bg-secondary); border:1px solid var(--border-color); border-radius:4px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:bold; color:var(--text-primary);">${item.name} ${qtyLabel}</span>
                        <div>
                             ${actionBtn}
                            <button class="btn-icon small" title="Mover al Baúl" onclick="moveToChest(${index})"><i class="fas fa-box"></i></button>
                            <button class="btn-icon small" title="Tirar" onclick="dropItem('backpack', ${index})" style="color:var(--accent-red);"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                    ${renderItemStats(item)}
                </div>
            `;
        }
        backpackContainer.appendChild(div);
    });

    // Expansion Button
    if (appState.backpack.length < 12) {
        const btnDiv = document.createElement('div');
        btnDiv.style.textAlign = 'center';
        btnDiv.style.marginTop = '0.5rem';
        btnDiv.innerHTML = `
            <button class="btn-small full-width" style="border:1px dashed var(--accent-gold); background:transparent; color:var(--accent-gold);" onclick="expandBackpack()">
                <i class="fas fa-plus"></i> Añadir Espacio
            </button>
        `;
        backpackContainer.appendChild(btnDiv);
    }
}

function expandBackpack() {
    if (appState.backpack.length >= 12) return;
    appState.backpack.push(null);
    saveState();
    renderBackpack();

}

function getEquipButton(index, item) {
    return `<button class="btn-icon small" title="Equipar" onclick="equipFromBackpack(${index})"><i class="fas fa-tshirt"></i></button>`;
}

function equipFromBackpack(index) {
    const item = appState.backpack[index];
    if (!item) return;

    // Try to infer slot
    let compatibleSlot = null;
    const slots = ['head', 'torso', 'legs', 'hands', 'mainHand', 'offHand'];

    // Check strict compatibility first
    for (let s of slots) {
        if (isCompatible(item, s)) {
            compatibleSlot = s;
            break;
        }
    }

    if (!compatibleSlot) {
        // Fallback: Ask user
        const choice = prompt("No se pudo determinar el tipo de objeto.\n¿Dónde quieres equiparlo?\n1. Cabeza\n2. Torso\n3. Piernas\n4. Manos\n5. Mano Dominante\n6. Mano No Domin. (Escudo)\n\nEscribe el número:");
        if (choice === '1') compatibleSlot = 'head';
        if (choice === '2') compatibleSlot = 'torso';
        if (choice === '3') compatibleSlot = 'legs';
        if (choice === '4') compatibleSlot = 'hands';
        if (choice === '5') compatibleSlot = 'mainHand';
        if (choice === '6') compatibleSlot = 'offHand';
    }

    if (!compatibleSlot) return;

    handleSmartEquip(compatibleSlot, index.toString());
}





function openItemManager() {
    document.getElementById('item-manager-modal').classList.add('active');
    renderItemManager('all');
}

function closeItemManager() {
    document.getElementById('item-manager-modal').classList.remove('active');
}

function filterItemManager(category) {
    renderItemManager(category);
}

function renderItemManager(filter) {
    const list = document.getElementById('im-item-list');
    if (!list) return;
    list.innerHTML = '';

    let items = [];

    // Aggregate all default items
    const cat = DEFAULT_ITEMS;
    if (filter === 'all' || filter === 'armor') {
        items = items.concat(cat.head.map(x => ({ ...x, type: 'head' })));
        items = items.concat(cat.torso.map(x => ({ ...x, type: 'torso' })));
        items = items.concat(cat.legs.map(x => ({ ...x, type: 'legs' })));
        items = items.concat(cat.hands.map(x => ({ ...x, type: 'hands' })));
        items = items.concat(cat.offhand.map(x => ({ ...x, type: 'offhand' })));
    }
    if (filter === 'all' || filter === 'weapons') {
        items = items.concat(cat.weapons.map(x => ({ ...x, type: 'weapon' })));
    }
    if (filter === 'all' || filter === 'consumables') {
        if (cat.consumables) {
            items = items.concat(cat.consumables.map(x => ({ ...x, type: 'consumable' })));
        }
    }

    // Filter "None" items? Maybe keep them for unequip logic, but for "Add Item" they are useless.
    items = items.filter(i => !i.id.includes('none'));

    items.forEach(item => {
        const div = document.createElement('div');
        div.className = 'item-card';
        div.style.cursor = 'pointer';
        div.onclick = () => addItemFromManager(item);
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between;">
                <strong>${item.name}</strong>
                <small style="color:var(--accent-gold)">+</small>
            </div>
            ${renderItemStats(item)}
         `;
        list.appendChild(div);
    });
}

function addItemFromManager(itemTemplate) {
    // Create a copy instance
    const newItem = {
        ...itemTemplate,
        id: `gen_${Date.now()}_${Math.floor(Math.random() * 1000)}`, // Unique ID for inventory instance
        originalId: itemTemplate.id
    };

    // Use global addItemToInventory directly
    const success = addItemToInventory(newItem);
    if (!success) {
        alert("No se pudo añadir el objeto.");
    } else {
        // Optional: Toast or small alert to confirm
        alert(`Añadido: ${newItem.name}`);
    }
}


// Run init
window.onload = init;
