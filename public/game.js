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

// Variáveis globais
let player, cursors;
let lastDirection = 'down';

let attackKey, swordHitbox;
let isAttacking = false;
let attackOffset = { x: 0, y: 0 };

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

    //Animação do Link (Jogador)
    this.anims.create({
    key: 'player-walk',
    frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
    frameRate: 8,
    repeat: -1
    });

    // Jogador
    player = this.physics.add.sprite(400, 300, 'player', 0).setScale(2);
    player.setCollideWorldBounds(true);
    player.body.setSize(16, 16).setOffset(16, 24);

    // Câmera
    this.cameras.main.setBounds(0, 0, 1600, 1200);
    this.cameras.main.startFollow(player, true, 0.1, 0.1);

    // Controles
    cursors = this.input.keyboard.createCursorKeys();

    // Obstáculos (árvores)
    const trees = this.physics.add.staticGroup();
    const treePositions = [
        [250, 200], [600, 250], [900, 400],
        [350, 700], [1100, 600], [1300, 300],
        [780, 820], [1400, 950], [200, 950]
    ];

    treePositions.forEach(([x, y]) => {
        trees.create(x, y, 'tree').setScale(2).refreshBody();
    });

    this.physics.add.collider(player, trees);

    // Ataque
    attackKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Hitbox da espada
    swordHitbox = this.physics.add.sprite(0, 0, 'sword').setScale(2);
    swordHitbox.setOrigin(0.5, 0.85);
    swordHitbox.body.setSize(24, 24);
    swordHitbox.body.enable = false;
    swordHitbox.setVisible(false);
}

function update() {
    const speed = 200;
    player.setVelocity(0);

    if (cursors.left.isDown) {
        player.setVelocityX(-speed);
        lastDirection = 'left';
        player.setFlipX(true);
    } else if (cursors.right.isDown) {
        player.setVelocityX(speed);
        lastDirection = 'right';
        player.setFlipX(false);
    }

    if (cursors.up.isDown) {
        player.setVelocityY(-speed);
        lastDirection = 'up';
    } else if (cursors.down.isDown) {
        player.setVelocityY(speed);
        lastDirection = 'down';
    }

    if (player.body.velocity.length() > 0) {
        player.body.velocity.normalize().scale(speed);
        player.anims.play('player-walk', true);
    } else {
        player.anims.stop();
        player.setFrame(0);
    }

    // Mantém a espada acompanhando o herói durante o golpe
    if (isAttacking) {
        swordHitbox.setPosition(player.x + attackOffset.x, player.y + attackOffset.y);
    }

    // Dispara o ataque ao pressionar Espaço
    if (Phaser.Input.Keyboard.JustDown(attackKey)) {
        performAttack(this);
    }
}

function performAttack(scene) 
{
    if (isAttacking) return;

    isAttacking = true;

    let startAngle = -45;
    let endAngle = 45;
    attackOffset = { x: 0, y: 0 };

    if (lastDirection === 'up') {
        attackOffset = { x: 0, y: -22 };
        startAngle = -55;
        endAngle = 55;
    } else if (lastDirection === 'down') {
        attackOffset = { x: 0, y: 26 };
        startAngle = 125;
        endAngle = 235;
    } else if (lastDirection === 'right') {
        attackOffset = { x: 24, y: 4 };
        startAngle = 35;
        endAngle = 145;
    } else if (lastDirection === 'left') {
        attackOffset = { x: -24, y: 4 };
        startAngle = -145;
        endAngle = -35;
    }

    swordHitbox.setPosition(player.x + attackOffset.x, player.y + attackOffset.y);
    swordHitbox.setAngle(startAngle);
    swordHitbox.body.enable = true;
    swordHitbox.setVisible(true);

    // Animação de corte (swing) usando Tween
    scene.tweens.add({
        targets: swordHitbox,
        angle: endAngle,
        duration: 150,
        ease: 'Power2',
        onComplete: () => {
            swordHitbox.body.enable = false;
            swordHitbox.setVisible(false);
            isAttacking = false;
        }
    });
}
