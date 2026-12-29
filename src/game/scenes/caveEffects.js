import Phaser from 'phaser';
import { toIso } from '../config.js';
import { t } from '../../i18n/index.js';

export function showDamageCount(scene, tile) {
    if (scene.reducedMotion || !scene.origin) return;

    const { tileWidth, tileHeight } = scene.renderMetrics;
    const point = toIso(tile.col, tile.row, scene.origin.x, scene.origin.y, tileWidth, tileHeight);

    const label = scene.add
      .text(point.x, point.y - tileHeight * 0.86, `-${tile.hp}`, {
        fontSize: scene.getMarkerFontSize(15),
        color: '#ffe3bd',
        fontStyle: 'bold',
        stroke: '#4a2a00',
        strokeThickness: scene.renderMetrics.isMobileLandscape ? 3 : 4
      })
      .setOrigin(0.5);

    scene.tweens.add({
      targets: label,
      y: label.y - tileHeight * 0.45,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy()
    });
  }

export function flashRockHit(scene, tile) {
    const sprite = tile.sprite;

    if (!sprite?.active) return;

    sprite.setTint(0xffd39d);

    scene.tweens.add({
      targets: sprite,
      scaleX: sprite.scaleX * 1.12,
      scaleY: sprite.scaleY * 0.88,
      duration: 90,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (!sprite.active) return;

        if (scene.hoveredRockTile === tile) {
          scene.setHoveredRock(tile);
        } else {
          scene.applyRockBaseTint(tile);
        }
      }
    });
  }

export function spawnBreakDebris(scene, tile, point) {
    if (scene.reducedMotion) return;

    const { tileWidth } = scene.renderMetrics;

    for (let i = 0; i < 5; i += 1) {
      const chunk = scene.add
        .image(point.x + Phaser.Math.Between(-10, 10), point.y - Phaser.Math.Between(4, 22), 'deco_rubble')
        .setDisplaySize(tileWidth * 0.18, tileWidth * 0.18)
        .setAlpha(0.9);

      scene.tweens.add({
        targets: chunk,
        x: chunk.x + Phaser.Math.Between(-34, 34),
        y: chunk.y + Phaser.Math.Between(10, 34),
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(320, 520),
        ease: 'Quad.easeOut',
        onComplete: () => chunk.destroy()
      });
    }
  }

export function showUtilityFoundEffect(scene, rewardPos, reward) {
    const { tileWidth, tileHeight } = scene.renderMetrics;

    const glow = scene.add.circle(
      rewardPos.x,
      rewardPos.y - tileHeight * 0.62,
      Math.max(10, tileWidth * 0.17),
      0x7ee6ff,
      0.24
    );
    glow.setDepth(rewardPos.y + 18);
    scene.objectLayer.add(glow);

    const chip = scene.add.circle(
      rewardPos.x,
      rewardPos.y - tileHeight * 0.72,
      Math.max(8, tileWidth * 0.115),
      0x7ee6ff,
      1
    );
    chip.setStrokeStyle(3, 0xe7fbff, 0.96);
    chip.setDepth(rewardPos.y + 20);
    scene.objectLayer.add(chip);

    const icon = scene.add.text(rewardPos.x, rewardPos.y - tileHeight * 0.72, reward.icon, {
      fontSize: scene.getMarkerFontSize(16),
      color: '#062430',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    icon.setDepth(rewardPos.y + 21);
    scene.objectLayer.add(icon);

    const utilityValue = scene.add.text(
      rewardPos.x,
      rewardPos.y - tileHeight * 0.96,
      t('msg.utilityReward'),
      {
        fontSize: scene.getMarkerFontSize(16),
        color: '#dffbff',
        fontStyle: 'bold',
        stroke: '#0a4d5d',
        strokeThickness: scene.renderMetrics.isMobileLandscape ? 3 : 4
      }
    ).setOrigin(0.5);
    utilityValue.setDepth(rewardPos.y + 21);
    scene.objectLayer.add(utilityValue);

    scene.tweens.add({
      targets: [glow, chip, icon, utilityValue],
      y: `-=${Math.round(tileHeight * 0.95)}`,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        glow.destroy();
        chip.destroy();
        icon.destroy();
        utilityValue.destroy();
      }
    });
  }

export function showRelicFoundEffect(scene, rewardPos, relic) {
    const { tileWidth, tileHeight } = scene.renderMetrics;

    const glow = scene.add.circle(
      rewardPos.x,
      rewardPos.y - tileHeight * 0.62,
      Math.max(12, tileWidth * 0.2),
      0xf3c15c,
      0.3
    );
    glow.setDepth(rewardPos.y + 18);
    scene.objectLayer.add(glow);

    const core = scene.add.circle(
      rewardPos.x,
      rewardPos.y - tileHeight * 0.72,
      Math.max(9, tileWidth * 0.12),
      0xffe09b,
      1
    );
    core.setStrokeStyle(3, 0xfff7d2, 0.95);
    core.setDepth(rewardPos.y + 20);
    scene.objectLayer.add(core);

    const icon = scene.add.text(rewardPos.x, rewardPos.y - tileHeight * 0.74, relic.icon, {
      fontSize: scene.getMarkerFontSize(16),
      color: '#3c2400',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    icon.setDepth(rewardPos.y + 21);
    scene.objectLayer.add(icon);

    const label = scene.add.text(rewardPos.x, rewardPos.y - tileHeight * 1.02, t(relic.nameKey), {
      fontSize: scene.getMarkerFontSize(14),
      color: '#fff1c5',
      fontStyle: 'bold',
      stroke: '#6d4400',
      strokeThickness: scene.renderMetrics.isMobileLandscape ? 3 : 4
    }).setOrigin(0.5);
    label.setDepth(rewardPos.y + 21);
    scene.objectLayer.add(label);

    scene.tweens.add({
      targets: [glow, core, icon, label],
      y: `-=${Math.round(tileHeight * 0.95)}`,
      alpha: 0,
      duration: 1000,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        glow.destroy();
        core.destroy();
        icon.destroy();
        label.destroy();
      }
    });
  }
