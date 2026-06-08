/**
 * ----------------------------------------------------------------
 * SHADOWS OF OAKHAVEN
 * script.js
 * (With new content expansion)
 * ----------------------------------------------------------------
 */

// --- Global Constants & State ---
const API_URL = 'http://localhost:3000';
let gameState = null; // Holds the entire state of the current game session.

// --- DOM Element References ---

// Auth Screen Elements
const authContainer = document.getElementById('auth-container');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginButton = document.getElementById('login-button');
const registerButton = document.getElementById('register-button');
const authMessage = document.getElementById('auth-message');

// Game Screen Elements
const gameContainer = document.getElementById('game-container');
const welcomeMessage = document.getElementById('welcome-message');
const locationTitle = document.getElementById('location-title');
const gameText = document.getElementById('game-text');
const choicesContainer = document.getElementById('choices-container');

// Sidebar Elements
const playerHpSpan = document.getElementById('player-hp');
const playerGoldSpan = document.getElementById('player-gold');
const inventoryList = document.getElementById('inventory-list');
const questLog = document.getElementById('quest-log');

// Action Buttons
const saveButton = document.getElementById('save-button');
const logoutButton = document.getElementById('logout-button');


// --- Game Data ---

const items = {
    1: { id: 1, name: "Health Potion", description: "Restores 20 HP.", price: 30 },
    2: { id: 2, name: "Old Sword", description: "A rusty but serviceable sword." },
    3: { id: 3, name: "Forest Key", description: "Unlocks something deep in the forest." },
    4: { id: 4, name: "Spider Silk", description: "Strong, sticky silk." },
    5: { id: 5, name: "Wolf Pelt", description: "A thick pelt from a wolf." },
    6: { id: 6, name: "Bandit's Note", description: "A crumpled note detailing a plan." },
    7: { id: 7, name: "Shadow Amulet", description: "An amulet humming with dark energy." },
    8: { id: 8, name: "Grandmother's Heirloom", description: "A beautiful, antique silver locket." },
    9: { id: 9, name: "Scout's Map", description: "A map marking a bandit encampment on the plains." },
    101: { id: 101, name: "Steel Sword", description: "A well-crafted sword.", price: 150 },
    102: { id: 102, name: "Iron Mace", description: "A heavy mace. Deals 18 damage.", price: 300, attack: 18 },
    103: { id: 103, name: "Short Bow", description: "A simple bow. Deals 16 damage.", price: 275, attack: 16 },
    104: { id: 104, name: "Twin Daggers", description: "A pair of fast daggers. Deals 14 damage.", price: 250, attack: 14 },
    105: { id: 105, name: "Great-Axe", description: "A heavy two-handed axe. Deals 22 damage.", price: 375, attack: 22 }
};

const monsters = {
    1: { id: 1, name: "Vicious Goblin", hp: 45, maxHp: 45, attack: 5, gold: 30 },
    2: { id: 2, name: "Giant Spider", hp: 75, maxHp: 75, attack: 8, gold: 50, lootTable: [{ itemId: 4, chance: 0.5 }] },
    3: { id: 3, name: "Dire Wolf", hp: 65, maxHp: 65, attack: 10, gold: 45, lootTable: [{ itemId: 5, chance: 0.8 }] },
    4: { id: 4, name: "Bandit", hp: 90, maxHp: 90, attack: 7, gold: 70, lootTable: [{ itemId: 6, chance: 0.1 }] },
    5: { id: 5, name: "Bandit Leader", hp: 180, maxHp: 180, attack: 12, gold: 250, lootTable: [{ itemId: 7, chance: 1 }] }
};

const quests = {
    1: { id: 1, title: "Spider Infestation", description: "Clear the spiders from the forest path.", objectives: [{ type: "kill", targetId: 2, targetName: "Giant Spiders", total: 3, current: 0 }], reward: { gold: 100 } },
    10: { id: 10, title: "The Shadow Amulet", description: "Find the source of the spreading darkness on the plains.", objectives: [{ type: "collect", targetId: 7, targetName: "Shadow Amulet", total: 1, current: 0 }], reward: { gold: 500 } },
    11: { id: 11, title: "A Hunter's Needs", description: "Collect wolf pelts for Henrik the hunter.", objectives: [{ type: "collect", targetId: 5, targetName: "Wolf Pelts", total: 5, current: 0 }], reward: { gold: 0 } },
    12: { id: 12, title: "The Lost Heirloom", description: "Find an old woman's lost locket.", objectives: [{ type: "collect", targetId: 8, targetName: "Grandmother's Heirloom", total: 1, current: 0 }], reward: { gold: 75 } },
    13: { id: 13, title: "Goblin Menace", description: "The Guard Captain wants the goblin numbers thinned out.", objectives: [{ type: "kill", targetId: 1, targetName: "Vicious Goblins", total: 5, current: 0 }], reward: { gold: 150 } },
    14: { id: 14, title: "The Bandit's Plan", description: "Deliver the Bandit's Note to the Guard Captain.", objectives: [{ type: "collect", targetId: 6, targetName: "Bandit's Note", total: 1, current: 0 }], reward: { gold: 200 } }
};

const story = {
    1: { title: "Crossroads", text: "You are at a crossroads. The path to the left leads to a dark forest. The path to the right leads to Oakhaven. A dusty trail heads north toward the plains. A faint path leads towards the sound of a waterfall.", choices: [{ text: "Go to the forest", targetLocationId: 2 }, { text: "Go to Oakhaven", targetLocationId: 100 }, { text: "Follow the plains trail", targetLocationId: 300 }, { text: "Head towards the waterfall", targetLocationId: 500 }] },
    2: { title: "Dark Forest Entrance", text: "The air grows cold. You grip the hilt of your basic sword, ready for what's ahead. The path continues to a gloomy clearing or splits toward a web-covered path.", choices: [{ text: "Enter the clearing (Goblin)", targetLocationId: 4 }, { text: "Follow the web-covered path (Spiders)", targetLocationId: 200 }, { text: "Explore a murky cave", targetLocationId: 400 }, { text: "Go back to the crossroads", targetLocationId: 1 }] },
    4: { title: "Goblin Clearing", text: "A Vicious Goblin attacks!", encounter: 1, isRepeatable: true, victoryTargetId: 4, fleeTargetId: 2 },
    100: { title: "Oakhaven Town Square", text: "You are in the center of Oakhaven. You see the Town Elder, a Hunter, an old woman, and the Guard Captain. There are signs for a General Store, a Blacksmith, and a Healer's Hut.", choices: [{ text: "Speak to the Town Elder", targetLocationId: 101 }, { text: "Talk to the Guard Captain", targetLocationId: 160 }, { text: "Visit the General Store", targetLocationId: 110 }, { text: "Talk to Henrik the Hunter", targetLocationId: 120 }, { text: "Talk to the old woman", targetLocationId: 130 }, { text: "Visit the Blacksmith", targetLocationId: 140 }, { text: "Visit the Healer's Hut", targetLocationId: 150 }, { text: "Leave town", targetLocationId: 1 }] },
    101: { title: "Town Elder (Main Quest)", text: "The elder looks troubled. 'A dark energy is spreading from the northern plains. Its source is a mystery, but I fear it emanates from the growing bandit presence there. Please, investigate the plains, find clues to their main camp, and stop them.'", choices: [{ text: "Accept 'The Shadow Amulet'", questToStart: 10, targetLocationId: 102 }, { text: "I'll think about it.", targetLocationId: 100 }] },
    102: { title: "Town Elder", text: "'Be wary. The bandits are dangerous, but whatever they've found is worse. Have you discovered the source of the darkness yet?'", choices: [{ text: "Turn in the Shadow Amulet", required: { questId: 10, status: "completed" }, targetLocationId: 103 }, { text: "Return to the Town Square", targetLocationId: 100 }] },
    103: { title: "Main Quest Complete!", text: "'You have the amulet! You've saved this town from a great darkness. Please, take this gold as a reward.'", onEnter: (state) => { const quest = quests[10]; state.player.gold += quest.reward.gold; getQuestState(10).status = "turned_in"; }, choices: [{ text: "Thank you.", targetLocationId: 100 }] },
    110: { title: "Oakhaven Weapon Store", text: "The shopkeeper greets you. 'Welcome! Feel free to browse.'", choices: [{ text: "Buy Health Potion (30 Gold)", purchaseItemId: 1, required: { gold: 30 }, targetLocationId: 110 }, { text: "Buy Iron Mace (300 Gold)", purchaseItemId: 102, required: { gold: 300 }, targetLocationId: 110 }, { text: "Buy Short Bow (275 Gold)", purchaseItemId: 103, required: { gold: 275 }, targetLocationId: 110 }, { text: "Buy Twin Daggers (250 Gold)", purchaseItemId: 104, required: { gold: 250 }, targetLocationId: 110 }, { text: "Buy Great-Axe (375 Gold)", purchaseItemId: 105, required: { gold: 375 }, targetLocationId: 110 }, { text: "Leave the store", targetLocationId: 100 }] },
    120: { title: "Henrik the Hunter", text: "A rugged hunter nods at you. 'The Dire Wolves on the northern plains are getting bold. Their pelts are valuable. Bring me five, and I'll see that your blade is improved.'", choices: [{ text: "Accept 'A Hunter's Needs'", questToStart: 11, targetLocationId: 121 }, { text: "No thanks.", targetLocationId: 100 }] },
    121: { title: "Henrik the Hunter", text: "'Good luck out there. Wolves are smart fighters.'", choices: [{ text: "Turn in 5 Wolf Pelts", required: { questId: 11, status: "completed" }, targetLocationId: 122 }, { text: "I'm still working on it.", targetLocationId: 100 }] },
    122: { title: "Side Quest Complete!", text: "'Excellent pelts! As promised, I've put in a good word with the blacksmith. He's upgraded your sword.'", onEnter: (state) => { if (state.player.weaponTier < 2) { state.player.weaponTier = 2; } getQuestState(11).status = "turned_in"; }, choices: [{ text: "My thanks.", targetLocationId: 100 }] },
    130: { title: "Worried Old Woman", text: "'Oh dear, oh dear... I was walking near the caves in the forest and I dropped my grandmother's locket. It's all I have left of her.'", choices: [{ text: "Accept 'The Lost Heirloom'", questToStart: 12, targetLocationId: 131 }, { text: "I'm sorry to hear that.", targetLocationId: 100 }] },
    131: { title: "Worried Old Woman", text: "'You'll look for it? Oh, thank you, kind adventurer!'", choices: [{ text: "Turn in the Heirloom", required: { questId: 12, status: "completed" }, targetLocationId: 132 }, { text: "I haven't found it yet.", targetLocationId: 100 }] },
    132: { title: "Side Quest Complete!", text: "She cries with joy. 'My locket! You found it! Please, it's not much, but take this for your kindness.'", onEnter: (state) => { const quest = quests[12]; state.player.gold += quest.reward.gold; getQuestState(12).status = "turned_in"; }, choices: [{ text: "You're welcome.", targetLocationId: 100 }] },
    140: { title: "The Clanging Anvil", text: "The blacksmith gives you a nod. 'A sharp blade is a warrior's best friend. I can reforge your sword... for a price.' Your sword is currently Tier {weaponTier}.", onEnter: (state, textElement) => { textElement.textContent = textElement.textContent.replace('{weaponTier}', state.player.weaponTier); }, choices: [{ text: "Upgrade Sword to Tier 2 (150 Gold)", required: { gold: 150, weaponTier: 1 }, onEnter: (state) => { state.player.gold -= 150; state.player.weaponTier = 2; }, targetLocationId: 140 }, { text: "Upgrade Sword to Tier 3 (450 Gold)", required: { gold: 450, weaponTier: 2 }, onEnter: (state) => { state.player.gold -= 450; state.player.weaponTier = 3; }, targetLocationId: 140 }, { text: "Leave", targetLocationId: 100 }] },
    150: { title: "Healer's Hut", text: "A kindly healer sits by a bubbling cauldron. 'A strong body is just as important as a strong sword arm. I can help you increase your vitality.'", choices: [{ text: "Increase Max HP by 20 (200 Gold)", required: { gold: 200 }, onEnter: (state) => { state.player.gold -= 200; state.player.maxHp += 20; state.player.hp += 20; }, targetLocationId: 150 }, { text: "Leave", targetLocationId: 100 }] },
    160: { title: "Guard Captain", text: "The Guard Captain looks you over. 'This town has its share of troubles. We can always use a capable adventurer.'", choices: [{ text: "Accept 'Goblin Menace' Quest", questToStart: 13, targetLocationId: 161 }, { text: "Offer the Bandit's Note", required: { itemId: 6 }, onEnter: (state) => { startQuest(14); updateQuestProgress('collect', 6); }, targetLocationId: 161 }, { text: "Just passing through.", targetLocationId: 100 }] },
    161: { title: "Guard Captain", text: "'Keep the peace out there. Oakhaven is depending on it.'", choices: [{ text: "Turn in 'Goblin Menace'", required: { questId: 13, status: "completed" }, onEnter: (state) => { state.player.gold += quests[13].reward.gold; getQuestState(13).status = "turned_in"; }, targetLocationId: 161 }, { text: "Turn in 'The Bandit's Plan'", required: { questId: 14, status: "completed" }, onEnter: (state) => { state.player.gold += quests[14].reward.gold; getQuestState(14).status = "turned_in"; }, targetLocationId: 161 }, { text: "I'm still working on my tasks.", targetLocationId: 100 }] },
    200: { title: "Web-Covered Path (Spiders)", text: "This path is thick with webs.", choices: [{ text: "Proceed to the Spider Nest", targetLocationId: 201 }, { text: "Return to the forest entrance", targetLocationId: 2 }] },
    201: { title: "Spider Nest", text: "A Giant Spider attacks!", encounter: 2, isRepeatable: true, victoryTargetId: 201, fleeTargetId: 200 },
    300: { title: "Northern Plains", text: "A wide, grassy field stretches before you. You hear the howling of wolves and see the smoke of a distant campfire.", choices: [{ text: "Hunt Dire Wolves", targetLocationId: 301 }, { text: "Investigate the campfire", required: { itemId: 9 }, targetLocationId: 302 }, { text: "Return to the crossroads", targetLocationId: 1 }] },
    301: { title: "Wolf Hunting Grounds", text: "A large Dire Wolf bares its fangs and lunges!", encounter: 3, isRepeatable: true, victoryTargetId: 301, fleeTargetId: 300 },
    302: { title: "Bandit Camp", text: "The camp is bustling with rugged-looking bandits. Their leader, a large man with a cruel sneer, stands near a chest.", choices: [{ text: "Attack a Bandit", targetLocationId: 303 }, { text: "Challenge the Bandit Leader", targetLocationId: 304 }, { text: "Sneak away", targetLocationId: 300 }] },
    303: { title: "Bandit Ambush", text: "A Bandit with a rusty sword attacks you!", encounter: 4, isRepeatable: true, victoryTargetId: 302, fleeTargetId: 300 },
    304: { title: "Leader's Challenge", text: "The Bandit Leader scoffs. 'You think you can take me?' He draws a massive axe and attacks!", encounter: 5, victoryTargetId: 305, fleeTargetId: 302 },
    305: { title: "Camp Cleared", text: "The bandits flee as their leader falls. You find the Shadow Amulet on his body. The dark energy in the area subsides.", itemsToGain: [7], choices: [{ text: "Return to the crossroads", targetLocationId: 1 }] },
    400: { title: "Murky Cave", text: "The cave is damp and dark. In a small, shallow pool of water, something glints.", itemsToGain: [8], choices: [{ text: "Return to the forest entrance", targetLocationId: 2 }] },
    500: { title: "Whispering Falls", text: "The waterfall crashes into a serene pond. Near the water's edge, you spot the body of a fallen scout, a map clutched in his hand.", itemsToGain: [9], choices: [{ text: "Return to the crossroads", targetLocationId: 1 }] }
};

// --- Authentication Functions ---

async function handleRegister() {
    const username = usernameInput.value;
    const password = passwordInput.value;
    try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();
        authMessage.style.color = response.ok ? '#4dff88' : '#ff4d4d';
        authMessage.textContent = data.message;
    } catch (error) {
        authMessage.textContent = 'Could not connect to server.';
    }
}

async function handleLogin() {
    const username = usernameInput.value;
    const password = passwordInput.value;
    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.accessToken);
            await loadGame();
        } else {
            authMessage.textContent = data.message;
        }
    } catch (error) {
        authMessage.textContent = 'Could not connect to server.';
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    gameState = null;
    gameContainer.style.display = 'none';
    authContainer.style.display = 'block';
}


// --- API & Game State Functions ---

async function saveGame() {
    const token = localStorage.getItem('token');
    try {
        await fetch(`${API_URL}/api/game/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ gameState }),
        });
        alert('Game Saved!');
    } catch (error) {
        alert('Failed to save game.');
    }
}

async function loadGame() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const response = await fetch(`${API_URL}/api/game/load`, {
            headers: { 'Authorization': `Bearer ${token}` },
        });

        if (response.ok) {
            const data = await response.json();
            gameState = data.gameState;
        } else {
            // If no save game is found, start a new one.
            gameState = {
                player: {
                    hp: 100,
                    maxHp: 100, // New property for max health
                    weaponTier: 1, // New property for weapon upgrades
                    gold: 10,
                    inventory: []
                },
                currentLocationId: 1,
                currentEncounter: null,
                activeQuests: []
            };
        }

        authContainer.style.display = 'none';
        gameContainer.style.display = 'flex';
        welcomeMessage.textContent = `Welcome, ${jwt_decode(token).username}!`;
        updateUI();

    } catch (error) {
        alert('Failed to load game. Please log in again.');
        handleLogout();
    }
}


// --- Helper & Utility Functions ---

function jwt_decode(token) {
    try {
        return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
        return null;
    }
}

function getQuestState(questId) {
    return gameState.activeQuests.find(quest => quest.questId === questId);
}

function hasItem(itemId) {
    return gameState.player.inventory.some(item => item.id === itemId);
}


// --- Quest Management Functions ---

function startQuest(questId) {
    if (!getQuestState(questId)) {
        const questData = { ...quests[questId] };
        questData.status = "active";
        questData.objectives = JSON.parse(JSON.stringify(questData.objectives));
        gameState.activeQuests.push({ questId: questId, ...questData });
        updateQuestLogUI();
    }
}

function updateQuestProgress(type, targetId) {
    const activeQuests = gameState.activeQuests.filter(q => q.status === 'active');

    activeQuests.forEach(quest => {
        quest.objectives.forEach(obj => {
            if (obj.type === type && obj.targetId === targetId && obj.current < obj.total) {
                obj.current++;
                const allObjectivesComplete = quest.objectives.every(o => o.current >= o.total);
                if (allObjectivesComplete) {
                    quest.status = "completed";
                }
            }
        });
    });
    updateQuestLogUI();
}


// --- Combat Functions ---

function startCombat(monsterId) {
    const monsterData = { ...monsters[monsterId] };
    gameState.currentEncounter = monsterData;
    updateCombatUI(`You are fighting a ${monsterData.name}!`);
}

function playerAttack() {
    const encounter = gameState.currentEncounter;
    const damageTiers = { 1: 8, 2: 15, 3: 25 }; // Damage values for sword tiers

    // Start with the base sword damage based on its tier
    let bestDamage = damageTiers[gameState.player.weaponTier] || 5;
    let weaponName = `Tier ${gameState.player.weaponTier} Sword`;

    // Check inventory for a stronger weapon
    gameState.player.inventory.forEach(item => {
        if (item.attack && item.attack > bestDamage) {
            bestDamage = item.attack;
            weaponName = item.name;
        }
    });

    let playerAttackPower = bestDamage;
    encounter.hp -= playerAttackPower;
    let message = `You attack with your ${weaponName} for ${playerAttackPower} damage.`;

    if (encounter.hp <= 0) {
        const location = story[gameState.currentLocationId];
        gameState.player.gold += encounter.gold;
        
        // Handle loot drops and quest progress
        if (encounter.lootTable) {
            encounter.lootTable.forEach(loot => {
                if (Math.random() < loot.chance && !hasItem(loot.itemId)) {
                    gameState.player.inventory.push(items[loot.itemId]);
                }
            });
        }
        
        updateQuestProgress("kill", encounter.id);
        
        message += `\n\nYou defeated the ${encounter.name}! You find ${encounter.gold} gold.`;
        
        if (!location.isRepeatable) {
            delete location.encounter;
        }

        gameState.currentEncounter = null;
        gameState.currentLocationId = location.victoryTargetId;
        updateUI(message);
    } else {
        monsterAttack(message);
    }
}

function monsterAttack(initialMessage) {
    const encounter = gameState.currentEncounter;
    gameState.player.hp -= encounter.attack;
    
    let message = `${initialMessage}\nThe ${encounter.name} attacks you for ${encounter.attack} damage.`;

    if (gameState.player.hp <= 0) {
        locationTitle.textContent = "You Died";
        gameText.textContent = "You have been defeated in battle. GAME OVER.";
        choicesContainer.innerHTML = "";
        playerHpSpan.textContent = `0 / ${gameState.player.maxHp}`;
    } else {
        updateCombatUI(message);
    }
}

function useHealthPotion() {
    const potionIndex = gameState.player.inventory.findIndex(item => item.id === 1);
    if (potionIndex > -1) {
        gameState.player.inventory.splice(potionIndex, 1);
        gameState.player.hp += 20;
        if (gameState.player.hp > gameState.player.maxHp) {
            gameState.player.hp = gameState.player.maxHp;
        }
        updateInventoryUI();
        monsterAttack("You used a Health Potion and restored 20 HP.");
    }
}

function fleeCombat() {
    const fleeLocationId = story[gameState.currentLocationId].fleeTargetId;
    gameState.currentEncounter = null;
    gameState.currentLocationId = fleeLocationId;
    updateUI("You fled from the battle!");
}


// --- UI Update Functions ---

function updateInventoryUI() {
    inventoryList.innerHTML = "";
    if (gameState.player.inventory.length > 0) {
        gameState.player.inventory.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item.name;
            li.title = item.description;
            inventoryList.appendChild(li);
        });
    } else {
        inventoryList.innerHTML = "<li>Empty</li>";
    }
}

function updateQuestLogUI() {
    questLog.innerHTML = "";
    const activeQuests = gameState.activeQuests.filter(q => q.status === 'active');
    
    if (activeQuests.length > 0) {
        activeQuests.forEach(quest => {
            const titleEl = document.createElement("p");
            titleEl.className = "quest-title";
            titleEl.textContent = quest.title;
            questLog.appendChild(titleEl);

            quest.objectives.forEach(obj => {
                const objectiveEl = document.createElement("p");
                objectiveEl.className = "quest-objective";
                objectiveEl.textContent = `- ${obj.targetName}: ${obj.current}/${obj.total}`;
                questLog.appendChild(objectiveEl);
            });
        });
    } else {
        questLog.innerHTML = "<p>No active quests.</p>";
    }
}

function updateCombatUI(message) {
    const encounter = gameState.currentEncounter;

    locationTitle.textContent = `In Combat: ${encounter.name}`;
    gameText.textContent = `${message}\n\n${encounter.name} HP: ${encounter.hp}/${encounter.maxHp}`;
    choicesContainer.innerHTML = "";

    const attackButton = document.createElement("button");
    attackButton.textContent = "Attack";
    attackButton.addEventListener("click", playerAttack);
    choicesContainer.appendChild(attackButton);

    if (hasItem(1)) {
        const potionButton = document.createElement("button");
        potionButton.textContent = "Use Health Potion";
        potionButton.addEventListener("click", useHealthPotion);
        choicesContainer.appendChild(potionButton);
    }

    const fleeButton = document.createElement("button");
    fleeButton.textContent = "Flee";
    fleeButton.addEventListener("click", fleeCombat);
    choicesContainer.appendChild(fleeButton);

    playerHpSpan.textContent = `${gameState.player.hp} / ${gameState.player.maxHp}`;
}

function updateUI(feedbackMessage = null) {
    if (gameState.player.hp <= 0) return;

    if (gameState.currentEncounter) {
        const message = feedbackMessage || `A ${gameState.currentEncounter.name} stands before you.`;
        updateCombatUI(message);
        return;
    }

    const location = story[gameState.currentLocationId];
    
    if (location.encounter && !gameState.currentEncounter) {
        startCombat(location.encounter);
        return;
    }
    
    let locationText = feedbackMessage ? `${feedbackMessage}\n\n${location.text}` : location.text;

    // Pass the text element to onEnter functions that need to modify it dynamically
    if (location.onEnter) {
        location.onEnter(gameState, gameText); 
    }

    if (location.itemsToGain) {
        location.itemsToGain.forEach(itemId => {
            if (!hasItem(itemId)) {
                const item = items[itemId];
                gameState.player.inventory.push(item);
                locationText += `\n\n[You found a ${item.name}!]`;
                updateQuestProgress("collect", itemId);
            }
        });
    }
    
    locationTitle.textContent = location.title;
    gameText.textContent = locationText;
    playerHpSpan.textContent = `${gameState.player.hp} / ${gameState.player.maxHp}`;
    playerGoldSpan.textContent = gameState.player.gold;
    
    updateInventoryUI();
    updateQuestLogUI();

    choicesContainer.innerHTML = "";
    location.choices.forEach(choice => {
        const button = document.createElement("button");
        let isEnabled = true;
        let requirementText = "";

        if (choice.required) {
            if (choice.required.itemId && !hasItem(choice.required.itemId)) { isEnabled = false; requirementText = `(Requires ${items[choice.required.itemId].name})`; }
            if (choice.required.gold && gameState.player.gold < choice.required.gold) { isEnabled = false; requirementText = `(Requires ${choice.required.gold} Gold)`; }
            if (choice.required.weaponTier && gameState.player.weaponTier !== choice.required.weaponTier) { isEnabled = false; }
            if (choice.required.questId) {
                const questState = getQuestState(choice.required.questId);
                if (!questState || questState.status !== choice.required.status) { isEnabled = false; }
            }
        }
        
        if (choice.questToStart && getQuestState(choice.questToStart)) { isEnabled = false; }
        if (choice.purchaseItemId && hasItem(choice.purchaseItemId)) { isEnabled = false; }

        button.textContent = `${choice.text} ${requirementText}`;
        button.disabled = !isEnabled;
        
        button.addEventListener("click", () => {
            if (choice.onEnter) { choice.onEnter(gameState); }
            if (choice.questToStart) { startQuest(choice.questToStart); }
            if (choice.purchaseItemId) {
                const item = items[choice.purchaseItemId];
                gameState.player.gold -= item.price;
                gameState.player.inventory.push(item);
            }
            gameState.currentLocationId = choice.targetLocationId;
            updateUI();
        });
        
        choicesContainer.appendChild(button);
    });
}


// --- Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('token')) {
        loadGame();
    }
});

registerButton.addEventListener('click', handleRegister);
loginButton.addEventListener('click', handleLogin);
saveButton.addEventListener('click', saveGame);
logoutButton.addEventListener('click', handleLogout);