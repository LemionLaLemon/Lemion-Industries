import { Link } from "../Base/Link.js";
import { IdealContainer } from "./IdealContainer.js";
import { Common } from "../Common.js"

export class Pump extends Link {
    ratedRpm = 1450;
    rpm = 0;
    ratedKw = 10;
    pumpSpeed = 0;
    maxRatio = 1.0e9;
    timeSinceStart = 0;
    previousEnergized = false;
    started = false;
    coastDown = 0.5;

    constructor(Source, Sink, Coefficient, Supply, Head = 20, Speed = 0, Ratio = 1.0e9) {
        super(Source, Sink, Coefficient);
        this.supply = Supply;
        this.supply.loads.push(() => this.getLoadKw());
        this.previousEnergized = this.supply.energized();
        this.started = this.previousEnergized;
        this.rated_head_m = Head;
        this.pumpSpeed = Speed;
        this.maxRatio = Ratio;
    }

    getTimeSinceStart() {
        return this.timeSinceStart;
    }

    getRatedRpm() {
        return this.ratedRpm;
    }

    getRpm() {
        return this.rpm;
    }

    _capacity() {
        if (this.source instanceof IdealContainer || this.sink instanceof IdealContainer) {
            const f = this._gateFactor()
            if (f <= 0) {
                return 0;
            }
            if (this.sink.getPressure() > this.source.getPressure() * this.maxRatio) {
                return 0;
            }
            const rate = (this.rpm / this.ratedRpm) * this.pumpSpeed * this.source.total_mass() / this.source.volume
            return f * Math.min(rate, this.max_flow_kgs);
        }
        return super._capacity();
    }

    energized() {
        return this.supply.energized();
    }

    getLoadKw() {
        return this.ratedKw * Math.pow(this.rpm / this.ratedRpm, 3);
    }

    _head() {
        return super._head() + this.rated_head_m * Math.pow(this.rpm / this.ratedRpm, 2);
    }

    active() {
        return this.supply.energized();
    }

    step(dt) {
        if (this.supply.energized()) {
            this.rpm = Common.lerp(this.rpm, this.ratedRpm, 1 - Math.exp(-1 * dt));
        } else {
            this.rpm = Common.lerp(this.rpm, 0, 1 - Math.exp(-this.coastDown * dt));
        }

        if (this.rpm < 1) {
            this.rpm = 0;
        }

        if (this.previousEnergized === false && this.supply.energized()) {
            this.started = true;
            this.timeSinceStart = 0;
        }
        if (this.previousEnergized === true && !this.supply.energized()) {
            this.started = false;
        }
        if (this.started) {
            this.timeSinceStart += dt;
        }

        this.previousEnergized = this.supply.energized();
        super.step(dt)
    }
}