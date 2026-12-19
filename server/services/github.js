const owner = 'walid-xr'
const snapshot = {
  avatar: 'https://avatars.githubusercontent.com/u/206107202?v=4',
  count: 9,
  repos: [
    {
      name: 'Monasebty',
      language: 'Dart',
      stars: 0,
      updated: '2026-12-16T03:03:21Z',
      description: 'A bilingual Flutter wedding planner for Laâyoune, Morocco.',
    },
    {
      name: 'smart-academic-assistant-pfe',
      language: 'JavaScript',
      stars: 1,
      updated: '2026-06-10T17:02:26Z',
      description: 'Plateforme PFE de gestion des devoirs avec n8n et Gemini.',
    },
    {
      name: 'SaharaStore-TP',
      language: 'JavaScript',
      stars: 0,
      updated: '2026-12-03T10:59:38Z',
      description: 'React storefront with automated builds and deployment.',
    },
  ],
}
export function createGithub({ env = process.env, request = fetch, now = Date.now } = {}) {
  const names = (env.GITHUB_REPOS || snapshot.repos.map((r) => r.name).join(','))
    .split(',')
    .map((n) => n.trim())
    .filter((n) => /^[a-z0-9_.-]+$/i.test(n))
  let data = {
      ...snapshot,
      repos: snapshot.repos.filter((r) => names.includes(r.name)),
      fallback: true,
    },
    until = 0,
    pending
  async function refresh() {
    const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'walid-portfolio' }
    if (env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + env.GITHUB_TOKEN
    async function get(path) {
      const response = await request('https://api.github.com/users/' + owner + path, {
        headers,
        signal: AbortSignal.timeout(5500),
      })
      if (!response.ok) {
        const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000
        if ([403, 429].includes(response.status))
          until = Math.min(now() + 3600000, Math.max(now() + 120000, reset || 0))
        throw Error('Upstream unavailable')
      }
      return response.json()
    }
    try {
      const [profile, all] = await Promise.all([
        get(''),
        get('/repos?per_page=100&sort=pushed&type=owner'),
      ])
      if (!Array.isArray(all) || typeof profile.public_repos !== 'number')
        throw Error('Unexpected response')
      const repos = names
        .map((name) => all.find((r) => !r.private && !r.archived && r.name === name && r.size > 0))
        .filter(Boolean)
        .map((r) => ({
          name: r.name,
          description: r.description || snapshot.repos.find((s) => s.name === r.name)?.description || '',
          stars: r.stargazers_count,
          language: r.language,
          updated: r.pushed_at,
        }))
      data = { count: profile.public_repos, avatar: profile.avatar_url, repos, fallback: false }
      until = now() + 900000
    } catch {
      data = { ...data, fallback: true }
      until = Math.max(until, now() + 60000)
    }
    return data
  }
  return async function github() {
    if (until > now()) return data
    pending ??= refresh().finally(() => {
      pending = null
    })
    return pending
  }
}
