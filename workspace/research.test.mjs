import test from 'node:test';
import assert from 'node:assert/strict';
import { researchTopic, listModels } from './research.mjs';
import { generateDraft } from './server.mjs';
import { exampleArtifact } from './artifact.mjs';

const config = { base:'https://openrouter.ai/api/v1', apiKey:'fixture', model:'selected-model' };
const input = { format:'presentation',inputMode:'topic',sourceText:'Secret Lives of Birds',audience:'',question:'',answer:'',model:'chosen-model' };
const citations = [{type:'url_citation',url_citation:{url:'https://birds.example/research',title:'Bird research',content:'A retrieved source excerpt.'}}];
const response = (content, annotations) => Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(content),annotations}}]});
const proposed = () => { const d=exampleArtifact();d.cards.forEach(c=>c.bullets.forEach(b=>b.quote=''));return d; };
test('catalog filters structured output support and returns provider names and IDs', async () => {
  const models = await listModels(config,{fetchImpl:async url=> {
    assert.match(url,/supported_parameters=structured_outputs/);
    return Response.json({data:[null,{id:'b',name:'Claude',supported_parameters:['structured_outputs']},{id:'a',supported_parameters:['tools']}]});
  }});
  assert.deepEqual(models,[{id:'b',name:'Claude'}]);
});
test('topic-only generation derives optional fields without research or fabricated excerpts', async () => {
  let calls=0;
  const result=await generateDraft(input,config,{fetchImpl:async (url,options)=> {
    calls++;const request=JSON.parse(options.body);
    assert.equal(request.model,input.model); assert.equal(request.tools,undefined);
    assert.ok(request.response_format.json_schema.schema.properties.recommendations);
    return response({draft:proposed(),recommendations:['Explore their hidden routines','Observe their social lives','Follow their seasonal journeys']});
  }});
  assert.equal(result.proposalOnly,true); assert.ok(result.draft.cards.every(c=>c.notes.includes('Unverified topic proposal')));
  assert.equal(calls,1); assert.equal(result.draft.audience,'General audience'); assert.equal(result.sources.length,0);
  assert.equal(result.draft.sourceText,input.sourceText); assert.equal(input.audience,'');
  const bad=proposed();bad.cards[0].bullets[0].quote=input.sourceText;
  await assert.rejects(generateDraft(input,config,{fetchImpl:async()=>response({draft:bad,recommendations:['Angle']})}),/cannot cite the topic title/);
  await assert.rejects(generateDraft(input,config,{fetchImpl:async()=>response({draft:proposed(),recommendations:[]})}),/recommendations/);
});
test('internet research precedes drafting with the selected model and travels in portable JSON', async () => {
  const signal=new AbortController().signal;let calls=0;
  const result=await generateDraft({...input,research:true},config,{signal,fetchImpl:async(url,options)=> {
    assert.equal(options.signal,signal); const request=JSON.parse(options.body);assert.equal(request.model,input.model);
    if (++calls===1) { assert.equal(request.tools[0].type,'openrouter:web_search'); return response('research notes',citations); }
    const data=JSON.parse(request.messages[1].content); assert.ok(data.sourceText.startsWith(input.sourceText)); assert.match(data.sourceText,/https:\/\/birds.example\/research/);
    const draft=proposed();draft.cards[0].bullets[0].quote=citations[0].url_citation.content;
    return response({draft,recommendations:['Another angle']});
  }});
  assert.equal(calls,2); assert.equal(result.sources[0].url,citations[0].url_citation.url);
  const portable=JSON.parse(JSON.stringify(result.draft));assert.match(portable.sourceText,/A retrieved source excerpt/);
});
test('unusable citations, unavailable research and malformed options fail before drafting', async () => {
  for (const annotations of [[],[{type:'url_citation',url_citation:{url:'javascript:alert(1)',content:'invented'}}],[{type:'url_citation',url_citation:{url:'https://birds.example'}}]]) {
    await assert.rejects(researchTopic(input,config,{fetchImpl:async()=>response('uncited notes',annotations)}),/no usable source/);
  }
  await assert.rejects(researchTopic(input,{...config,base:'https://other.example/v1'}),/needs an OpenRouter/);
  for (const extra of [{research:'yes'},{direction:{}},{inputMode:'chat'}]) await assert.rejects(generateDraft({...input,...extra},config,{fetchImpl:()=>{throw Error('must not call');}}));
});
