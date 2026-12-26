import { Common } from "../Common.js";

export class RotatingEquipment {
    rpm = 0;
    ratedRpm = 1450;
    ratedKw = 1;
    coastDown = 0.5;

    constructor(Supply, RatedRpm = 1450, RatedKw = 1) {
        this.supply = Supply;
        this.supply.loads.push(() => this.getLoadKw());
        this.ratedRpm = RatedRpm;
        this.ratedKw = RatedKw;
    }

    energized() {
        return this.supply.energized();
    }

    active() {
        return this.supply.energized();
    }

    getRpm() {
        return this.rpm;
    }

    getRatedRpm() {
        return this.ratedRpm;
    }

    getPosition() {
        return this.rpm / this.ratedRpm;
    }

    getLoadKw() {
        return this.ratedKw * Math.pow(this.rpm / this.ratedRpm, 3);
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
    }
}
