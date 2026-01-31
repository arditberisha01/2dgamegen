import Phaser from "phaser";
import type { AssetsIndex } from "./assets";

const PACK = "oak_woods";

export class OakWoodsScene extends Phaser.Scene {
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private player!: Phaser.Physics.Arcade.Sprite;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private bg1!: Phaser.GameObjects.TileSprite;
  private bg2!: Phaser.GameObjects.TileSprite;
  private bg3!: Phaser.GameObjects.TileSprite;
  private debugText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "OakWoodsScene" });
  }

  preload() {
    // Helpful errors if something fails to load (missing files / wrong paths).
    this.load.on(Phaser.Loader.Events.LOAD_ERROR, (_file: any) => {
      // eslint-disable-next-line no-console
      console.error("Asset load error:", _file?.key, _file?.src);
    });

    // Stage 1: load assets.json only.
    this.load.json("assetsIndex", `/assets/${PACK}/assets.json`);
  }

  create() {
    const assets = this.cache.json.get("assetsIndex") as AssetsIndex | null;
    this.debugText = this.add
      .text(12, 12, "", {
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace",
        fontSize: "12px",
        color: "#d6e4ff"
      })
      .setScrollFactor(0)
      .setDepth(1000);

    if (!assets) {
      this.debugText.setText("Failed to load assetsIndex (assets.json).");
      return;
    }

    // Stage 2: load textures based on assets.json.
    this.debugText.setText("Loading textures...");
    this.loadFromIndex(assets);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => this.buildScene(assets));
    this.load.start();
  }

  private loadFromIndex(assets: AssetsIndex) {
    // Images
    for (const a of assets.images) {
      this.load.image(a.key, `/${a.path}`);
    }

    // Spritesheets
    for (const s of assets.spritesheets) {
      this.load.spritesheet(s.key, `/${s.path}`, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
    }

    // Tilesets: load as spritesheet so we can pick ground tiles by frame index.
    for (const t of assets.tilesets) {
      this.load.spritesheet(t.key, `/${t.path}`, { frameWidth: t.tileWidth, frameHeight: t.tileHeight });
    }
  }

  private buildScene(_assets: AssetsIndex) {
    const w = this.scale.width;
    const h = this.scale.height;

    // Parallax background layers
    this.bg1 = this.add.tileSprite(0, 0, w, h, "oak_woods.background.background_layer_1").setOrigin(0, 0);
    this.bg2 = this.add.tileSprite(0, 0, w, h, "oak_woods.background.background_layer_2").setOrigin(0, 0);
    this.bg3 = this.add.tileSprite(0, 0, w, h, "oak_woods.background.background_layer_3").setOrigin(0, 0);

    // World bounds
    const worldWidth = 2400;
    this.physics.world.setBounds(0, 0, worldWidth, h);
    this.cameras.main.setBounds(0, 0, worldWidth, h);

    // Ground: flat tiles across the bottom (tile size inferred as 24).
    const tileKey = "oak_woods.oak_woods_tileset";
    this.ground = this.physics.add.staticGroup();
    const tileSize = 24;
    const groundY = 480;

    // Pick a ground tile frame index (heuristic). If you want a specific tile,
    // change this once you know the tileset layout.
    const groundFrame = 0;
    for (let x = 0; x < worldWidth; x += tileSize) {
      const tile = this.add.image(x + tileSize / 2, groundY + tileSize / 2, tileKey, groundFrame);
      this.physics.add.existing(tile, true);
      // StaticGroup expects a GameObject with body; we add manually.
      this.ground.add(tile);
    }

    // Decorations: approximate mockup composition.
    this.add.image(420, 455, "oak_woods.decorations.fence_1").setScale(2).setOrigin(0.5, 1);
    this.add.image(520, 455, "oak_woods.decorations.fence_2").setScale(2).setOrigin(0.5, 1);
    this.add.image(350, 475, "oak_woods.decorations.lamp").setScale(2).setOrigin(0.5, 1);
    this.add.image(680, 475, "oak_woods.decorations.lamp").setScale(2).setOrigin(0.5, 1);

    // Player (spritesheet)
    this.player = this.physics.add.sprite(220, 420, "oak_woods.character.char_blue", 0);
    this.player.setCollideWorldBounds(true);
    this.player.setSize(32, 48, true);
    this.player.setOffset(12, 8);

    this.physics.add.collider(this.player, this.ground);

    // Camera
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(120, 80);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();
    const kb = this.input.keyboard!;
    this.keys = {
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    };

    // Animations: without a guide.png we keep it simple and robust.
    // Use a looping "walk-ish" animation across the first row.
    if (!this.anims.exists("char_walk")) {
      this.anims.create({
        key: "char_walk",
        frames: this.anims.generateFrameNumbers("oak_woods.character.char_blue", { start: 0, end: 7 }),
        frameRate: 10,
        repeat: -1
      });
    }
    if (!this.anims.exists("char_idle")) {
      this.anims.create({
        key: "char_idle",
        frames: [{ key: "oak_woods.character.char_blue", frame: 0 }],
        frameRate: 1,
        repeat: -1
      });
    }

    // Start idle.
    this.player.play("char_idle");

    // Mark ready for Playwright and for debugging.
    (window as any).__OAKWOODS_SCENE_READY__ = true;
    (window as any).__OAKWOODS_PLAYER_X__ = this.player.x;
    (window as any).__OAKWOODS_PLAYER_Y__ = this.player.y;
    (window as any).__OAKWOODS_PLAYER_VX__ = 0;
    (window as any).__OAKWOODS_PLAYER_VY__ = 0;
    (window as any).__OAKWOODS_TICK__ = 0;

    const readyEl = document.querySelector('[data-testid="ready"]') as HTMLElement | null;
    if (readyEl) readyEl.textContent = "scene-ready";

    this.debugText.setText("Scene ready.");
  }

  update(_time: number, _delta: number) {
    if (!this.player) return;

    // Parallax scroll based on camera.
    const camX = this.cameras.main.scrollX;
    this.bg1.tilePositionX = camX * 0.1;
    this.bg2.tilePositionX = camX * 0.2;
    this.bg3.tilePositionX = camX * 0.35;

    const left = Boolean(this.cursors.left?.isDown) || this.keys.a.isDown;
    const right = Boolean(this.cursors.right?.isDown) || this.keys.d.isDown;
    const jumpKey = this.cursors.space ?? this.keys.space;
    const jump = Phaser.Input.Keyboard.JustDown(jumpKey);

    const speed = 220;
    if (left) {
      this.player.setVelocityX(-speed);
      this.player.setFlipX(true);
      if (this.player.body.blocked.down) this.player.play("char_walk", true);
    } else if (right) {
      this.player.setVelocityX(speed);
      this.player.setFlipX(false);
      if (this.player.body.blocked.down) this.player.play("char_walk", true);
    } else {
      this.player.setVelocityX(0);
      if (this.player.body.blocked.down) this.player.play("char_idle", true);
    }

    if (jump && this.player.body.blocked.down) {
      this.player.setVelocityY(-520);
    }

    // Expose minimal state for Playwright smoke assertions (movement).
    (window as any).__OAKWOODS_PLAYER_X__ = this.player.x;
    (window as any).__OAKWOODS_PLAYER_Y__ = this.player.y;
    (window as any).__OAKWOODS_PLAYER_VX__ = (this.player.body as Phaser.Physics.Arcade.Body).velocity.x;
    (window as any).__OAKWOODS_PLAYER_VY__ = (this.player.body as Phaser.Physics.Arcade.Body).velocity.y;
    (window as any).__OAKWOODS_TICK__ = ((window as any).__OAKWOODS_TICK__ ?? 0) + 1;
  }
}

