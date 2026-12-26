const Materials = {
    Banana: "Banana",
    Pulp: "Pulp",
    Water: "Water",
    Air: "Air",
    H2O: "H2O",
    D2: "D2",
    D2O: "D2O",
    K40: "K40",
    O: "O",
    O2: "O2",
    N2: "N2",
    Ar: "Ar",
    Sugar: "Sugar",
    LemonJuice: "LemonJuice"
};

const States = {
    Solid: 1,
    Liquid: 2,
    Gas: 4,
    Plasma: 8
};

export class Common {
    static Materials = Materials;
    static States = States;

    static Info = {
        [Materials.Banana]: {
            Density: 950,
            SpecificHeat: 3350,
            State: States.Solid,
            Composition: {
                [Materials.Pulp]: 0.25,
                [Materials.Water]: 0.749,
                [Materials.K40]: 0.001
            }
        },
        [Materials.Pulp]: {
            Density: 1500,
            SpecificHeat: 1550,
            State: States.Solid | States.Liquid,
        },
        [Materials.Water]: {
            Density: 998.2,
            SpecificHeat: 4184,
            State: States.Liquid | States.Solid | States.Gas,
            Composition: {
                [Materials.H2O]: 0.999827,
                [Materials.D2O]: 0.000173
            }
        },
        [Materials.D2O]: {
            Density: 1105.6,
            SpecificHeat: 4219,
            State: States.Liquid | States.Solid | States.Gas,
            Composition: {
                [Materials.D2]: 0.2011,
                [Materials.O]: 0.7989
            }
        },
        // This comment was "i can't be bothered to fill these in by hand anymore"
        // and this was when I realized I could just have claude fill the rest
        [Materials.D2]:  { Density: 0.167, SpecificHeat: 7240.0, State: States.Gas | States.Liquid | States.Solid },
        [Materials.K40]: { Density: 862.0, SpecificHeat: 757.0, State: States.Solid | States.Liquid },
        [Materials.O]:   { Density: 1.31, SpecificHeat: 920.0, State: States.Gas | States.Liquid | States.Solid },
        [Materials.H2O]: { Density: 998.2, SpecificHeat: 4184.0, State: States.Liquid | States.Solid | States.Gas },
        [Materials.Air]: {
            Density: 1.184,
            SpecificHeat: 1005.0,
            State: States.Gas,
            Composition: {
                [Materials.N2]: 0.7556,
                [Materials.O2]: 0.2315,
                [Materials.Ar]: 0.0129,
            },
        },
        [Materials.N2]: {
            Density: 1.145,
            SpecificHeat: 1040.0,
            State: States.Gas,
        },
        [Materials.O2]: {
            Density: 1.308,
            SpecificHeat: 918.0,
            State: States.Gas,
        },
        [Materials.Ar]: {
            Density: 1.633,
            SpecificHeat: 520.0,
            State: States.Gas,
        },
        [Materials.Sugar]: {
            Density: 1590,
            SpecificHeat: 1240,
            State: States.Solid | States.Liquid,
        },
        [Materials.LemonJuice]: {
            Density: 1030,
            SpecificHeat: 3900,
            State: States.Liquid | States.Solid,
        },
    };

    static R = 8.314462;

    static MolarMass = {
        [Materials.D2]: 0.004028,
        [Materials.O]: 0.031998,
        [Materials.Air]: 0.02897,
        [Materials.N2]: 0.028014,
        [Materials.O2]: 0.031998,
        [Materials.Ar]: 0.039948,
        [Materials.H2O]: 0.018015
    };

    static PowerFactor = 0.85;

    static Tsat(pressurePa) {
        const p = Common.clamp(pressurePa, 611.657, 22.064e6) / 1.0e6;
        const b = Math.pow(p, 0.25);
        const E = b * b - 17.073846940092 * b + 14.91510861353
        const F = 1167.0521452767 * b * b + 12020.82470247 * b - 4823.2657361591;
        const G = -724213.16703206 * b * b - 3232555.0322333 * b + 405113.40542057;
        const D = 2.0 * G / (-F - Math.sqrt(F * F - 4.0 * E * G));
        const k = 650.17534844798 + D;
        return (k - Math.sqrt(k * k - 4.0 * (-0.23855557567849 + 650.17534844798 * D))) / 2.0;
    }

    static Psat(temperatureK) {
        const tMin = Common.Tsat(611.657);
        const tMax = Common.Tsat(22.064e6);
        const t = Common.clamp(temperatureK, tMin, tMax);
        let lo = 611.657;
        let hi = 22.064e6;
        for (let i = 0; i < 64; i++) {
            const mid = Math.sqrt(lo * hi);
            if (Common.Tsat(mid) < t) {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        if (t <= tMin) {
            return 611.657;
        }
        if (t >= tMax) {
            return 22.064e6;
        }
        return Math.sqrt(lo * hi);
    }

    static fposmod(x, y) {
        return ((x % y) + y) % y;
    }

    static clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }

    static moveToward(from, to, delta) {
        if (Math.abs(to - from) <= delta) {
            return to;
        }
        return from + Math.sign(to - from) * delta;
    }

    static lerp(start, end, t) {
        return start + (end - start) * t;
    }
}