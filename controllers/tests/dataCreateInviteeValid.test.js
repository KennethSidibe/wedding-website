import { dataCreateInviteeValid } from "../invitees.controller.js";

test('Validate form input data create user', async() => {
    expect(await dataCreateInviteeValid({})).toBeFalsy();
    expect(await dataCreateInviteeValid([])).toBeFalsy();
    expect(await dataCreateInviteeValid({okay:''})).toBeFalsy();
    expect(await dataCreateInviteeValid({lastName:'sidi', email:'sidibekenstevea@gmail.com'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'sidi', email:'sidibekenstevea@gmail.com'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:null, lastName:null, email:null})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'null', lastName:null, email:'sidibekenstevea@gmail.com'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:null, lastName:'null', email:'sidibekenstevea@gmail.com'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:null, lastName:'null', email:'sidibekenstevea@gmail.com'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'', lastName:'', email:''})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'   ', lastName:'sidi'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:'not-an-email'})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:42})).toBeFalsy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:'sidibekenstevea@gmail.com'})).toBeTruthy();
    // Email is optional: missing, null, empty or blank are all accepted.
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi'})).toBeTruthy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:null})).toBeTruthy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:''})).toBeTruthy();
    expect(await dataCreateInviteeValid({firstName:'ken', lastName:'sidi', email:'   '})).toBeTruthy();
},
10000);