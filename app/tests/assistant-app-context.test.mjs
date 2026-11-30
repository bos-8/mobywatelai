import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {parseAssistantRequest} from '../src/schema/assistant.ts';
import {parseAssistantAppContext} from '../src/schema/assistant-context.ts';
import {prepareAssistantReminder,applyAssistantReminder,reminderEntries} from '../src/schema/assistant-reminders.ts';
import {EMPTY_REMINDERS,shiftDay,warsawClock} from '../src/schema/reminder-calendar.ts';
import {DEMO_PERSONAS} from '../src/schema/demo-personas.ts';
import {createPersonQr,createDocumentQr,QR_VALIDITY_MS} from '../src/schema/qr.ts';
import {getConversation,continueConversationInLanguage,resetConversation} from '../src/server/assistant/store.ts';
import {getAppContext,getScannedContext} from '../src/server/assistant/app-context.ts';
import {assistantPrompt} from '../src/server/assistant/prompt.ts';
import {executeTool,confirmAction} from '../src/server/assistant/tools.ts';
import {runAssistantTurn} from '../src/server/assistant/service.ts';

const session=(id='A04',locale='pl')=>getConversation(randomUUID(),id,locale,'extended-context-tests');
const request=(c,action)=>({personaId:c.personaId,locale:c.locale,requestId:randomUUID(),contextId:randomUUID(),preferences:{theme:'dark',contrast:'normal'},...action});
const call=(name,input={})=>({id:randomUUID(),name,input});
const noModel=async()=>{throw Error('No paid model call is allowed in this test');};
const run=(c,action,invoke=noModel)=>runAssistantTurn(c,request(c,action),new AbortController().signal,()=>{},invoke);

test('app context accepts only named owned screens and bounded device snapshots, never forged subjects, roles or records',()=>{
  const valid={path:'/documents/driving',communicationStyle:'simple',reminders:EMPTY_REMINDERS,device:{online:false,timeZone:'Europe/Warsaw'}};
  assert.deepEqual(parseAssistantAppContext(valid,'A04'),valid);
  assert.ok(parseAssistantRequest(request(session(),{message:'Kiedy to wygasa?',appContext:valid})));
  for(const value of [{path:'/documents/doctoral'},{path:'/inbox/unknown'},{path:'/documents/driving?persona=A19'},{path:'https://example.test'},{path:'/more/__proto__'},{path:'/more/language/extra'},{role:'doctor'},{subject:'A12'},{medical:{conditions:[]}},{communicationStyle:'child'},{device:{online:true,timeZone:'invalid zone'}},{scannedQr:'x'.repeat(81)},{reminders:{...EMPTY_REMINDERS,rules:{'business:zus':{daysBefore:0,time:'09:00',startsOn:'2026-12-01'}}}}]){
    const persona=value.reminders?'A16':'A04';
    assert.equal(parseAssistantAppContext(value,persona),null,JSON.stringify(value));
  }
  assert.equal(parseAssistantRequest(request(session(),{message:'x',appContext:{role:'doctor'}})),null);
});

test('source document and selected mail are resolved from the sender catalog and localized without supplied bodies',()=>{
  const c=session();c.appContext={path:'/documents/driving',communicationStyle:'simple',device:{online:false,timeZone:'Europe/Warsaw'}};
  let context=getAppContext(c);
  assert.equal(context.sourceScreen.kind,'document');assert.equal(context.sourceScreen.document.kind,'driving');
  assert.equal(context.sourceScreen.document.record.fields.find(field=>field.label==='validUntil').value,'2026-12-12');
  assert.equal(context.communication.style,'simple');assert.equal(context.device.gpsAvailable,false);
  c.appContext.path='/inbox/welcome';context=getAppContext(c);
  assert.match(context.sourceScreen.message.body,/Michał|pojazd|samoch|OC|przegląd/i);
  assert.ok(context.sourceScreen.message.envelope.to);assert.equal(context.sourceScreen.message.id,'welcome');
  assert.doesNotMatch(context.sourceScreen.message.body,/\{(?:name|deadline|vehicle|registration)\}/);
  const serialized=assistantPrompt(c).match(/<app_context>(.*?)<\/app_context>/s)[1];
  assert.equal(JSON.parse(serialized).sourceScreen.message.id,'welcome');
  for(const person of DEMO_PERSONAS)for(const locale of ['pl','en','de']){
    const own=session(person.id,locale);own.appContext={path:'/notifications/identity'};
    const result=getAppContext(own);assert.ok(result.sourceScreen.message.title);assert.ok(result.sourceScreen.message.body);
    assert.doesNotMatch(result.sourceScreen.message.body,/home\.phone|\{(?:name|deadline|contact)\}/);
  }
});

test('scanned-person projection respects role, sharing, public contact, document scope and expiry independently of the sender',()=>{
  const now=Date.now(), c=session('A04');c.appContext={scannedQr:createPersonQr('emergency','A12',now)};
  const publicView=getScannedContext(c,now);assert.equal(publicView.scope,'public_contact');assert.equal(publicView.subject.id,'A12');assert.equal(publicView.contact.name,'Magdalena Krawczyk');
  assert.equal(publicView.card,undefined);assert.equal(publicView.support.message,null);assert.doesNotMatch(JSON.stringify(publicView),/dementia|medications|bloodGroup/);
  c.appContext.scannedQr=createPersonQr('emergency','A16',now);assert.equal(getScannedContext(c,now).status,'denied');
  const doctor=session('A14');doctor.appContext={scannedQr:createPersonQr('emergency','A16',now)};
  assert.equal(getScannedContext(doctor,now).scope,'medical');assert.deepEqual(getScannedContext(doctor,now).card.conditions,['epilepsy']);
  assert.equal(getScannedContext(doctor,now+QR_VALIDITY_MS).status,'invalid_or_expired');
  doctor.appContext.scannedQr=createPersonQr('emergency','A17',now);assert.equal(getScannedContext(doctor,now).status,'denied');
  c.appContext.scannedQr=createPersonQr('identity','A16',now);assert.equal(getScannedContext(c,now).scope,'identity');assert.equal(getScannedContext(c,now).card,undefined);
  c.appContext.scannedQr=createDocumentQr('doctoral','A16',now);assert.equal(getScannedContext(c,now).kind,'doctoral');assert.equal(getScannedContext(c,now).card,undefined);
});

test('contextual questions force a real context read and keep its matching native tool result',async()=>{
  const c=session();let turn=0;
  await run(c,{message:'Kiedy to wygasa?',appContext:{path:'/documents/driving'}},async(conv,messages,signal,onText,control)=>{
    if(turn++===0){assert.equal(control.requiredTool,'read_app_context');assert.equal(getAppContext(conv).sourceScreen.document.kind,'driving');return {tools:[{id:'context-native-id',name:'read_app_context',input:{}}],outputTokens:1};}
    assert.equal(messages[0].content[0].toolResult.toolUseId,'context-native-id');assert.match(messages[0].content[0].toolResult.content[0].text,/2026-12-12/);
    onText('Prawo jazdy jest ważne do 12 grudnia 2026.');return {tools:[],outputTokens:12};
  });
  assert.equal(turn,2);assert.match(c.state.messages.at(-1).text,/12 grudnia/);
  assert.equal(executeTool(c,call('read_app_context',{personaId:'A19'})).result.error,'unexpected_tool_arguments');
});

test('context actions use server-owned targets and health completion exposes actual missing fields with read-only capability',()=>{
  const c=session();c.appContext={path:'/inbox/welcome'};
  for(const target of ['source','calendar','healthCompletion'])assert.equal(executeTool(c,call('show_context_action',{target})).result.status,'context_link_displayed');
  assert.equal(c.state.messages.at(-1).navigation.path,'/documents/medical');assert.equal(c.state.messages.at(-1).navigation.focus,'healthCompletion');
  assert.ok(getAppContext(c).healthCompletion.missingFields.includes('contact'));assert.equal(getAppContext(c).healthCompletion.editingSupported,false);
  for(const args of [{target:'https://example.test'},{target:'source',path:'/documents/doctoral'},{target:'__proto__'}])assert.ok(executeTool(c,call('show_context_action',args)).result.error);
  const complete=session('A14');assert.equal(executeTool(complete,call('show_context_action',{target:'healthCompletion'})).result.error,'health_card_already_complete');
});

test('existing business reminders are owned, require confirmation and apply idempotently to the local calendar',async()=>{
  const c=session();c.appContext={reminders:EMPTY_REMINDERS};
  let prepared=executeTool(c,call('prepare_reminder',{entryId:'business:zus',daysBefore:1,time:'09:00'}));
  assert.equal(prepared.pending.action.kind,'reminder');assert.equal(c.state.receipts.length,0);assert.equal(EMPTY_REMINDERS.rules['business:zus'],undefined);
  confirmAction(c,prepared.pending.action.id,false);assert.equal(c.state.receipts.at(-1).reminder,undefined);
  prepared=executeTool(c,{id:'reminder-native-id',name:'prepare_reminder',input:{entryId:'business:zus',daysBefore:1,time:'09:00'}});
  await run(c,{confirmation:{operationId:prepared.pending.action.id,accepted:true}},async(conv,messages,signal,onText)=>{
    const result=messages[0].content[0].toolResult;assert.equal(result.toolUseId,'reminder-native-id');assert.equal(JSON.parse(result.content[0].text).deviceWriteCompleted,false);
    onText('Potwierdzono przypomnienie.');return {tools:[],outputTokens:5};
  });
  const draft=c.state.receipts.at(-1).reminder, applied=applyAssistantReminder('A04',EMPTY_REMINDERS,draft);
  assert.equal(applied.rules['business:zus'].time,'09:00');assert.deepEqual(applyAssistantReminder('A04',applied,draft),applied);
  c.appContext.reminders=applied;
  assert.equal(executeTool(c,call('read_calendar_deadlines')).result.localCalendar.reminders.rules['business:zus'].time,'09:00');
  assert.equal(applyAssistantReminder('A16',EMPTY_REMINDERS,draft),null);
  assert.ok(executeTool(session('A16'),call('prepare_reminder',{entryId:'business:zus',daysBefore:0,time:'09:00'})).result.error);
});

test('custom reminders validate dates, limits and exact arguments, and repeated delivery never duplicates an affair',()=>{
  const now=Date.now(),date=shiftDay(warsawClock(now).day,7),args={title:'Przedłuż dokument',date,monthly:false,daysBefore:3,time:'10:30'},id=randomUUID();
  const draft=prepareAssistantReminder('A04',args,EMPTY_REMINDERS,id,now);assert.ok(draft);
  const once=applyAssistantReminder('A04',EMPTY_REMINDERS,draft,now),twice=applyAssistantReminder('A04',once,draft,now);
  assert.equal(twice.custom.length,1);assert.deepEqual(once,twice);
  for(const changes of [{date:'2027-02-31'},{date:'2000-01-01'},{time:'25:00'},{daysBefore:2},{monthly:'yes'},{personaId:'A19'},{entryId:'business:zus'}])assert.equal(prepareAssistantReminder('A04',{...args,...changes},EMPTY_REMINDERS,id,now),null);
  const full={...EMPTY_REMINDERS,custom:Array.from({length:20},()=>({id:`custom:${randomUUID()}`,title:'Sprawa',date,monthly:false}))};
  assert.equal(prepareAssistantReminder('A04',args,full,id,now),null);
  const owned=reminderEntries('A04',EMPTY_REMINDERS,now).find(entry=>entry.documentKind==='identity'&&entry.date>=date);
  assert.ok(owned);assert.ok(prepareAssistantReminder('A04',{entryId:owned.id,daysBefore:7,time:'09:00'},EMPTY_REMINDERS,id,now));
  const c=session(),pending=executeTool(c,call('prepare_reminder',args)).pending;pending.action.expiresAt=now-1;
  assert.equal(confirmAction(c,pending.action.id,true).result.status,'expired');assert.equal(c.state.receipts.at(-1).reminder,undefined);
});

test('language changes retain the interrupted question and app context while reset removes transient context',async()=>{
  const owner=randomUUID(),namespace='extended-resume-tests',c=getConversation(owner,'A04','pl',namespace,randomUUID());
  const question='Hello, when does this document expire?';
  await run(c,{message:question,appContext:{path:'/documents/driving',communicationStyle:'simple'}});
  await run(c,{confirmation:{operationId:c.pending.action.id,accepted:true}});
  assert.equal(c.state.messages.at(-1).resumeQuestion,question);
  const target=continueConversationInLanguage(owner,namespace,c).conversation;assert.equal(target.appContext.path,'/documents/driving');assert.equal(target.interruptedQuestion,question);
  let invoked=false;await run(target,{message:question},async(conv,messages,signal,onText)=>{
    if(!invoked){invoked=true;return {tools:[{id:'resume-context-read',name:'read_app_context',input:{}}],outputTokens:1};}
    assert.equal(messages[0].content[0].toolResult.toolUseId,'resume-context-read');
    onText('The driving licence expires on 12 December.');return {tools:[],outputTokens:7};
  });
  assert.equal(invoked,true);assert.equal(target.interruptedQuestion,undefined);
  resetConversation(target);assert.equal(target.appContext,undefined);assert.equal(target.interruptedQuestion,undefined);
});

test('a repeated appearance complaint never offers itself as an interrupted question',async()=>{
  const c=session(),message='Nie widze tekstów w aplikacji możesz coś z tym zrobić?';
  await run(c,{message});await run(c,{confirmation:{operationId:c.pending.action.id,accepted:false}});
  await run(c,{message});await run(c,{confirmation:{operationId:c.pending.action.id,accepted:true}});
  assert.equal(c.interruptedQuestion,undefined);assert.equal(c.state.messages.at(-1).resumeQuestion,undefined);
});
