// game data loaded from JSON
let gameData = {};
let player = null;
let currentEnemy = null;
let currentLocation = null;
let gameState = 'characterSelect';

// image mappings
const imageMappings = {
    playerClasses: {
        'Warrior': ['Images/Warrior.webp', 'Images/Warrior2.webp'],
        'Mage': ['Images/Mage.webp', 'Images/Mage2.webp'],
        'Thief': ['Images/Thief.webp', 'Images/Thief2.webp'],
        'Archer': ['Images/Archer.webp', 'Images/Archer2.webp']
    },
    enemies: {
        'Goblin': 'Images/Goblin.webp',
        'Troll': 'Images/Troll.webp',
        'Evil Soldier': 'Images/evilSoldier.webp',
        'Soldier': 'Images/soldier.webp',
        'Dragon': 'Images/Dragon.webp'
    },
    locations: {
        'Forest': 'Images/SpookyForest.webp',
        'Castle Ruins': 'Images/Castle1.webp',
        'Mountain Cave': 'Images/Moutains.webp',
        'Village Market': 'Images/shop1.webp'
    },
    weapons: {
        'Iron Sword': 'Images/Sword1.webp',
        'Fire Staff': 'Images/Staff1.webp',
        'Dagger': 'Images/Dagger1.webp',
        'Longbow': 'Images/Bow1.webp'
    },
    armor: {
        'Leather Armor': 'Images/Thiefclothes1.webp',
        'Chainmail': 'Images/Armor1.webp'
    }
};

// Elements
const storyText = document.getElementById('story-text');
const actionButtons = document.getElementById('action-buttons');
const playerStats = document.getElementById('player-stats');
const enemyStats = document.getElementById('enemy-stats');
const playerImage = document.getElementById('player-img');
const enemyImage = document.getElementById('enemy-img');
const locationImage = document.getElementById('location-img');
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// load game data from JSON
fetch('data.json')
    .then(response => response.json())
    .then(data => {
        gameData = data;
        initializeGame();
    })
    .catch(error => console.error('Error loading game data:', error));

function initializeGame() {
    document.getElementById('save-game').addEventListener('click', saveGame);
    document.getElementById('load-game').addEventListener('click', loadGame);
    showCharacterSelection();
}

// character class
class Character {
    constructor(name, health, attackPower, defense, level = 1) {
        this.name = name;
        this.health = health;
        this.maxHealth = health;
        this.attackPower = attackPower;
        this.defense = defense;
        this.level = level;
    }
    
    attack(target) {
        const damage = Math.max(1, this.attackPower - target.defense);
        target.takeDamage(damage);
        return damage;
    }
    
    takeDamage(damage) {
        this.health = Math.max(0, this.health - damage);
        return this.health > 0;
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    levelUp() {
        this.level++;
        this.maxHealth += 10;
        this.health = this.maxHealth;
        this.attackPower += 5;
        this.defense += 2;
    }
}

// player class
class Player extends Character {
    constructor(name, playerClass, health, attackPower, defense, skill) {
        super(name, health, attackPower, defense);
        this.playerClass = playerClass;
        this.skill = skill;
        this.inventory = new Inventory();
        this.gold = 100;
        this.location = 'Village Market';
        this.imageIndex = 0; // For alternating between two images
    }
    
    useSkill(target) {
        const damage = Math.max(1, (this.attackPower * 1.5) - target.defense);
        target.takeDamage(damage);
        return damage;
    }
    
    getImage() {
        const images = imageMappings.playerClasses[this.playerClass];
        return images ? images[this.imageIndex % images.length] : '';
    }
    
    toggleImage() {
        this.imageIndex = (this.imageIndex + 1) % 2;
        this.updateImage();
    }
    
    updateImage() {
        playerImage.src = this.getImage();
    }
}

// enemy class
class Enemy extends Character {
    constructor(name, health, attackPower, defense) {
        super(name, health, attackPower, defense);
    }
    
    getImage() {
        return imageMappings.enemies[this.name] || '';
    }
    
    updateImage() {
        enemyImage.src = this.getImage();
    }
}

// inventory class
class Inventory {
    constructor() {
        this.weapon = null;
        this.armor = null;
        this.items = [];
    }
    
    addWeapon(weapon) {
        this.weapon = weapon;
        if (player) {
            player.attackPower += weapon.power;
        }
    }
    
    addArmor(armor) {
        this.armor = armor;
        if (player) {
            player.defense += armor.defense;
        }
    }
    
    addItem(item) {
        this.items.push(item);
    }
}

// weapon class
class Weapon {
    constructor(name, power, cost) {
        this.name = name;
        this.power = power;
        this.cost = cost;
    }
    
    getImage() {
        return imageMappings.weapons[this.name] || '';
    }
}

// armor class
class Armor {
    constructor(name, defense, cost) {
        this.name = name;
        this.defense = defense;
        this.cost = cost;
    }
    
    getImage() {
        return imageMappings.armor[this.name] || '';
    }
}

// game functions
function showCharacterSelection() {
    storyText.innerHTML = "Choose your character class to begin your adventure:";
    
    actionButtons.innerHTML = '';
    gameData.playerClasses.forEach(playerClass => {
        const button = document.createElement('button');
        button.textContent = playerClass.class;
        
        // add character image to button
        const images = imageMappings.playerClasses[playerClass.class];
        if (images && images.length > 0) {
            button.style.backgroundImage = `url(${images[0]})`;
            button.style.backgroundSize = 'cover';
            button.style.backgroundPosition = 'center';
            button.style.color = 'white';
            button.style.textShadow = '2px 2px 4px black';
            button.style.height = '80px';
            button.style.width = '120px';
        }
        
        button.addEventListener('click', () => createPlayer(playerClass));
        actionButtons.appendChild(button);
    });
    
    drawCanvas('characterSelect');
    locationImage.src = 'Images/map1.webp';
}

function createPlayer(playerClass) {
    const name = prompt("Enter your character's name:") || "Hero";
    player = new Player(
        name, 
        playerClass.class, 
        playerClass.health, 
        playerClass.attackPower, 
        playerClass.defense, 
        playerClass.skill
    );
    
    updatePlayerStats();
    player.updateImage();
    startGame();
}

function startGame() {
    gameState = 'exploring';
    currentLocation = gameData.locations[3]; 
    
    storyText.innerHTML = `Welcome, ${player.name} the ${player.playerClass}! You find yourself in the ${currentLocation.name}. ${currentLocation.description}`;
    
    updateLocationImage();
    showLocationActions();
    drawCanvas('location');
}

function showLocationActions() {
    actionButtons.innerHTML = '';
    
    gameData.locations.forEach(location => {
        const button = document.createElement('button');
        button.textContent = `Travel to ${location.name}`;
        
        // Add location image preview
        const locationImg = imageMappings.locations[location.name];
        if (locationImg) {
            button.style.backgroundImage = `url(${locationImg})`;
            button.style.backgroundSize = 'cover';
            button.style.backgroundPosition = 'center';
            button.style.color = 'white';
            button.style.textShadow = '2px 2px 4px black';
            button.style.height = '60px';
            button.style.width = '140px';
        }
        
        button.addEventListener('click', () => travelToLocation(location));
        actionButtons.appendChild(button);
    });
    
    const shopButton = document.createElement('button');
    shopButton.textContent = 'Visit Shop';
    shopButton.style.backgroundImage = 'url(Images/shop2.webp)';
    shopButton.style.backgroundSize = 'cover';
    shopButton.style.color = 'white';
    shopButton.style.textShadow = '2px 2px 4px black';
    shopButton.style.height = '60px';
    shopButton.style.width = '140px';
    shopButton.addEventListener('click', showShop);
    actionButtons.appendChild(shopButton);
}

function travelToLocation(location) {
    currentLocation = location;
    storyText.innerHTML = `You travel to the ${location.name}. ${location.description}`;
    
    updateLocationImage();
    
    // check if there are enemies at this location
    if (location.enemyTypes.length > 0) {
        const enemyType = location.enemyTypes[Math.floor(Math.random() * location.enemyTypes.length)];
        const enemyData = gameData.enemies.find(e => e.name === enemyType);
        
        if (enemyData) {
            currentEnemy = new Enemy(
                enemyData.name,
                enemyData.health,
                enemyData.attackPower,
                enemyData.defense
            );
            
            startBattle();
            return;
        }
    }
    
    showLocationActions();
    drawCanvas('location');
}

function updateLocationImage() {
    if (currentLocation) {
        locationImage.src = imageMappings.locations[currentLocation.name] || '';
    }
}

function startBattle() {
    gameState = 'battle';
    updateEnemyStats();
    if (currentEnemy) currentEnemy.updateImage();
    
    storyText.innerHTML = `A ${currentEnemy.name} appears! Prepare for battle!`;
    
    showBattleActions();
    drawCanvas('battle');
}

function showBattleActions() {
    actionButtons.innerHTML = '';
    
    const attackButton = document.createElement('button');
    attackButton.textContent = 'Attack';
    attackButton.addEventListener('click', playerAttack);
    actionButtons.appendChild(attackButton);
    
    const skillButton = document.createElement('button');
    skillButton.textContent = `Use ${player.skill}`;
    skillButton.addEventListener('click', playerSkill);
    actionButtons.appendChild(skillButton);
    
    const fleeButton = document.createElement('button');
    fleeButton.textContent = 'Flee';
    fleeButton.addEventListener('click', fleeBattle);
    actionButtons.appendChild(fleeButton);
}

function playerAttack() {
    player.toggleImage(); // Change player image during attack
    const damage = player.attack(currentEnemy);
    storyText.innerHTML = `You attack the ${currentEnemy.name} for ${damage} damage!`;
    
    if (currentEnemy.health <= 0) {
        enemyDefeated();
        return;
    }
    
    setTimeout(enemyAttack, 1000);
}

function playerSkill() {
    player.toggleImage(); 
    const damage = player.useSkill(currentEnemy);
    storyText.innerHTML = `You use ${player.skill} on the ${currentEnemy.name} for ${damage} damage!`;
    
    if (currentEnemy.health <= 0) {
        enemyDefeated();
        return;
    }
    
    setTimeout(enemyAttack, 1000);
}

function enemyAttack() {
    const damage = currentEnemy.attack(player);
    storyText.innerHTML += `<br>The ${currentEnemy.name} attacks you for ${damage} damage!`;
    updatePlayerStats();
    
    if (player.health <= 0) {
        gameOver();
        return;
    }
    
    showBattleActions();
}

function enemyDefeated() {
    storyText.innerHTML += `<br>You defeated the ${currentEnemy.name}!`;
    player.gold += 50;
    player.levelUp();
    updatePlayerStats();
    
    const continueButton = document.createElement('button');
    continueButton.textContent = 'Continue';
    continueButton.addEventListener('click', () => {
        currentEnemy = null;
        enemyImage.src = '';
        gameState = 'exploring';
        showLocationActions();
        drawCanvas('location');
    });
    actionButtons.innerHTML = '';
    actionButtons.appendChild(continueButton);
    
    drawCanvas('victory');
}

function fleeBattle() {
    storyText.innerHTML = `You flee from the ${currentEnemy.name} and return to safety.`;
    currentEnemy = null;
    enemyImage.src = '';
    gameState = 'exploring';
    showLocationActions();
    drawCanvas('location');
}

function gameOver() {
    gameState = 'gameOver';
    storyText.innerHTML = "You have been defeated. Game Over!";
    
    actionButtons.innerHTML = '';
    const restartButton = document.createElement('button');
    restartButton.textContent = 'Restart Game';
    restartButton.addEventListener('click', showCharacterSelection);
    actionButtons.appendChild(restartButton);
    
    drawCanvas('gameOver');
}

function showShop() {
    storyText.innerHTML = "Welcome to the shop! What would you like to buy?";
    
    actionButtons.innerHTML = '';
    
    // Show weapons with images
    gameData.weapons.forEach(weapon => {
        const button = document.createElement('button');
        button.textContent = `${weapon.name} (Power: +${weapon.power}, Cost: ${weapon.cost} gold)`;
        
        // Add weapon image
        const weaponImg = imageMappings.weapons[weapon.name];
        if (weaponImg) {
            button.style.backgroundImage = `url(${weaponImg})`;
            button.style.backgroundSize = 'cover';
            button.style.color = 'white';
            button.style.textShadow = '2px 2px 4px black';
            button.style.height = '60px';
            button.style.width = '180px';
        }
        
        button.addEventListener('click', () => buyWeapon(weapon));
        if (player.gold < weapon.cost) button.disabled = true;
        actionButtons.appendChild(button);
    });
    
    // Show armor with images
    gameData.armor.forEach(armor => {
        const button = document.createElement('button');
        button.textContent = `${armor.name} (Defense: +${armor.defense}, Cost: ${armor.cost} gold)`;
        
        // Add armor image
        const armorImg = imageMappings.armor[armor.name];
        if (armorImg) {
            button.style.backgroundImage = `url(${armorImg})`;
            button.style.backgroundSize = 'cover';
            button.style.color = 'white';
            button.style.textShadow = '2px 2px 4px black';
            button.style.height = '60px';
            button.style.width = '180px';
        }
        
        button.addEventListener('click', () => buyArmor(armor));
        if (player.gold < armor.cost) button.disabled = true;
        actionButtons.appendChild(button);
    });
    
    const backButton = document.createElement('button');
    backButton.textContent = 'Back';
    backButton.addEventListener('click', showLocationActions);
    actionButtons.appendChild(backButton);
}

function buyWeapon(weapon) {
    if (player.gold >= weapon.cost) {
        player.gold -= weapon.cost;
        player.inventory.addWeapon(new Weapon(weapon.name, weapon.power, weapon.cost));
        storyText.innerHTML = `You purchased the ${weapon.name}!`;
        updatePlayerStats();
    } else {
        storyText.innerHTML = "You don't have enough gold for that!";
    }
    
    setTimeout(showShop, 1500);
}

function buyArmor(armor) {
    if (player.gold >= armor.cost) {
        player.gold -= armor.cost;
        player.inventory.addArmor(new Armor(armor.name, armor.defense, armor.cost));
        storyText.innerHTML = `You purchased the ${armor.name}!`;
        updatePlayerStats();
    } else {
        storyText.innerHTML = "You don't have enough gold for that!";
    }
    
    setTimeout(showShop, 1500);
}


function updatePlayerStats() {
    document.getElementById('player-name').textContent = player.name;
    document.getElementById('player-class').textContent = player.playerClass;
    document.getElementById('player-level').textContent = player.level;
    document.getElementById('player-health').textContent = `${player.health}/${player.maxHealth}`;
    document.getElementById('player-attack').textContent = player.attackPower;
    document.getElementById('player-defense').textContent = player.defense;
    document.getElementById('player-skill').textContent = player.skill;
    
    document.getElementById('weapon').textContent = player.inventory.weapon ? player.inventory.weapon.name : 'None';
    document.getElementById('armor').textContent = player.inventory.armor ? player.inventory.armor.name : 'None';
    document.getElementById('gold').textContent = player.gold;
}

function updateEnemyStats() {
    if (currentEnemy) {
        document.getElementById('enemy-name').textContent = currentEnemy.name;
        document.getElementById('enemy-health').textContent = `${currentEnemy.health}/${currentEnemy.maxHealth}`;
        document.getElementById('enemy-attack').textContent = currentEnemy.attackPower;
        document.getElementById('enemy-defense').textContent = currentEnemy.defense;
    }
}

// canvas drawing function
function drawCanvas(scene) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    switch(scene) {
        case 'characterSelect':
            ctx.fillStyle = '#16213e';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#f8b500';
            ctx.font = '20px Georgia';
            ctx.textAlign = 'center';
            ctx.fillText('Choose Your Hero', canvas.width/2, 50);
            break;
            
        case 'location':
            ctx.fillStyle = '#1e5128';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#f8b500';
            ctx.font = '16px Georgia';
            ctx.textAlign = 'center';
            ctx.fillText(currentLocation ? currentLocation.name : 'Unknown Location', canvas.width/2, 50);
            
            drawHealthBar(50, 100, 300, 20, player.health / player.maxHealth, '#4e9a06');
            break;
            
        case 'battle':
            ctx.fillStyle = '#8b0000';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#f8b500';
            ctx.font = '16px Georgia';
            ctx.textAlign = 'center';
            ctx.fillText('Battle!', canvas.width/2, 30);
            
            drawHealthBar(50, 50, 150, 15, player.health / player.maxHealth, '#4e9a06');
            ctx.fillStyle = '#e6e6e6';
            ctx.font = '12px Georgia';
            ctx.textAlign = 'left';
            ctx.fillText(player.name, 50, 45);
            
            if (currentEnemy) {
                drawHealthBar(200, 50, 150, 15, currentEnemy.health / currentEnemy.maxHealth, '#cc0000');
                ctx.fillStyle = '#e6e6e6';
                ctx.font = '12px Georgia';
                ctx.textAlign = 'right';
                ctx.fillText(currentEnemy.name, 350, 45);
            }
            break;
            
        case 'victory':
            ctx.fillStyle = '#1e5128';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#f8b500';
            ctx.font = '20px Georgia';
            ctx.textAlign = 'center';
            ctx.fillText('Victory!', canvas.width/2, 100);
            break;
            
        case 'gameOver':
            ctx.fillStyle = '#333';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#cc0000';
            ctx.font = '20px Georgia';
            ctx.textAlign = 'center';
            ctx.fillText('Game Over', canvas.width/2, 100);
            break;
    }
}

function drawHealthBar(x, y, width, height, ratio, color) {
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width * ratio, height);
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x, y, width, height);
}

// save and load 
function saveGame() {
    if (player) {
        const saveData = {
            player: {
                name: player.name,
                playerClass: player.playerClass,
                health: player.health,
                maxHealth: player.maxHealth,
                attackPower: player.attackPower,
                defense: player.defense,
                level: player.level,
                skill: player.skill,
                gold: player.gold,
                location: player.location,
                imageIndex: player.imageIndex
            },
            inventory: {
                weapon: player.inventory.weapon,
                armor: player.inventory.armor,
                items: player.inventory.items
            },
            gameState: gameState,
            currentLocation: currentLocation
        };
        
        localStorage.setItem('rpgSaveData', JSON.stringify(saveData));
        alert('Game saved successfully!');
    } else {
        alert('No game in progress to save!');
    }
}

function loadGame() {
    const savedData = localStorage.getItem('rpgSaveData');
    
    if (savedData) {
        const data = JSON.parse(savedData);
        
        player = new Player(
            data.player.name,
            data.player.playerClass,
            data.player.health,
            data.player.attackPower,
            data.player.defense,
            data.player.skill
        );
        
        player.maxHealth = data.player.maxHealth;
        player.level = data.player.level;
        player.gold = data.player.gold;
        player.location = data.player.location;
        player.imageIndex = data.player.imageIndex || 0;
        
        if (data.inventory.weapon) {
            player.inventory.addWeapon(new Weapon(
                data.inventory.weapon.name,
                data.inventory.weapon.power,
                data.inventory.weapon.cost
            ));
        }
        
        if (data.inventory.armor) {
            player.inventory.addArmor(new Armor(
                data.inventory.armor.name,
                data.inventory.armor.defense,
                data.inventory.armor.cost
            ));
        }
        
        gameState = data.gameState;
        currentLocation = data.currentLocation;
        
        updatePlayerStats();
        player.updateImage();
        updateLocationImage();
        
        if (gameState === 'battle') {
            startBattle();
        } else {
            storyText.innerHTML = `Welcome back, ${player.name}! You are at the ${currentLocation.name}.`;
            showLocationActions();
            drawCanvas('location');
        }
        
        alert('Game loaded successfully!');
    } else {
        alert('No saved game found!');
    }
}