import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'

const text = (file) => readFileSync(join('dist', file), 'utf8')
const bytes = (file) => readFileSync(join('dist', file)).toString('base64')
const files = {}
for (const dir of ['art', 'audio']) {
  for (const f of readdirSync(join('dist', dir))) files[dir + '/' + f] = bytes(dir + '/' + f)
}
let html = text('index.html')
const jsPath = html.match(/src="(.+?\.js)"/)[1]
const cssPath = html.match(/href="(.+?\.css)"/)[1]
const js = `{
  const resources=${JSON.stringify(files)}
  globalThis.brokenHomeFiles=Object.create(null)
  for(const [path,raw] of Object.entries(resources)){
    const type=path.endsWith('.png')?'image/png':'audio/mpeg'
    const data=Uint8Array.from(atob(raw),v=>v.charCodeAt(0))
    globalThis.brokenHomeFiles[path]=URL.createObjectURL(new Blob([data],{type}))
  }
}
${text(jsPath)}`
  .replaceAll('\r\n', '\n')
  .replace(/<\/script/gi, '<\\/script')
const hash = createHash('sha256').update(js).digest('base64')
html = html
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + text(cssPath) + '</style>')
  .replace('./mark.svg', 'data:image/svg+xml;base64,' + bytes('mark.svg'))
  .replace(
    /content="default-src [^"]+"/,
    `content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data: blob:; media-src blob:; connect-src blob:;"`,
  )
  .replace('</body>', () => '<script type="module">' + js + '</script></body>')
mkdirSync('release', { recursive: true })
writeFileSync('release/BrokenHome.html', html)
console.log('release/BrokenHome.html', Object.keys(files).length, 'embedded assets')
