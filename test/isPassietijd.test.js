import { test } from 'node:test';
import assert from 'node:assert';
import { isPassietijd, isW00tcamp, isoWeek } from '../passietijd.js';

// Local midnight can be the previous day in Amsterdam (e.g. in New Zealand); local midday is the same day almost everywhere.
const midday = (day) => new Date(day + 'T12:00');

// All passietijd days per year, from the first listed day until the end of the year.
const passietijdDays = {
    2026: [
        '2026-01-23', '2026-02-06', '2026-02-20', '2026-03-06',
        '2026-03-16', // Mon, moved from Fri 20 Mar
        '2026-04-03', '2026-04-17', '2026-05-01', '2026-05-15', '2026-05-29',
        '2026-06-12', '2026-06-26', '2026-07-10', '2026-07-24', '2026-08-07',
        '2026-08-21', '2026-09-04', '2026-09-18', '2026-10-02', '2026-10-16',
        '2026-10-30', '2026-11-13', '2026-11-27', '2026-12-11',
    ],
    2027: [
        '2027-01-08', '2027-01-22', '2027-02-05', '2027-02-19', '2027-03-05',
        '2027-03-19', '2027-04-02', '2027-04-16', '2027-04-30', '2027-05-14',
        '2027-05-28', '2027-06-11', '2027-07-09', '2027-07-23', '2027-08-06',
        '2027-08-20', '2027-09-03', '2027-09-17', '2027-10-01', '2027-10-15',
        '2027-10-29', '2027-11-12', '2027-11-26', '2027-12-10', '2027-12-24',
    ],
};

for (const [year, expected] of Object.entries(passietijdDays)) {
    test(year + ' has exactly the listed passietijd days', () => {
        const actual = [];
        for (let d = midday(expected[0]); d.getFullYear() === Number(year); d.setDate(d.getDate() + 1)) {
            const middayInAmsterdam = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 11)); // before w00tcamp starts at 13:00
            if (isPassietijd(middayInAmsterdam)) actual.push(middayInAmsterdam.toISOString().slice(0, 10));
        }
        assert.deepStrictEqual(actual, expected);
    });
}

const notPassietijdDays = [
    ['2026-01-16', 'Fri, week before first passietijd'],
    ['2026-01-21', 'Wed, non-Friday in a passietijd week'],
    ['2026-03-20', 'Fri, moved to Mon 16 Mar'],
    ['2026-12-25', 'Fri, Christmas Day (cancelled)'],
    ['2027-01-01', 'Fri, ISO week 53 of 2026'],
    ['2027-06-25', 'Fri, cancelled'],
    ['2027-12-31', 'Fri, ISO week 52'],
];

for (const [day, reason] of notPassietijdDays) {
    test(day + ' is NOT passietijd (' + reason + ')', () => {
        assert.strictEqual(isPassietijd(midday(day)), false);
    });
}

const w00tcampCases = [
    // w00tcamp 2026: Thu 12 Nov 13:00 until Fri 13 Nov 20:30 (Amsterdam time)
    ['2026-11-12T11:59:00Z', false], // 12:59 Amsterdam
    ['2026-11-12T12:00:00Z', true],  // 13:00 Amsterdam
    ['2026-11-13T00:00:00Z', true],
    ['2026-11-13T19:29:00Z', true],  // 20:29 Amsterdam
    ['2026-11-13T19:30:00Z', false], // 20:30 Amsterdam
    // w00tcamp 2027: Thu 11 Nov 13:00 until Fri 12 Nov 20:30
    ['2027-11-11T11:59:00Z', false],
    ['2027-11-11T12:00:00Z', true],
    ['2027-11-12T19:29:00Z', true],
    ['2027-11-12T19:30:00Z', false],
];

for (const [iso, expected] of w00tcampCases) {
    test(iso + ' w00tcamp is ' + expected, () => {
        assert.strictEqual(isW00tcamp(new Date(iso)), expected);
    });
}

test('w00tcamp counts as passietijd on a non-passietijd Thursday', () => {
    assert.strictEqual(isPassietijd(new Date('2026-11-12T15:00:00Z')), true);
    assert.strictEqual(isPassietijd(new Date('2027-11-11T15:00:00Z')), true);
});

test('passietijd is checked in Amsterdam time', () => {
    assert.strictEqual(isPassietijd(new Date('2027-01-07T23:30:00Z')), true);  // Fri 00:30 Amsterdam
    assert.strictEqual(isPassietijd(new Date('2027-01-08T23:30:00Z')), false); // Sat 00:30 Amsterdam
});

const isoWeekCases = [
    ['2026-01-23', { year: 2026, week: 4 }],
    ['2026-12-25', { year: 2026, week: 52 }],
    ['2027-01-01', { year: 2026, week: 53 }],
    ['2027-01-03', { year: 2026, week: 53 }],
    ['2027-01-04', { year: 2027, week: 1 }],
    ['2027-01-08', { year: 2027, week: 1 }],
    ['2027-12-31', { year: 2027, week: 52 }],
    ['2029-12-31', { year: 2030, week: 1 }],
];

for (const [day, expected] of isoWeekCases) {
    test(day + ' is ISO week ' + expected.year + '-W' + expected.week, () => {
        assert.deepStrictEqual(isoWeek(midday(day)), expected);
    });
}
