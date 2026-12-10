import Phaser from 'phaser';
import { GameSaveState } from '../types/game';
import { WorldCallbacks, WorldScene } from './scenes/WorldScene';

export function createPhaserGame(
  parent: HTMLElement,
  initialState: GameSaveState,
  callbacks: WorldCallbacks
): { game: Phaser.Game; getScene: () => WorldScene | null } {
  const worldScene = new WorldScene(
    callbacks,
    initialState.currentRegion,
    initialState.playerTile,
    initialState.wardrobe,
    initialState.openedChests,
    initialState.collectedKeepsakes,
    initialState.everlightRestored,
    initialState.timeOfDay,
    initialState.weather
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#0c0f24',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [worldScene],
  });

  return {
    game,
    getScene: () => worldScene,
  };
}
