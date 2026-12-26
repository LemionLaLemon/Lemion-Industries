import { GenericContainer } from "./GenericContainer.js"
import { Units } from "../Units.js"
import { Common } from "../Common.js"

export class Lake extends GenericContainer {
    constructor() {
        super(0, Units.CtoK(22), 1.0e9, {[Common.Materials.Water]: 1.0e12});
    }

    add(_stuff, amount, _temp = this.temperature) {
        return amount
    }

    take(_stuff, amount) {
        return amount
    }

    addHeat(_q) {
        return
    }
}