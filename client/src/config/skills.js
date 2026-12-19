export const groups = [
  ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'Bootstrap', 'Vite'],
  ['Node.js', 'Express.js', 'REST APIs', 'JWT'],
  ['Flutter', 'Dart'],
  ['MongoDB', 'MySQL', 'SQL Server'],
  ['agents', 'Gemini API', 'n8n', 'automation', 'integration'],
  ['JavaScript', 'Python', 'C', 'Dart'],
  ['patterns', 'UML', 'oop', 'mvc', 'problem'],
  ['Docker', 'Docker Compose', 'Git', 'GitHub', 'GitHub Actions', 'VS Code', 'Postman'],
]
export const services = [
  groups[0],
  ['Node.js', 'Express.js', 'MongoDB', 'MySQL', 'JWT'],
  ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
  [...groups[2], 'REST APIs'],
  groups[4],
  ['oop', 'patterns', 'UML', 'mvc', 'modular', 'clean'],
  groups[3],
  groups[7].slice(0, 5),
]
export function related(name) {
  if (['Flutter', 'Dart'].includes(name)) return 0
  if (
    [
      'React.js',
      'Node.js',
      'Express.js',
      'MySQL',
      'JWT',
      'Bootstrap',
      'n8n',
      'Gemini API',
      'automation',
      'integration',
      'REST APIs',
    ].includes(name)
  )
    return 1
  if (['GitHub Actions', 'Vite', 'JavaScript', 'GitHub'].includes(name)) return 2
}
export const logos = {
  'React.js': 'react',
  HTML5: 'html5',
  JavaScript: 'javascript',
  Bootstrap: 'bootstrap',
  Vite: 'vite',
  'Node.js': 'nodedotjs',
  'Express.js': 'express',
  Flutter: 'flutter',
  Dart: 'dart',
  MongoDB: 'mongodb',
  MySQL: 'mysql',
  'Gemini API': 'googlegemini',
  n8n: 'n8n',
  Docker: 'docker',
  Git: 'git',
  GitHub: 'github',
  'GitHub Actions': 'githubactions',
  Postman: 'postman',
  Python: 'python',
  C: 'c',
  CSS3: 'css',
  JWT: 'jsonwebtokens',
}
