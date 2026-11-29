import assert from "node:assert/strict";
import test from "node:test";
import { matchesSignature } from "../apps/api/src/forms/file-signature.ts";
import { clientIp } from "../apps/web/src/lib/client-ip.ts";
import { pageMeta } from "../apps/web/src/lib/seo.ts";
import { FILE_EXTENSIONS, isValidCnpj, isValidCpf, validateFile, validateSettings, defaultSettings, areaKeys, cleanAreas, defaultRoleAreas, managedRoles, validateTexts, defaultTexts, isValidPlate, normalizePlate, formatPlate, isTrailer } from "../packages/shared/dist/index.js";

const bytes = (...b) => new Uint8Array(b);

test("anexo: o conteúdo precisa combinar com a extensão", () => {
  assert.ok(matchesSignature("a.PDF", new TextEncoder().encode("%PDF-1.7")));
  assert.ok(matchesSignature("a.jpeg", bytes(0xff, 0xd8, 0xff, 0xe0)));
  assert.ok(matchesSignature("a.xlsx", bytes(0x50, 0x4b, 0x03, 0x04)));
  assert.ok(!matchesSignature("virus.pdf", bytes(0x4d, 0x5a, 0x90, 0x00)));
  assert.ok(!matchesSignature("a.exe", bytes(0x4d, 0x5a)));
  assert.ok(!matchesSignature("a.constructor", bytes(1)));
  assert.ok(!matchesSignature("a.png", bytes()));
});

test("toda extensão aceita no formulário tem assinatura conhecida", () => {
  const samples = [[0xff, 0xd8, 0xff], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], [0x47, 0x49, 0x46, 0x38, 0x39, 0x61], [0x25, 0x50, 0x44, 0x46, 0x2d], [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1], [0x50, 0x4b, 0x03, 0x04]];
  for (const ext of FILE_EXTENSIONS) assert.ok(samples.some((s) => matchesSignature(`x.${ext}`, bytes(...s))), ext);
  assert.equal(validateFile({ name: "planilha.xlsx", size: 10 }), null);
});

test("IP do visitante: só aceita IP de verdade", () => {
  const h = (values) => ({ get: (name) => values[name] ?? null });
  assert.equal(clientIp(h({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(h({ "x-real-ip": "2001:db8::1" }), "x-real-ip"), "2001:db8::1");
  assert.equal(clientIp(h({ "x-forwarded-for": "a|b" })), "local");
  assert.equal(clientIp(h({ "x-forwarded-for": "1.2.3.4" }), "x-real-ip"), "local");
});

test("documentos: CNPJ numérico, alfanumérico e CPF", () => {
  assert.ok(isValidCnpj("11.222.333/0001-81"));
  assert.ok(isValidCnpj("12.ABC.345/01DE-35"));
  assert.ok(!isValidCnpj("11.222.333/0001-82"));
  assert.ok(isValidCpf("529.982.247-25"));
  assert.ok(!isValidCpf("111.111.111-11"));
});

test("contatos padrão são válidos e links perigosos são recusados", () => {
  assert.deepEqual(validateSettings(defaultSettings).errors, {});
  assert.ok(validateSettings({ ...defaultSettings, trackingUrl: "javascript:alert(1)" }).errors.trackingUrl);
});

test("SEO: cada página aponta para o próprio endereço", () => {
  const meta = pageMeta({ path: "/nossa-frota", title: "Nossa Frota", description: "Frota" });
  assert.equal(meta.alternates.canonical, "/nossa-frota");
  assert.equal(meta.openGraph.url, "/nossa-frota");
  assert.equal(meta.openGraph.images[0].url, "/og.jpg");
  assert.ok(!("title" in pageMeta({ path: "/", description: "Início" })));
});

test("permissões: o administrador não é editável e só áreas conhecidas passam", () => {
  assert.ok(!managedRoles.includes("admin"));
  assert.deepEqual(cleanAreas(["textos", "usuarios", "permissoes", "textos", "__proto__", 7]), ["textos"]);
  assert.deepEqual(cleanAreas("cargas"), []);
  for (const forbidden of ["usuarios", "permissoes", "auditoria"]) assert.ok(!areaKeys.includes(forbidden));
});

test("permissões: o padrão mantém o que cada perfil já fazia", () => {
  assert.deepEqual(defaultRoleAreas.operacao, ["cargas", "frota"]);
  assert.deepEqual(defaultRoleAreas.colaborador, []);
  assert.ok(!defaultRoleAreas.marketing.includes("cargas"));
});

test("textos: os originais são válidos", () => {
  const { data, errors } = validateTexts(defaultTexts);
  assert.deepEqual(errors, {});
  assert.deepEqual(data, defaultTexts);
});

test("textos: recusa campo vazio, número quebrado, lista grande e descarta campo estranho", () => {
  const { data, errors } = validateTexts({
    ...defaultTexts,
    mission: "   ",
    extra: "x",
    values: Array(9).fill("Fé"),
    stats: [{ value: 1.5, label: "a" }],
  });
  assert.ok(errors.mission && errors.values && errors["stats.0.value"]);
  assert.equal(data.values.length, 8);
  assert.ok(!("extra" in data));
  assert.ok(Object.keys(validateTexts(null).errors).length > 0);
});

test("frota: placa antiga e Mercosul", () => {
  for (const plate of ["ABC-1234", "abc1d23", "ABC 1D23"]) assert.ok(isValidPlate(plate), plate);
  for (const plate of ["AB-1234", "ABCD123", "ABC12345", "1BC1234", ""]) assert.ok(!isValidPlate(plate), plate);
  assert.equal(normalizePlate(" abc-1234 "), "ABC1234");
  assert.equal(formatPlate("ABC1234"), "ABC-1234");
  assert.equal(formatPlate("ABC1D23"), "ABC1D23");
  assert.ok(isTrailer("carreta_bau") && !isTrailer("cavalo"));
});
