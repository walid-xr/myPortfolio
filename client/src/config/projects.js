const release = 'https://github.com/walid-xr/Monasebty/releases/download/v1.2.1/'
export const projects = [
  {
    slug: 'monasebty',
    name: 'Monasebty',
    repo: 'Monasebty',
    tags: ['Flutter', 'Dart'],
    images: ['menu'],
    mobile: true,
    links: { android: release + 'Monasebty.apk', video: release + 'Monasebty-PC-EN-AR.mp4' },
  },
  {
    slug: 'smart-academic-assistant',
    name: 'Smart Academic Assistant',
    repo: 'smart-academic-assistant-pfe',
    tags: ['React.js', 'Node.js', 'Express.js', 'MySQL', 'Bootstrap', 'n8n', 'Gemini API', 'JWT'],
    images: ['dashboard', 'assignment', 'login'],
    links: {},
  },
  {
    slug: 'saharastore',
    name: 'SaharaStore',
    repo: 'SaharaStore-TP',
    tags: ['React.js', 'Vite', 'GitHub Actions', 'GitHub Pages'],
    images: ['store'],
    links: { live: 'https://walid-xr.github.io/SaharaStore-TP/' },
  },
]
