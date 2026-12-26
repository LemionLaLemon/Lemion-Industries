import { IdealContainer } from "../Equipment/IdealContainer.js";

export class Link {
    gates = [];
    max_flow_kgs = 1;
    flow_kgs = 0;
    coefficient = 1;

    keep_mass = 0;
    head_override = null;

    constructor(from, to, max_flow = 1) {
        this.source = from;
        this.sink = to;
        this.max_flow_kgs = max_flow;
    }

    _head() {
        if (this.head_override) {
            return this.head_override();
        }
        return this.source.elevation - this.sink.elevation;
    }

    _gateFactor() {
        let f = 1.0
        for (const gate of this.gates) {
            if (typeof gate["getPosition"] === "function") {
                f *= gate.getPosition()
            }
            else if (!gate.isOpen()) {
                return 0.0
            }
        }
        return f
    }

    _baseCapacity() {
        if (this.source instanceof IdealContainer || this.sink instanceof IdealContainer) {
            const dp = this.source.getPressure() - this.sink.getPressure();
            if (dp <= 0) {
                return 0;
            }
            return Math.min(this.coefficient * Math.sqrt(dp), this.max_flow_kgs);
        }
        if (this._head() <= 0) {
            return 0;
        }
        return Math.min(this.coefficient * Math.sqrt(this._head()), this.max_flow_kgs);
    }

    _capacity() {
        const f = this._gateFactor()
        if (f <= 0) {
            return 0
        }
        return f * this._baseCapacity()
    }

    step(dt) {
        const mass = this.source.total_mass()
        if (mass <= 0) {
            this.flow_kgs = 0
            return
        }

        const cap = this._capacity()
        if (!(cap > 0)) {
            this.flow_kgs = 0
            return
        }

        const avail = mass - this.keep_mass
        if (!(avail > 0)){
            this.flow_kgs = 0
            return
        }

        const amount = Math.min(cap * dt, avail)
        const fraction = amount / mass
        for (const stuff of Object.keys(this.source.contents)){
            const got = this.source.take(stuff, this.source.contents[stuff] * fraction)
            this.source.add(stuff, got - this.sink.add(stuff, got, this.source.temperature))
            this.flow_kgs = amount / dt
        }
    }
}