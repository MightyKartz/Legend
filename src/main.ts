import Phaser from 'phaser';
import { GameScene } from './game/scenes/GameScene';
import './styles/global.css';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 1440,
  height: 1024,
  backgroundColor: '#180f0c',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    pixelArt: false,
    antialias: true
  },
  scene: [GameScene]
};

new Phaser.Game(config);

