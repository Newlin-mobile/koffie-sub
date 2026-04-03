module.exports = {
  apps: [{
    name: 'koffie-abonnement',
    script: 'node_modules/.bin/next',
    args: 'start -p 3012',
    cwd: '/root/projects/koffie-sub',
    env: {
      NODE_ENV: 'production',
      PORT: 3012,
      JWT_SECRET: 'koffie-jwt-mario-dalfsen-2026-xK9pQ',
      MOLLIE_API_KEY: 'test_PDK7uVyTWxQvQNQk9sGdNfn52mRjr4',
      NEXT_PUBLIC_BASE_URL: 'https://abonnementen.marioskoffie.nl'
    }
  }]
}
