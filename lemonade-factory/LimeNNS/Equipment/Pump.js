import { Link } from "../Base/Link.js";
import { lerp } from "../Common.js"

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
        this.supply.loads.push(this.getLoadKw());
        this.previousEnergized = this.supply.energized();
        started = this.previousEnergized;
        rated_head_m = Head;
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
            f = this._gateFactor()
            if (f <= 0) {
                return 0;
            }
            if (this.sink.getPressure() > this.source.getPressure() * this.maxRatio) {
                return 0;
            }
            rate = (this.rpm / this.ratedRpm) * this.pumpSpeed * this.source.total_mass() / this.source.volume
            return f * Math.min(rate, this.max_flow_kgs);
        }
        return super();
    }

    energized() {
        return this.supply.energized();
    }

    getLoadKw() {
        return ratedKw * Math.pow(this.rpm / this.ratedRpm, 2);
    }

    _head() {
        return super() + this.rated_head_m * Math.pow(this.rpm / this.ratedRpm, 2);
    }

    step(dt) {
        if (this.supply.energized()) {
            rpm = lerp(this.rpm, this.ratedRpm, 1 - Math.exp(-1 * dt));
        } else {
            rpm = lerp(this.rpm, 0, 1 - Math.exp(-this.coastDown * dt));
        }

        if (rpm < 1) {
            rpm = 0;
        }

        if (this.previousEnergized === false && this.supply.energized()) {
            this.started = true;
            this.timeSinceStart = 0;
        }
        if (this.previousEnergized === true && !this.supply.energized) {
            started = false;
        }
        if (this.started) {
            this.timeSinceStart += dt;
        }

        this.previousEnergized = this.supply.energized();
        super(dt)
    }
}