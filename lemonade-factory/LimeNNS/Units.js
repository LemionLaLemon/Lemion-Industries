export class Units {
    static KtoC(K) {
        return K - 273.15
    }

    static CtoK(C) {
        return C + 273.15
    }

    static PatoPsi(Pa) {
        return Pa / 6895
    }

    static PsitoPa(Psi) {
        return Psi * 6895
    }

    static PatokPa(Pa) {
        return Pa / 1000
    }

    static kPatoPa(kPa) {
        return kPa * 1000
    }
}