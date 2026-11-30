import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { getDemoDriverPoints, pointBalance } from "../src/schema/demo-driver-points.ts";
import { executeTool } from "../src/server/assistant/tools.ts";
import { getConversation } from "../src/server/assistant/store.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";
import { requiredProfileReadForMessage, requiredToolForMessage } from "../src/server/assistant/tool-routing.ts";

test("driver fixtures cover assigned licences with known zero, first-year, near-limit and missing balances", () => {
  for(const person of DEMO_PERSONAS) assert.equal(getDemoDriverPoints(person.id)!==null,person.documents.includes("driving"),person.id);
  assert.equal(getDemoDriverPoints("A02").limit,20);
  assert.equal(getDemoDriverPoints("A02").remainingToLimit,16);
  assert.equal(getDemoDriverPoints("A04").activePoints,6);
  assert.equal(getDemoDriverPoints("A04").remainingToLimit,18);
  assert.equal(getDemoDriverPoints("A05").activePoints,0);
  assert.equal(getDemoDriverPoints("A05").remainingToLimit,24);
  const near=getDemoDriverPoints("A09");
  assert.equal(near.activePoints,22);assert.equal(near.temporaryPoints,2);assert.equal(near.remainingToLimit,2);
  const unknown=getDemoDriverPoints("A10");
  assert.equal(unknown.activePoints,null);assert.equal(unknown.remainingToLimit,null);assert.equal(unknown.licenceValidity,"expired");
  for(const id of [null,"A01","A20","__proto__","constructor",{}])assert.equal(getDemoDriverPoints(id),null);
  assert.ok(Object.isFrozen(near));
});

test("reaching a point limit is distinct from exceeding it, with no negative or invented remainder", () => {
  for(const limit of [20,24]) {
    assert.deepEqual(pointBalance(limit,limit),{remainingToLimit:0,exceededBy:0,atLimit:true,limitExceeded:false});
    assert.deepEqual(pointBalance(limit+1,limit),{remainingToLimit:0,exceededBy:1,atLimit:false,limitExceeded:true});
    assert.equal(pointBalance(0,limit).remainingToLimit,limit);
    for(const value of [null,-1,1.5,NaN,Infinity])assert.deepEqual(pointBalance(value,limit),{remainingToLimit:null,exceededBy:null,atLimit:null,limitExceeded:null});
  }
});

test("driver read returns only the selected person's balance and rejects injected identity", () => {
  const current=getConversation(randomUUID(),"A02","pl","driver-points");
  const data=executeTool(current,{name:"read_driver_documents",id:"read",input:{}}).result;
  assert.equal(data.driverPoints.activePoints,4);assert.equal(data.driverPoints.limit,20);
  assert.equal(data.penaltyPoints,4);assert.equal(data.registryChecked,false);
  assert.equal(data.pointRules.source,"https://www.gov.pl/web/gov/sprawdz-swoje-punkty-karne");
  assert.equal(executeTool(current,{name:"read_driver_documents",id:"wrong",input:{personaId:"A09"}}).result.error,"unexpected_tool_arguments");
});

test("personal questions require an authoritative read while how-to and search keep their own flows", () => {
  for(const text of ["Ile jeszcze mogę mieć punktów karnych", "Ile mam punktów karnych?", "How many penalty points do I have?"]) assert.equal(requiredProfileReadForMessage(text),"read_driver_documents");
  assert.equal(requiredProfileReadForMessage("Czy mam zastrzeżony PESEL?"),"read_pesel_reservation_status");
  assert.equal(requiredProfileReadForMessage("Jakie mam dokumenty?"),"read_my_documents");
  assert.equal(requiredProfileReadForMessage("Co mi wygasa?"),"read_calendar_deadlines");
  assert.equal(requiredProfileReadForMessage("Jakie leki przyjmuję?"),"read_health_card");
  assert.equal(requiredProfileReadForMessage("Jak zmienić motyw?"),undefined);
  assert.equal(requiredToolForMessage("Szukaj punkty karne"),undefined);
});

test("point questions report gathering before invocation, read data before prose and stream the answer", async () => {
  const current=getConversation(randomUUID(),"A04","pl","driver-progress"),events=[];let calls=0;
  await runAssistantTurn(current,{personaId:"A04",locale:"pl",requestId:randomUUID(),contextId:randomUUID(),preferences:{theme:"light",contrast:"normal"},message:"Ile jeszcze mogę mieć punktów karnych"},new AbortController().signal,event=>events.push(event),async(session,messages,signal,onText,control)=>{
    calls++;
    if(calls===1){
      assert.equal(control.requiredTool,"read_driver_documents");
      assert.equal(events.at(-1).phase,"collecting");
      onText("Nie mam danych o punktach karnych.");
      return {tools:[],outputTokens:6};
    }
    if(calls===2)return {tools:[{name:"read_driver_documents",id:"points-native",input:{}}],outputTokens:1};
    assert.equal(events.at(-1).phase,"answering");
    const result=messages[0].content[0].toolResult;
    assert.equal(result.toolUseId,"points-native");
    const data=JSON.parse(result.content[0].text);
    assert.equal(data.driverPoints.remainingToLimit,18);
    onText("Masz 6 aktywnych punktów. ");onText("Do limitu 24 pozostaje 18.");
    return {tools:[],outputTokens:12};
  });
  const answer=events.filter(event=>event.type==="delta").map(event=>event.text).join("");
  assert.equal(answer,"Masz 6 aktywnych punktów. Do limitu 24 pozostaje 18.");
  assert.equal(current.state.messages.some(message=>message.text.includes("Zbieranie")),false);
  assert.equal(current.pending,null);
});
