import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Star, ArrowUpRight } from 'lucide-react'
import { profile } from '../config/profile'
import { projects } from '../config/projects'
export const api = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || ''

// Keep the selected projects visible while refreshing a cached Pages response.
async function refreshPublicStats(snapshot, signal) {
  const owner = new URL(profile.github).pathname
  const get = async (path) => {
    const response = await fetch('https://api.github.com/users' + owner + path, { signal })
    if (!response.ok) throw Error('GitHub unavailable')
    return response.json()
  }
  const [user, all] = await Promise.all([
    get(''),
    get('/repos?per_page=100&sort=pushed&type=owner'),
  ])
  if (!Array.isArray(all) || typeof user.public_repos !== 'number') return snapshot
  const repos = snapshot.repos.flatMap((repo) => {
    const live = all.find(
      (item) => item.name === repo.name && !item.private && !item.archived && item.size > 0,
    )
    return live
      ? [
          {
            ...repo,
            stars: live.stargazers_count,
            language: live.language,
            updated: live.pushed_at,
          },
        ]
      : []
  })
  return { count: user.public_repos, avatar: user.avatar_url, repos, fallback: false }
}

export default function Github() {
  const { t, i18n } = useTranslation()
  const [data, set] = useState()
  useEffect(() => {
    const ac = new AbortController()
    fetch(api + '/api/github', { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then(async (result) => {
        set(result)
        if (result?.fallback && import.meta.env.VITE_PUBLIC_GITHUB_FALLBACK === 'true') {
          const signal = AbortSignal.any([ac.signal, AbortSignal.timeout(5500)])
          set(await refreshPublicStats(result, signal))
        }
      })
      .catch(() => {})
    return () => ac.abort()
  }, [])
  return (
    <section className="frame section github">
      <h2>
        <a href={profile.github}>
          {data?.avatar && <img loading="lazy" width="63" height="63" alt="" src={data.avatar} />}
          GitHub <ArrowUpRight />
        </a>
      </h2>
      {data?.count != null && (
        <p>
          {data.count} {t('repos')}
          {data.fallback ? ' · ' + t('snapshot') : ''}
        </p>
      )}
      {(data?.repos || projects.map((p) => ({ name: p.repo }))).map((repo) => {
        const index = projects.findIndex((p) => p.repo === repo.name)
        return (
          <a className="repo" href={profile.github + '/' + repo.name} key={repo.name}>
            <h3>{repo.name}</h3>
            <span>{index >= 0 ? t('work.' + index + '.description') : repo.description}</span>
            {repo.updated && (
              <div>
                {repo.language}
                <span>
                  <Star size={15} />
                  {repo.stars} <span className="sr-only">{t('stars')}</span>
                </span>
                <time dateTime={repo.updated}>
                  {t('updated')} ·{' '}
                  {new Date(repo.updated).toLocaleDateString(i18n.language, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </time>
              </div>
            )}
            <ArrowUpRight />
          </a>
        )
      })}
    </section>
  )
}
