import { ElectricalLink } from "../Base/ElectricalLink.js";

export class Breaker extends ElectricalLink {
    constructor(from, to, Closed = false) {
        super(from, to);
        this.closed = Closed;
    }

    close() {
        this.closed = true;
    }

    open() {
        this.closed = false;
    }

    isClosed() {
        return this.closed;
    }

    isOpen() {
        return !this.closed;
    }
}