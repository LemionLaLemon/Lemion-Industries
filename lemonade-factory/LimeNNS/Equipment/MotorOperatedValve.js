import { Common } from "../Common.js";

export class MotorOperatedValve {
    travelTime = 5;
    position = 0;
    demand = NaN;
    commandOpen = false;

    constructor(Supply, TravelTime = 5.0, closeSupply = true) {
        this.supply = Supply;
        this.travelTime = TravelTime;
        if (closeSupply) {
            this.supply.close();
        }
    }

    step(dt) {
        if (!this.supply.energized()) {
            return;
        }
        let target;
        if (Number.isNaN(this.demand)) {
            target = this.commandOpen ? 1 : 0;
        } else {
            target = this.commandOpen ? this.demand : this.position;
        }
        this.position = Common.moveToward(this.position, target, dt / this.travelTime);
    }

    energized() {
        return this.supply.energized();
    }

    close() {
        this.commandOpen = true;
    }

    open() {
        this.commandOpen = false;
    }

    isClosed() {
        return this.commandOpen;
    }

    setDemand(Dem) {
        this.demand = Common.clamp(Dem, 0, 1);
    }

    isOpen() {
        return this.position > 0;
    }

    active() {
        return this.isOpen();
    }

    getPosition() {
        return this.position;
    } 
}