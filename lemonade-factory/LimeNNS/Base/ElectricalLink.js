export class ElectricalLink {
    ratio = 1
    phaseShift = 0
    closed = true
    loads = []

    constructor(from, to) {
        this.upstream = from
        this.downstream = to
        from.taps.push(this)
        if (to){
            to.feeds.push(this)
        }
    }

    energized() {
        return this.closed && this.upstream.energized()
    }

    getVoltage() {
        return this.energized() ? this.upstream.getVoltage() * this.ratio : 0
    }

    getLoad() {
        if (!this.energized()) {
            return 0.0
        }
        if (this.downstream) {
            return this.downstream.getLoad()
        }
        let total = 0
        for (const load of this.loads) {
            total += load()
        }
        return total
    }
}