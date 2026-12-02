// hud.js — everything the player reads while playing: the score at
// the top, the wings (lives) in the top-left corner, the night number
// in the top-right corner, and the combo meter. The title and game
// over screens live here too, so the whole game's face is one file.
export class Hud {
  drawBar(ctx, game, time) {
    const { w } = game.bounds;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    // Score, dead centre at the top.
    ctx.font = 'bold 30px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillText(`SCORE ${game.score}`, w / 2 + 2, 36);
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText(`SCORE ${game.score}`, w / 2, 34);

    // Combo meter under the score.
    if (game.moth.combo > 1) {
      const frac = game.moth.comboTimer / 6;
      ctx.font = 'bold 16px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#ffb85c';
      ctx.fillText(`COMBO x${game.moth.combo}`, w / 2, 58);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.fillRect(w / 2 - 50, 64, 100, 5);
      ctx.fillStyle = '#ffb85c';
      ctx.fillRect(w / 2 - 50, 64, 100 * Math.max(0, frac), 5);
    }

    // Wings (lives) top-left.
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('WINGS', 18, 24);
    for (let i = 0; i < game.moth.maxWings; i++) {
      const x = 30 + i * 30;
      const y = 40;
      const alive = i < game.moth.wings;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alive ? 1 : 0.22;
      ctx.fillStyle = alive ? '#d8f3c0' : '#888888';
      ctx.beginPath();
      ctx.ellipse(-5, 0, 6, 10, -0.5, 0, Math.PI * 2);
      ctx.ellipse(5, 0, 6, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = alive ? '#2c4a2e' : '#555555';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Night number top-right.
    ctx.textAlign = 'right';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('NIGHT', w - 18, 24);
    ctx.font = 'bold 26px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText(`${game.night}`, w - 18, 50);

    // Night clock: a thin moon arc draining as the night runs out.
    const frac = 1 - game.nightTime / game.nightLength;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w - 30, 72, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffe9a3';
    ctx.beginPath();
    ctx.arc(w - 30, 72, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, frac));
    ctx.stroke();

    // Moonshield timer, if any.
    if (game.moth.shield > 0) {
      ctx.textAlign = 'right';
      ctx.font = 'bold 14px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#bfe9ff';
      ctx.fillText(`MOONSHIELD ${Math.ceil(game.moth.shield)}s`, w - 18, 100);
    }
    ctx.restore();
  }

  drawTitle(ctx, game, time) {
    const { w, h } = game.bounds;
    ctx.save();
    ctx.textAlign = 'center';
    const bob = Math.sin(time * 1.4) * 6;
    ctx.font = 'bold 64px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillText('MOTHLIGHT', w / 2 + 3, 173 + bob);
    const grad = ctx.createLinearGradient(0, 120, 0, 180);
    grad.addColorStop(0, '#fff6c8');
    grad.addColorStop(1, '#ffb85c');
    ctx.fillStyle = grad;
    ctx.fillText('MOTHLIGHT', w / 2, 170 + bob);

    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('a moth’s night shift in the moonflower garden', w / 2, 208 + bob);

    ctx.font = '17px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#eef6e0';
    ctx.fillText('Sip the glowing moonflowers. Dodge the bats. Mind the webs.', w / 2, 268);
    ctx.fillText('Chain sips to build your combo — a bat hit breaks it and costs a wing.', w / 2, 294);

    const blink = Math.floor(time * 1.6) % 2 === 0;
    if (blink) {
      ctx.font = 'bold 22px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillStyle = '#ffe9a3';
      ctx.fillText('Press ENTER or click to play', w / 2, 352);
    }

    ctx.font = '15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(238, 246, 224, 0.75)';
    ctx.fillText('Move: arrows / WASD / mouse      P: pause      M: mute', w / 2, 420);
    ctx.fillText('Dewdrops mend a wing · Moonpetals grant moonshield · Each night brings more bats', w / 2, 446);
    if (game.best > 0) {
      ctx.fillStyle = '#ffe9a3';
      ctx.font = 'bold 17px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText(`BEST SCORE ${game.best}`, w / 2, 486);
    }
    ctx.restore();
  }

  drawNightClear(ctx, game) {
    const { w, h } = game.bounds;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8, 14, 30, 0.45)';
    ctx.fillRect(0, h / 2 - 70, w, 140);
    ctx.font = 'bold 40px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText(`NIGHT ${game.night} CLEAR!`, w / 2, h / 2 - 8);
    ctx.font = '22px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#eef6e0';
    ctx.fillText(`Dawn bonus +${game.lastBonus}  ·  Night ${game.night + 1} is coming…`, w / 2, h / 2 + 32);
    ctx.restore();
  }

  drawPaused(ctx, game) {
    const { w, h } = game.bounds;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 14, 30, 0.55)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a3';
    ctx.fillText('PAUSED', w / 2, h / 2 - 6);
    ctx.font = '18px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#eef6e0';
    ctx.fillText('Press P to keep flying', w / 2, h / 2 + 30);
    ctx.restore();
  }

  drawGameOver(ctx, game) {
    const { w, h } = game.bounds;
    ctx.save();
    ctx.fillStyle = 'rgba(6, 8, 20, 0.62)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#ffb0a3';
    ctx.fillText('THE LIGHT FADES', w / 2, 150);
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillStyle = '#cfe8c0';
    ctx.fillText('the garden keeps its flowers for another moth', w / 2, 184);

    ctx.font = 'bold 22px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#eef6e0';
    ctx.fillText(`FINAL SCORE  ${game.score}`, w / 2, 248);
    ctx.font = '19px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(`Nights survived: ${game.night - 1}    ·    Best combo: x${game.moth.bestCombo}`, w / 2, 284);
    ctx.fillText(`Flowers sipped: ${game.sipped}`, w / 2, 312);
    if (game.score >= game.best && game.score > 0) {
      ctx.fillStyle = '#ffe9a3';
      ctx.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText('★ NEW BEST SCORE ★', w / 2, 352);
    }
    ctx.fillStyle = '#eef6e0';
    ctx.font = 'bold 21px "Trebuchet MS", system-ui, sans-serif';
    const blink = Math.floor(game.time * 1.6) % 2 === 0;
    if (blink) ctx.fillText('Press R or ENTER to fly again', w / 2, 402);
    ctx.restore();
  }
}
