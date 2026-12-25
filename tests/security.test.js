import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createReporter } from '../api/csp-report.js'
import { auditHeaders, auditPage } from '../scripts/verify.mjs'
import { parseOpinion } from '../app/quiz.js'
import { link } from '../app/results.js'

const config = JSON.parse(await readFile('vercel.json'))
const headers = Object.fromEntries(config.headers[0].headers.map(({key,value})=>[key.toLowerCase(),value]))
const legacy = { 'csp-report': { 'effective-directive': 'img-src', 'document-uri': 'do-not-log', 'blocked-uri':'sensitive' } }
const modern = { type:'csp-violation', url:'do-not-log', body:{effectiveDirective:'script-src-elem',sample:'sensitive'} }
const request = (body=legacy, headers={}) => new Request('https://quiz.example/api/csp-report',{
  method:'POST', headers:{'content-type':'application/csp-report',...headers},
  body:typeof body==='string'?body:JSON.stringify(body)
})
const batch = {'content-type':'application/reports+json; charset=UTF-8'}

test('Accept both CSP formats, retaining only an allowlisted aggregate',async()=>{
  const logs=[]
  const report=createReporter(line=>logs.push(JSON.parse(line)))
  for (const payload of [request(), request([modern,modern], batch)]) {
    const response=await report(payload)
    assert.equal(response.status,204)
    assert.equal(response.headers.get('cache-control'),'no-store')
    assert.equal(response.headers.has('set-cookie'),false)
    assert.equal(response.headers.has('access-control-allow-origin'),false)
  }
  assert.deepEqual(logs,[
    {event:'csp.violation',counts:{'img-src':1}},
    {event:'csp.violation',counts:{'script-src-elem':2}}
  ])
})

test('Reject cross-origin, wrong method, invalid type, malformed or oversized reports without echoing input',async()=>{
  const report=createReporter(()=>assert.fail('unexpected log'))
  for (const [req,code] of [
    [new Request('https://quiz.example/api/csp-report'),405],
    [request(legacy,{'sec-fetch-site':'cross-site'}),403],
    [request(legacy,{'sec-fetch-site':'same-site'}),403],
    [request(legacy,{origin:'https://other.example'}),403],
    [request(legacy,{'content-type':'text/plain'}),415],
    [request(legacy,{'content-encoding':'gzip'}),415],
    [request('{'),400], [request({}),400], [request(null),400],
    [request('x'.repeat(16385)),413], [request(legacy,{'content-length':'32768'}),413],
    [request(Array(11).fill(modern),batch),400],
    [request([modern,{type:'other'}],batch),400],
    [request({'csp-report':{'effective-directive':'bad\nline'}}),400]
  ]) {
    const response=await report(req)
    assert.equal(response.status,code)
    assert.equal(await response.text(),'')
  }
})

test('Rate limit by provider address even if user supplies a different forwarded-for header',async()=>{
  const alerts=[]
  const report=createReporter(()=>{},line=>alerts.push(JSON.parse(line)))
  for (let n=0;n<31;n++) {
    const response=await report(request(legacy,{'x-vercel-forwarded-for':'192.0.2.1','x-forwarded-for':'192.0.2.'+(10+n)}))
    assert.equal(response.status,n===30?429:204)
  }
  assert.equal((await report(request(legacy,{'x-vercel-forwarded-for':'192.0.2.2'}))).status,204)
  assert.deepEqual(alerts,[{event:'csp.alert',requests:10,windowSeconds:60}])
})

test('Quiz inputs accept only the five exact choices, including zero',()=>{
  for (const value of ['','01','+1','-0',' 2','2.0', null, [], {}, 0, '5','<b>1</b>']) assert.equal(parseOpinion(value),undefined)
  for(const n of [-2,-1,0,1,2]) assert.equal(parseOpinion(String(n)),n)
})

test('External references are HTTPS, escaped and isolated',()=>{
  for (const url of ['http://example.org','javascript:void(0)','//example.org','https://user@example.org']) assert.throws(()=>link(url,'test'))
  const a=link('https://example.org/?q=a&b=x','<test>')
  assert.match(a,/rel="noopener noreferrer"/)
  assert.match(a,/a&amp;b=x/)
  assert.match(a,/&lt;test&gt;/)
})

function failures(overrides) {
  const failed=[]
  auditHeaders({...headers,...overrides},(ok,key)=>{if(!ok)failed.push(key)})
  return failed
}
test('Auditor flags weakened policy, missing headers, insecure cookies and CORS',()=>{
  assert.deepEqual(failures({}),[])
  for (const key of Object.keys(headers)) assert.ok(failures({[key]:undefined}).length,key)
  for (const extra of ["; script-src-elem *","; style-src 'unsafe-inline'","; script-src 'unsafe-eval'"]) {
    assert.ok(failures({'content-security-policy':headers['content-security-policy']+extra}).length)
  }
  assert.ok(failures({'strict-transport-security':'max-age=60'}).includes('HSTS'))
  assert.ok(failures({'access-control-allow-origin':'*'}).includes('CORS'))
  assert.ok(failures({'set-cookie':['id=example; Path=/']}).includes('Cookie attributes'))
})

test('Security verification detects changed bytes, extra scripts and unapproved origins',async()=>{
  const bytes=Buffer.from('test')
  const sri='sha384-'+createHash('sha384').update(bytes).digest('base64')
  const attrs='crossorigin="anonymous" integrity="'+sri+'"'
  const html='<script defer src="/assets/start-ABCDEFGH.js" '+attrs+'></script><link rel="stylesheet" href="/assets/style-ABCDEFGH.css" '+attrs+'>'
  const check=async (page,content)=>{
    const failed=[]
    await auditPage(page,async path=>{assert.ok(path.startsWith('/assets/'));return content},(ok,key)=>{if(!ok)failed.push(key)})
    return failed
  }
  assert.deepEqual(await check(html,bytes),[])
  assert.deepEqual(await check(html,Buffer.from('changed')),['Script SRI','Style SRI'])
  assert.ok((await check(html+'<script>test</script>',bytes)).includes('Active HTML'))
  assert.ok((await check(html.replace('/assets/','https://example.org/'),bytes)).includes('Local asset'))
})

test('App shell does not replace missing assets, API or private files',()=>{
  const pattern=new RegExp('^'+config.rewrites[0].source+'$')
  assert.ok(pattern.test('/'))
  for (const file of ['/api/csp-report','/assets/a.css','/dist/mockups.html','/.env','/app/main.js']) assert.equal(pattern.test(file),false)
})
