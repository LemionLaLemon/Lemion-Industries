import { Link } from "./LimeNNS/Base/Link.js";
import { Breaker } from "./LimeNNS/Electrical/Breaker.js";
import { Bus } from "./LimeNNS/Electrical/Bus.js";
import { GenericContainer } from "./LimeNNS/Equipment/GenericContainer.js";
import { MotorOperatedValve } from "./LimeNNS/Equipment/MotorOperatedValve.js";
import { Pump } from "./LimeNNS/Equipment/Pump.js";
import { Lake } from "./LimeNNS/Equipment/Lake.js"
import { Common } from "./LimeNNS/Common.js";
import { Units } from "./LimeNNS/Units.js";

let BusA = new Bus(440, 50, true);

let BB001 = new Lake(); // Water Tank
let AT003 = new GenericContainer(0, Units.CtoK(25), 100); // Temporary Filter
let AP004 = new Pump(BB001, AT003, 10, )