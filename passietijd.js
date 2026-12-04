// Passietijd is on Fridays in odd ISO weeks, except in these ISO week-numbering
// years, where it is on Fridays in even weeks.
const EVEN_WEEK_YEARS = new Set([2026]);

// Days that deviate from the regular schedule (YYYY-MM-DD): true adds a
// passietijd day, false cancels one.
// This repo is public, so leave out the reason when it is not public knowledge.
const OVERRIDES = {
    '2026-03-16': true,  // Moved from Fri 20 Mar
    '2026-03-20': false,
    '2026-12-25': false, // Christmas Day
    '2027-06-25': false,
};

// w00tcamp is the yearly Q42 hackathon and counts as passietijd.
// Bounds are Amsterdam wall-clock time, matching how isPassietijd compares.
// Add a new entry each year.
const W00TCAMPS = [
    ['2026-11-12T13:00', '2026-11-13T20:30'],
    ['2027-11-11T13:00', '2027-11-12T20:30'],
].map(([start, end]) => ({ start: new Date(start), end: new Date(end) }));

function toAmsterdamTime(now) {
    return new Date(now.toLocaleString("en-US", { timeZone: "Europe/Amsterdam" }));
}

/**
 * Determines whether it is currently w00tcamp.
 *
 * @param {Date} now - The current date/time to check.
 * @returns {boolean} True if w00tcamp is in progress.
 */
export function isW00tcamp(now) {
    const timeInAmsterdam = toAmsterdamTime(now);
    return W00TCAMPS.some(({ start, end }) => timeInAmsterdam >= start && timeInAmsterdam < end);
}

/**
 * Returns the ISO 8601 week-numbering year and week of the given local date.
 *
 * @param {Date} date
 * @returns {{ year: number, week: number }}
 */
export function isoWeek(date) {
    const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const dayOfWeek = (thursday.getDay() + 6) % 7; // Monday = 0
    thursday.setDate(thursday.getDate() - dayOfWeek + 3);
    const year = thursday.getFullYear();
    const dayOfYear = Math.round((thursday - new Date(year, 0, 1)) / 86400000);
    return { year, week: Math.floor(dayOfYear / 7) + 1 };
}

function isRegularPassietijd(date) {
    if (date.getDay() !== 5) return false;
    const { year, week } = isoWeek(date);
    return week % 2 === (EVEN_WEEK_YEARS.has(year) ? 0 : 1);
}

/**
 * Determines whether it is currently passietijd.
 *
 * Passietijd is on Fridays in odd ISO weeks (even weeks in 2026), adjusted by
 * the overrides above. w00tcamp also counts as passietijd.
 *
 * The check is evaluated in the Europe/Amsterdam timezone
 * because that's where all Q42 offices are located.
 *
 * @param {Date} now - The current date/time to check.
 * @returns {boolean} True if it is passietijd.
 */
export function isPassietijd(now) {
    if (isW00tcamp(now)) return true;

    // Swedish formats dates as YYYY-MM-DD.
    const today = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
    return OVERRIDES[today] ?? isRegularPassietijd(toAmsterdamTime(now));
}
