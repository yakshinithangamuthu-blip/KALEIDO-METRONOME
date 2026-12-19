export const GameState = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
});

export class Game {
  /**
   * @param {number} width
   * @param {number} height
   */
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.state = GameState.MENU;

    // Basic metronome timing (120 BPM default)
    this.bpm = 120;
    this.beatInterval = 60 / this.bpm;
    this.beatTimer = 0;
    this.beatCount = 0;
    this.pulse = 0;
    this.rotation = 0;

    this._bindInput();
  }

  _bindInput() {
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.toggleStartOrPause();
      } else if (e.code === "KeyR") {
        this.reset();
      }
    });

    window.addEventListener("pointerdown", () => {
      if (this.state === GameState.MENU) {
        this.state = GameState.PLAYING;
      }
    });
  }

  toggleStartOrPause() {
    if (this.state === GameState.MENU || this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
    } else if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
    }
  }

  reset() {
    this.beatTimer = 0;
    this.beatCount = 0;
    this.pulse = 0;
    this.rotation = 0;
    this.state = GameState.MENU;
  }

  /**
   * @param {number} width
   * @param {number} height
   */
  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  /**
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    if (this.state !== GameState.PLAYING) {
      return;
    }

    this.rotation += dt * 0.5;
    this.beatTimer += dt;

    if (this.beatTimer >= this.beatInterval) {
      this.beatTimer -= this.beatInterval;
      this.beatCount += 1;
      this.pulse = 1;
    }

    // Decay visual beat pulse
    this.pulse = Math.max(0, this.pulse - dt * 4);
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    const cx = this.width / 2;
    const cy = this.height / 2;

    // Clear background
    ctx.fillStyle = "#08080e";
    ctx.fillRect(0, 0, this.width, this.height);

    // Draw placeholder kaleidoscope ring
    const baseRadius = Math.min(this.width, this.height) * 0.22;
    const radius = baseRadius + this.pulse * 18;
    const segments = 8;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.rotation);

    for (let i = 0; i < segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = `hsla(${(i * 45 + this.beatCount * 20) % 360}, 80%, 65%, 0.85)`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(radius, 0);
      ctx.arc(radius, 0, 10 + this.pulse * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Draw minimal HUD / state prompt
    ctx.fillStyle = "#f0f0f5";
    ctx.textAlign = "center";

    if (this.state === GameState.MENU) {
      ctx.font = "600 28px system-ui, sans-serif";
      ctx.fillText("KALEIDO METRONOME", cx, cy - baseRadius - 48);
      ctx.font = "400 16px system-ui, sans-serif";
      ctx.fillStyle = "#a0a0b8";
      ctx.fillText("Press SPACE or Click to Start", cx, cy + baseRadius + 56);
    } else if (this.state === GameState.PAUSED) {
      ctx.font = "600 24px system-ui, sans-serif";
      ctx.fillText("PAUSED", cx, cy - baseRadius - 40);
      ctx.font = "400 15px system-ui, sans-serif";
      ctx.fillStyle = "#a0a0b8";
      ctx.fillText("Press SPACE to Resume • R to Reset", cx, cy + baseRadius + 50);
    } else {
      ctx.font = "500 14px system-ui, sans-serif";
      ctx.fillStyle = "#8888a4";
      ctx.fillText(`${this.bpm} BPM  •  Beat ${this.beatCount}  •  SPACE: Pause`, cx, this.height - 28);
    }
  }
}
