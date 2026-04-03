const MOLLIE_API = 'https://api.mollie.com/v2';
const API_KEY = process.env.MOLLIE_API_KEY || 'test_PDK7uVyTWxQvQNQk9sGdNfn52mRjr4';

async function mollieRequest(method, path, body) {
  const res = await fetch(`${MOLLIE_API}${path}`, {
    method,
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.title || 'Mollie API error');
  return data;
}

async function createCustomer(name, email) {
  return mollieRequest('POST', '/customers', { name, email });
}

async function getCustomer(customerId) {
  return mollieRequest('GET', `/customers/${customerId}`);
}

async function createFirstPayment({ customerId, amount, description, redirectUrl, webhookUrl, metadata }) {
  return mollieRequest('POST', '/payments', {
    amount: { currency: 'EUR', value: (amount / 100).toFixed(2) },
    customerId,
    sequenceType: 'first',
    description,
    redirectUrl,
    webhookUrl,
    metadata,
    method: ['ideal', 'creditcard', 'bancontact'],
    locale: 'nl_NL',
  });
}

async function createRecurringPayment({ customerId, amount, description, webhookUrl, metadata }) {
  return mollieRequest('POST', '/payments', {
    amount: { currency: 'EUR', value: (amount / 100).toFixed(2) },
    customerId,
    sequenceType: 'recurring',
    description,
    webhookUrl,
    metadata,
  });
}

async function getPayment(paymentId) {
  return mollieRequest('GET', `/payments/${paymentId}`);
}

async function getMandates(customerId) {
  return mollieRequest('GET', `/customers/${customerId}/mandates`);
}

module.exports = { createCustomer, getCustomer, createFirstPayment, createRecurringPayment, getPayment, getMandates };
