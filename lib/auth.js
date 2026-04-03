const { SignJWT, jwtVerify } = require('jose');

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'koffie-jwt-secret-mario-2026'
);

async function createToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET);
}

async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload;
  } catch {
    return null;
  }
}

function getTokenFromCookies(req) {
  const cookies = req.headers.cookie || '';
  const match = cookies.match(/koffie_token=([^;]+)/);
  return match ? match[1] : null;
}

async function getUser(req) {
  const token = getTokenFromCookies(req);
  if (!token) return null;
  return verifyToken(token);
}

module.exports = { createToken, verifyToken, getTokenFromCookies, getUser };
