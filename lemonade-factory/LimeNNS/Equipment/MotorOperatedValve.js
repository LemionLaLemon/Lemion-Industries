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
        this.demand = clamp(Dem, 0, 1);
    }

    isOpen() {
        return position > 0;
    }

    getPosition() {
        return this.position;
    } 
}