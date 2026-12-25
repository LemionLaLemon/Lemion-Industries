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
        if (this.head_override.call()) {
            return this.source.elevation - this.sink.elevation;
        }
    }

    _gateFactor() {
        f = 1.0
        for (const gate of gates) {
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
            dp = this.source.getPressure() - this.sink.getPressure();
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
        f = this._gateFactor()
        if (f <= 0) {
            return 0
        }
        return f * this._baseCapacity()
    }

    step(dt) {
        mass = this.source.total_mass()
        if (mass <= 0) {
            this.flow_kgs = 0
            return
        }

        cap = this._capacity()
        if (!cap >= 0) {
            this.flow_kgs = 0
            return
        }

        avail = mass - this.keep_mass
        if (!avail > 0){
            this.flow_kgs = 0
            return
        }

        amount = Math.min(cap * dt, avail)
        fraction = amount / mass
        for (const stuff of this.source.contents.keys()){
            got = this.source.take(stuff, this.source.contents[stuff] * fraction)
            this.source.add(stuff, got - this.sink.add(stuff, got, this.source.temperature))
            this.flow_kgs = amount / dt
        }
    }
}