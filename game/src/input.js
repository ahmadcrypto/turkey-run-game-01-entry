// Turkey Run — Escape Thanksgiving
// input.js — keyboard and mouse input, reduced to the few actions the game
// needs: jump, slide, confirm (start / restart) and mute. Presses are
// queued as edges so a tap during a frame is never lost. Space also
// confirms on the title and end screens; Enter and click confirm too.

const Input = {
  keys: {},
  jumpQueued: false,
  confirmQueued: false,
  slideHeld: false,

  init(canvas) {
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      const code = event.code;
      this.keys[code] = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.jumpQueued = true;
        event.preventDefault();
      }
      if (code === 'Enter') this.confirmQueued = true;
      if (code === 'ArrowDown' || code === 'KeyS') {
        this.slideHeld = true;
        event.preventDefault();
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys[event.code] = false;
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        this.slideHeld = false;
      }
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.jumpQueued = true;
      this.confirmQueued = true;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  },

  consumeJump() {
    const queued = this.jumpQueued;
    this.jumpQueued = false;
    return queued;
  },

  consumeConfirm() {
    const queued = this.confirmQueued;
    this.confirmQueued = false;
    return queued;
  },

  clearQueues() {
    this.jumpQueued = false;
    this.confirmQueued = false;
  },

  isMutePressed() {
    return this.keys['KeyM'] === true;
  },
};
