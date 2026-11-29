import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhoneSearch, searchPhoneItems } from "../src/schema/phone-search.ts";

test("search folds Polish/German accents, punctuation and case", () => {
  assert.equal(normalizePhoneSearch(" ŻÓŁĆ Straße "), "zolc strasse");
  assert.deepEqual(searchPhoneItems("DOWOD", [{ label: "mDowód" }]), [{ label: "mDowód" }]);
  assert.deepEqual(searchPhoneItems("fuhrerschein", [{ label: "Führerschein" }]), [{ label: "Führerschein" }]);
});

test("PESEL question ranks reservation above checking and ignores question filler", () => {
  const items = [{ id: "air", label: "Jakość powietrza" }, { id: "check", label: "Sprawdź PESEL" }, { id: "reserve", label: "Zastrzeż PESEL" }];
  assert.deepEqual(searchPhoneItems("Jak zastrzec PESEL?", items).map(item => item.id), ["reserve", "check"]);
  assert.deepEqual(searchPhoneItems("jak czy", items), []);
  assert.deepEqual(searchPhoneItems("!!!", items), []);
  assert.deepEqual(searchPhoneItems("   ", items), []);
});

test("ranking uses supplied metadata only, preserves input order on ties and limits results", () => {
  const items = Array.from({ length: 12 }, (_, id) => ({ id, label: "Dokument", keywords: "Kierowca" }));
  const snapshot = JSON.stringify(items);
  assert.deepEqual(searchPhoneItems("kierowca", items).map(item => item.id), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(JSON.stringify(items), snapshot);
  assert.deepEqual(searchPhoneItems("padaczka", items), []);
});

test("word matching does not confuse driving licence with vehicles or OC with help", () => {
  const items = [{ label: "Prawo jazdy" }, { label: "Moje pojazdy" }, { label: "Pomoc" }, { label: "Sprawdź OC" }];
  assert.deepEqual(searchPhoneItems("prawo jazdy", items).map(item => item.label), ["Prawo jazdy"]);
  assert.deepEqual(searchPhoneItems("OC", items).map(item => item.label), ["Sprawdź OC"]);
});
