import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createPortfolioServer} from '../server.mjs';
async function running(options,fn){const server=createPortfolioServer(options);server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port;try{await fn(url)}finally{await new Promise(resolve=>server.close(resolve))}}
const post=(url,body,headers={})=>fetch(url+'/api/assistant',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
test('default runs portfolio, serves assets and keeps AI disabled',async()=>running({aiEnabled:false},async url=>{
  assert.deepEqual(await (await fetch(url+'/api/features')).json(),{aiEnabled:false});
  const page=await fetch(url+'/');assert.equal(page.status,200);const html=await page.text();assert.match(html,/Christopher Jnr/);assert.match(html,/all kinds of businesses/);assert.doesNotMatch(html,/id="cf-guide"/);
  assert.equal((await fetch(url+'/assets/christopher-portrait.jpg')).status,200);
  assert.equal((await fetch(url+'/motion.css')).headers.get('content-type'),'text/css; charset=utf-8');
  assert.equal((await fetch(url+'/portfolio-context.txt')).status,404);
  assert.equal((await post(url,{message:'Hello'})).status,503);
}));
test('optional AI sends grounded server-side request and returns text',async()=>{
  let request;
  await running({aiEnabled:true,key:'test-key',model:'test-model',fetchImpl:async(url,options)=>{request={url,options};return {ok:true,json:async()=>({output:[{content:[{type:'output_text',text:'Explore the independent proposals.'}]}]})}}},async url=>{
    assert.deepEqual(await(await fetch(url+'/api/features')).json(),{aiEnabled:true});
    const result=await post(url,{message:'Show me business projects',mode:'projects'});assert.equal(result.status,200);assert.equal((await result.json()).answer,'Explore the independent proposals.');
    assert.equal(request.url,'https://api.openai.com/v1/responses');const payload=JSON.parse(request.options.body);assert.equal(payload.store,false);assert.equal(payload.model,'test-model');assert.match(payload.instructions,/independently created proposals/i);assert.match(payload.input,/Mode: projects/);
    assert.equal((await post(url,{message:'Hello'},{Origin:'https://unrelated.example'})).status,403);
    assert.equal((await post(url,{message:''})).status,400);
    assert.equal((await post(url,{message:'x'.repeat(2001)})).status,400);
  });
});
test('provider failure returns a controlled error without exposing credentials',async()=>running({aiEnabled:true,key:'private-test-key',model:'test',fetchImpl:async()=>({ok:false})},async url=>{
  const result=await post(url,{message:'Hello'});assert.equal(result.status,502);assert(!JSON.stringify(await result.json()).includes('private-test-key'));
}));
test('request limits cap paid API calls',async()=>running({aiEnabled:true,key:'test',model:'test',fetchImpl:async()=>({ok:true,json:async()=>({output:[{content:[{type:'output_text',text:'Answer'}]}]})})},async url=>{
  for(let i=0;i<8;i++)assert.equal((await post(url,{message:'Hello'})).status,200);
  assert.equal((await post(url,{message:'One more'})).status,429);
}));
