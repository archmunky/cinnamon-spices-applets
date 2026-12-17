// Principal moon phase times (new, first quarter, full, last quarter).
// Based on Jean Meeus, "Astronomical Algorithms" 2nd ed., chapter 49.
// Accurate to roughly a minute for current dates.

const PHASE_NEW = 'newMoon';
const PHASE_FIRST_QUARTER = 'firstQuarter';
const PHASE_FULL = 'fullMoon';
const PHASE_LAST_QUARTER = 'lastQuarter';

const PHASE_TYPES = [PHASE_NEW, PHASE_FIRST_QUARTER, PHASE_FULL, PHASE_LAST_QUARTER];

// Approximate difference between Terrestrial Time and Universal Time (seconds)
const DELTA_T_SECONDS = 69;

const rad = Math.PI / 180;
const sin = (deg) => Math.sin(deg * rad);
const cos = (deg) => Math.cos(deg * rad);

function _julianDateToDate(jd) {
    return new Date((jd - 2440587.5) * 86400000);
}

function _dateToYearFraction(date) {
    const start = Date.UTC(date.getUTCFullYear(), 0, 1);
    const end = Date.UTC(date.getUTCFullYear() + 1, 0, 1);
    return date.getUTCFullYear() + (date.valueOf() - start) / (end - start);
}

// k: integer for new moon, +0.25 first quarter, +0.5 full, +0.75 last quarter
function _phaseJde(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;

    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const M = 2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3;
    const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
    const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
    const O = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;

    const fraction = Math.round((k - Math.floor(k)) * 4) % 4;
    let c = 0;

    if (fraction === 0 || fraction === 2) {
        const isNew = fraction === 0;
        c += (isNew ? -0.40720 : -0.40614) * sin(Mp);
        c += (isNew ? 0.17241 : 0.17302) * E * sin(M);
        c += (isNew ? 0.01608 : 0.01614) * sin(2 * Mp);
        c += (isNew ? 0.01039 : 0.01043) * sin(2 * F);
        c += (isNew ? 0.00739 : 0.00734) * E * sin(Mp - M);
        c += (isNew ? -0.00514 : -0.00515) * E * sin(Mp + M);
        c += (isNew ? 0.00208 : 0.00209) * E * E * sin(2 * M);
        c += -0.00111 * sin(Mp - 2 * F);
        c += -0.00057 * sin(Mp + 2 * F);
        c += 0.00056 * E * sin(2 * Mp + M);
        c += -0.00042 * sin(3 * Mp);
        c += 0.00042 * E * sin(M + 2 * F);
        c += 0.00038 * E * sin(M - 2 * F);
        c += -0.00024 * E * sin(2 * Mp - M);
        c += -0.00017 * sin(O);
        c += -0.00007 * sin(Mp + 2 * M);
        c += 0.00004 * sin(2 * Mp - 2 * F);
        c += 0.00004 * sin(3 * M);
        c += 0.00003 * sin(Mp + M - 2 * F);
        c += 0.00003 * sin(2 * Mp + 2 * F);
        c += -0.00003 * sin(Mp + M + 2 * F);
        c += 0.00003 * sin(Mp - M + 2 * F);
        c += -0.00002 * sin(Mp - M - 2 * F);
        c += -0.00002 * sin(3 * Mp + M);
        c += 0.00002 * sin(4 * Mp);
    } else {
        c += -0.62801 * sin(Mp);
        c += 0.17172 * E * sin(M);
        c += -0.01183 * E * sin(Mp + M);
        c += 0.00862 * sin(2 * Mp);
        c += 0.00804 * sin(2 * F);
        c += 0.00454 * E * sin(Mp - M);
        c += 0.00204 * E * E * sin(2 * M);
        c += -0.00180 * sin(Mp - 2 * F);
        c += -0.00070 * sin(Mp + 2 * F);
        c += -0.00040 * sin(3 * Mp);
        c += -0.00034 * E * sin(2 * Mp - M);
        c += 0.00032 * E * sin(M + 2 * F);
        c += 0.00032 * E * sin(M - 2 * F);
        c += -0.00028 * E * E * sin(Mp + 2 * M);
        c += 0.00027 * E * sin(2 * Mp + M);
        c += -0.00017 * sin(O);
        c += -0.00005 * sin(Mp - M - 2 * F);
        c += 0.00004 * sin(2 * Mp + 2 * F);
        c += -0.00004 * sin(Mp + M + 2 * F);
        c += 0.00004 * sin(Mp - 2 * M);
        c += 0.00003 * sin(Mp + M - 2 * F);
        c += 0.00003 * sin(3 * M);
        c += 0.00002 * sin(2 * Mp - 2 * F);
        c += 0.00002 * sin(Mp - M + 2 * F);
        c += -0.00002 * sin(3 * Mp + M);

        const W = 0.00306
            - 0.00038 * E * cos(M)
            + 0.00026 * cos(Mp)
            - 0.00002 * cos(Mp - M)
            + 0.00002 * cos(Mp + M)
            + 0.00002 * cos(2 * F);
        c += fraction === 1 ? W : -W;
    }

    // additional corrections for all phases
    const A = [
        [0.000325, 299.77 + 0.107408 * k - 0.009173 * T2],
        [0.000165, 251.88 + 0.016321 * k],
        [0.000164, 251.83 + 26.651886 * k],
        [0.000126, 349.42 + 36.412478 * k],
        [0.000110, 84.66 + 18.206239 * k],
        [0.000062, 141.74 + 53.303771 * k],
        [0.000060, 207.14 + 2.453732 * k],
        [0.000056, 154.84 + 7.306860 * k],
        [0.000047, 34.52 + 27.261239 * k],
        [0.000042, 207.19 + 0.121824 * k],
        [0.000040, 291.34 + 1.844379 * k],
        [0.000037, 161.72 + 24.198154 * k],
        [0.000035, 239.56 + 25.513099 * k],
        [0.000023, 331.55 + 3.592518 * k]
    ];
    A.forEach(([coef, angle]) => { c += coef * sin(angle); });

    return jde + c;
}

/**
 * Returns the next `count` principal moon phases after `fromDate`, sorted ascending.
 * @param {number} count number of phases to return
 * @param {Date} fromDate start date (default now)
 * @returns {{ type: string, date: Date }[]}
 */
function getNextPhases(count, fromDate = new Date()) {
    const results = [];
    // start one lunation before the estimated position to be safe
    let k = Math.floor((_dateToYearFraction(fromDate) - 2000) * 12.3685) - 1;

    while (results.length < count) {
        for (let q = 0; q < 4 && results.length < count; q++) {
            const kq = k + q / 4;
            const jdUt = _phaseJde(kq) - DELTA_T_SECONDS / 86400;
            const date = _julianDateToDate(jdUt);
            if (date > fromDate) {
                results.push({ type: PHASE_TYPES[q], date });
            }
        }
        k++;
    }

    return results;
}
