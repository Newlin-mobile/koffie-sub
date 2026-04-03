export default function handler(req, res) {
  res.setHeader('Set-Cookie', 'koffie_token=; Path=/; HttpOnly; Max-Age=0');
  res.redirect('/');
}
