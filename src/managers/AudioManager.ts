import type { Game } from '../Game';

// Eight beats per phrase. The upper voice answers the descending bass in D minor.
const phrases = [
    { chord: [38, 45, 53, 64], melody: [69, 0, 65, 64, 62, 0, 0, 0] },
    { chord: [34, 41, 50, 57], melody: [0, 0, 60, 0, 65, 0, 64, 0] },
    { chord: [41, 48, 57, 64], melody: [60, 0, 0, 57, 0, 0, 0, 0] },
    { chord: [36, 43, 52, 62], melody: [55, 0, 62, 0, 64, 0, 0, 0] },
    { chord: [31, 43, 50, 58], melody: [69, 0, 70, 69, 65, 0, 62, 0] },
    { chord: [34, 41, 53, 60], melody: [0, 0, 65, 0, 72, 0, 69, 0] },
    { chord: [33, 45, 53, 62], melody: [64, 0, 65, 0, 62, 0, 0, 0] },
    { chord: [33, 40, 55, 61], melody: [0, 57, 0, 64, 61, 0, 0, 0] },
];
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const beat = 60 / 68;

export class AudioManager {
    private mixer?: Mixer;
    private unavailable = false;
    muted = false;

    constructor() {
        try { this.muted = localStorage.getItem('get-out-muted') === 'true'; } catch {}
        document.addEventListener('visibilitychange', () => this.sync());
    }

    toggle() {
        this.muted = !this.muted;
        try { localStorage.setItem('get-out-muted', String(this.muted)); } catch {}
        this.sync();
    }

    private sync() {
        this.mixer?.enable(!this.muted && !document.hidden);
    }

    // Called from a user gesture. Audio must remain optional on restricted browsers.
    start(game: Game) {
        if (this.muted || document.hidden || this.unavailable) return;
        try {
            this.mixer ??= new Mixer();
            this.sync();
            this.mixer.scene(game);
            return this.mixer;
        } catch {
            this.unavailable = true;
        }
    }

    result(game: Game) {
        if (this.muted || document.hidden) return;
        this.mixer?.scene(game);
        this.mixer?.result(game.rollSucceeded);
    }
}

class Mixer {
    private ctx = new AudioContext();
    private master = this.ctx.createGain();
    private score = this.ctx.createGain();
    private room = this.ctx.createConvolver();
    private noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
    private strings = this.wave([1, .48, .22, .13, .078, .05, .038, .026, .014]);
    private keys = this.wave([1, .36, .12, .06, .08, .025]);
    private timer?: number;
    private pause?: number;
    private next = 0;
    private tick = 0;
    private danger = false;
    private border = false;
    private ended = false;
    private foot = 1;

    constructor() {
        const ctx = this.ctx;
        const samples = this.noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

        // A stereo impulse with a short pre-delay and progressively darker reflections.
        const ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
            const data = ir.getChannelData(ch);
            let low = 0;
            for (let i = Math.floor(ctx.sampleRate * .025); i < data.length; i++) {
                low += .23 * (samples[i + ch * 7919] - low);
                const t = i / ctx.sampleRate;
                data[i] = low * Math.exp(-3 * t) + samples[i + ch * 7919] * .4 * Math.exp(-7 * t);
            }
        }
        this.room.buffer = ir;
        const wet = ctx.createGain();
        wet.gain.value = .46;
        this.room.connect(wet).connect(this.master);
        this.score.connect(this.room);
        this.score.connect(this.master);
        this.master.gain.value = 0;
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -15;
        compressor.knee.value = 10;
        compressor.ratio.value = 5;
        compressor.attack.value = .004;
        compressor.release.value = .22;
        this.master.connect(compressor).connect(ctx.destination);
    }

    enable(on: boolean) {
        if (on && this.timer !== undefined && this.ctx.state === 'running') return;
        window.clearTimeout(this.pause);
        this.master.gain.setTargetAtTime(on ? .85 : 0, this.ctx.currentTime, .014);
        if (on) {
            this.ctx.resume().catch(() => {});
            this.timer ??= window.setInterval(() => this.schedule(), 80);
        } else {
            window.clearInterval(this.timer);
            this.timer = undefined;
            this.pause = window.setTimeout(() => this.ctx.suspend().catch(() => {}), 100);
        }
    }

    scene(game: Game) {
        this.danger = game.page === 'combat' || (game.page === 'skillCheck' && game.test === 'fight')
            || game.board.enemies.some(e => e.alerted) || game.sanity <= 30;
        this.border = game.sector.kind === 'border';
        const ended = game.page === 'gameOver';
        if (this.ended && !ended) this.tick = this.next = 0;
        this.ended = ended;
        const level = ended ? 0 : game.page === 'dialogue' || game.remaining ? .42 : 1;
        this.score.gain.setTargetAtTime(level, this.ctx.currentTime, ended ? .15 : .32);
        this.schedule();
    }

    private schedule() {
        if (this.ended || this.timer === undefined) return;
        const now = this.ctx.currentTime;
        if (this.next < now) this.next = now + .015;
        while (this.next < now + .24) {
            this.playBeat(this.next, this.tick++);
            this.next += beat;
        }
    }

    private playBeat(t: number, index: number) {
        const pos = index % 8;
        const { chord, melody } = phrases[Math.floor(index / 8) % phrases.length];
        if (!pos) {
            chord.forEach((note, i) => {
                const pan = [.02, -.36, .42, -.5][i];
                for (const drift of [-.003, .003]) {
                    this.tone(t + i * .09, hz(note) * (1 + drift), 9, .042 - i * .008,
                        1.65, pan + drift * 55, this.strings, true);
                }
            });
        }
        if (pos % 2 === 0) this.rustle(t, 2.8, 340 + Math.random() * 350, .046, .6, Math.sin(index), true);
        const note = melody[pos];
        if (note && (!this.danger || pos % 4 === 0)) {
            this.piano(t, note, .083, true);
            if (this.border || (index % 128 >= 64 && pos === 0))
                this.piano(t + beat * .75, note + 12, .029, true);
        }
        if (this.danger || (this.border && pos % 2 === 0)) {
            this.tone(t, 118, .43, .14, .01, 0, 'sine', true, 46);
            this.tone(t + .29, hz(chord[0] + 12), .27, .057, .025, -.2, this.strings, true);
        }
    }

    private wave(partials: number[]) {
        return this.ctx.createPeriodicWave(new Float32Array(partials.length + 1), Float32Array.of(0, ...partials));
    }

    private voice(source: AudioNode, t: number, length: number, volume: number, attack: number, pan: number, music: boolean) {
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(volume, t + attack);
        if (attack > 1) env.gain.linearRampToValueAtTime(volume * .82, t + length * .74);
        env.gain.exponentialRampToValueAtTime(.00001, t + length);
        const stereo = this.ctx.createStereoPanner();
        stereo.pan.value = pan;
        source.connect(env).connect(stereo).connect(music ? this.score : this.master);
        if (!music && length > .25) stereo.connect(this.room);
    }

    private tone(t: number, freq: number, length: number, volume: number, attack = .003, pan = 0,
        wave: PeriodicWave | OscillatorType = 'sine', music = false, end?: number) {
        const osc = this.ctx.createOscillator();
        if (typeof wave === 'string') osc.type = wave as OscillatorType;
        else osc.setPeriodicWave(wave);
        osc.frequency.setValueAtTime(freq, t);
        if (end) osc.frequency.exponentialRampToValueAtTime(end, t + length * .43);
        this.voice(osc, t, length, volume, attack, pan, music);
        osc.start(t);
        osc.stop(t + length);
    }

    private rustle(t: number, length: number, freq: number, volume: number, attack = .005, pan = 0, music = false) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noise;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = .72;
        src.connect(filter);
        this.voice(filter, t, length, volume, attack, pan, music);
        src.start(t, Math.random() * (3 - length), length);
    }

    private piano(t: number, note: number, level: number, music = false) {
        this.tone(t, hz(note), 4.8, level, .012, -.18, this.keys, music);
        this.tone(t + .006, hz(note) * 1.003, 3.6, level * .55, .018, .32, 'sine', music);
        this.tone(t, hz(note) * 3.012, .46, level * .22, .005, .12, 'sine', music);
        this.rustle(t, .1, 1150, level * .35, .004, 0, music);
    }

    click() {
        const t = this.ctx.currentTime;
        this.tone(t, 820, .058, .067, .002, 0, 'triangle', false, 390);
        this.rustle(t, .04, 3200, .08);
    }

    step() {
        const t = this.ctx.currentTime;
        const pan = (this.foot *= -1) * .24;
        const pitch = .87 + Math.random() * .26 + pan * .2;
        this.tone(t, 149 * pitch, .22, .105, .008, pan, 'sine', false, 58);
        this.rustle(t, .24, 540 * pitch, .26, .012, pan);
        this.rustle(t + .042, .32, 3300 * pitch, .095, .039, pan);
    }

    dice() {
        const t = this.ctx.currentTime;
        const hits = [0, .05, .107, .17, .245, .33, .43, .55, .7, .89, .97];
        hits.forEach((delay, i) => {
            const pitch = 540 + Math.random() * 420;
            const pan = -.54 + i * .095;
            const strength = 1 - delay * .52;
            this.tone(t + delay, pitch, .085, .12 * strength, .001, pan, this.keys);
            this.tone(t + delay, pitch * .38, .105, .09 * strength, .002, pan);
            this.rustle(t + delay, .067, 2900, .19 * strength, .002, pan);
        });
    }

    result(success: boolean) {
        const t = this.ctx.currentTime;
        if (success) {
            this.piano(t, 69, .12);
            this.piano(t + .115, 76, .09);
        } else {
            this.tone(t, 180, 1.1, .15, .009, 0, this.strings, false, 63);
            this.rustle(t, .7, 410, .25);
        }
    }

    cue(name: 'win' | 'loss' | 'alert' | 'blocked' | 'paper' | 'bag' | 'sector' | 'found' | 'talk') {
        const t = this.ctx.currentTime;
        switch (name) {
            case 'win':
            case 'loss':
                (name === 'win' ? [50, 57, 62, 64, 66, 69, 74] : [50, 45, 41, 38])
                    .forEach((n, i) => this.piano(t + i * (name === 'win' ? .31 : .58), n, .13));
                break;
            case 'alert':
                this.tone(t, 96, 1.6, .17, .014, 0, this.strings, false, 47);
                this.tone(t, 415, .8, .061, .08, -.25, this.strings, false, 440);
                this.rustle(t, .52, 1900, .143);
                break;
            case 'blocked':
                this.tone(t, 138, .155, .135, .004, 0, 'triangle', false, 84);
                this.rustle(t, .11, 780, .16);
                break;
            case 'paper':
                this.rustle(t, .4, 2200, .15, .06, -.33);
                this.rustle(t + .072, .38, 1300, .23, .065, .36);
                break;
            case 'bag':
                this.rustle(t, .39, 970, .25, .04);
                for (let i = 0; i < 9; i++) this.rustle(t + i * .013, .031, 2100 + i * 220, .105);
                break;
            case 'sector':
                this.rustle(t, 1.7, 580, .21, .26);
                this.piano(t + .08, 50, .099);
                break;
            case 'found':
                this.tone(t, 1175, .38, .062, .003, -.14, this.keys);
                this.tone(t + .069, 1760, .55, .047, .003, .14, this.keys);
                this.rustle(t, .28, 2400, .108);
                break;
            case 'talk':
                this.piano(t, 62, .096);
                this.piano(t + .093, 65, .068);
        }
    }
}
