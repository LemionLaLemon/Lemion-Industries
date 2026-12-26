import { RotatingEquipment } from "../Base/RotatingEquipment.js";

export class Blower extends RotatingEquipment {
    ratedMbar = 300;

    constructor(Supply, RatedMbar = 300, RatedRpm = 2900, RatedKw = 5) {
        super(Supply, RatedRpm, RatedKw);
        this.ratedMbar = RatedMbar;
    }

    getMbar() {
        return this.ratedMbar * Math.pow(this.rpm / this.ratedRpm, 2);
    }
}
