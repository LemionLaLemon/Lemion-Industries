import * as plant from "./Factory.js";
import { PID } from "./LimeNNS/Control/PID.js";
import { Common } from "./LimeNNS/Common.js";

const { Water, Sugar, LemonJuice } = Common.Materials;

const EMPTY = 0.01; // kg, floats never quite reach 0
const DOSE_TOLERANCE = 0.1; // kg
const DOSE_TAPER = 4; // s, starts throttling when this much flow is left
const MIXED = 0.99;

const JUICE_BRIX = 0.08;
const JUICE_ACID = 0.05;
const BRIX_LIMITS = [12, 13];
const ACID_LIMITS = [0.7, 0.85];

const waterPID = new PID(0.3, 0.8, 0.02); // 10LAA10AA008
const sugarPID = new PID(0.3, 0.8, 0.02); // 10LAA10AA018
const syrupPID = new PID(0.3, 0.8, 0.02); // 10LAA10AA012
const juicePID = new PID(0.3, 0.8, 0.02); // 10LAA10AA010

const syrup = { phase: "idle", held: false, water: 0, sugar: 0 };
const lemonade = { phase: "idle", held: false, syrup: 0, juice: 0, ratio: 0, wholeTank: false, syrupDone: false };
const transfer = { finished: false, running: false }; // finished is the lemonade batch finished signal
const sample = { phase: "idle" };

function amount(tank, stuff) {
    return tank.contents[stuff] ?? 0;
}

function isEmpty(tank) {
    return tank.total_mass() <= EMPTY;
}

function open(valve) {
    valve.demand = NaN;
    valve.commandOpen = true;
}

function shut(valve, pid = null) {
    valve.demand = NaN;
    valve.commandOpen = false;
    pid?.reset();
}

function dose(valve, pid, link, remaining, dt) {
    if (remaining <= DOSE_TOLERANCE) {
        shut(valve, pid);
        return true;
    }
    const max = link.max_flow_kgs;
    const setpoint = Common.clamp(remaining / DOSE_TAPER / max, 0.05, 1);
    valve.commandOpen = true;
    valve.setDemand(pid.step(setpoint, link.flow_kgs / max, dt));
    return false;
}

function setpointsBlocked(control, tank) {
    if (!(control.batchRatio > 0 && control.batchVolume > 0)) {
        return "Setpoints must be above 0";
    }
    if (control.batchVolume / 1000 > tank.volume * 0.98) {
        return "Volume setpoint is larger than the tank";
    }
    return null;
}

function syrupTargets() {
    const { batchRatio, batchVolume } = plant.sugarbatchcontrol;
    const sugar = batchVolume / 1000 / (batchRatio / Common.Info[Water].Density + 1 / Common.Info[Sugar].Density);
    return { water: sugar * batchRatio, sugar };
}

function lemonadeTargets() {
    const { batchRatio, batchVolume } = plant.lemonadebatchcontrol;
    const mass = plant.BB016.total_mass();
    const sugarFraction = amount(plant.BB016, Sugar) / mass;
    const needed = batchVolume / 1000 / (plant.BB016.total_volume() / mass + batchRatio * sugarFraction / Common.Info[LemonJuice].Density);
    // use the whole tank if it only misses the setpoint by a bit, otherwise a few liters get stranded
    const wholeTank = mass <= needed * 1.01;
    const syrupMass = wholeTank ? mass : needed;
    return { syrup: syrupMass, juice: syrupMass * sugarFraction * batchRatio, ratio: batchRatio, wholeTank };
}

export function sugarRunning() {
    return syrup.phase !== "idle" && !syrup.held;
}

export function lemonadeRunning() {
    return lemonade.phase !== "idle" && !lemonade.held;
}

export function sugarBlocked() {
    if (sugarRunning()) {
        return "Batch is already running";
    }
    if (plant.AA014.isOpen()) {
        return "10LAA10AA014 is currently open";
    }
    if (syrup.held) {
        return null;
    }
    if (plant.AA012.isOpen()) {
        return "10LAA10AA012 is currently open";
    }
    if (!isEmpty(plant.BB016)) {
        return "10LAA10BB016 is not empty";
    }
    const blocked = setpointsBlocked(plant.sugarbatchcontrol, plant.BB016);
    if (blocked) {
        return blocked;
    }
    if (amount(plant.BB017, Sugar) < syrupTargets().sugar) {
        return "Not enough sugar in 10LAA10BB017";
    }
    return null;
}

export function lemonadeBlocked() {
    if (lemonadeRunning()) {
        return "Batch is already running";
    }
    if (plant.AA014.isOpen() && !lemonade.syrupDone) {
        return "10LAA10AA014 is currently open";
    }
    if (lemonade.held) {
        return null;
    }
    if (plant.AA015.isOpen()) {
        return "10LAA10AA015 is currently open";
    }
    if (!isEmpty(plant.BB031)) {
        return "10LAA10BB031 is not empty";
    }
    if (syrup.phase !== "idle") {
        return "Syrup batch is not finished";
    }
    if (isEmpty(plant.BB016) || amount(plant.BB016, Sugar) <= EMPTY) {
        return "No syrup in 10LAA10BB016";
    }
    const blocked = setpointsBlocked(plant.lemonadebatchcontrol, plant.BB031);
    if (blocked) {
        return blocked;
    }
    if (amount(plant.BB013, LemonJuice) < lemonadeTargets().juice) {
        return "Not enough lemon juice in 10LAA10BB013";
    }
    return null;
}

export function verifyBlocked() {
    if (sample.phase === "releasing") {
        return "Batch is already verified";
    }
    if (isEmpty(plant.BB057)) {
        return "10LAA10BB057 is empty";
    }
    if (plant.AA015.isOpen() || transfer.running) {
        return "10LAA10BB057 is still being filled";
    }
    if (plant.AA016.isOpen()) {
        return "10LAA10AA016 is currently open";
    }
    if (plant.BB063.total_volume() + plant.BB057.total_volume() > plant.BB063.volume) {
        return "10LAA10BB063 is full";
    }
    return null;
}

export function sugarStart() {
    if (sugarBlocked()) {
        return;
    }
    if (syrup.held) {
        syrup.held = false;
        return;
    }
    Object.assign(syrup, syrupTargets(), { phase: "dosing" });
    plant.sugarbatchcontrol.batchNumber++;
}

export function sugarStop() {
    syrup.held = syrup.phase !== "idle";
}

export function lemonadeStart() {
    if (lemonadeBlocked()) {
        return;
    }
    if (lemonade.held) {
        lemonade.held = false;
        return;
    }
    Object.assign(lemonade, lemonadeTargets(), { phase: "dosing", syrupDone: false });
    plant.lemonadebatchcontrol.batchNumber++;
}

export function lemonadeStop() {
    lemonade.held = lemonade.phase !== "idle";
}

export function getBrix(tank) {
    const mass = tank.total_mass();
    return mass <= EMPTY ? 0 : (amount(tank, Sugar) + amount(tank, LemonJuice) * JUICE_BRIX) / mass * 100;
}

export function getAcid(tank) {
    const mass = tank.total_mass();
    return mass <= EMPTY ? 0 : amount(tank, LemonJuice) * JUICE_ACID / mass * 100;
}

export function getRatio(tank, stuff) {
    const sugar = amount(tank, Sugar);
    return sugar <= EMPTY ? "0:0" : (amount(tank, stuff) / sugar).toFixed(2) + ":1";
}

export function verify() {
    if (verifyBlocked()) {
        return;
    }
    const brix = getBrix(plant.BB057);
    const acid = getAcid(plant.BB057);
    const good = brix >= BRIX_LIMITS[0] && brix <= BRIX_LIMITS[1] && acid >= ACID_LIMITS[0] && acid <= ACID_LIMITS[1];
    sample.phase = good ? "releasing" : "rejected";
}

export function lockReason(tag) {
    if (tag === "AA017") {
        if (sample.phase === "rejected") {
            return "Batch rejected, drain 10LAA10BB057";
        }
        if (sample.phase === "idle" && !isEmpty(plant.BB057)) {
            return "Batch is not verified";
        }
    }
    if (tag === "AA015" && transfer.finished && !transfer.running) {
        return "10LAA10BB057 is not empty";
    }
    return null;
}

function stepSyrup(dt) {
    if (syrup.phase !== "idle" && plant.AA014.isOpen()) {
        syrup.held = true;
    }
    if (syrup.held && isEmpty(plant.BB016)) {
        syrup.held = false;
        syrup.phase = "idle";
    }

    const running = sugarRunning();
    let sugarDone = true;

    if (running && syrup.phase === "dosing") {
        const waterDone = dose(plant.AA008, waterPID, plant.AP016, syrup.water - amount(plant.BB016, Water), dt);
        sugarDone = dose(plant.AA018, sugarPID, plant.SugarLink, syrup.sugar - amount(plant.BB016, Sugar), dt);
        if (waterDone && sugarDone && !plant.AA008.isOpen() && !plant.AA018.isOpen()) {
            syrup.phase = "mixing";
        }
    } else {
        shut(plant.AA008, waterPID);
        shut(plant.AA018, sugarPID);
    }

    // the blower keeps running until the rotary valve has stopped so the line is clear
    plant.AN019Breaker.closed = !sugarDone || plant.AA018.isOpen();
    plant.AM018Breaker.closed = running;

    if (running && syrup.phase === "mixing" && plant.AM018.getUniformity() >= MIXED) {
        syrup.phase = "idle";
    }
}

function stepLemonade(dt) {
    if (lemonade.phase === "dosing" && !lemonade.syrupDone && plant.AA014.isOpen()) {
        lemonade.held = true;
    }
    if (lemonade.held && lemonade.phase === "dosing" && isEmpty(plant.BB031)) {
        lemonade.held = false;
        lemonade.phase = "idle";
    }

    const running = lemonadeRunning();

    if (running && lemonade.phase === "dosing") {
        const syrupIn = plant.BB031.total_mass() - amount(plant.BB031, LemonJuice);
        if (lemonade.syrupDone || isEmpty(plant.BB016)) {
            lemonade.syrupDone = true;
            shut(plant.AA012, syrupPID);
        } else if (lemonade.wholeTank) {
            open(plant.AA012);
        } else {
            lemonade.syrupDone = dose(plant.AA012, syrupPID, plant.AP032, lemonade.syrup - syrupIn, dt);
        }

        if (lemonade.syrupDone && !plant.AA012.isOpen()) {
            lemonade.juice = amount(plant.BB031, Sugar) * lemonade.ratio;
        }
        const juiceDone = dose(plant.AA010, juicePID, plant.AP036, lemonade.juice - amount(plant.BB031, LemonJuice), dt);
        if (lemonade.syrupDone && !plant.AA012.isOpen() && (juiceDone || isEmpty(plant.BB013))) {
            shut(plant.AA010, juicePID);
            if (!plant.AA010.isOpen()) {
                lemonade.phase = "mixing";
            }
        }
    } else {
        shut(plant.AA012, syrupPID);
        shut(plant.AA010, juicePID);
    }

    plant.AM033Breaker.closed = running;

    if (running && lemonade.phase === "mixing" && plant.AM033.getUniformity() >= MIXED) {
        lemonade.phase = "idle";
        transfer.finished = true;
    }
}

function stepTransfer() {
    if (isEmpty(plant.BB031)) {
        transfer.finished = false;
        transfer.running = false;
    }
    if (transfer.finished && isEmpty(plant.BB057) && !plant.AA017.isOpen() && !plant.AA016.isOpen()) {
        transfer.running = true;
    }
    if (transfer.running) {
        open(plant.AA015);
    } else {
        shut(plant.AA015);
    }
}

function stepSample() {
    if (isEmpty(plant.BB057)) {
        sample.phase = "idle";
    }
    if (sample.phase === "releasing") {
        open(plant.AA017);
    } else {
        shut(plant.AA017);
    }
}

export function batchstep(dt) {
    stepSyrup(dt);
    stepLemonade(dt);
    stepTransfer();
    stepSample();
}
