import { Link } from "./LimeNNS/Base/Link.js";
import { Breaker } from "./LimeNNS/Electrical/Breaker.js";
import { Bus } from "./LimeNNS/Electrical/Bus.js";
import { GenericContainer } from "./LimeNNS/Equipment/GenericContainer.js";
import { MotorOperatedValve } from "./LimeNNS/Equipment/MotorOperatedValve.js";
import { Pump } from "./LimeNNS/Equipment/Pump.js";
import { Lake } from "./LimeNNS/Equipment/Lake.js"
import { Filter } from "./LimeNNS/Equipment/Filter.js";
import { Blender } from "./LimeNNS/Equipment/Blender.js";
import { Blower } from "./LimeNNS/Equipment/Blower.js";
import { RotaryValve } from "./LimeNNS/Equipment/RotaryValve.js";
import { Common } from "./LimeNNS/Common.js";
import { Units } from "./LimeNNS/Units.js";
import { step } from "./HMI.js";
import { batchstep } from "./BatchControl.js";

export let tostep = [];

export let sugarbatchcontrol = {
    batchNumber: 0,
    batchRatio: 6.4,
    batchVolume: 850
}

export let lemonadebatchcontrol = {
    batchNumber: 0,
    batchRatio: 1.33,
    batchVolume: 1000
}

export let BusA = new Bus(440, 50, true);

export let BB001 = new Lake(); // Water Tank

export let AT003 = new Filter(5, Units.CtoK(25), 0.5, 10000, 500); // Water Filter

export let BB006 = new GenericContainer(0, Units.CtoK(25), 1); // Effluent Tank
export let BB002 = new GenericContainer(0, Units.CtoK(25), 2); // Filtered Water Tank
export let BB016 = new GenericContainer(5, Units.CtoK(25), 1.25); // Syrup Tank
export let BB031 = new GenericContainer(5, Units.CtoK(25), 1.25); // Blending Tank
export let BB013 = new GenericContainer(0, Units.CtoK(25), 2, {[Common.Materials.LemonJuice]: 1920}); // Lemon Juice Tank
export let BB017 = new GenericContainer(10, Units.CtoK(25), 2, {[Common.Materials.Sugar]: 2400}); // Sugar Silo
export let BB057 = new GenericContainer(5, Units.CtoK(25), 1.25); // Sampling Tank
export let BB063 = new GenericContainer(5, Units.CtoK(25), 10); // Lemonade Storage Tank

export let AP004Breaker = new Breaker(BusA, null, false); 
export let AP004 = new Pump(BB001, AT003, 40, AP004Breaker, 15, 0.02); // Raw Water Source Pump
export let AA005Breaker = new Breaker(BusA, null, true);
export let AA005 = new MotorOperatedValve(AA005Breaker, 3, true); // Filter Raw Water Intake Isolation Valve
AP004.coefficient = 13;
AP004.ratedKw = 12;
AP004.gates.push(AA005);
tostep.push(AP004);
tostep.push(AA005);

export let AP008Breaker = new Breaker(BusA, null, false);
export let AP008 = new Pump(BB001, AT003, 30, AP008Breaker, 15, 0.01); // Service Water Filter Flush Pump
export let AA009Breaker = new Breaker(BusA, null, true);
export let AA009 = new MotorOperatedValve(AA009Breaker, 3, true); // Filter Service Water Intake Isolation Valve
AP008.coefficient = 10;
AP008.ratedKw = 8;
AP008.gates.push(AA009);
tostep.push(AP008);
tostep.push(AA009);

export let AA011Breaker = new Breaker(BusA, null, true);
export let AA011 = new MotorOperatedValve(AA011Breaker, 3, true); // Filter Drain Isolation Valve
export let DrainLink = new Link(AT003, BB001, 30);
DrainLink.coefficient = 14;
DrainLink.gates.push(AA011);
tostep.push(DrainLink);
tostep.push(AA011);

export let AA007Breaker = new Breaker(BusA, null, true);
export let AA007 = new MotorOperatedValve(AA007Breaker, 3, true); // Filtered Water Isolation Valve
export let FilteredLink = new Link(AT003, BB002, 40);
FilteredLink.coefficient = 18;
FilteredLink.gates.push(AA007);
tostep.push(FilteredLink);
tostep.push(AA007);

AT003.connect(FilteredLink, AP008, DrainLink);
tostep.push(AT003);

export let AP016Breaker = new Breaker(BusA, null, false);
export let AP016 = new Pump(BB002, BB016, 20, AP016Breaker, 15); // Filtered Water Feed Pump
AP016.coefficient = 7;
AP016.ratedKw = 6;
export let AA008Breaker = new Breaker(BusA, null, true);
export let AA008 = new MotorOperatedValve(AA008Breaker, 3, true); // Syrup Tank Filtered Water Intake Isolation Valve
AP016.gates.push(AA008);
tostep.push(AP016);
tostep.push(AA008);

export let AA018Breaker = new Breaker(BusA, null, true);
export let AA018 = new RotaryValve(AA018Breaker, 2, true, 25, 1); // Sugar Silo Rotary Valve
export let AN019Breaker = new Breaker(BusA, null, false);
export let AN019 = new Blower(AN019Breaker, 300, 2900, 11); // Sugar Conveying Blower
export let SugarLink = new Link(BB017, BB016, 4);
SugarLink.coefficient = 2;
SugarLink.gates.push(AA018);
SugarLink.gates.push(AN019);
tostep.push(SugarLink);
tostep.push(AA018);
tostep.push(AN019);

export let AM018Breaker = new Breaker(BusA, null, false);
export let AM018 = new Blender(BB016, AM018Breaker, 5, 60, 2); // Syrup Tank Mixer
tostep.push(AM018);

export let AP049Breaker = new Breaker(BusA, null, false);
export let AP049 = new Pump(BB016, BB001, 30, AP049Breaker, 10); // Syrup Tank Drain Pump
AP049.coefficient = 10;
AP049.ratedKw = 8;
export let AA014Breaker = new Breaker(BusA, null, true);
export let AA014 = new MotorOperatedValve(AA014Breaker, 3, true); // Syrup Tank Drain Isolation Valve
AP049.gates.push(AA014);
tostep.push(AP049);
tostep.push(AA014);

export let AP032Breaker = new Breaker(BusA, null, false);
export let AP032 = new Pump(BB016, BB031, 25, AP032Breaker, 10); // Syrup Feed Pump
AP032.coefficient = 8;
AP032.ratedKw = 5;
export let AA012Breaker = new Breaker(BusA, null, true);
export let AA012 = new MotorOperatedValve(AA012Breaker, 3, true); // Blending Tank Syrup Intake Isolation Valve
AP032.gates.push(AA012);
tostep.push(AP032);
tostep.push(AA012);

export let AP036Breaker = new Breaker(BusA, null, false);
export let AP036 = new Pump(BB013, BB031, 5, AP036Breaker, 15); // Lemon Juice Feed Pump
AP036.coefficient = 2;
AP036.ratedKw = 1.5;
export let AA010Breaker = new Breaker(BusA, null, true);
export let AA010 = new MotorOperatedValve(AA010Breaker, 3, true); // Blending Tank Lemon Juice Intake Isolation Valve
AP036.gates.push(AA010);
tostep.push(AP036);
tostep.push(AA010);

export let AP043Breaker = new Breaker(BusA, null, false);
export let AP043 = new Pump(BB013, BB001, 30, AP043Breaker, 10); // Lemon Juice Tank Drain Pump
AP043.coefficient = 10;
AP043.ratedKw = 8;
export let AA013Breaker = new Breaker(BusA, null, true);
export let AA013 = new MotorOperatedValve(AA013Breaker, 3, true); // Lemon Juice Tank Drain Isolation Valve
AP043.gates.push(AA013);
tostep.push(AP043);
tostep.push(AA013);

export let AM033Breaker = new Breaker(BusA, null, false);
export let AM033 = new Blender(BB031, AM033Breaker, 5, 60, 2); // Blending Tank Blender
tostep.push(AM033);

export let AP055Breaker = new Breaker(BusA, null, false);
export let AP055 = new Pump(BB031, BB057, 30, AP055Breaker, 10); // Sampling Tank Feed Pump
AP055.coefficient = 10;
AP055.ratedKw = 8;
export let AA015Breaker = new Breaker(BusA, null, true);
export let AA015 = new MotorOperatedValve(AA015Breaker, 3, true); // Blending Tank Outlet Isolation Valve
AP055.gates.push(AA015);
tostep.push(AP055);
tostep.push(AA015);

export let AP065Breaker = new Breaker(BusA, null, false);
export let AP065 = new Pump(BB057, BB001, 30, AP065Breaker, 10); // Sampling Tank Drain Pump
AP065.coefficient = 10;
AP065.ratedKw = 8;
export let AA016Breaker = new Breaker(BusA, null, true);
export let AA016 = new MotorOperatedValve(AA016Breaker, 3, true); // Sampling Tank Drain Isolation Valve
AP065.gates.push(AA016);
tostep.push(AP065);
tostep.push(AA016);

export let AP064Breaker = new Breaker(BusA, null, false);
export let AP064 = new Pump(BB057, BB063, 30, AP064Breaker, 10); // Lemonade Storage Feed Pump
AP064.coefficient = 10;
AP064.ratedKw = 8;
export let AA017Breaker = new Breaker(BusA, null, true);
export let AA017 = new MotorOperatedValve(AA017Breaker, 3, true); // Sampling Tank Outlet Isolation Valve
AP064.gates.push(AA017);
tostep.push(AP064);
tostep.push(AA017);

export let TankA = new GenericContainer(-10, Units.CtoK(25), 0.1);
tostep.push(new Link(BB001, TankA, 1));

function interlocks(){
    if (AA007.isOpen()){
        AA009.commandOpen = false;
    }
    if (AA009.isOpen()){
        AA007.commandOpen = false;
    }
}

const dt = 1 / 10;
export let lastTime = performance.now();
export let accum = 0;

function mainLoop(currentTime) {
    const frameTime = Math.min((currentTime - lastTime) / 1000, 0.25);
    lastTime = currentTime;
    accum += frameTime;

    while (accum >= dt) {
        physicstostep(dt);
        accum -= dt;
    }

    requestAnimationFrame(mainLoop);
}

function physicstostep(dt) {
    BusA.step(dt);
    interlocks();
    batchstep(dt);
    for (const link of tostep) {
        link.step(dt);
    }
    step(dt);
    console.log(AT003.bar);
}

requestAnimationFrame(mainLoop);