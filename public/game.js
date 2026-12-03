import Phaser from 'phaser';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  pixelArt: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 }, // Top-down não tem gravidade
      debug: false       // Mude para true em aula para mostrar as hitboxes
    }
  },
  scene: { preload, create, update }
};

const game = new Phaser.Game(config);

function preload() {
  this.load.image('grass', 'assets/grass.png');
  this.load.image('tree', 'assets/tree.png');
  this.load.image('sword', 'assets/sword.png');
  this.load.spritesheet('player', 'assets/player.png', { frameWidth: 48, frameHeight: 48 });
  this.load.spritesheet('slime', 'assets/slime.png', { frameWidth: 32, frameHeight: 32 });
}

function create() {
  // Mundo maior que a tela (1600x1200)
  this.physics.world.setBounds(0, 0, 1600, 1200);
  this.add.tileSprite(800, 600, 1600, 1200, 'grass').setScale(2);
}

function update() {}