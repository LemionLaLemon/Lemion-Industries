import { GenericContainer } from "./GenericContainer.js";
import { Common } from "../Common.js";

export class Filter extends GenericContainer {
    fouling = 0;
    capacity = 10000;
    flushMass = 500;
    cleanBar = 0.2;
    dirtyBar = 1.5;
    bar = 0;
    outlet = null;
    flush = null;
    drain = null;

    constructor(Elevation, Temperature, Volume = 1.0, Capacity = 10000, FlushMass = 500, Contents = {}) {
        super(Elevation, Temperature, Volume, Contents);
        this.capacity = Capacity;
        this.flushMass = FlushMass;
    }

    connect(Outlet, Flush, Drain) {
        this.outlet = Outlet;
        this.flush = Flush;
        this.drain = Drain;
        this.outlet.gates.push(this);
    }

    getPosition() {
        return Common.clamp(1 - this.fouling, 0.05, 1);
    }

    getBar() {
        const flow = this.outlet.flow_kgs / (this.outlet.max_flow_kgs * this.getPosition());
        return Common.lerp(this.cleanBar, this.dirtyBar, this.fouling) * Common.clamp(flow, 0, 1);
    }

    step(dt) {
        if (this.outlet.sink.fill_fraction() < 0.999) {
            this.fouling += this.outlet.flow_kgs * dt / this.capacity;
        }
        this.fouling -= Math.min(this.flush.flow_kgs, this.drain.flow_kgs) * dt / this.flushMass;
        this.fouling = Common.clamp(this.fouling, 0, 1);
        this.bar = this.getBar();
    }
}
