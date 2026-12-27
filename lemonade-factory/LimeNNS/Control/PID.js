import { Common } from "../Common.js";

export class PID {
    integral = 0;
    previousMeasured = null;

    constructor(Kp, Ki, Kd, Min = 0, Max = 1) {
        this.kp = Kp;
        this.ki = Ki;
        this.kd = Kd;
        this.min = Min;
        this.max = Max;
    }

    reset() {
        this.integral = 0;
        this.previousMeasured = null;
    }

    step(setpoint, measured, dt) {
        const error = setpoint - measured;
        const rate = this.previousMeasured === null ? 0 : (measured - this.previousMeasured) / dt;
        this.previousMeasured = measured;
        this.integral = Common.clamp(this.integral + this.ki * error * dt, this.min, this.max);
        return Common.clamp(this.kp * error + this.integral - this.kd * rate, this.min, this.max);
    }
}
