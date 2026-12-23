// klient stripe do platnosci uzywany przez logike platnosci i webhooki
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
module.exports = { stripe };