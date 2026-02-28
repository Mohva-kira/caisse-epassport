import gremlins from 'gremlins.js';

const horde = gremlins.createHorde();
console.profile('gremlins');
horde.unleash().then(() => {
    console.profileEnd();
});