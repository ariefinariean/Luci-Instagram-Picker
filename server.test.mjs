import {test} from 'node:test'
import assert from 'node:assert/strict'
import {query} from './server.mjs'

for (const mode of ['instagram','business']) {
  test(mode+' verifies media and imports paginated comments', async () => {
    const input={mode,account:'12345',token:'temporary-test-value',url:'https://www.instagram.com/p/sample/'}
    const post={id:'123',username:'sample',permalink:input.url,comments_count:2}
    const comment={id:'1',text:'Hello @alex',from:{username:'maya'}}
    const pages=[{data:[post]},{data:[post]},{data:[comment],paging:{next:'unused',cursors:{after:'next'}}},{data:[comment,{...comment,id:'2'}]}]
    const mock=async (url,opts)=>{
      const dest=new URL(url)
      assert.equal(dest.hostname,mode==='instagram'?'graph.instagram.com':'graph.facebook.com')
      if(pages.length>2)assert(dest.pathname.endsWith((mode==='instagram'?'me':'12345')+'/media'))
      if(pages.length===1)assert.equal(dest.searchParams.get('after'),'next')
      assert(!url.includes(input.token))
      assert.equal(opts.headers.Authorization,'Bearer '+input.token)
      return {ok:true,json:async()=>pages.shift()}
    }
    const verified=await query('/connect',input,mock)
    assert.equal(verified.posts[0].username,'sample')
    const result=await query('/load',input,mock)
    assert.equal(result.rows.length,2)
    assert(!JSON.stringify([verified,result]).includes(input.token))
  })
}
test('rejects missing credentials and malformed IDs before making requests',async()=>{
  await assert.rejects(query('/connect',{}),/token/)
  await assert.rejects(query('/connect',{mode:'business',account:'bad',token:'temporary'}),/numeric/)
})
test('does not reflect upstream errors',async()=>{
  await assert.rejects(query('/connect',{mode:'instagram',token:'temporary'},async()=>({ok:false,json:async()=>({error:{code:190,message:'temporary'}})})),/^Error: Token invalid or expired\. Connect with a fresh token\.$/)
})
