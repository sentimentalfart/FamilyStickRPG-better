// ----------------------------------------------------
// HTML Element References
// ----------------------------------------------------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const gameUI = document.getElementById('gameUI');
const storyPanel = document.getElementById('storyPanel');
const packPanel = document.getElementById('packPanel');
const questProgress = document.getElementById('questProgress');
const questBuildText = document.getElementById('questBuildText');
const questObjective = document.getElementById('questObjective');
const questNails = document.getElementById('questNails');
const questScrews = document.getElementById('questScrews');
const questLumber = document.getElementById('questLumber');
const questCompanion = document.getElementById('questCompanion');
const questEnergy = document.getElementById('questEnergy');
const dialogOverlay = document.getElementById('dialogOverlay');
const dialogTitle = document.getElementById('dialogTitle');
const dialogText = document.getElementById('dialogText');
const dialogButtons = document.getElementById('dialogButtons');

// Stats UI
const uiDays = document.getElementById('daysDisplay');
const uiTime = document.getElementById('clockDisplay');
const uiEnergy = document.getElementById('energyDisplay');
const uiFun = document.getElementById('funDisplay');
const uiIntel = document.getElementById('intelDisplay');
const uiStr = document.getElementById('strDisplay');
const uiDollars = document.getElementById('dollarsDisplay');
const uiCompanion = document.getElementById('companionDisplay');
const uiNails = document.getElementById('nailsDisplay');
const uiScrews = document.getElementById('screwsDisplay');
const uiLumber = document.getElementById('lumberDisplay');
const uiItems = document.getElementById('itemDisplay');
// Minigames
const basketballUI = document.getElementById('basketballUI');
const meterCursor = document.getElementById('meterCursor');
const bballMessage = document.getElementById('bballMessage');

const dogUI = document.getElementById('dogUI');
const dogMessage = document.getElementById('dogMessage');
const cutsceneOverlay = document.getElementById('cutsceneOverlay');
const sceneChapter = document.getElementById('sceneChapter');
const sceneTitle = document.getElementById('sceneTitle');
const sceneText = document.getElementById('sceneText');
const sceneArt = document.getElementById('sceneArt');
const sceneNext = document.getElementById('sceneNext');

// ----------------------------------------------------
// Game State
// ----------------------------------------------------
let isPlaying = false;
let gameState = 'OVERWORLD'; // OVERWORLD, DIALOG, MINIGAME_BBALL, MINIGAME_DOG_COUNTDOWN, MINIGAME_DOG
let lastTime = performance.now();

const state = {
    character: 'Asher', // 'Asher' or 'Elliot'
    daysRemaining: 30,
    clockMinutes: 8 * 60, // 8:00 AM
    energy: 100,
    maxEnergy: 100,
    maxEnergyBuffTimer: 0,
    intel: 0,
    strength: 0,
    dollars: 50,
    fun: 0,

    // Inventory & Progress
    nails: 0,
    screws: 0,
    lumber: 0,
    treehouseBuildCount: 0, // Needs to reach 10
    hasTreehouseCouch: false,
    hasTreehouseTV: false,
    hasTreehouseLEDs: false,

    hasAirlessBall: false,
    has3DShoes: false,
    hasDogToy: false,

    // School / Target Program
    inTargetProgram: false,

    // Companion
    companion: null, // 'Rohan', 'Taj', or null

    // Position
    x: 600,
    y: 400,
    speed: 2,
    size: 20
};

const keys = { w: false, a: false, s: false, d: false, ' ': false, '1': false, '2': false, '3': false, '4': false, '5': false };

// ----------------------------------------------------
// Zones & Map Data
// ----------------------------------------------------
canvas.width = 900;
canvas.height = 1400;

// Top-left: House, Bottom-left: Downtown, Top-right: School/Church, Bottom-right: Sports/Wilderness
const zones = [
    // Top-Left Cluster (Home)
    { name: 'Office', x: 50, y: 50, w: 150, h: 80, color: '#1e3a8a', label: 'Office' },
    { name: 'Bedroom', x: 50, y: 150, w: 150, h: 80, color: '#6366f1', label: 'Bedroom (Sleep)' },
    { name: 'Garage', x: 50, y: 250, w: 150, h: 80, color: '#475569', label: 'Garage (3D)' },
    { name: 'Treehouse', x: 250, y: 50, w: 150, h: 280, color: '#854d0e', label: 'Backyard Treehouse' },

    // Top-Right Cluster
    { name: 'Sope Creek', x: 500, y: 50, w: 350, h: 120, color: '#dc2626', label: 'Sope Creek Elementary' },
    { name: 'Grace Marietta', x: 500, y: 200, w: 350, h: 120, color: '#9333ea', label: 'Grace Marietta Church' },
    { name: 'Taj House', x: 500, y: 350, w: 350, h: 120, color: '#0d9488', label: "Rohan & Taj's House" },

    // Mid-Left Cluster
    { name: 'GP Center', x: 50, y: 500, w: 350, h: 200, color: '#0f172a', label: 'GP Center (Dad)' },

    // Bottom Cluster
    { name: 'Fugu Express', x: 50, y: 800, w: 200, h: 150, color: '#ea580c', label: 'Fugu Express' },
    { name: 'Home Depot', x: 300, y: 800, w: 250, h: 150, color: '#f97316', label: 'Home Depot' },
    { name: 'Sports Complex', x: 600, y: 800, w: 250, h: 150, color: '#2563eb', label: 'Sports Complex' },

    { name: 'Wilderness', x: 50, y: 1050, w: 800, h: 250, color: '#166534', label: 'Fall Creek Falls' }
];

// NPCs
const npcs = [
    { name: 'Mom', x: 400, y: 200, radius: 15, color: '#f472b6' },
    { name: 'Dad', x: 150, y: 475, radius: 15, color: '#94a3b8' } // Inside GP Center
];

// ----------------------------------------------------
// Initialization
// ----------------------------------------------------
document.getElementById('btnAsher').addEventListener('click', () => startGame('Asher'));
document.getElementById('btnElliot').addEventListener('click', () => startGame('Elliot'));

document.getElementById('btnInstructions').addEventListener('click', showInstructions);

function showInstructions() {
    showDialog("Map Instructions",
        "🏠 Office: Play Minecraft/Solder (+Fun, +Intel)\n" +
        "🏠 Bedroom: Sleep to restore energy and save the day.\n" +
        "🏠 Garage: 3D Print items using Dollars\n" +
        "🏠 Treehouse: Build it and install furniture!\n" +
        "🏫 Sope Creek: Study (+Intel) or Math Test!\n" +
        "⛪ Grace Marietta: Hang out (Heals, +Fun)\n" +
        "🏙️ GP Center: Work with Dad (+Dollars)\n" +
        "🍣 Fugu Express: Buy food (+Energy)\n" +
        "🛠️ Home Depot: Buy building materials (-Dollars)\n" +
        "🏀 Sports Complex: Play Hoops (+Strength)\n" +
        "🌲 Wilderness: Hike (+Strength, +Fun)\n" +
        "🏠 Taj's House: Recruit a companion for +Fun!",
        [{label: "[1] Got it!", action: () => {}}]
    );
}

let cutscenePages = [];
let cutsceneIndex = 0;
let cutsceneComplete = null;

function playCutscene(pages, onComplete = null) {
    cutscenePages = pages;
    cutsceneIndex = 0;
    cutsceneComplete = onComplete;
    gameState = 'CUTSCENE';
    cutsceneOverlay.classList.remove('hidden');
    renderCutscene();
}

function renderCutscene() {
    const page = cutscenePages[cutsceneIndex];
    sceneChapter.textContent = page.chapter;
    sceneTitle.textContent = page.title;
    sceneText.textContent = page.text;
    sceneArt.textContent = page.art;
    sceneArt.dataset.mood = page.mood || 'day';
    sceneNext.textContent = cutsceneIndex === cutscenePages.length - 1 ? 'Continue' : 'Next';
}

function advanceCutscene() {
    if (++cutsceneIndex < cutscenePages.length) {
        renderCutscene();
        return;
    }
    cutsceneOverlay.classList.add('hidden');
    gameState = 'OVERWORLD';
    const done = cutsceneComplete;
    cutsceneComplete = null;
    if (done) done();
}

sceneNext.addEventListener('click', () => {
    playSound('tap');
    advanceCutscene();
});

function startGame(char) {
    playSound("tap");

    // Check if touch controls selected
    let isTouch = document.getElementById('btnCtrlTouch').classList.contains('selected-ctrl');
    if (isTouch) {
        document.getElementById('mobileGamepad').classList.remove('hidden');
    }

    state.character = char;
    startScreen.classList.add('hidden');
    gameUI.classList.remove('hidden');
    storyPanel.classList.remove('hidden');
    packPanel.classList.remove('hidden');
    canvas.classList.remove('hidden');
    isPlaying = true;
    updateUI();

    playSound("good"); // Play a happy start sound

    requestAnimationFrame(gameLoop);
    playCutscene([
        { chapter: 'A new adventure', title: 'The Backyard Dream', text: 'Summer is flying by. Dad has a plan for the old tree: build the best shed-style treehouse the family has ever seen.', art: '🌳', mood: 'day' },
        { chapter: '30 days to go', title: 'Make It Happen', text: 'Earn money at GP Center, gather supplies, build with friends, and make time for fun. The whole family is counting on you!', art: char === 'Asher' ? '🧒🎒' : '🧒🧢', mood: 'friends' }
    ], () => showDialog("Welcome to Family Stick RPG!",
        "Build the treehouse in 30 days! Help Dad at GP Center to earn Dollars, buy materials at Home Depot, and level up at school and the sports complex. Keep your Fun level high to boost stat gains.",
        [{label: "[1] Let's Go!", action: () => { playSound("tap"); }}]
    ));
}

// Input (Handles global keydowns including numbers for dialogs and start screen)
window.addEventListener('keydown', e => {
    if(keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = true;

    if (gameState === 'CUTSCENE' && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
        e.preventDefault();
        advanceCutscene();
        return;
    }

    // Start Screen Character Select
    if (!isPlaying) {
        if (e.key === '1') startGame('Asher');
        if (e.key === '2') startGame('Elliot');
        return;
    }

    if (gameState === 'OVERWORLD') {
        if (e.key === 'e' || e.key === 'E') {
            handleInteraction();
        }
        return; // Prevent this keydown from instantly triggering dialog options
    }

    // Dialog Selection
    if (gameState === 'DIALOG' || gameState.startsWith('MINIGAME_MATH')) {
        if (document.activeElement.tagName === 'INPUT') return;

        let num = parseInt(e.key);
        let btns = dialogButtons.querySelectorAll('button');
        if (!isNaN(num) && num > 0) {
            if (num <= btns.length) {
                btns[num - 1].click();
            }
        } else if (gameState === 'DIALOG') {
            if (e.key.toLowerCase() === 'e') {
                if (btns.length > 0) btns[0].click();
            } else if (e.key.toLowerCase() === 'q') {
                if (btns.length > 1) btns[btns.length - 1].click();
            }
        }
    }
});
window.addEventListener('keyup', e => {
    if(keys.hasOwnProperty(e.key.toLowerCase())) keys[e.key.toLowerCase()] = false;
});

// ----------------------------------------------------
// Utility Functions
// ----------------------------------------------------
function formatTime(mins) {
    let h = Math.floor(mins / 60) % 24;
    let ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h} ${ampm}`;
}

function formatDuration(mins) {
    let h = Math.ceil(mins / 60);
    if (h === 0) h = 1; // Minimum 1 hour
    return `${h} hour${h > 1 ? 's' : ''}`;
}

function updateUI() {
    uiDays.innerText = state.daysRemaining;
    uiTime.innerText = formatTime(state.clockMinutes);
    uiEnergy.innerText = Math.floor(state.energy);
    uiFun.innerText = state.fun;
    uiIntel.innerText = state.intel;
    uiStr.innerText = state.strength;
    uiDollars.innerText = state.dollars;

    uiCompanion.innerText = state.companion || 'None';
    uiNails.innerText = state.nails;
    uiScrews.innerText = state.screws;
    uiLumber.innerText = state.lumber;
    questNails.innerText = state.nails;
    questScrews.innerText = state.screws;
    questLumber.innerText = state.lumber;
    questCompanion.innerText = state.companion || 'None';
    questEnergy.innerText = `${Math.floor(state.energy)} / ${state.maxEnergy}`;
    questBuildText.innerText = `Frame ${Math.min(state.treehouseBuildCount, 10)} / 10`;
    questProgress.style.width = `${Math.min(state.treehouseBuildCount, 10) * 10}%`;
    if (state.treehouseBuildCount < 10) {
        const nextSection = state.treehouseBuildCount + 1;
        questObjective.innerText = `Next section: ${nextSection * 2} nails, ${nextSection * 2} screws, and ${nextSection * 2} lumber.`;
    } else {
        const missingItems = [];
        if (!state.hasTreehouseCouch) missingItems.push('couch');
        if (!state.hasTreehouseTV) missingItems.push('TV');
        if (!state.hasTreehouseLEDs) missingItems.push('LED lights');
        questBuildText.innerText = 'Frame complete';
        questProgress.style.width = '100%';
        questObjective.innerText = missingItems.length ? `Finish the treehouse with a ${missingItems.join(', ')}.` : 'The treehouse is ready for opening day!';
    }

    let items = [];
    if(state.hasAirlessBall) items.push('Airless Ball');
    if(state.has3DShoes) items.push('3D Shoes');
    if(state.hasDogToy) items.push('Dog Toy');
    uiItems.innerText = items.length > 0 ? items.join(', ') : 'None';
}

function showDialog(title, text, buttons) {
    gameState = 'DIALOG';
    dialogTitle.innerText = title;
    dialogText.innerHTML = text.replace(/\n/g, '<br>');
    dialogButtons.innerHTML = '';

    // Reset movement keys so we don't sprint off after closing
    keys.w = false; keys.a = false; keys.s = false; keys.d = false;

    buttons.forEach((btn, index) => {
        const b = document.createElement('button');
        b.className = 'dialog-btn';
        b.innerText = btn.label;
        let fired = false;
        const trigger = (e) => {
            if (e && e.type === "touchstart") e.preventDefault();
            if (fired) return;
            fired = true;
            playSound("tap");
            btn.action();
            if(!btn.keepOpen) {
                dialogOverlay.classList.add('hidden');
                gameState = 'OVERWORLD';
                // Move player slightly down to avoid re-triggering immediately
                state.y += 10;
            }
        };
        b.onclick = trigger;
        b.ontouchstart = trigger;
        dialogButtons.appendChild(b);
    });

    dialogOverlay.style.display = ''; // Reset display style in case it was forced hidden
    dialogOverlay.classList.remove('hidden');
}

function sleepAction() {
    let currentMinsOfDay = state.clockMinutes % (24 * 60);

    // 7am = 420 mins, 7pm = 1140 mins
    if (currentMinsOfDay >= 420 && currentMinsOfDay < 1140) {
        showDialog("Not Bedtime!", "It's not bedtime yet. You should find another way to get energy.", [{label:"[1] Okay", action:()=>{}}]);
        return;
    }

    let energyRestored = 0;
    // 7pm to 9:30pm (1140 to 1290) -> 100 energy
    if (currentMinsOfDay >= 1140 && currentMinsOfDay < 1290) {
        energyRestored = 100;
    }
    // 9:30pm to 12:00am (1290 to 1440/0) -> 75 energy
    else if (currentMinsOfDay >= 1290 && currentMinsOfDay <= 1440) {
        energyRestored = 75;
    }
    // 12am to 7am (0 to 420) -> 70 ramping down to 0
    else if (currentMinsOfDay >= 0 && currentMinsOfDay < 420) {
        energyRestored = Math.floor(70 * (1 - (currentMinsOfDay / 420)));
    }

    state.energy = Math.min(state.maxEnergy, state.energy + energyRestored);

    // Reset daily buffs/variables
    state.fun = 0;
    state.daysRemaining -= 1;
    state.companion = null;

    // Jump to 7 AM next day
    if (currentMinsOfDay < 420) {
        // It's already the "next day" numerically
        state.clockMinutes = Math.floor(state.clockMinutes / (24 * 60)) * 24 * 60 + (7 * 60);
    } else {
        state.clockMinutes = Math.floor(state.clockMinutes / (24 * 60)) * 24 * 60 + (24 * 60) + (7 * 60);
    }

    updateUI();

    if (state.daysRemaining <= 0) {
        showDialog("Game Over!", "You ran out of days to finish the treehouse!", [{label: "Restart", action: () => location.reload()}]);
    } else {
        showDialog("Good Morning!", `You woke up feeling refreshed. Gained ${energyRestored} Energy. Day ${31 - state.daysRemaining} begins! Fun has been reset to 0.`, [{label: "Let's Go!", action: ()=>{}}]);
    }
}

function advanceTime(mins) {
    let oldDay = Math.floor(state.clockMinutes / (24*60));
    state.clockMinutes += mins;
    let newDay = Math.floor(state.clockMinutes / (24*60));
    if (newDay > oldDay) {
        state.daysRemaining -= (newDay - oldDay);
    }

    if (state.maxEnergyBuffTimer > 0) {
        state.maxEnergyBuffTimer -= mins;
        if (state.maxEnergyBuffTimer <= 0) {
            state.maxEnergyBuffTimer = 0;
            state.maxEnergy = 100;
            if (state.energy > state.maxEnergy) state.energy = state.maxEnergy;
            updateUI();
            showDialog("Energy Crash", "Brian's hype wore off. Your max energy returned to 100.", [{label:"[1] Okay", action:()=>{}}]);
        }
    }
}

function applyStatChange(actionName, timeCost, energyCost, statsMap, onComplete = null) {
    let currentMinsOfDay = state.clockMinutes % (24 * 60);
    if (currentMinsOfDay >= 1290 || currentMinsOfDay < 420) {
        timeCost *= 2;
        if (energyCost > 0) {
            energyCost *= 2;
        }
    }

    if (energyCost > 0) {
        energyCost = Math.floor(energyCost * (1 - (state.fun / 100)));
        if (energyCost < 0) energyCost = 0;
    }

    advanceTime(timeCost);
    state.energy -= energyCost;

    // Fun Mechanic
    if (statsMap.fun) {
        state.fun += statsMap.fun;
        delete statsMap.fun; // Don't process fun as a regular stat multiplier target
    }

    // Cap Fun
    if (state.fun > 100) state.fun = 100;
    if (state.fun < -100) state.fun = -100;

    let multiplier = 1 + (state.fun / 100);
    if (multiplier < 0) multiplier = 0;

    let resultText = `Time spent: ${formatDuration(timeCost)}.\nEnergy used: ${energyCost}.\n`;
    if (state.fun !== 0) {
        resultText += `(Fun Bonus: ${state.fun}% multiplier!)\n`;
    }

    for(let [stat, val] of Object.entries(statsMap)) {
        let finalVal = Math.floor(val * multiplier);
        if (stat === 'dollars') finalVal = val; // Don't multiply dollars by fun

        if (stat !== 'dollars') {
            state[stat] += finalVal;
            resultText += `${finalVal >= 0 ? '+' : ''}${finalVal} ${stat.charAt(0).toUpperCase() + stat.slice(1)}! \n`;
        } else {
            state[stat] += finalVal;
            resultText += `${finalVal >= 0 ? '+' : ''}$${finalVal} \n`;
        }
    }

    if (state.energy < 0) state.energy = 0;
    if (state.energy > state.maxEnergy) state.energy = state.maxEnergy;

    updateUI();

    // Show explicit result popup
    if (actionName.includes("Failed") || actionName.includes("Crash")) {
        playSound("bad");
    } else {
        playSound("good");
    }
    showDialog(`${actionName} Complete!`, resultText, [{label: "[1] Awesome!", action: ()=>{
        if (onComplete) onComplete();
    }}]);

    if(state.energy <= 0) {
        setTimeout(() => {
            playSound("bad");
            showDialog("Passed Out!", "You completely ran out of energy and blacked out! You wake up in your bed 8 hours later.", [
                { label: '[1] Wake Up', action: () => {
                    state.energy = state.maxEnergy;
                    advanceTime(8 * 60);
                    state.fun = 0;

                    let bedroom = zones.find(z => z.name === 'Bedroom');
                    if (bedroom) {
                        state.x = bedroom.x + 50;
                        state.y = bedroom.y + 25;
                    }

                    dialogOverlay.classList.add('hidden');
                    gameState = 'OVERWORLD';
                    updateUI();
                } }
            ]);
        }, 500);
    }
}

// ----------------------------------------------------
// Interaction Logic
// ----------------------------------------------------
function handleInteraction() {
    if (gameState !== 'OVERWORLD') return;

    // Check NPCs
    for (let npc of npcs) {
        let dist = Math.hypot(state.x - npc.x, state.y - npc.y);
        if (dist < 40) {
            if (npc.name === 'Mom') {
                let btns = [];

                if (state.treehouseBuildCount >= 10 && !state.hasTreehouseCouch) {
                    btns.push({ label: `[${btns.length + 1}] Buy Couch ($500)`, action: () => {
                        if (state.dollars < 500) {
                            showDialog("Too expensive", "You don't have $500.", [{label:"[1] Okay", action:()=>{}}]);
                        } else if (state.strength < 500) {
                            showDialog("Too weak", "You need 500 Strength to lift and install this massive couch!", [{label:"[1] Okay", action:()=>{}}]);
                        } else {
                            state.dollars -= 500;
                            state.hasTreehouseCouch = true;
                            updateUI();
                            showDialog("Success!", "You bought the Couch and installed it!", [{label:"[1] Nice", action:()=>{}}]);
                        }
                    }, keepOpen: true });
                }

                btns.push({ label: `[${btns.length + 1}] Cuddles (1 hour, +50 Energy)`, action: () => {
                    applyStatChange("Cuddles", 60, -50, {fun: 10});
                    showDialog("Cuddles", "Mom gave you a big hug! Energy restored.", [{label:"[1] Thanks Mom!", action:()=>{}}]);
                }, keepOpen: true });

                btns.push({ label: `[${btns.length + 1}] Rest (Restore Max Energy, Takes Time)`, action: () => {
                    let missingEnergy = state.maxEnergy - state.energy;
                    if (missingEnergy <= 0) {
                        showDialog("Full Energy", "You already have full energy!", [{label:"[1] Okay", action:()=>{}}]);
                    } else {
                        let timeCost = 120;
                        let currentMinsOfDay = state.clockMinutes % (24 * 60);
                        if (currentMinsOfDay >= 1290 || currentMinsOfDay < 420) {
                            timeCost *= 2;
                        }
                        advanceTime(timeCost);
                        state.energy = state.maxEnergy;
                        updateUI();
                        showDialog("Rested!", `Mom made you a snack. You restored all your energy, but it took ${formatDuration(timeCost)}.`, [{label:"[1] Thanks Mom!", action:()=>{}}]);
                    }
                }, keepOpen: true });

                btns.push({ label: `[${btns.length + 1}] Leave`, action: () => {} });

                showDialog("Mom (Kim)", "Need some energy? Or looking to buy that couch for the treehouse?", btns);
                return;
            } else if (npc.name === 'Dad') {
                showDialog("Dad (Kyle)", "Hey buddy. Want to help me with some Fusion 360 scripts? Or do you want to buy some LED lights?", [
                    { label: '[1] Help Dad (2h, -$ Energy)', action: () => {
                        let payout = 20 + Math.floor(state.intel * 1.5);
                        applyStatChange("Helping Dad", 120, 30, { dollars: payout, fun: -20 });
                    }, keepOpen: true },
                    { label: '[2] Buy LED Lights ($20)', action: () => {
                        if (state.treehouseBuildCount < 10) {
                            showDialog("Not Ready", "You need to finish building the physical treehouse first before installing lights!", [{label:"[1] Okay", action:()=>{}}]);
                        } else if (state.hasTreehouseLEDs) {
                            showDialog("Already Installed", "LED lights are already installed!", [{label:"[1] Okay", action:()=>{}}]);
                        } else if (state.dollars >= 20) {
                            state.dollars -= 20;
                            state.hasTreehouseLEDs = true;
                            // Takes 24 hours to install (skip to next day basically)
                            applyStatChange("Installing LEDs", 1440, 50, { fun: 10 });
                        } else {
                            showDialog("Insufficient Funds", "You need $20.", [{label:"[1] Okay", action:()=>{}}]);
                        }
                    }, keepOpen: true },
                    { label: '[3] Nevermind', action: () => {} }
                ]);
                return;
            }
        }
    }

    // Check Zones
    const pRect = { x: state.x - 10, y: state.y - 10, w: 20, h: 20 };
    for (let z of zones) {
        if (pRect.x < z.x + z.w && pRect.x + pRect.w > z.x &&
            pRect.y < z.y + z.h && pRect.y + pRect.h > z.y) {

            triggerZone(z.name);
            return;
        }
    }
}

function triggerZone(zoneName) {
    if (zoneName === 'Bedroom') {
        showDialog("Bedroom", "Ready to call it a day?", [
            { label: '[1] Go to Sleep', action: () => sleepAction(), keepOpen: true },
            { label: '[2] Not Yet', action: () => {} }
        ]);
    } else if (zoneName === 'Office') {
        const actionStr = state.character === 'Elliot' ? '[1] Solder Circuits' : '[1] Play Minecraft';

        showDialog("Home Office", "The L-shaped pine desk and midnight blue walls.", [
            { label: actionStr, action: () => applyStatChange(state.character==='Elliot'?"Soldering":"Minecraft", 120, 15, { intel: 5, fun: 20 }), keepOpen: true },
            { label: '[2] Take Free TV', action: () => {
                if (state.treehouseBuildCount < 10) {
                    showDialog("Not Ready", "You need to finish building the physical treehouse first before installing the TV!", [{label:"[1] Okay", action:()=>{}}]);
                } else if (state.hasTreehouseTV) {
                    showDialog("Already Installed", "The TV is already in the treehouse!", [{label:"[1] Okay", action:()=>{}}]);
                } else if (state.intel < 500) {
                    showDialog("Too Technical", "You need 500 Intelligence to set up the complex internet connection for this TV.", [{label:"[1] Okay", action:()=>{}}]);
                } else {
                    state.hasTreehouseTV = true;
                    applyStatChange("Installing TV", 180, 20, { fun: 50 });
                }
            }, keepOpen: true},
            { label: '[3] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Garage') {
        showDialog("Tech Station", "The Bambu X1C 3D Printer is humming.", [
            { label: '[1] Craft Airless Basketball ($200)', action: () => {
                if(state.dollars >= 200) {
                    state.dollars -= 200;
                    let successChance = Math.min(95, 30 + state.intel);
                    if (Math.random() * 100 < successChance) {
                        state.hasAirlessBall = true; updateUI();
                        showDialog("Success!", "You printed an Airless Basketball!", [{label:"[1] Sweet!", action:()=>{}}]);
                    } else {
                        applyStatChange("Failed Print", 180, 0, { fun: -25 });
                    }
                } else showDialog("Insufficient Funds", "You don't have enough dollars.", [{label:"[1] Okay", action:()=>{}}]);
            }, keepOpen: true},
            { label: '[2] Craft 3D Shoes ($300)', action: () => {
                if(state.dollars >= 300) {
                    state.dollars -= 300;
                    let successChance = Math.min(95, 30 + state.intel);
                    if (Math.random() * 100 < successChance) {
                        state.has3DShoes = true; updateUI();
                        showDialog("Success!", "You printed 3D Shoes!", [{label:"[1] Sweet!", action:()=>{}}]);
                    } else {
                        applyStatChange("Failed Print", 180, 0, { fun: -25 });
                    }
                } else showDialog("Insufficient Funds", "You don't have enough dollars.", [{label:"[1] Okay", action:()=>{}}]);
            }, keepOpen: true},
            { label: '[3] Craft Dog Toy ($150)', action: () => {
                if(state.dollars >= 150) {
                    state.dollars -= 150;
                    let successChance = Math.min(95, 30 + state.intel);
                    if (Math.random() * 100 < successChance) {
                        state.hasDogToy = true; updateUI();
                        showDialog("Success!", "You printed a Dog Toy! This will distract dogs.", [{label:"[1] Sweet!", action:()=>{}}]);
                    } else {
                        applyStatChange("Failed Print", 180, 0, { fun: -25 });
                    }
                } else showDialog("Insufficient Funds", "You don't have enough dollars.", [{label:"[1] Okay", action:()=>{}}]);
            }, keepOpen: true},
            { label: '[4] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Treehouse') {
        let reqNails = (state.treehouseBuildCount + 1) * 2;
        let reqScrews = (state.treehouseBuildCount + 1) * 2;
        let reqLumber = (state.treehouseBuildCount + 1);

        showDialog("The Backyard", "The Shed-Style Treehouse site.", [
            { label: `[1] Build (Need ${reqNails}N, ${reqScrews}S, ${reqLumber}L)`, action: () => {
                if (state.treehouseBuildCount >= 10) {
                    if (state.hasTreehouseCouch && state.hasTreehouseLEDs && state.hasTreehouseTV) {
                        document.getElementById('winStatsText').innerHTML = `
                            <p>Character: ${state.character}</p>
                            <p>Days Remaining: ${state.daysRemaining}</p>
                            <p>Dollars: $${state.dollars}</p>
                            <p>Intel: ${state.intel} | Strength: ${state.strength}</p>
                        `;
                        playCutscene([
                            { chapter: 'Opening day', title: 'The Treehouse Is Ready!', text: 'With the final lights glowing, the family climbs the steps together. Every board, screw, and shared laugh helped make this place yours.', art: '🏡✨', mood: 'win' },
                            { chapter: 'Your story', title: 'A Summer to Remember', text: `You finished with ${state.daysRemaining} days left. The best part was building it together.`, art: '🎉🌳', mood: 'win' }
                        ], () => {
                            playSound("good");
                            isPlaying = false;
                            document.getElementById('gameUI').classList.add('hidden');
                            storyPanel.classList.add('hidden');
                            packPanel.classList.add('hidden');
                            document.getElementById('mobileGamepad').classList.add('hidden');
                            document.getElementById('winScreen').classList.remove('hidden');
                        });
                    } else {
                        showDialog("Structure Done!", "The physical treehouse is done. Now you need to install the Couch, TV, and LEDs!", [{label:"[1] Okay", action:()=>{}}]);
                    }
                } else {
                    if (state.nails >= reqNails && state.screws >= reqScrews && state.lumber >= reqLumber) {
                        state.nails -= reqNails; state.screws -= reqScrews; state.lumber -= reqLumber;
                        state.treehouseBuildCount++;
                        applyStatChange("Building", 120, 30, { strength: 10, fun: 10 }, () => {
                            if (state.treehouseBuildCount === 5) {
                                playCutscene([
                                    { chapter: 'Halfway there', title: 'The Frame Takes Shape', text: 'The floor is solid, the walls are rising, and your family can finally see the dream taking shape.', art: '🪚🪵', mood: 'build' },
                                    { chapter: 'Keep going', title: 'Every Board Counts', text: 'Stock up on nails, screws, and lumber. Ten build days will turn this frame into a real treehouse.', art: '🔨🌳', mood: 'build' }
                                ]);
                            }
                        });
                    } else {
                        showDialog("Not Enough Materials", `You need ${reqNails} Nails, ${reqScrews} Screws, and ${reqLumber} Lumber. Go to Home Depot!`, [{label:"[1] Okay", action:()=>{}}]);
                    }
                }
            }, keepOpen: true},
            { label: '[2] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Sope Creek') {
        let btns = [
            { label: '[1] Study (+Intel)', action: () => applyStatChange("Studying", 480, 40, { intel: 15, fun: -5 }), keepOpen: true }
        ];

        btns.push({ label: '[2] Take Target Entrance Exam (Needs 200 INT)', action: () => {
            if (state.intel >= 200) {
                startEntryMath();
            } else {
                showDialog("Not Smart Enough", "You need at least 200 Intelligence to take the Target Entrance Exam.", [{label:"[1] Okay", action:()=>{}}]);
            }
        }, keepOpen: true });

        if (state.inTargetProgram) {
            btns.push({ label: '[3] Target Math Question (Double Intel)', action: () => startTargetMath(), keepOpen: true });
            btns.push({ label: '[4] Leave', action: () => {} });
        } else {
            btns.push({ label: '[3] Leave', action: () => {} });
        }

        showDialog("Sope Creek Elementary", "Time to learn!", btns);
    } else if (zoneName === 'Grace Marietta') {
        showDialog("Grace Marietta Church", "Head to Sunday School and hang out with friends?", [
            { label: '[1] Go to Church (2 hours)', action: () => {
                let friends = ["David", "Will", "Joey", "Brian"];
                let friend = friends[Math.floor(Math.random() * friends.length)];

                let funBonus = 30;
                let energyBonus = 50;
                let intelBonus = 0;

                let events = [];
                let friendRoll = Math.random();
                if (friend === "David" && friendRoll < 0.25) {
                    funBonus += 20;
                    events.push("You played Minecraft with David! (+20 Extra Fun)");
                } else if (friend === "Will" && friendRoll < 0.25) {
                    funBonus += 20;
                    events.push("You played Pokemon with Will! (+20 Extra Fun)");
                } else if (friend === "Joey" && friendRoll < 0.25) {
                    intelBonus += 100;
                    events.push("Joey taught you something smart! (+100 Intelligence)");
                } else if (friend === "Brian" && friendRoll < 0.25) {
                    state.maxEnergy = 200;
                    state.maxEnergyBuffTimer = 24 * 60;
                    events.push("Brian hyped you up! (+100 Max Energy Cap for 24 hours)");
                }

                let globalRoll = Math.random();
                if (globalRoll < 0.10) {
                    funBonus = 0;
                    events.push("Will had ridiculous asparagus pee! You lost the fun bonus.");
                } else if (globalRoll >= 0.10 && globalRoll < 0.20) {
                    funBonus = 100;
                    energyBonus -= 20;
                    events.push("David ripped an epic fart! (+100 Fun, -20 Energy)");
                }

                let statsMap = { fun: funBonus };
                if (intelBonus > 0) statsMap.intel = intelBonus;

                applyStatChange(`Church with ${friend}`, 120, -energyBonus, statsMap, () => {
                    if (events.length > 0) {
                        setTimeout(() => {
                            showDialog(`Hung out with ${friend}!`, events.join("\n\n"), [{label:"[1] Awesome", action:()=>{}}]);
                        }, 200);
                    }
                });

            }, keepOpen: true},
            { label: '[2] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Fugu Express') {
        showDialog("Fugu Express", "Welcome! Try to avoid the cheddar cheese and onions today.", [
            { label: '[1] California Roll ($25)', action: () => {
                if(state.dollars >= 25) {
                    state.dollars -= 25; state.energy = Math.min(state.maxEnergy, state.energy + 50); updateUI();
                    showDialog("Yum!", "Ate a California Roll. Restored 50 Energy.", [{label:"[1] Nice", action:()=>{}}]);
                } else showDialog("Insufficient Funds", "You don't have enough.", [{label:"[1] Okay", action:()=>{}}]);
            }, keepOpen: true},
            { label: state.character === 'Asher' ? '[2] Dumplings ($150)' : '[2] Bento Box ($150)', action: () => {
                if(state.dollars >= 150) {
                    state.dollars -= 150; state.energy = Math.min(state.maxEnergy, state.energy + 100);
                    if(state.character==='Asher') {
                        state.fun = 100;
                        showDialog("Dumpling Buff!", "Ate Dumplings. +100 Energy, and +100 Fun for the rest of the day!", [{label:"[1] Sweet!", action:()=>{}}]);
                    } else {
                        state.fun = 50;
                        state.hasBentoBonus = true; // Still give the basketball advantage
                        showDialog("Bento Buff!", "Ate Bento Box. +100 Energy, +50 Fun, and basketball is easier today!", [{label:"[1] Sweet!", action:()=>{}}]);
                    }
                    updateUI();
                } else showDialog("Insufficient Funds", "You don't have enough dollars.", [{label:"[1] Okay", action:()=>{}}]);
            }, keepOpen: true},
            { label: '[3] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Home Depot') {
        showDialog("Home Depot", "Going shopping at Home Depot takes 2 hours.", [
            { label: '[1] Go Shopping (2 hours)', action: () => {
                applyStatChange("Drove to Home Depot", 120, 10, { fun: -10 });
                setTimeout(() => {
                    openHomeDepotStore();
                }, 100);
            }, keepOpen: true },
            { label: '[2] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Taj House') {
        showDialog("Rohan & Taj's House", "Knock to see if they can play.", [
            { label: '[1] Knock (30 mins)', action: () => {
                state.clockMinutes += 30;
                state.energy -= 5;
                if(Math.random() < 0.25) {
                    state.companion = Math.random() < 0.5 ? 'Rohan' : 'Taj';
                    state.fun = Math.min(100, state.fun + 50);
                    updateUI();
                    showDialog("Recruited!", `${state.companion} is joining you! +50 Fun!`, [{label:"[1] Let's go!", action:()=>{}}]);
                } else {
                    updateUI();
                    showDialog("No Answer", "They aren't home right now. You wasted 30 minutes knocking.", [{label:"[1] Bummer", action:()=>{}}]);
                }
            }, keepOpen: true},
            { label: '[2] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Sports Complex') {
        showDialog("Sports Complex", "Play some ball?", [
            { label: '[1] Basketball Minigame', action: () => startBasketball(), keepOpen: true },
            { label: '[2] Leave', action: () => {} }
        ]);
    } else if (zoneName === 'Wilderness') {
        showDialog("Fall Creek Falls", "Hiking trail takes a FULL DAY (12 hours).", [
            { label: '[1] Hike', action: () => applyStatChange("Hiking", 1440, 80, { strength: 40, fun: 100 }), keepOpen: true },
            { label: '[2] Leave', action: () => {} }
        ]);
    }
}

let homeDepotCart = { n: 0, s: 0, l: 0 };
function openHomeDepotStore() {
    let cost = homeDepotCart.n * 1 + homeDepotCart.s * 1 + homeDepotCart.l * 10;

    let msg = `You have:
Nails: ${state.nails} | Screws: ${state.screws} | Lumber: ${state.lumber}

Shopping Cart:
Nails ($1): ${homeDepotCart.n}
Screws ($1): ${homeDepotCart.s}
Lumber ($10): ${homeDepotCart.l}

Total Cost: $${cost} (You have $${state.dollars})`;

    showDialog("Home Depot Store", msg, [
        { label: '[1] +10 Nails', action: () => { homeDepotCart.n += 10; openHomeDepotStore(); }, keepOpen: true },
        { label: '[2] +10 Screws', action: () => { homeDepotCart.s += 10; openHomeDepotStore(); }, keepOpen: true },
        { label: '[3] +1 Lumber', action: () => { homeDepotCart.l += 1; openHomeDepotStore(); }, keepOpen: true },
        { label: '[4] Clear Cart', action: () => { homeDepotCart = {n:0, s:0, l:0}; openHomeDepotStore(); }, keepOpen: true },
        { label: '[5] Purchase', action: () => {
            if (cost === 0) {
                showDialog("Store", "You didn't buy anything.", [{label:"[1] Okay", action:()=>{}}]);
            } else if (state.dollars >= cost) {
                state.dollars -= cost;
                state.nails += homeDepotCart.n;
                state.screws += homeDepotCart.s;
                state.lumber += homeDepotCart.l;
                updateUI();
                showDialog("Success", `Bought ${homeDepotCart.n} Nails, ${homeDepotCart.s} Screws, and ${homeDepotCart.l} Lumber for $${cost}!`, [{label:"[1] Nice", action:()=>{}}]);
                homeDepotCart = {n:0, s:0, l:0};
            } else {
                showDialog("Too Expensive", `That costs $${cost}, but you only have $${state.dollars}.`, [{label:"[1] Okay", action:()=>openHomeDepotStore()}]);
            }
        }, keepOpen: true },
        { label: '[6] Leave', action: () => { homeDepotCart = {n:0, s:0, l:0}; } }
    ]);
}

// ----------------------------------------------------
// Overworld Rendering
// ----------------------------------------------------
function drawOverworld() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const grass = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grass.addColorStop(0, '#a5d781');
    grass.addColorStop(.55, '#80bd68');
    grass.addColorStop(1, '#5a9b61');
    ctx.fillStyle = grass;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const warmLight = ctx.createRadialGradient(770, 310, 12, 770, 310, 520);
    warmLight.addColorStop(0, '#fff3b433');
    warmLight.addColorStop(.55, '#ffe8a00c');
    warmLight.addColorStop(1, '#ffe8a000');
    ctx.fillStyle = warmLight;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 24; y < canvas.height; y += 58) {
        for (let x = 20; x < canvas.width; x += 64) {
            const shade = (Math.sin(x * 12.3 + y * 7.7) + 1) / 2;
            ctx.fillStyle = `rgba(255,255,255,${.025 + shade * .045})`;
            ctx.beginPath();
            ctx.ellipse(x, y, 13, 4, shade, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    drawDaylight();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#d5c49a';
    ctx.lineWidth = 54;
    ctx.beginPath();
    ctx.moveTo(25, 370); ctx.lineTo(875, 370);
    ctx.moveTo(450, 360); ctx.lineTo(450, 770);
    ctx.moveTo(25, 755); ctx.lineTo(875, 755);
    ctx.moveTo(25, 985); ctx.lineTo(875, 985);
    ctx.moveTo(450, 755); ctx.lineTo(450, 1320);
    ctx.stroke();
    ctx.strokeStyle = '#f3e8c8';
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 18]);
    ctx.beginPath();
    ctx.moveTo(25, 370); ctx.lineTo(875, 370);
    ctx.moveTo(450, 375); ctx.lineTo(450, 735);
    ctx.moveTo(25, 755); ctx.lineTo(875, 755);
    ctx.moveTo(25, 985); ctx.lineTo(875, 985);
    ctx.moveTo(450, 780); ctx.lineTo(450, 1320);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let x = 24; x < canvas.width; x += 90) {
        drawTree(x, 745 + Math.sin(x) * 12, .8);
        drawTree(x + 35, 990 + Math.cos(x) * 10, .65);
    }
    zones.forEach(drawMapZone);

    npcs.forEach(npc => {
        drawStickFigure(npc.x, npc.y, npc.color);
        drawNameTag(npc.name, npc.x, npc.y - 42);
    });
    if (state.companion) {
        drawStickFigure(state.x - 34, state.y, '#10b981');
        drawNameTag(state.companion, state.x - 34, state.y - 42);
    }

    const playerColor = state.character === 'Asher' ? '#3b82f6' : '#ef4444';
    drawStickFigure(state.x, state.y, playerColor);
    drawNameTag(state.character, state.x, state.y - 42);

    ctx.fillStyle = '#102319d9';
    ctx.roundRect(18, 1330, 864, 48, 14);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px Verdana';
    ctx.fillText('WASD / arrows to move  ·  E to explore  ·  Follow the paths to each place', 36, 1360);
}

function drawTree(x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#1a443c55';
    ctx.beginPath();
    ctx.ellipse(0, 8, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    const trunk = ctx.createLinearGradient(-5, 0, 8, 0);
    trunk.addColorStop(0, '#4f382a');
    trunk.addColorStop(.55, '#9a6741');
    trunk.addColorStop(1, '#54362b');
    ctx.fillStyle = trunk;
    ctx.fillRect(-5, -28, 11, 36);
    const canopy = ctx.createRadialGradient(-10, -48, 3, 0, -34, 38);
    canopy.addColorStop(0, '#a5e69a');
    canopy.addColorStop(.38, '#4ab875');
    canopy.addColorStop(1, '#17634e');
    ctx.fillStyle = canopy;
    ctx.shadowColor = '#123d3266';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-9, -29, 19, 0, Math.PI * 2);
    ctx.arc(10, -34, 22, 0, Math.PI * 2);
    ctx.arc(0, -49, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#dcfce755';
    ctx.beginPath();
    ctx.arc(-8, -47, 6, 0, Math.PI * 2);
    ctx.arc(9, -55, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawDaylight() {
    const hour = Math.floor(state.clockMinutes / 60) % 24;
    if (hour >= 19 || hour < 6) {
        ctx.fillStyle = '#101c43aa';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < 38; i++) {
            const x = (i * 137 + 29) % canvas.width;
            const y = (i * 191 + 47) % canvas.height;
            const alpha = .3 + (Math.sin(performance.now() / 500 + i) + 1) * .25;
            ctx.fillStyle = `rgba(223,242,255,${alpha})`;
            ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2); ctx.fill();
        }
    } else if (hour >= 17 || hour < 8) {
        ctx.fillStyle = '#f9731680';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    const tick = performance.now() / 1400;
    for (let i = 0; i < 16; i++) {
        const x = (i * 113 + Math.sin(tick + i) * 24 + 20) % canvas.width;
        const y = (i * 157 + Math.cos(tick * .7 + i) * 22 + 60) % canvas.height;
        ctx.fillStyle = `rgba(255,244,172,${.16 + (Math.sin(tick + i) + 1) * .15})`;
        ctx.beginPath(); ctx.arc(x, y, i % 4 === 0 ? 3 : 1.7, 0, Math.PI * 2); ctx.fill();
    }
}

function drawMapZone(z) {
    const cx = z.x + z.w / 2;
    const cy = z.y + z.h / 2;
    const rx = z.w / 2 - 7;
    const ry = Math.min(78, Math.max(27, z.h * .36));
    drawIsoPlatform(cx, cy, rx, ry, z.color);

    if (z.name === 'Treehouse') {
        drawTreehouseLandmark(z, cx, cy, ry);
    } else if (z.name === 'Wilderness') {
        for (let i = 0; i < 13; i++) {
            const tx = z.x + 42 + (i * 61) % (z.w - 84);
            const ty = z.y + 100 + (i * 37) % (z.h - 125);
            drawTree(tx, ty, .72 + (i % 3) * .09);
        }
        ctx.strokeStyle = '#f5d894';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(z.x + 36, z.y + z.h - 26);
        ctx.bezierCurveTo(z.x + 180, z.y + 90, z.x + 520, z.y + z.h - 70, z.x + z.w - 34, z.y + 72);
        ctx.stroke();
        drawLocationPlaque(z.label, cx, cy + ry * .68, z.w * .46);
    } else {
        drawDioramaBuilding(z, cx, cy, ry);
    }
}

function drawIsoPlatform(cx, cy, rx, ry, color) {
    ctx.save();
    ctx.shadowColor = '#071b2a99';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = '#24483f';
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx, cy + ry + 22);
    ctx.lineTo(cx - rx, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx, cy + ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx + rx, cy + 12);
    ctx.lineTo(cx, cy + ry + 22);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    const top = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
    top.addColorStop(0, '#ffffff30');
    top.addColorStop(.48, color);
    top.addColorStop(1, '#0e2939');
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8f9e877';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#ffffff24';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rx + 12, cy);
    ctx.lineTo(cx, cy - ry + 12);
    ctx.lineTo(cx + rx - 12, cy);
    ctx.moveTo(cx - rx + 15, cy + 2);
    ctx.lineTo(cx, cy + ry - 10);
    ctx.lineTo(cx + rx - 15, cy + 2);
    ctx.stroke();
    ctx.restore();
}

function drawDioramaBuilding(z, cx, cy, ry) {
    const width = Math.min(z.w * .58, 222);
    const wallH = Math.min(58, Math.max(30, z.h * .43));
    const roofH = Math.max(18, wallH * .52);
    const baseY = cy + ry * .34;
    const wallX = cx - width / 2;
    const wallY = baseY - wallH;

    ctx.save();
    ctx.fillStyle = '#142f3880';
    ctx.beginPath();
    ctx.ellipse(cx + 5, baseY + 5, width * .72, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    const side = ctx.createLinearGradient(wallX + width, 0, wallX + width + 20, 0);
    side.addColorStop(0, '#c8a77c');
    side.addColorStop(1, '#725945');
    ctx.fillStyle = side;
    ctx.beginPath();
    ctx.moveTo(wallX + width, wallY + 3);
    ctx.lineTo(wallX + width + 19, wallY + 15);
    ctx.lineTo(wallX + width + 19, baseY + 8);
    ctx.lineTo(wallX + width, baseY);
    ctx.closePath();
    ctx.fill();

    const wall = ctx.createLinearGradient(wallX, wallY, wallX, baseY);
    wall.addColorStop(0, '#fff4db');
    wall.addColorStop(1, '#dfbd8d');
    ctx.fillStyle = wall;
    ctx.fillRect(wallX, wallY, width, wallH);

    const roof = ctx.createLinearGradient(wallX, wallY - roofH, wallX + width, wallY + 5);
    roof.addColorStop(0, '#fff0a8');
    roof.addColorStop(.2, z.color);
    roof.addColorStop(1, '#202c55');
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(wallX - 12, wallY + 4);
    ctx.lineTo(cx, wallY - roofH);
    ctx.lineTo(wallX + width + 12, wallY + 4);
    ctx.lineTo(wallX + width, wallY + 13);
    ctx.lineTo(cx, wallY - roofH + 12);
    ctx.lineTo(wallX, wallY + 13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff1bf99';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wallX - 12, wallY + 4);
    ctx.lineTo(cx, wallY - roofH);
    ctx.lineTo(wallX + width + 12, wallY + 4);
    ctx.stroke();

    const doorW = Math.max(12, Math.min(19, width * .12));
    const doorH = Math.min(30, wallH * .68);
    const doorY = baseY - doorH;
    ctx.fillStyle = '#73472f';
    ctx.roundRect(cx - doorW / 2, doorY, doorW, doorH, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#ffd77b';
    ctx.beginPath();
    ctx.arc(cx + doorW * .23, doorY + doorH * .55, 2, 0, Math.PI * 2);
    ctx.fill();

    const windowCount = width > 150 ? 4 : 2;
    for (let i = 0; i < windowCount; i++) {
        const wx = wallX + 12 + i * ((width - 32) / windowCount);
        if (wx > cx - doorW && wx < cx + doorW) continue;
        ctx.fillStyle = '#795c43';
        ctx.roundRect(wx - 2, wallY + wallH * .35, 22, 24, 5);
        ctx.fill();
        const glow = ctx.createLinearGradient(wx, wallY, wx + 18, baseY);
        glow.addColorStop(0, '#e2fbff');
        glow.addColorStop(1, '#6cc9e6');
        ctx.fillStyle = glow;
        ctx.fillRect(wx, wallY + wallH * .35 + 2, 18, 20);
        ctx.strokeStyle = '#fff9dc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(wx + 9, wallY + wallH * .35 + 2);
        ctx.lineTo(wx + 9, wallY + wallH * .35 + 22);
        ctx.moveTo(wx, wallY + wallH * .35 + 12);
        ctx.lineTo(wx + 18, wallY + wallH * .35 + 12);
        ctx.stroke();
    }

    drawLocationPlaque(z.label, cx, cy + ry * .66, Math.min(z.w * .66, 230));
    ctx.restore();
}

function drawTreehouseLandmark(z, cx, cy, ry) {
    const platformY = cy + ry * .35;
    const progress = state.treehouseBuildCount;
    ctx.save();
    ctx.fillStyle = '#593a2c';
    ctx.fillRect(cx - 10, z.y + 96, 20, z.h - 118);
    ctx.fillStyle = '#1d6a51';
    ctx.shadowColor = '#0e3e3666';
    ctx.shadowBlur = 16;
    [[cx - 30, z.y + 86, 32], [cx + 27, z.y + 77, 35], [cx, z.y + 55, 42]].forEach(([x, y, r]) => {
        const canopy = ctx.createRadialGradient(x - r * .35, y - r * .4, 4, x, y, r);
        canopy.addColorStop(0, '#95e58c');
        canopy.addColorStop(1, '#19724e');
        ctx.fillStyle = canopy;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
    if (progress) {
        const deckW = 74 + Math.min(progress, 10) * 4;
        ctx.fillStyle = '#5e3828';
        ctx.fillRect(cx - deckW / 2, platformY - 26, deckW, 9);
        ctx.fillStyle = '#d5a15f';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(cx - deckW / 2 + i * (deckW / 4), platformY - 25, deckW / 4 - 2, 7);
        }
        ctx.fillStyle = '#8b5a34';
        ctx.fillRect(cx - deckW / 2 + 7, platformY - 62, deckW - 14, 36);
        ctx.fillStyle = '#c99150';
        ctx.beginPath();
        ctx.moveTo(cx - deckW / 2, platformY - 61);
        ctx.lineTo(cx, platformY - 87);
        ctx.lineTo(cx + deckW / 2, platformY - 61);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < Math.min(progress, 10); i++) {
            ctx.fillStyle = i % 2 ? '#efc47e' : '#a66c3d';
            ctx.fillRect(cx - deckW / 2 + 8 + (i % 5) * 15, platformY - 54 + Math.floor(i / 5) * 14, 12, 9);
        }
    }
    drawLocationPlaque(progress ? `Treehouse ${progress}/10` : 'Treehouse Project', cx, cy + ry * .7, 125);
    if (progress >= 10) {
        ctx.fillStyle = '#ffe184';
        ctx.font = 'bold 12px Verdana';
        ctx.textAlign = 'center';
        ctx.fillText(`Couch ${state.hasTreehouseCouch ? '✓' : '○'}  TV ${state.hasTreehouseTV ? '✓' : '○'}  LEDs ${state.hasTreehouseLEDs ? '✓' : '○'}`, cx, cy + ry * .98);
        ctx.textAlign = 'start';
    }
    ctx.restore();
}

function drawLocationPlaque(text, x, y, maxWidth) {
    ctx.save();
    ctx.font = 'bold 13px Verdana';
    const width = Math.min(maxWidth, ctx.measureText(text).width + 26);
    ctx.fillStyle = '#092334e8';
    ctx.shadowColor = '#06152177';
    ctx.shadowBlur = 8;
    ctx.roundRect(x - width / 2, y - 15, width, 25, 9);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#f8d68caa';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#fff4d6';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 2, width - 12);
    ctx.textAlign = 'start';
    ctx.restore();
}

function drawNameTag(name, x, y) {
    ctx.font = 'bold 13px Verdana';
    const width = ctx.measureText(name).width + 18;
    ctx.fillStyle = '#102033dc';
    ctx.roundRect(x - width / 2, y - 17, width, 23, 9);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, y - 1);
    ctx.textAlign = 'start';
}

function drawStickFigure(x, y, color) {
    const isPlayer = x === state.x && y === state.y;
    const step = isPlayer && (keys.w || keys.a || keys.s || keys.d) ? Math.sin(performance.now() / 65) * 4 : 0;
    ctx.fillStyle = '#17351c44';
    ctx.beginPath();
    ctx.ellipse(x, y + 23, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#243247';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 13); ctx.lineTo(x - 7 - step, y + 24);
    ctx.moveTo(x + 3, y + 13); ctx.lineTo(x + 7 + step, y + 24);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 3, 20, 20, 7);
    ctx.fill();
    ctx.fillStyle = '#f2c7a5';
    ctx.beginPath();
    ctx.arc(x, y - 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#30271f';
    ctx.beginPath();
    ctx.arc(x, y - 15, 10, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(x - 3, y - 11, 1.2, 0, Math.PI * 2);
    ctx.arc(x + 3, y - 11, 1.2, 0, Math.PI * 2);
    ctx.fill();
    if (isPlayer && state.character === 'Asher') {
        ctx.fillStyle = '#1d4ed8';
        ctx.roundRect(x + 7, y, 7, 12, 3);
        ctx.fill();
    } else if (isPlayer && state.character === 'Elliot') {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 11, y - 23, 22, 5);
        ctx.fillRect(x + 2, y - 19, 9, 4);
    }
}

// ----------------------------------------------------
// Minigame: Math (Sope Creek)
// ----------------------------------------------------
let mathState = { active: false, timer: 0, maxTime: 0, isEntry: false, questionsAnswered: 0, lastTick: 0, a: 0, b: 0, warning: "" };

function startEntryMath() {
    mathState.isEntry = true;
    mathState.questionsAnswered = 0;
    nextMathQuestion();
}

function startTargetMath() {
    mathState.isEntry = false;
    mathState.questionsAnswered = 0;
    nextMathQuestion();
}

function nextMathQuestion() {
    let a, b, timeLimit;
    if (mathState.isEntry) {
        a = Math.floor(Math.random() * 9) + 1;
        b = Math.floor(Math.random() * 9) + 1;
        timeLimit = 5;
        mathState.warning = ` (Question ${mathState.questionsAnswered + 1}/3)`;
    } else {
        a = Math.floor(Math.random() * 9) + 1;
        b = Math.floor(Math.random() * 90) + 10;
        timeLimit = 30;
        mathState.warning = " (WARNING: Wrong answer removes you from Target Program!)";
    }
    mathState.a = a;
    mathState.b = b;

    let correct = a * b;
    generateMathOptions(correct, timeLimit);
}

function generateMathOptions(correct, timeLimit) {
    let answers = [correct];
    while(answers.length < 4) {
        let wrong = correct + (Math.floor(Math.random() * 20) - 10);
        if (wrong > 0 && !answers.includes(wrong)) {
            answers.push(wrong);
        }
    }
    // Shuffle
    answers.sort(() => Math.random() - 0.5);

    let buttons = answers.map((ans, idx) => {
        return {
            label: `[${idx+1}] ${ans}`,
            action: () => {
                if (!mathState.active) return;
                if (ans === correct) {
                    mathTestSuccess();
                } else {
                    mathTestFailed(false);
                }
            },
            keepOpen: true
        }
    });

    showDialog(`Math Test: Time Left ${timeLimit}s`, `What is ${mathState.a} x ${mathState.b}?${mathState.warning}`, buttons);

    // Set state AFTER showDialog to ensure it doesn't get overwritten back to 'DIALOG'
    gameState = 'MINIGAME_MATH';
    mathState.active = true;
    mathState.timer = timeLimit;
    mathState.maxTime = timeLimit;
    mathState.lastTick = performance.now();
}

function mathTestSuccess() {
    mathState.active = false;
    mathState.questionsAnswered++;

    if (mathState.isEntry) {
        if (mathState.questionsAnswered >= 3) {
            state.inTargetProgram = true;
            applyStatChange("Math Test Passed!", 60, 10, { fun: 20 });
            setTimeout(() => {
                showDialog("Passed!", "You passed all 3 questions and are now in the Target Program!", [{label:"[1] Sweet", action:()=>{}}]);
            }, 100);
        } else {
            // Next question immediately
            nextMathQuestion();
        }
    } else {
        applyStatChange("Target Math", 180, 40, { intel: 30, fun: 10 });
        setTimeout(() => {
            showDialog("Nailed It!", "Target Math complete. Massive Intelligence boost!", [{label:"[1] Nice", action:()=>{}}]);
        }, 100);
    }
}

function mathTestFailed(isTimeout) {
    mathState.active = false;
    applyStatChange("Math Test Failed", 60, 10, { fun: -10 });

    let msg = isTimeout ? "You ran out of time!" : "Wrong answer!";

    if (!mathState.isEntry) {
        state.inTargetProgram = false;
        setTimeout(() => {
            showDialog("Failed!", `${msg} You were kicked out of the Target Program!`, [{label:"[1] Dang it", action:()=>{}}]);
        }, 100);
    } else {
        setTimeout(() => {
            showDialog("Failed!", `${msg} Try again later.`, [{label:"[1] Okay", action:()=>{}}]);
        }, 100);
    }
}

// ----------------------------------------------------
// Minigame: Basketball
// ----------------------------------------------------
let bballMeter = 0;
let bballDir = 1;
let bballSpeed = 5;
let bballAnimFrame;

function startBasketball() {
    gameState = 'MINIGAME_BBALL';
    dialogOverlay.classList.add('hidden'); // Ensure dialog hides explicitly
    basketballUI.classList.remove('hidden');
    bballMessage.innerText = "";

    // Airless ball makes it slower
    bballSpeed = state.hasAirlessBall ? 3 : 7;
    if (state.hasBentoBonus) bballSpeed *= 0.8;

    animateBasketball();
}

function animateBasketball() {
    if (gameState !== 'MINIGAME_BBALL') return;

    bballMeter += bballDir * bballSpeed;
    if (bballMeter > 390 || bballMeter < 0) bballDir *= -1;

    meterCursor.style.left = `${bballMeter}px`;

    // Check input
    if (keys[' ']) {
        keys[' '] = false; // consume input
        // Sweet spot is 180 to 220
        if (bballMeter >= 180 && bballMeter <= 220) {
            bballMessage.innerText = "SWISH! +Strength";
            bballMessage.style.color = "#22c55e";
            setTimeout(() => {
                basketballUI.classList.add('hidden');
                state.y += 10; // bounce back
                applyStatChange("Basketball", 60, 10, { strength: 10 });
            }, 1000);
        } else {
            bballMessage.innerText = "BRICK! Missed.";
            bballMessage.style.color = "#ef4444";
            setTimeout(() => {
                basketballUI.classList.add('hidden');
                state.y += 10; // bounce back
                applyStatChange("Basketball", 60, 10, { strength: 2 });
            }, 1000);
        }
        return;
    }

    bballAnimFrame = requestAnimationFrame(animateBasketball);
}

// ----------------------------------------------------
// Minigame: Dog Attack
// ----------------------------------------------------
const DOG_GROUND_Y = 1080;
const DOG_PLAYER_X = 235;
const DOG_RUN_LENGTH = 480;
const DOG_SPEED = 5.5;
let dogState = {
    x: 0, y: DOG_GROUND_Y, isJumping: false, velocityY: 0,
    obstacles: [], frame: 0, nextObstacle: 10,
    jumpSafetyFrames: 0, type: 'Beignet', countdown: 3, lastTick: 0
};

function triggerDogAttack() {
    let type = Math.random() > 0.5 ? 'Beignet' : 'Kylo & Finn';
    showDialog("DOG ENCOUNTER!", `Watch out! ${type} is rapidly approaching! Get ready to run!`, [
        { label: 'Prepare to Run', action: () => { startDogCountdown(type); }, keepOpen: true }
    ]);
}

function startDogCountdown(type) {
    gameState = 'MINIGAME_DOG_COUNTDOWN';
    dialogOverlay.classList.add('hidden'); // Manually close since keepOpen is true
    dialogOverlay.style.display = 'none'; // Force hide
    dialogTitle.innerText = '';
    dialogText.innerHTML = '';
    dialogButtons.innerHTML = '';

    dogUI.classList.remove('hidden');

    dogState.type = type;
    dogState.obstacles = [];
    dogState.frame = 0;
    dogState.nextObstacle = 10;
    dogState.y = DOG_GROUND_Y;
    dogState.isJumping = false;
    dogState.velocityY = 0;
    dogState.jumpSafetyFrames = 0;
    dogState.countdown = 3;
    dogState.lastTick = performance.now();

    document.querySelector('#dogUI h2').innerText = `${type.toUpperCase()} IS CHASING!`;
    dogMessage.innerText = "Jump when a glowing fence marker reaches you. SPACE or ACTION to jump.";
}

function drawDogCountdown(currentTime) {
    drawChaseWorld(currentTime);
    drawChasingDogs(0);
    drawRunnerCharacter(DOG_PLAYER_X, DOG_GROUND_Y, state.character, 0);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 142px Verdana';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#172554bb';
    ctx.fillStyle = '#fff7cf';
    ctx.shadowColor = '#ffb703';
    ctx.shadowBlur = 34;
    const count = dogState.countdown > 0 ? dogState.countdown : 'GO!';
    ctx.strokeText(count, canvas.width / 2, 390);
    ctx.fillText(count, canvas.width / 2, 390);
    ctx.restore();

    if (currentTime - dogState.lastTick > 1000) {
        dogState.countdown--;
        dogState.lastTick = currentTime;
        if (dogState.countdown < 0) {
            playSound("dog");
            gameState = 'MINIGAME_DOG';
            dogUI.classList.add('hidden');
            keys[' '] = false;
        }
    }
}

function drawDogGame() {
    drawChaseWorld(performance.now());
    const progress = Math.min(1, dogState.frame / DOG_RUN_LENGTH);
    drawChaseHUD(progress);

    if ((keys[' '] || keys.w) && !dogState.isJumping) {
        dogState.isJumping = true;
        dogState.velocityY = state.has3DShoes ? -34 : -30;
        dogState.jumpSafetyFrames = 75;
        keys[' '] = false;
        keys.w = false;
    }

    if (dogState.isJumping) {
        dogState.y += dogState.velocityY;
        dogState.velocityY += 1.45;
        if (dogState.y >= DOG_GROUND_Y) {
            dogState.y = DOG_GROUND_Y;
            dogState.isJumping = false;
        }
    }

    drawChasingDogs(dogState.frame);
    drawRunnerCharacter(DOG_PLAYER_X, dogState.y, state.character, dogState.frame);

    if (dogState.frame >= dogState.nextObstacle && dogState.nextObstacle < DOG_RUN_LENGTH - 150) {
        dogState.obstacles.push({ x: canvas.width + 70, width: 76, height: 112 });
        dogState.nextObstacle += 150;
    }

    for (let i = dogState.obstacles.length - 1; i >= 0; i--) {
        const obs = dogState.obstacles[i];
        obs.x -= DOG_SPEED;
        drawFence(obs);

        const nearPlayer = obs.x < DOG_PLAYER_X + 52 && obs.x + obs.width > DOG_PLAYER_X - 36;
        const airborne = dogState.isJumping && dogState.y < DOG_GROUND_Y - 24;
        if (nearPlayer && !airborne && dogState.jumpSafetyFrames <= 0) {
            dogUI.classList.add('hidden');
            if (dogState.type === 'Beignet') {
                state.energy = Math.max(0, state.energy - 10);
                showDialog("Almost Got Away!", "Beignet caught up and stole a snack. -10 Energy. You'll get another chance!", [{label: "Keep Going", action: ()=>{}}]);
            } else {
                state.strength = Math.max(0, state.strength - 5);
                showDialog("Almost Got Away!", "Kylo & Finn caught up. -5 Strength. You'll get another chance!", [{label: "Keep Going", action: ()=>{}}]);
            }
            updateUI();
            return;
        }
        if (obs.x + obs.width < -20) dogState.obstacles.splice(i, 1);
    }

    dogState.frame++;
    if (dogState.jumpSafetyFrames > 0) dogState.jumpSafetyFrames--;
    if (dogState.frame >= DOG_RUN_LENGTH) {
        dogUI.classList.add('hidden');
        state.fun = Math.min(100, state.fun + 10);
        showDialog("You Got Away!", `You outran ${dogState.type}! +10 Fun`, [{label: "Phew!", action: ()=>{}}]);
        updateUI();
    }
}

function drawChaseWorld(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sky = ctx.createLinearGradient(0, 0, 0, 900);
    sky.addColorStop(0, '#42b7f2');
    sky.addColorStop(.55, '#c8f1ff');
    sky.addColorStop(1, '#f9d39b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const sun = ctx.createRadialGradient(710, 250, 8, 710, 250, 220);
    sun.addColorStop(0, '#fff8c6dd');
    sun.addColorStop(1, '#fff8c600');
    ctx.fillStyle = sun;
    ctx.fillRect(450, 0, 450, 520);
    drawCloud(130 + Math.sin(time / 7000) * 26, 190, 1.05);
    drawCloud(540 - Math.sin(time / 9000) * 34, 340, .7);

    ctx.fillStyle = '#83bbba';
    ctx.beginPath();
    ctx.moveTo(0, 750); ctx.lineTo(0, 640); ctx.lineTo(120, 540); ctx.lineTo(260, 665);
    ctx.lineTo(405, 520); ctx.lineTo(595, 700); ctx.lineTo(740, 565); ctx.lineTo(900, 675);
    ctx.lineTo(900, 850); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5e9990';
    ctx.beginPath();
    ctx.moveTo(0, 795); ctx.lineTo(80, 700); ctx.lineTo(230, 760); ctx.lineTo(370, 635);
    ctx.lineTo(520, 785); ctx.lineTo(690, 665); ctx.lineTo(900, 765); ctx.lineTo(900, 900);
    ctx.lineTo(0, 900); ctx.closePath(); ctx.fill();

    const meadow = ctx.createLinearGradient(0, 700, 0, 1400);
    meadow.addColorStop(0, '#72b978');
    meadow.addColorStop(.45, '#458f63');
    meadow.addColorStop(1, '#1e5b53');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, 700, 900, 700);

    for (let i = 0; i < 15; i++) {
        const x = i * 70 - 18;
        const h = 60 + Math.sin(i * 2.1) * 28;
        drawParkTree(x, 840 - h * .3, h);
    }

    ctx.fillStyle = '#315a5a';
    ctx.beginPath();
    ctx.moveTo(340, 760); ctx.lineTo(560, 760); ctx.lineTo(1030, 1400); ctx.lineTo(-130, 1400);
    ctx.closePath(); ctx.fill();
    const track = ctx.createLinearGradient(0, 760, 0, 1400);
    track.addColorStop(0, '#788990');
    track.addColorStop(.45, '#52656d');
    track.addColorStop(1, '#344b55');
    ctx.fillStyle = track;
    ctx.beginPath();
    ctx.moveTo(350, 770); ctx.lineTo(550, 770); ctx.lineTo(1010, 1400); ctx.lineTo(-110, 1400);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f3e4ab';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(345, 780); ctx.lineTo(-95, 1400);
    ctx.moveTo(555, 780); ctx.lineTo(995, 1400);
    ctx.stroke();

    ctx.strokeStyle = '#fff3c4a0';
    ctx.lineWidth = 7;
    ctx.setLineDash([34, 40]);
    ctx.lineDashOffset = -(dogState.frame * 4) % 74;
    ctx.beginPath();
    ctx.moveTo(450, 790); ctx.lineTo(450, 820); ctx.lineTo(470, 1400);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffffffaa';
    ctx.shadowColor = '#1971a055';
    ctx.shadowBlur = 22;
    [[0, 0, 50], [45, -18, 64], [100, 0, 46], [53, 10, 62]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
}

function drawParkTree(x, y, height) {
    ctx.save();
    ctx.fillStyle = '#60452f';
    ctx.fillRect(x - 9, y - height * .38, 18, height * .42);
    const leaves = ctx.createRadialGradient(x - 20, y - height * .82, 4, x, y - height * .72, height * .62);
    leaves.addColorStop(0, '#81d47c');
    leaves.addColorStop(.5, '#27845d');
    leaves.addColorStop(1, '#15564d');
    ctx.fillStyle = leaves;
    ctx.shadowColor = '#103c3e88';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(x, y - height * .72, height * .44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawChaseHUD(progress) {
    ctx.save();
    ctx.fillStyle = '#0b1f30bb';
    ctx.roundRect(32, 34, 836, 102, 26);
    ctx.fill();
    ctx.strokeStyle = '#ffffff55';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Verdana';
    ctx.fillText('THE GREAT BACKYARD ESCAPE', 58, 75);
    ctx.font = '16px Verdana';
    ctx.fillStyle = '#c9e6ef';
    ctx.fillText('Jump with SPACE, W, or the red action button', 58, 111);
    ctx.fillStyle = '#213c4b';
    ctx.roundRect(600, 64, 230, 24, 12);
    ctx.fill();
    const bar = ctx.createLinearGradient(600, 0, 830, 0);
    bar.addColorStop(0, '#34d399');
    bar.addColorStop(1, '#facc15');
    ctx.fillStyle = bar;
    ctx.roundRect(600, 64, Math.max(12, 230 * progress), 24, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Verdana';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPE', 715, 82);
    const hurdleAhead = dogState.obstacles.some(obstacle => obstacle.x < DOG_PLAYER_X + 520 && obstacle.x > DOG_PLAYER_X + 90);
    const jumpNow = dogState.obstacles.some(obstacle => obstacle.x < DOG_PLAYER_X + 250 && obstacle.x > DOG_PLAYER_X + 70);
    ctx.fillStyle = jumpNow ? '#ffca69' : '#c9e6ef';
    ctx.font = jumpNow ? 'bold 17px Verdana' : 'bold 14px Verdana';
    ctx.fillText(jumpNow ? 'JUMP NOW!' : hurdleAhead ? 'FENCE AHEAD' : 'KEEP RUNNING', 715, 119);
    ctx.textAlign = 'start';
    ctx.restore();
}

function drawFence(obstacle) {
    const y = DOG_GROUND_Y;
    const x = obstacle.x;
    const h = obstacle.height;
    ctx.save();
    ctx.fillStyle = '#102b3555';
    ctx.beginPath();
    ctx.ellipse(x + obstacle.width / 2, y + 14, obstacle.width * .8, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    const wood = ctx.createLinearGradient(x, y - h, x + obstacle.width, y);
    wood.addColorStop(0, '#e7a65c');
    wood.addColorStop(.5, '#a75f36');
    wood.addColorStop(1, '#6a3c32');
    ctx.fillStyle = wood;
    ctx.roundRect(x + 4, y - h, 16, h, 6);
    ctx.roundRect(x + obstacle.width - 20, y - h, 16, h, 6);
    ctx.fill();
    ctx.fillStyle = '#d99852';
    ctx.roundRect(x, y - h + 20, obstacle.width, 18, 7);
    ctx.roundRect(x, y - 46, obstacle.width, 18, 7);
    ctx.fill();
    ctx.strokeStyle = '#f6c779';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - h + 25); ctx.lineTo(x + obstacle.width - 10, y - 33);
    ctx.moveTo(x + obstacle.width - 10, y - h + 25); ctx.lineTo(x + 10, y - 33);
    ctx.stroke();
    ctx.fillStyle = '#ffdf7d';
    ctx.beginPath();
    ctx.arc(x + obstacle.width / 2, y - h + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawRunnerCharacter(x, y, character, frame) {
    const color = character === 'Asher' ? '#2f80ed' : character === 'Elliot' ? '#ed4f5c' : '#d97706';
    const running = !dogState.isJumping;
    const stride = running ? Math.sin(frame * .35) * 12 : 0;
    ctx.save();
    ctx.fillStyle = '#082d2e66';
    ctx.beginPath(); ctx.ellipse(x, y + 10, 35, 12, 0, 0, Math.PI * 2); ctx.fill();

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#243247';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 30); ctx.lineTo(x - 15 - stride, y - 4);
    ctx.moveTo(x + 7, y - 30); ctx.lineTo(x + 15 + stride, y - 4);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.roundRect(x - 27 - stride, y - 10, 23, 9, 5);
    ctx.roundRect(x + 6 + stride, y - 10, 23, 9, 5);
    ctx.fill();

    const shirt = ctx.createLinearGradient(x - 25, y - 92, x + 25, y - 28);
    shirt.addColorStop(0, '#ffffff');
    shirt.addColorStop(.18, color);
    shirt.addColorStop(1, '#172554');
    ctx.fillStyle = shirt;
    ctx.roundRect(x - 22, y - 88, 44, 60, 15);
    ctx.fill();

    ctx.strokeStyle = '#f2c7a5';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(x - 18, y - 74); ctx.lineTo(x - 34, y - 48 + stride * .4);
    ctx.moveTo(x + 18, y - 74); ctx.lineTo(x + 33, y - 58 - stride * .4);
    ctx.stroke();

    ctx.fillStyle = '#f2c7a5';
    ctx.beginPath(); ctx.ellipse(x, y - 105, 21, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#392c2c';
    ctx.beginPath(); ctx.arc(x, y - 114, 21, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#172033';
    ctx.beginPath(); ctx.arc(x - 7, y - 103, 2.5, 0, Math.PI * 2); ctx.arc(x + 7, y - 103, 2.5, 0, Math.PI * 2); ctx.fill();
    if (character === 'Elliot') {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 24, y - 128, 48, 11);
        ctx.fillRect(x + 6, y - 120, 24, 8);
    } else {
        ctx.fillStyle = '#facc15';
        ctx.roundRect(x + 19, y - 74, 19, 39, 6);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + 20, y - 76); ctx.lineTo(x + 12, y - 25); ctx.stroke();
    }
    ctx.restore();
}

function drawDogCharacter(x, y, type, frame) {
    const wag = Math.sin(frame * .42) * 13;
    const coat = type === 'Beignet' ? '#c77b37' : type === 'Finn' ? '#746873' : '#4b3b42';
    ctx.save();
    ctx.fillStyle = '#082d2e66';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 49, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineCap = 'round';
    ctx.strokeStyle = coat;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(x - 27, y - 34); ctx.lineTo(x - 31 + wag * .2, y - 6);
    ctx.moveTo(x + 14, y - 34); ctx.lineTo(x + 21 - wag * .2, y - 6);
    ctx.moveTo(x - 42, y - 67); ctx.quadraticCurveTo(x - 72, y - 88 + wag, x - 54, y - 103);
    ctx.stroke();
    ctx.fillStyle = coat;
    ctx.beginPath(); ctx.ellipse(x - 7, y - 61, 52, 31, -.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 30, y - 86, 29, 28, .15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#462d31';
    ctx.beginPath();
    ctx.ellipse(x + 19, y - 105, 11, 21, -.4, 0, Math.PI * 2);
    ctx.ellipse(x + 44, y - 105, 11, 21, .4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3d0ab';
    ctx.beginPath(); ctx.ellipse(x + 47, y - 77, 17, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#19232d';
    ctx.beginPath(); ctx.arc(x + 59, y - 80, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f2937';
    ctx.beginPath(); ctx.arc(x + 36, y - 91, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + 5, y - 85); ctx.lineTo(x + 28, y - 78); ctx.stroke();
    ctx.restore();
}

function drawChasingDogs(frame) {
    if (dogState.type === 'Beignet') {
        drawDogCharacter(95 + Math.sin(frame * .18) * 8, DOG_GROUND_Y, 'Beignet', frame);
    } else {
        drawDogCharacter(45 + Math.sin(frame * .18) * 5, DOG_GROUND_Y, 'Kylo', frame);
        drawDogCharacter(145 + Math.cos(frame * .17) * 5, DOG_GROUND_Y, 'Finn', frame + 4);
    }
}

canvas.addEventListener('pointerdown', () => {
    if (gameState === 'MINIGAME_DOG') keys[' '] = true;
});

// ----------------------------------------------------
// Main Game Loop
// ----------------------------------------------------
function gameLoop(currentTime) {
    if (!isPlaying) return;

    const dt = currentTime - lastTime;
    lastTime = currentTime;

    if (gameState === 'OVERWORLD') {
        // Movement
        if (keys.w) state.y -= state.speed;
        if (keys.s) state.y += state.speed;
        if (keys.a) state.x -= state.speed;
        if (keys.d) state.x += state.speed;

        // Bounds
        state.x = Math.max(10, Math.min(canvas.width - 10, state.x));
        state.y = Math.max(10, Math.min(canvas.height - 10, state.y));

        // Random Dog Encounter (Walking triggers it very rarely)
        if ((keys.w || keys.a || keys.s || keys.d) && Math.random() < 0.001) {
            triggerDogAttack();
        }

        // Time & Buff Decay (Real time 1 min = in game 1 hour roughly)
        // Let's manually advance time via actions to keep it simpler and match RPG mechanics,
        // but we'll decay buffs over frames.
        if (state.dumplingTimer > 0) state.dumplingTimer -= 0.01;
        if (state.companionTimer > 0) {
            state.companionTimer -= 0.01;
            if (state.companionTimer <= 0) {
                showDialog("Companion Left", `${state.companion} went home! You lost your stat multiplier.`, [{label:"Bye!", action:()=>{}}]);
                state.companion = null;
                updateUI();
            }
        }

        drawOverworld();
    } else if (gameState === 'MINIGAME_DOG_COUNTDOWN') {
        drawDogCountdown(currentTime);
    } else if (gameState === 'MINIGAME_DOG') {
        drawDogGame();
    } else if (gameState === 'MINIGAME_MATH') {
        if (mathState.active) {
            let now = performance.now();
            let elapsed = (now - mathState.lastTick) / 1000;
            mathState.lastTick = now;
            mathState.timer -= elapsed;

            if (mathState.timer <= 0) {
                mathState.timer = 0;
                mathTestFailed(true); // timed out
            } else {
                dialogTitle.innerText = `Math Test: Time Left ${Math.ceil(mathState.timer)}s`;
            }
        }
    }
    // MINIGAME_BBALL and DIALOG are handled via DOM overlays and separate animation loops

    requestAnimationFrame(gameLoop);
}

// ----------------------------------------------------
// Audio System
// ----------------------------------------------------
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContext();

function playSound(type) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    if (type === "tap") {
        osc.type = "square";
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === "good") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.1); // C#
        osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.2); // E
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === "bad") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === "dog") {
        osc.type = "square";
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2); gain2.connect(audioCtx.destination);
        osc2.type = "square";
        osc2.frequency.setValueAtTime(350, audioCtx.currentTime + 0.15);
        osc2.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.25);
        gain2.gain.setValueAtTime(0.1, audioCtx.currentTime + 0.15);
        gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc2.start(audioCtx.currentTime + 0.15);
        osc2.stop(audioCtx.currentTime + 0.25);
    }
}

// ----------------------------------------------------
// Local leaderboard keeps scores private and works on static hosting.
const LOCAL_SCORES_KEY = "familystickrpg-scores";

function readScores() {
    const scores = JSON.parse(localStorage.getItem(LOCAL_SCORES_KEY) || "[]");
    return Array.isArray(scores) ? scores : [];
}

function fetchLeaderboard() {
    const tbody = document.getElementById("leaderboardBody");
    const scores = readScores().sort((a, b) => b.score - a.score || b.seconds - a.seconds).slice(0, 10);
    tbody.innerHTML = scores.length ? "" : '<tr><td colspan="5">Finish the treehouse to set a record!</td></tr>';
    scores.forEach((entry, index) => {
        const row = document.createElement("tr");
        [index + 1, entry.name, entry.text, entry.score, `$${Math.floor(entry.seconds / 100)}`].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        tbody.appendChild(row);
    });
}

function submitScore() {
    const name = (document.getElementById("winInitials").value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "UNK");
    const scores = readScores();
    scores.push({ name, text: state.character, score: state.daysRemaining, seconds: state.dollars * 100 });
    scores.sort((a, b) => b.score - a.score || b.seconds - a.seconds);
    localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(scores.slice(0, 10)));
    location.reload();
}

fetchLeaderboard();

document.getElementById("btnSubmitScore").onclick = () => {
    playSound("tap");
    submitScore();
};

document.getElementById("btnCtrlMouse").onclick = () => {
    playSound("tap");
    document.getElementById("btnCtrlMouse").classList.add("selected-ctrl");
    document.getElementById("btnCtrlTouch").classList.remove("selected-ctrl");
};
document.getElementById("btnCtrlTouch").onclick = () => {
    playSound("tap");
    document.getElementById("btnCtrlTouch").classList.add("selected-ctrl");
    document.getElementById("btnCtrlMouse").classList.remove("selected-ctrl");
};
document.getElementById("btnAsher").onclick = () => { startGame("Asher"); };
document.getElementById("btnElliot").onclick = () => { startGame("Elliot"); };

const dpadUp = document.getElementById("dpadUp");
const dpadDown = document.getElementById("dpadDown");
const dpadLeft = document.getElementById("dpadLeft");
const dpadRight = document.getElementById("dpadRight");
const btnInteract = document.getElementById("btnInteract");

function bindTouch(el, key) {
    el.addEventListener("touchstart", (e) => { e.preventDefault(); keys[key] = true; });
    el.addEventListener("touchend", (e) => { e.preventDefault(); keys[key] = false; });
    el.addEventListener("mousedown", (e) => { e.preventDefault(); keys[key] = true; });
    el.addEventListener("mouseup", (e) => { e.preventDefault(); keys[key] = false; });
    el.addEventListener("mouseleave", (e) => { e.preventDefault(); keys[key] = false; });
}
bindTouch(dpadUp, "w");
bindTouch(dpadDown, "s");
bindTouch(dpadLeft, "a");
bindTouch(dpadRight, "d");

btnInteract.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if(gameState === "OVERWORLD") handleInteraction();
    else keys[' '] = true;
});
btnInteract.addEventListener("touchend", (e) => {
    e.preventDefault();
    keys[' '] = false;
});
btnInteract.addEventListener("mousedown", (e) => {
    e.preventDefault();
    if(gameState === "OVERWORLD") handleInteraction();
    else keys[' '] = true;
});
btnInteract.addEventListener("mouseup", (e) => {
    e.preventDefault();
    keys[' '] = false;
});
