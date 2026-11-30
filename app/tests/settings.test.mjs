import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PHONE_MORE_ITEMS } from "../src/schema/phone-more.ts";
import { APP_GUIDES } from "../src/schema/app-guide.ts";
import { phonePath, phoneUrl, parsePhonePath, routeForPersona, phonePersona } from "../src/schema/phone-navigation.ts";
import { getConversation, publicState } from "../src/server/assistant/store.ts";
import { executeTool } from "../src/server/assistant/tools.ts";
import { runAssistantTurn } from "../src/server/assistant/service.ts";
import { requiredToolForMessage } from "../src/server/assistant/tool-routing.ts";
import definitions from "../../infra/aws/harness/config/tools.json" with { type: "json" };

const session = () => getConversation(randomUUID(), "A16", "pl", "settings-tests");
const call = (name, input = {}) => ({ name, input, id: randomUUID() });

test("all More panels have exact routes, persona-preserving URLs and matching guide/tool contracts", () => {
  assert.deepEqual(definitions.find(tool => tool.name === "show_app_setting").inputSchema.properties.setting.enum, PHONE_MORE_ITEMS);
  assert.deepEqual(new Set(definitions.find(tool => tool.name === "read_app_guide").inputSchema.properties.topic.enum), new Set(Object.keys(APP_GUIDES)));
  for (const item of PHONE_MORE_ITEMS) {
    const path = `/more/${item}`, route = parsePhonePath(["more", item]);
    assert.equal(phonePath(route), path);
    assert.equal(APP_GUIDES[item].path, path);
    for (const locale of ["pl", "en", "de"]) assert.equal(phoneUrl(locale, routeForPersona(route, phonePersona("A16")), "A16"), `/${locale}${path}?persona=A16`);
    const current = session();
    assert.equal(executeTool(current, call("read_app_guide", { topic: item })).result.opensAutomatically, false);
    assert.equal(publicState(current).messages.at(-1).setting, item);
  }
  for (const segments of [["more", "constructor"], ["more", "__proto__"], ["more", "unknown"], ["more", "appearance", "extra"]]) assert.equal(parsePhonePath(segments), null);
});

test("setting links accept only allowlisted IDs and never navigate, change preferences or prepare mutations", () => {
  const current = session();
  for (const input of [{setting:"https://evil.example"}, {setting:"appearance",personaId:"A14"}, {setting:"appearance",theme:"dark"}, {setting:"__proto__"}, {setting:"constructor"}, {}, {setting:[]}]) {
    assert.equal(executeTool(current,call("show_app_setting",input)).result.error,"invalid_setting");
  }
  assert.equal(current.state.messages.length,0);
  const result=executeTool(current,call("show_app_setting",{setting:"appearance"})).result;
  assert.equal(result.path,"/more/appearance");
  assert.equal(result.opensAutomatically,false);
  assert.equal(result.changesApplied,false);
  assert.equal(current.pending,null);
  assert.equal(current.state.receipts.length,0);
  assert.deepEqual(current.preferences,{theme:"system",contrast:"normal"});
});

test("settings reads reflect server-owned preferences without accepting model overrides", () => {
  const current=session(); current.preferences={theme:"dark",contrast:"high"};
  const result=executeTool(current,call("read_app_settings")).result;
  assert.deepEqual(result.preferences,{theme:"dark",contrast:"high"});
  assert.equal(result.language,"pl");
  assert.equal(result.changesApplied,false);
  assert.equal(executeTool(current,call("read_app_settings",{theme:"light"})).result.error,"unexpected_tool_arguments");
});

test("how-to questions and navigation stay distinct from requests to change settings", () => {
  for (const text of ["Jak zmienić motyw na ciemny?", "Gdzie zmienić język?", "How do I change the theme?", "Wie ändere ich die Sprache?"]) assert.equal(requiredToolForMessage(text),"read_app_guide",text);
  for (const text of ["Pokaż ustawienia języka", "Otwórz ustawienia wyglądu", "Open language settings"]) assert.equal(requiredToolForMessage(text),"show_app_setting",text);
  assert.equal(requiredToolForMessage("Jaki mam motyw?"),"read_app_settings");
  assert.equal(requiredToolForMessage("Zmień motyw na ciemny"),"prepare_preferences");
});

test("a how-to turn exposes a persistent setting button and keeps native tool handoff without changes", async () => {
  const current=session(),events=[]; let calls=0;
  await runAssistantTurn(current,{personaId:"A16",locale:"pl",requestId:randomUUID(),contextId:randomUUID(),preferences:{theme:"light",contrast:"normal"},message:"Jak zmienić motyw na ciemny?"},new AbortController().signal,event=>events.push(event),async (conversation,messages,signal,onText) => {
    calls++;
    if(calls===1) return {tools:[{name:"read_app_guide",id:"guide",input:{topic:"appearance"}}],outputTokens:1};
    assert.equal(messages[0].content[0].toolResult.toolUseId,"guide");
    onText("Otwórz Wygląd i wybierz Ciemny z listy Motyw.");
    return {tools:[],outputTokens:10};
  });
  const final=events.findLast(event=>event.type==="state").state;
  assert.equal(final.messages.filter(message=>message.setting==="appearance").length,1);
  assert.equal(final.pending,null);
  assert.deepEqual(current.preferences,{theme:"light",contrast:"normal"});
});

test("every panel has readable localized copy and select labels in PL/EN/DE", async () => {
  for(const locale of ["pl","en","de"]) {
    const {home}=JSON.parse(await readFile(new URL(`../src/i18n/${locale}/home.json`,import.meta.url),"utf8"));
    for(const item of PHONE_MORE_ITEMS) {
      assert.ok(home.phone.more.items[item]);
      assert.ok(home.phone.more.panels.descriptions[item]);
      assert.ok(home.phone.more.panels.notes[item]);
    }
    for(const theme of ["system","light","dark"]) assert.ok(home.phone.more.panels.themes[theme]);
    for(const contrast of ["normal","high"]) assert.ok(home.phone.more.panels.contrasts[contrast]);
  }
});
