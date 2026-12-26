import { RotatingEquipment } from "../Base/RotatingEquipment.js";

export class Blender extends RotatingEquipment {
    uniformity = 1;
    mixTime = 20;
    previousMass = 0;

    constructor(Tank, Supply, MixTime = 20, RatedRpm = 60, RatedKw = 2) {
        super(Supply, RatedRpm, RatedKw);
        this.tank = Tank;
        this.mixTime = MixTime;
        this.previousMass = Tank.total_mass();
    }

    getUniformity() {
        return this.uniformity;
    }

    step(dt) {
        super.step(dt);

        const mass = this.tank.total_mass();
        if (mass <= 0) {
            this.uniformity = 1;
        } else if (mass > this.previousMass) {
            this.uniformity *= this.previousMass / mass;
        }
        this.previousMass = mass;

        const speed = this.rpm / this.ratedRpm;
        this.uniformity += (1 - this.uniformity) * (1 - Math.exp(-speed * dt / this.mixTime));
    }
}
