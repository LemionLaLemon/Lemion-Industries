import { MotorOperatedValve } from "./MotorOperatedValve.js";
import { Common } from "../Common.js";

export class RotaryValve extends MotorOperatedValve {
    rpm = 0;
    ratedRpm = 25;
    ratedKw = 1;

    constructor(Supply, TravelTime = 2.0, closeSupply = true, RatedRpm = 25, RatedKw = 1) {
        super(Supply, TravelTime, closeSupply);
        this.supply.loads.push(() => this.getLoadKw());
        this.ratedRpm = RatedRpm;
        this.ratedKw = RatedKw;
    }

    getLoadKw() {
        return this.ratedKw * this.position;
    }

    step(dt) {
        let target = 0;
        if (this.supply.energized() && this.commandOpen) {
            target = Number.isNaN(this.demand) ? 1 : this.demand;
        }
        this.position = Common.moveToward(this.position, target, dt / this.travelTime);
        this.rpm = this.position * this.ratedRpm;
    }
}
