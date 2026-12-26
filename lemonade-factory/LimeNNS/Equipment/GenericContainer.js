import { Common } from "../Common.js"

export class GenericContainer {
    contents = {};
    elevation = 0;
    temperature = 20;
    volume = 1;
    height = 5;
    vessel_cap = 0;
    ratedPressure = 0;

    constructor(Elevation, Temperature, Volume = 1.0, Contents = {}) {
        this.elevation = Elevation;
        this.temperature = Temperature;
        this.contents = Contents;
        this.volume = Volume;
    }

    getPressure() {
        return 0;
    }

    heat_capacity() {
        let cap = this.vessel_cap
        for (const stuff in this.contents) {
            cap += this.contents[stuff] * Common.Info[stuff].SpecificHeat;
        }
        return cap;
    }

    getTemperature() {
        return this.temperature;
    }

    total_volume() {
        let vol = 0
        for (const content in this.contents) {
            vol += this.contents[content] / Common.Info[content].Density;
        }
        return vol;
    }

    fill_fraction() {
        return this.total_volume() / this.volume;
    }

    getLevel() {
        return this.fill_fraction() * this.height;
    }

    total_mass() {
        let total = 0;
        for (const content in this.contents) {
            total += this.contents[content];
        }
        return total;
    }

    addHeat(q) {
        var cap = this.heat_capacity();
        if (cap > 0.0) {
            this.temperature += q / cap;
        }
    }

    add(stuff, amount, temp = this.temperature) {
        const room = (this.volume - this.total_volume()) * Common.Info[stuff].Density
        const accepted = Math.min(amount, Math.max(room, 0))
        const old_cap = this.heat_capacity()
        const new_cap = accepted * Common.Info[stuff].SpecificHeat
        if (old_cap + new_cap > 0) {
            this.temperature = (this.temperature * old_cap + temp * new_cap) / (old_cap + new_cap)
        } 
        this.contents[stuff] = (this.contents[stuff] ?? 0) + accepted
        return accepted
    }

    take(stuff, amount) {
        const got = Math.min(amount, this.contents[stuff] ?? 0)
        this.contents[stuff] = (this.contents[stuff] ?? 0) - got
        return got
    }
}