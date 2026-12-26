import { GenericContainer } from "./GenericContainer.js";
import { Common } from "../Common.js";
import { Units } from "../Units.js";

export class IdealContainer extends GenericContainer {
    constructor(Elevation, Temperature, RatedPressure = Units.PsitoPa(1080), Volume = 1.0, Contents = {}) {
        super(Elevation, Temperature, Volume, Contents);
        this.ratedPressure = RatedPressure;
    }

    getPressure() {
        let mol = 0;
        for (const content in this.contents) {
            mol += this.contents[content] / Common.MolarMass[content];
        }
        return (mol * Common.R * this.temperature) / this.volume;
    }

    fill_fraction() {
        return this.getPressure() / this.ratedPressure;
    }

    add(stuff, amount, temp = this.temperature) {
        const old_cap = this.heat_capacity();
        const new_cap = amount * Common.Info[stuff].SpecificHeat;
        if (old_cap + new_cap > 0) {
            this.temperature = (this.temperature * old_cap + temp * new_cap) / (old_cap + new_cap);
        }
        this.contents[stuff] = (this.contents[stuff] ?? 0) + amount;
        return amount;
    }
}
