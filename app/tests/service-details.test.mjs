import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { SERVICE_IDS } from "../src/schema/services.ts";
import { getServiceGuide, serviceSource } from "../src/schema/service-guides.ts";
import { getServiceFacts } from "../src/schema/service-facts.ts";
import { DEMO_PERSONAS } from "../src/schema/demo-personas.ts";
import { parsePhonePath, phonePath, phoneUrl, routeForPersona } from "../src/schema/phone-navigation.ts";
import { getConversation } from "../src/server/assistant/store.ts";
import { executeTool } from "../src/server/assistant/tools.ts";

test("all 36 services have exact deep links retaining locale and persona", () => {
  assert.equal(SERVICE_IDS.length,36);
  for(const service of SERVICE_IDS)for(const locale of ["pl","en","de"]) {
    const route=parsePhonePath(["services",service]);
    assert.equal(phonePath(route),`/services/${service}`);
    assert.equal(phoneUrl(locale,routeForPersona(route,DEMO_PERSONAS[0]),"A01"),`/${locale}/services/${service}?persona=A01`);
  }
  for(const path of [["services","unknown"],["services","constructor"],["services","__proto__"],["services","zusVisit","extra"]]) assert.equal(parsePhonePath(path),null);
});

test("service descriptions and steps are complete in three locales, with no missing fact labels", async () => {
  for(const locale of ["pl","en","de"]) {
    const home=JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`,import.meta.url),"utf8")).home;
    for(const service of SERVICE_IDS) {
      const guide=getServiceGuide(locale,service);
      assert.ok(guide.description.length>20,`${locale}/${service}`);
      assert.ok(guide.prepare.length>20,`${locale}/${service}`);
      assert.equal(guide.steps.length,3);
      assert.ok(guide.steps.every(step=>step.length>10));
      assert.equal(new URL(serviceSource(service)).protocol,"https:");
      for(const person of DEMO_PERSONAS)for(const fact of getServiceFacts(person.id,service)) assert.ok(home.phone.serviceDetails.fields[fact.field],`${locale}/${fact.field}`);
    }
  }
  for(const id of [null,"constructor","__proto__",{},"bad"])assert.equal(getServiceGuide("pl",id),null);
});

test("service facts retain known zero, unknown values and the selected owner's exact vehicle", () => {
  const value=(id,service,field)=>getServiceFacts(id,service).find(fact=>fact.field===field)?.value;
  assert.equal(value("A04","penaltyPoints","activePoints"),"6");
  assert.equal(value("A04","penaltyPoints","pointsRemaining"),"18");
  assert.equal(value("A05","penaltyPoints","activePoints"),"0");
  assert.equal(value("A10","penaltyPoints","activePoints"),null);
  assert.equal(value("A18","penaltyPoints","pointLimit"),null);
  assert.equal(value("A18","reservePesel","peselStatus"),"unknown");
  assert.equal(value("A04","reservePesel","peselStatus"),"notReserved");
  assert.equal(value("A19","checkInsurance","registration"),"WA 0A019");
  assert.equal(value("A01","checkInsurance","registration"),null);
  assert.equal(value("A04","fines","fines"),null);
  assert.deepEqual(getServiceFacts("A04","zusVisit"),[]);
  assert.deepEqual(getServiceFacts("constructor","penaltyPoints"),[]);
});

test("ZUS guide provides instructions and an official source without pretending to reserve a visit", () => {
  const current=getConversation(randomUUID(),"A16","pl","service-guide");
  const result=executeTool(current,{id:"zus-guide",name:"read_app_guide",input:{topic:"zusVisit"}}).result;
  assert.equal(result.path,"/services/zusVisit");
  assert.equal(result.sourceUrl,"https://www.zus.pl/e-wizyta");
  assert.match(result.description,/wideorozmowa/i);
  assert.match(result.prepare,/kamer/);
  assert.equal(result.steps.length,3);
  assert.equal(result.externalActionCompleted,false);
  assert.equal(result.opensAutomatically,false);
  assert.equal(current.pending,null);
  assert.equal(current.state.receipts.length,0);
});
