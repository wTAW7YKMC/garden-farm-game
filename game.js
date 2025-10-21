class GardenFarm {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gridSize = 40;
        this.gridWidth = Math.floor(this.canvas.width / this.gridSize);
        this.gridHeight = Math.floor(this.canvas.height / this.gridSize);
        
        this.currentTool = 'plant';
        this.selectedSeed = 'carrot';
        
        this.resources = {
            coins: 100,
            experience: 0,
            level: 1
        };
        
        this.grid = [];
        this.animals = [];
        this.decorations = [];
        
        this.audio = {
            bgmEnabled: true,
            soundEnabled: true,
            bgm: null
        };
        
        this.init();
    }
    
    init() {
        this.initGrid();
        this.initEventListeners();
        this.loadGame();
        this.gameLoop();
        
        // 音频系统已禁用
        this.audio.bgmEnabled = false;
        this.audio.soundEnabled = false;
    }
    
    initGrid() {
        for (let y = 0; y < this.gridHeight; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.grid[y][x] = {
                    type: 'empty',
                    plant: null,
                    animal: null,
                    decoration: null,
                    watered: false,
                    x: x * this.gridSize,
                    y: y * this.gridSize
                };
            }
        }
    }
    
    initEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTool = e.target.dataset.tool;
            });
        });
        
        // 音频按钮已禁用，不添加事件监听器
        // const bgmBtn = document.getElementById('bgmToggle');
        // if (bgmBtn) {
        //     bgmBtn.addEventListener('click', () => {
        //         this.toggleBGM();
        //     });
        // }
        
        // const soundBtn = document.getElementById('soundToggle');
        // if (soundBtn) {
        //     soundBtn.addEventListener('click', () => {
        //         this.toggleSound();
        //     });
        // }
        
        window.addEventListener('beforeunload', () => {
            this.saveGame();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.key === 's' && e.ctrlKey) {
                e.preventDefault();
                this.saveGame();
                this.showSaveNotification();
            }
            if (e.key === 'l' && e.ctrlKey) {
                e.preventDefault();
                this.loadGame();
                this.showLoadNotification();
            }
        });
    }
    
    initAudio() {
        // 音频系统已完全禁用
        this.audioContext = null;
        this.bgmOscillator = null;
        this.bgmGain = null;
        this.isBGMPlaying = false;
        return;
    }
    
    stopBGM() {
        // 背景音乐已禁用
        return;
    }
    
    toggleBGM() {
        // 背景音乐功能已禁用，只更新按钮状态
        this.audio.bgmEnabled = !this.audio.bgmEnabled;
        const btn = document.getElementById('bgmToggle');
        btn.textContent = this.audio.bgmEnabled ? '🎵 音乐开关' : '🔇 音乐开关';
        // 不执行任何音频操作
    }
    
    toggleSound() {
        // 音效功能已禁用，只更新按钮状态
        this.audio.soundEnabled = !this.audio.soundEnabled;
        const btn = document.getElementById('soundToggle');
        btn.textContent = this.audio.soundEnabled ? '🔊 音效开关' : '🔇 音效开关';
        // 不执行任何音频操作
    }
    
    playPeacefulMelody() {
        // 背景音乐已禁用，不播放任何旋律
        return;
    }
    
    stopBGM() {
        if (this.bgmOscillator) {
            try {
                this.bgmOscillator.stop();
                this.bgmOscillator = null;
                this.bgmGain = null;
                this.isBGMPlaying = false;
            } catch (e) {
                console.log('停止背景音乐失败:', e);
            }
        }
    }
    
    toggleBGM() {
        this.audio.bgmEnabled = !this.audio.bgmEnabled;
        const btn = document.getElementById('bgmToggle');
        btn.textContent = this.audio.bgmEnabled ? '🎵 音乐开关' : '🔇 音乐开关';
        
        if (this.audio.bgmEnabled) {
            this.startBGM();
        } else {
            this.stopBGM();
        }
    }
    
    toggleSound() {
        this.audio.soundEnabled = !this.audio.soundEnabled;
        const btn = document.getElementById('soundToggle');
        btn.textContent = this.audio.soundEnabled ? '🔊 音效开关' : '🔇 音效开关';
    }
    
    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.gridSize);
        const y = Math.floor((e.clientY - rect.top) / this.gridSize);
        
        if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) {
            this.useTool(x, y);
        }
    }
    
    useTool(x, y) {
        const cell = this.grid[y][x];
        
        switch (this.currentTool) {
            case 'plant':
                this.plantSeed(x, y);
                break;
            case 'water':
                this.waterPlant(x, y);
                break;
            case 'harvest':
                this.harvestPlant(x, y);
                break;
            case 'animal':
                this.placeAnimal(x, y);
                break;
            case 'decorate':
                this.placeDecoration(x, y);
                break;
        }
    }
    
    plantSeed(x, y) {
        const cell = this.grid[y][x];
        if (cell.type === 'empty' && this.resources.coins >= 10) {
            cell.type = 'planted';
            cell.plant = {
                type: this.selectedSeed,
                growthStage: 0,
                maxGrowth: 3,
                growthTime: 0,
                growthSpeed: 0.01
            };
            this.resources.coins -= 10;
            this.updateUI();
        }
    }
    
    waterPlant(x, y) {
        const cell = this.grid[y][x];
        if (cell.type === 'planted' && cell.plant && !cell.watered) {
            cell.watered = true;
            cell.plant.growthSpeed = 0.03;
        }
    }
    
    harvestPlant(x, y) {
        const cell = this.grid[y][x];
        if (cell.type === 'planted' && cell.plant && cell.plant.growthStage >= cell.plant.maxGrowth) {
            const reward = this.getPlantReward(cell.plant.type);
            this.resources.coins += reward.coins;
            this.resources.experience += reward.experience;
            
            cell.type = 'empty';
            cell.plant = null;
            cell.watered = false;
            
            this.checkLevelUp();
            this.updateUI();
        }
    }
    
    placeAnimal(x, y) {
        const cell = this.grid[y][x];
        if (cell.type === 'empty' && this.resources.coins >= 50) {
            cell.animal = {
                type: 'rabbit',
                happiness: 100,
                lastFed: Date.now()
            };
            this.resources.coins -= 50;
            this.updateUI();
        }
    }
    
    placeDecoration(x, y) {
        const cell = this.grid[y][x];
        if (cell.type === 'empty' && this.resources.coins >= 20) {
            cell.decoration = {
                type: 'flower',
                color: this.getRandomColor()
            };
            this.resources.coins -= 20;
            this.updateUI();
        }
    }
    
    getPlantReward(plantType) {
        const rewards = {
            carrot: { coins: 25, experience: 10 },
            tomato: { coins: 35, experience: 15 },
            corn: { coins: 45, experience: 20 }
        };
        return rewards[plantType] || rewards.carrot;
    }
    
    checkLevelUp() {
        const expNeeded = this.resources.level * 100;
        if (this.resources.experience >= expNeeded) {
            this.resources.level++;
            this.resources.experience = 0;
        }
    }
    
    playSound(type) {
        // 所有音效已禁用
        return;
    }
    
    update() {
        this.updatePlants();
        this.updateAnimals();
    }
    
    updatePlants() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.grid[y][x];
                if (cell.type === 'planted' && cell.plant) {
                    cell.plant.growthTime += cell.plant.growthSpeed;
                    if (cell.plant.growthTime >= 100) {
                        if (cell.plant.growthStage < cell.plant.maxGrowth) {
                            cell.plant.growthStage++;
                            cell.plant.growthTime = 0;
                            cell.watered = false;
                        }
                    }
                }
            }
        }
    }
    
    updateAnimals() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.grid[y][x];
                if (cell.animal) {
                    const timeSinceLastFed = Date.now() - cell.animal.lastFed;
                    if (timeSinceLastFed > 30000) {
                        cell.animal.happiness = Math.max(0, cell.animal.happiness - 1);
                    }
                }
            }
        }
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.renderGrid();
        this.renderPlants();
        this.renderAnimals();
        this.renderDecorations();
        this.renderEffects();
    }
    
    renderGrid() {
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 1;
        
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }
    
    renderPlants() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.grid[y][x];
                if (cell.type === 'planted' && cell.plant) {
                    this.renderPlant(cell.x, cell.y, cell.plant);
                }
            }
        }
    }
    
    renderPlant(x, y, plant) {
        const centerX = x + this.gridSize / 2;
        const centerY = y + this.gridSize / 2;
        
        if (plant.growthStage === 0) {
            this.ctx.fillStyle = '#8B4513';
            this.ctx.fillRect(centerX - 3, centerY - 3, 6, 6);
        } else if (plant.growthStage === 1) {
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(centerX - 8, centerY - 8, 16, 16);
        } else if (plant.growthStage === 2) {
            this.ctx.fillStyle = '#32CD32';
            this.ctx.fillRect(centerX - 12, centerY - 12, 24, 24);
            
            this.ctx.fillStyle = '#FF6347';
            this.ctx.fillRect(centerX - 4, centerY - 4, 8, 8);
        } else if (plant.growthStage >= 3) {
            this.ctx.fillStyle = '#228B22';
            this.ctx.fillRect(centerX - 15, centerY - 15, 30, 30);
            
            this.ctx.fillStyle = '#FF4500';
            this.ctx.fillRect(centerX - 8, centerY - 8, 16, 16);
            
            this.ctx.fillStyle = '#FFD700';
            this.ctx.fillRect(centerX - 4, centerY - 4, 8, 8);
        }
        
        if (plant.watered) {
            this.ctx.fillStyle = 'rgba(0, 100, 255, 0.3)';
            this.ctx.fillRect(x, y, this.gridSize, this.gridSize);
        }
    }
    
    renderAnimals() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.grid[y][x];
                if (cell.animal) {
                    this.renderAnimal(cell.x, cell.y, cell.animal);
                }
            }
        }
    }
    
    renderAnimal(x, y, animal) {
        const centerX = x + this.gridSize / 2;
        const centerY = y + this.gridSize / 2;
        
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.fillRect(centerX - 10, centerY - 10, 20, 20);
        
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(centerX - 6, centerY - 6, 3, 3);
        this.ctx.fillRect(centerX + 3, centerY - 6, 3, 3);
        
        this.ctx.fillStyle = animal.happiness > 50 ? '#FF69B4' : '#FF0000';
        this.ctx.fillRect(centerX - 3, centerY + 2, 6, 2);
    }
    
    renderDecorations() {
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const cell = this.grid[y][x];
                if (cell.decoration) {
                    this.renderDecoration(cell.x, cell.y, cell.decoration);
                }
            }
        }
    }
    
    renderDecoration(x, y, decoration) {
        const centerX = x + this.gridSize / 2;
        const centerY = y + this.gridSize / 2;
        
        this.ctx.fillStyle = decoration.color;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.fillStyle = '#FFD700';
        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5;
            const petalX = centerX + Math.cos(angle) * 6;
            const petalY = centerY + Math.sin(angle) * 6;
            this.ctx.beginPath();
            this.ctx.arc(petalX, petalY, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    renderEffects() {
        const time = Date.now() / 1000;
        
        for (let i = 0; i < 5; i++) {
            const x = (time * 20 + i * 100) % this.canvas.width;
            const y = 50 + Math.sin(time + i) * 20;
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    getRandomColor() {
        const colors = ['#FF69B4', '#FFB6C1', '#FFA07A', '#98FB98', '#87CEEB', '#DDA0DD'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    saveGame() {
        const gameData = {
            resources: this.resources,
            grid: this.grid,
            animals: this.animals,
            decorations: this.decorations,
            timestamp: Date.now()
        };
        localStorage.setItem('gardenFarmSave', JSON.stringify(gameData));
    }
    
    loadGame() {
        const savedData = localStorage.getItem('gardenFarmSave');
        if (savedData) {
            try {
                const gameData = JSON.parse(savedData);
                this.resources = gameData.resources || this.resources;
                this.grid = gameData.grid || this.grid;
                this.animals = gameData.animals || this.animals;
                this.decorations = gameData.decorations || this.decorations;
                this.updateUI();
            } catch (e) {
                console.log('加载游戏失败:', e);
            }
        }
    }
    
    showSaveNotification() {
        this.showNotification('游戏已保存！', '#4CAF50');
    }
    
    showLoadNotification() {
        this.showNotification('游戏已加载！', '#2196F3');
    }
    
    showNotification(message, color) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${color};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            font-weight: bold;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2000);
    }
    
    updateUI() {
        document.getElementById('coins').textContent = this.resources.coins;
        document.getElementById('experience').textContent = this.resources.experience;
        document.getElementById('level').textContent = this.resources.level;
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new GardenFarm();
});