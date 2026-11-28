import { getInvitee, getInvitees, createInvitee } from "../models/invitees.model.js";
import { isArrEmpty, isObjEmpty } from "../models/invitees.model.js";


// Email is optional. A blank email is stored as NULL, never '': the column is
// UNIQUE, and MySQL lets any number of NULLs share a UNIQUE index, whereas a
// second '' would be rejected as a duplicate.
function normalizeEmail(email) {
    if (typeof email !== 'string') return null;
    const trimmed = email.trim();
    return trimmed === '' ? null : trimmed;
}

async function createNewInvitee(formBody) {
    if (!(await dataCreateInviteeValid(formBody))) {
        throw new Error('Form data is wrong or nonexistant');
    }
    return createInvitee(
        formBody.firstName.trim(),
        formBody.lastName.trim(),
        normalizeEmail(formBody.email)
    );
}

async function retrieveInvitee(data) {
    try {
        if(dataSelectInviteeValid(data)){
            const invitee = await getInvitee(data.id);
            if(invitee != null) {
                return invitee;
            }
            throw new Error('Could not find Invitee');
        }
        throw new Error('Form Data Invalid');
    } catch (error) {
        throw error;
    }
}


async function retrieveAllInvitees() {
    try {
        const invitees = await getInvitees();
        if(invitees!= null) {
            return invitees;
        }
        throw new Error('Could not get Invitees');
    } catch(error) {
        throw error;
    }
}

// --- CSV export -------------------------------------------------------------
//
// Written for Excel as the couple will open it:
// - `;` separator: French-locale Excel splits on `;`, and a `,` file opens as
//   one column there. Google Sheets and Numbers detect either.
// - UTF-8 BOM: without it Excel reads the file as ANSI and mangles accents.
//   (Do not add a `sep=;` first line: Excel then ignores the BOM.)
// - CRLF line endings, per RFC 4180.
// - Formula injection: names are typed by anonymous guests, and Excel runs a
//   cell starting with = + - @ (or tab/CR) as a formula. Such cells get a
//   leading apostrophe so they open as plain text.
const CSV_SEPARATOR = ';';
const CSV_BOM = '\uFEFF';

function csvCell(value) {
    let text = value === null || value === undefined ? '' : String(value);
    if (/^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
    }
    if (/[";\r\n]/.test(text) || text !== text.trim()) {
        text = `"${text.replace(/"/g, '""')}"`;
    }
    return text;
}

function inviteesToCsv(invitees) {
    const header = ['#', 'Prénom', 'Nom', 'Adresse e-mail'];
    const rows = invitees.map((invitee, index) =>
        [index + 1, invitee.fName, invitee.lName, invitee.email]);
    return CSV_BOM + [header, ...rows]
        .map((row) => row.map(csvCell).join(CSV_SEPARATOR))
        .join('\r\n') + '\r\n';
}

function dataSelectInviteeValid(data) {
    if(data.id === null || data.id === undefined) {
        //console.log('null/undefined');
        return false;
    }
    if(isObjEmpty(data)) {
        //console.log('No Obj');
        return false;
    }
    if(!data.hasOwnProperty('id')) {
        //console.log('No id Field');
        return false; 
    }
    if(!(Number.isInteger(data.id))) {
        //console.log('NaN');
        return false;
    }
    if(data.id < 0) {
        //console.log('negative');
        return false;
    }
    return true
}

// Same pattern as the browser check in public/js/validate-invitees-register.js.
// A format check only — no network lookup, so a DNS hiccup can never turn a
// real guest away.
const EMAIL_REGEX = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

const isFilledString = (value) => typeof value === 'string' && value.trim().length > 0;

// First and last name are required; email is optional but, when given, must
// look like an address.
async function dataCreateInviteeValid(data) {
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
        return false;
    }
    if (!isFilledString(data.firstName) || !isFilledString(data.lastName)) {
        return false;
    }
    if (data.email !== undefined && data.email !== null && typeof data.email !== 'string') {
        return false;
    }
    const email = normalizeEmail(data.email);
    if (email !== null && !EMAIL_REGEX.test(email)) {
        return false;
    }
    return true;
}



export {
    createNewInvitee,
    retrieveAllInvitees,
    retrieveInvitee,
    inviteesToCsv,
    dataCreateInviteeValid,
    dataSelectInviteeValid
}