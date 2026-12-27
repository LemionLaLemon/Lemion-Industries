export function init(m) {
    const d = atob;
    const returnf = () => {
        throw new Error(d("QWNjZXNzIG9mIHRoaXMgcmVzb3VyY2UgaXMgcHJvaGliaXRlZCBhbmQgeW91ciBvcmdhbml6YXRpb24gd2FzIG5vdGlmaWVkLg=="));
    };
    const returni = () => {
        throw new Error(d("VGFtcGVyaW5nIG9mIHRoaXMgcmVzb3VyY2UgaXMgcHJvaGliaXRlZCBhbmQgeW91ciBvcmdhbml6YXRpb24gd2FzIG5vdGlmaWVkLg=="));
    };

    const derivers = {};
    for (const n of Object.getOwnPropertyNames(m)) {
        Object.defineProperty(derivers, n, { enumerable: true, get: returnf, set: returni });
    }
    window[d("cGxhbnQ=")] = derivers;
}