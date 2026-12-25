import { Common, fposmod } from "../Common.js"

export class Bus {
    voltage = 120;
    nominalVoltage = 120;
    frequency = 60;
    phase = 0;
    autoPhase = true;
    isSource = false;
    powered = false;
    feeds = [];
    taps = [];
    ratedAmps = 2000;

    constructor(Voltage = 120, Frequency = 60, IsSource = false, RatedAmps = 2000) {
        this.voltage = Voltage;
        this.nominalVoltage = Voltage;
        this.frequency = Frequency;
        isSource = IsSource;
        this.ratedAmps = RatedAmps;
        powered = true;
    }

    step(dt) {
        if (this.isSource && this.powered && this.autoPhase) {
            this.phase = fposmod(this.phase + (2 * Math.PI) * this.frequency * dt, (2 * Math.Pi));
        }
    }

    setEnergized(state) {
        this.powered = state;
    }

    energized() {
        if (this.isSource) {
            return this.powered;
        }
        for (const link of this.feeds) {
            if (link.closed && link.upstream.energized()) {
                return true;
            }
        }
        return false;
    }

    getVoltage() {
        if (this.isSource) {
            return this.voltage;
        }
        for (const link of this.feeds) {
            if (link.closed && link.upstream.energized()) {
                return link.upstream.getVoltage() * link.ratio;
            }
        }
        return 0.0;
    }

    getPhase() {
        if (this.isSource) {
            return this.powered ? this.phase : 0;
        }
    }

    getLoad() {
        total = 0;
        for (const link of this.taps) {
            total += link.getLoad();
        }
        return total
    }

    getAmps() {
        v = this.getVoltage();
        if (v <= 0) {
            return 0;
        }
        return this.getLoad() * 1000 / (Math.sqrt(3) * v * Common.PowerFactor);
    }

    getLoading() {
        return this.getAmps() / this.ratedAmps * 100
    }

    getFrequency() {
        return (this.getVoltage() > 0) ? this.frequency : 0;
    }

    getNominalVoltage() {
        return this.nominalVoltage;
    }
}