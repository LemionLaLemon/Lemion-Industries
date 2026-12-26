import { ElectricalLink } from "../Base/ElectricalLink.js";
import { Common } from "../Common.js";

export class Transformer extends ElectricalLink {
    ratedKva = 10000;

    constructor(from, to, source_voltage, output_voltage, RatedKva = 10000) {
        super(from, to);
        this.ratio = output_voltage / source_voltage;
        this.ratedKva = RatedKva;
    }

    getKva() {
        return this.getLoad() / Common.PowerFactor;
    }

    getLoading() {
        return this.getKva() / this.ratedKva * 100
    }
}