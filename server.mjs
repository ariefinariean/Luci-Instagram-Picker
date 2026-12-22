import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const host = '127.0.0.1:4898'
const origin = 'http://' + host
const code = url => /^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reel|tv)\/([\w-]+)(?:[/?#]|$)/i.exec(url)?.[1]
class InputError extends Error {}

export async function query(path, {token, mode, account, url}, request = fetch) {
  if (typeof token !== 'string' || !token || /\s/.test(token))
    throw new InputError('Enter your access token without spaces.')
  const unified = mode === 'business'
  if (!unified && mode !== 'instagram') throw new InputError('Choose a login method.')
  if (unified && !/^\d{5,25}$/.test(account)) throw new InputError('Enter your numeric Instagram account ID.')
  const root = unified ? 'https://graph.facebook.com/v25.0/' : 'https://graph.instagram.com/v25.0/'
  const media = (unified ? account : 'me') + '/media'
  async function* pages(edge, fields) {
    const seen = new Set()
    const params = new URLSearchParams({fields, limit: path === '/connect' ? 25 : 100})
    for (;;) {
      const response = await request(root + edge + '?' + params, {
        headers: {Authorization: 'Bearer ' + token}, redirect: 'error', signal: AbortSignal.timeout(30000)
      })
      const {data, paging, error} = await response.json()
      if (!response.ok || !Array.isArray(data)) {
        if (error?.code === 190) throw new InputError('Token invalid or expired. Connect with a fresh token.')
        throw new InputError('Meta could not load ' + (edge === media ? 'posts' : 'comments') +
          '. Check the login method, account ID, permissions and rate limits.')
      }
      yield* data
      if (!paging?.next || path === '/connect') return
      const cursor = paging.cursors?.after
      if (!cursor || seen.has(cursor)) throw new InputError('Incomplete page of results. Retry the import.')
      seen.add(cursor)
      params.set('after', cursor)
    }
  }
  if (path === '/connect') {
    const posts = []
    for await (const {username,permalink,comments_count} of pages(media,'username,permalink,comments_count')) {
      if (code(permalink)) posts.push({username,permalink,comments_count})
    }
    return {posts}
  }
  const key = code(url)
  if (!key) throw new InputError('Use a direct Instagram post or reel link.')
  for await (const post of pages(media,'id,permalink,username,caption,timestamp,comments_count,like_count')) {
    if (code(post.permalink) !== key) continue
    const {id,permalink,username,caption,timestamp,comments_count,like_count} = post
    if (!/^\d+$/.test(id)) throw new InputError('Invalid media identifier.')
    const rows = [], ids = new Set()
    for await (const c of pages(id+'/comments','id,from,text,timestamp,like_count')) {
      if (ids.has(c.id)) continue
      ids.add(c.id)
      rows.push({user:c.from?.username || '', text:c.text || '', time:c.timestamp, id:c.id, likes:c.like_count})
    }
    return {rows, p:{id,permalink,username,caption,timestamp,comments_count,like_count}}
  }
  throw new InputError('No matching post found on the connected account.')
}

export const server = createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  if (req.headers.host !== host) return res.writeHead(403).end()
  if (req.method === 'GET' && ['/', '/picker.js'].includes(req.url)) {
    const html = req.url === '/'
    res.setHeader('Content-Type', (html ? 'text/html' : 'text/javascript') + '; charset=utf-8')
    return res.end(readFileSync(new URL(html ? 'index.html' : 'picker.js',import.meta.url)))
  }
  if (req.method !== 'POST' || !['/connect','/load'].includes(req.url) ||
      req.headers.origin !== origin || req.headers['content-type'] !== 'application/json')
    return res.writeHead(403).end()
  res.setHeader('Content-Type','application/json')
  try {
    let body = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      body += chunk
      if (body.length > 32000) throw new InputError('Request too large.')
    }
    res.end(JSON.stringify(await query(req.url, JSON.parse(body))))
  } catch (err) {
    res.end(JSON.stringify({error: err instanceof InputError ? err.message : 'Unable to contact Meta. Check your connection and retry.'}))
  }
})
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  server.listen(4898,'127.0.0.1',()=>console.log('Open '+origin+' • Press Ctrl+C to stop.'))
