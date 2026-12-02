import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";
import { z } from "zod";
import React, { Suspense } from "react";
import { renderToReadableStream } from "react-dom/server";
import * as jsx from "react/jsx-runtime";

function load(file, dependencies = {}) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } });
  const result = {};
  new Function("exports", "require", outputText)(result, name => {
    assert.ok(Object.hasOwn(dependencies, name), name);
    return dependencies[name];
  });
  return result;
}

const categories = [
  { id: 2, slug: "forex", steps: [{ id: 4, slug: "first" }, { id: 5, slug: "second" }], amounts: [{ id: 7 }, { id: 8 }] },
  { id: 3, slug: "futures", steps: [{ id: 6, slug: "third" }], amounts: [{ id: 9 }] },
];
const selection = load("./matrix-selection.ts");
const resolve = (query, items = categories, placeholder = false) => {
  const { category, step, amount } = selection.resolveMatrixSelection(items, query, placeholder);
  return [category?.id, step?.id, amount?.id];
};

test("selection follows URL, falls back after removal and handles empty branches", () => {
  assert.deepEqual(resolve({}), [2, 4, 7]);
  const query = { categoryId: "2", stepId: "5", amountId: "8" };
  assert.deepEqual(resolve(query), [2, 5, 8]);
  assert.deepEqual(resolve(query, categories.slice(1)), [3, 6, 9]);
  assert.deepEqual(resolve(query, [{ ...categories[0], steps: categories[0].steps.slice(0, 1) }]), [2, 4, 7]);
  assert.deepEqual(resolve(query, [{ ...categories[0], amounts: [{ id: 7 }] }]), [2, 5, 7]);
  assert.deepEqual(resolve({ categoryId: ["2"], stepId: "5" }), [2, 4, 7]);
  assert.deepEqual(resolve({ categoryId: "3", stepId: "4", amountId: "8" }), [3, 6, 9]);
  assert.deepEqual(resolve(query, []), [undefined, undefined, undefined]);
  assert.deepEqual(resolve(query, [{ ...categories[0], steps: [] }]), [2, undefined, undefined]);
  assert.deepEqual(resolve(query, [{ ...categories[0], amounts: [] }]), [2, 5, undefined]);
  assert.deepEqual(resolve(query, categories, true), [2, 5, undefined]);
});

const params = { brokerId: 12, categoryId: 2, stepId: 4, stepSlug: "first", amountId: 7,
  type: "challenge", zoneId: null, language: "en", is_admin: true };
const enums = { UseTokenAuth: { Yes: 1 }, ErrorMode: { Return: "return" } };
function loader(apiClient) {
  return load("./loadMatrixData.ts", {
    "server-only": {}, "@/lib/api-client": { apiClient }, "@/lib/enums": enums,
    "@/lib/logger": { default: { child: () => ({ error() {} }) } },
    "@/components/ChallengeMatrix/createEmptyMatrix": load("./createEmptyMatrix.ts"),
  }).loadMatrixData;
}
const headers = { columnHeaders: [{ slug: "c" }], rowHeaders: [{ slug: "r" }] };
const cell = { row_slug: "r", col_slug: "c", value: "30", public_value: null };

test("asset class link has the same broker, public and placeholder values as Affiliate Link", async () => {
  const url = "https://example.com/assetclass";
  let link = { url, public_url: null, previous_url: "https://example.com/old", is_updated_entry: true };
  const read = loader(async path => ({ success: true, data: path.includes("/headers?")
    ? headers : { matrix: [], assetclass_affiliate_link: link } }));
  const getLink = async options => (await read({ ...params, ...options })).matrixExtraData.assetclass_affiliate_link;
  assert.equal((await getLink({})).public_url, url);
  assert.equal((await getLink({})).has_copied_public_value, true);
  assert.equal((await getLink({ is_admin: false })).public_url, null);
  assert.equal((await getLink({ type: "placeholder" })).url, url);
  link = { ...link, public_url: "https://example.com/public" };
  assert.equal((await getLink({})).public_url, link.public_url);
  assert.equal((await getLink({ is_admin: false })).url, url);
  link = null;
  assert.equal((await getLink({})).public_url, null);
});

test("rows and columns follow numeric header order, preserving API order for ties", async () => {
  const columnHeaders = [{ slug: "c", order: 10 }, { slug: "b", order: 2 }, { slug: "a", order: 2 }];
  const rowHeaders = [{ slug: "last", order: 3 }, { slug: "first", order: 0, colspan_start: 0, colspan_end: 1 }];
  const read = loader(async url => ({
    success: true, data: url.includes("/headers?") ? { columnHeaders, rowHeaders } : {},
  }));
  const data = await read(params);
  assert.deepEqual(data.rowHeaders.map(row => row.slug), ["first", "last"]);
  assert.deepEqual(data.columnHeaders.map(column => column.slug), ["b", "a", "c"]);
  assert.deepEqual(data.matrixData[0].map(cell => [cell.row_slug, cell.col_slug]), [
    ["first", "b"], ["first", "a"], ["first", "c"],
  ]);
  const { getColumnGroups, indexCells } = load("./columnSpans.ts");
  const groups = getColumnGroups(data.rowHeaders[0], data.columnHeaders, indexCells(data.matrixData).get("first"));
  assert.deepEqual(groups[0].columns.map(column => column.slug), ["b", "a"]);
});

test("column spans use inclusive data-column positions and match saved cells by slug", () => {
  const { getColumnGroups, indexCells, updateGroup } = load("./columnSpans.ts");
  const columns = ["first", "second", "third"].map(slug => ({ slug }));
  const stored = [[{ ...cell, row_slug: "another-row" }], [
    { ...cell, id: 3, col_slug: "third", value: "7" },
    { ...cell, id: 1, col_slug: "first", value: "8" },
    { ...cell, id: 2, col_slug: "second", value: "5" },
  ]];
  const groups = (matrix, start, end) => getColumnGroups(
    { slug: "r", colspan_start: start, colspan_end: end }, columns, indexCells(matrix).get("r"),
  );
  const widths = (start, end) => groups(stored, start, end).map(group => group.columns.length);
  assert.deepEqual(widths(null, null), [1, 1, 1]);
  assert.deepEqual(widths(0, 2), [3]);
  assert.deepEqual(widths(1, 2), [1, 2]);
  assert.deepEqual(widths(1, 8), [1, 2]);
  assert.deepEqual(widths(2, 1), [1, 1, 1]);
  const merged = groups(stored, 1, 2)[1];
  assert.deepEqual(merged.entries.map(entry => entry.cell.value), ["5", "7"]);
  const edited = updateGroup(stored, merged.entries, cell => ({ ...cell, value: "6" }));
  assert.equal(edited[0], stored[0]);
  assert.equal(edited[1][1], stored[1][1]);
  const reloaded = groups(JSON.parse(JSON.stringify(edited)), 1, 2)[1];
  assert.deepEqual(reloaded.entries.map(({ cell }) => [cell.id, cell.col_slug, cell.value]), [
    [2, "second", "6"], [3, "third", "6"],
  ]);
  assert.deepEqual(merged.entries.map(entry => entry.cell.value), ["5", "7"]);
  const sparse = groups([[stored[1][1], stored[1][0]]], 1, 2);
  assert.deepEqual(sparse.map(group => group.entries.length), [1, 0, 1]);
});

test("both reads start before either completes; admin defaults do not change broker data", async () => {
  const requests = [];
  const read = loader((url, token, options) => new Promise(resolve => requests.push({ url, token, options, resolve })));
  const result = read(params);
  assert.equal(requests.length, 2);
  assert.ok(requests.every(r => r.token === 1 && r.options.cache === "no-store"));
  requests[1].resolve({ success: true, data: { matrix: [[Object.freeze(cell)]], matrix_placeholders_array: { "r-c": "default" } } });
  requests[0].resolve({ success: true, data: headers });
  const data = await result;
  assert.equal(data.matrixData[0][0].public_value, "30");
  assert.equal(data.matrixData[0][0].placeholder, "default");
  assert.equal(cell.public_value, null);
});

test("placeholder reads omit amount, broker reads retain broker values and failures are structured", async () => {
  const read = loader(async url => {
    if (url.includes("/headers?")) return { success: true, data: headers };
    if (url.includes("/placeholders?")) {
      assert.ok(!url.includes("amount_id"));
      return { success: true, data: {} };
    }
    return { success: true, data: { matrix: [[cell]] } };
  });
  const placeholder = await read({ ...params, amountId: null, type: "placeholder" });
  assert.equal(placeholder.isEmptyMatrix, true);
  assert.equal(placeholder.matrixData[0][0].value, "");
  assert.equal(placeholder.matrixData[0][0].type, "text");
  assert.equal((await read({ ...params, is_admin: false })).matrixData[0][0].public_value, null);
  assert.equal((await loader(async () => { throw Error("offline"); })(params)).success, false);
});

test("tabs and fallback stream while the selected server matrix is suspended", async () => {
  let finish;
  const waiting = new Promise(resolve => { finish = resolve; });
  const urls = [];
  const BrokerChallenges = load("./BrokerChallenges.tsx", {
    "react/jsx-runtime": jsx, react: { Suspense }, "./matrix-selection": selection,
    "next/navigation": { notFound: () => assert.fail("Unexpected missing catalog") },
    "@/lib/logger": {}, "@/lib/enums": enums,
    "@/lib/api-client": { apiClient: async url => {
      urls.push(url);
      const data = url === "/challenges/default-categories"
        ? { default_challenge_categories: [{ ...categories[0], amounts: [] }] }
        : categories;
      return { success: true, data };
    } },
    "./formatAmount": load("./formatAmount.ts"),
    "./ChallengeMatrixController": { default: ({ children }) => React.createElement("main", null, "tabs", children) },
    "./MatrixLoading": { MatrixSkeleton: () => "skeleton" },
    "./ChallengeMatrixServer": { default: async ({ matrix }) => { await waiting; return "matrix-" + matrix.amountId; } },
  }).default;
  const placeholder = await BrokerChallenges({ type: "placeholder", query: {} });
  assert.deepEqual(urls.splice(0), ["/challenges/default-categories"]);
  assert.equal(placeholder.props.children.props.children.props.matrix.amountId, null);

  const stream = await renderToReadableStream(await BrokerChallenges({
    type: "challenge", brokerId: 12, is_admin: false, can_edit: true, can_manage: false,
    query: { categoryId: "2", stepId: "5", amountId: "8" },
  }));
  assert.deepEqual(urls, ["/challenges/default-categories", "/challenges/categories/12"]);
  const reader = stream.getReader();
  const first = new TextDecoder().decode((await reader.read()).value);
  assert.match(first, /tabs/);
  assert.match(first, /skeleton/);
  finish();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    rest += new TextDecoder().decode(value);
  }
  assert.match(rest, /matrix-8/);
});

test("save, clone and publish enforce role, selection and Laravel payloads", async () => {
  let user = { user_type: "team_user", permissions: [{ type: "broker", action: "edit", resource_id: 12 }] };
  const writes = [];
  const actions = load("./matrix-actions.ts", {
    zod: { z }, "@/lib/isValidUrl": load("../../lib/isValidUrl.ts"),
    "@/lib/permissions": load("../../lib/permissions.ts"), "@/lib/enums": enums,
    "@/lib/auth-actions": { isAuthenticated: async () => user, getBrokerInfo: async () => ({ broker_id: 12 }) },
    "@/lib/api-client": { apiClient: async (url, token, options) => {
      assert.equal(token, 1);
      if (options.method === "POST") writes.push([url, JSON.parse(options.body)]);
      return { success: true, data: url.includes("default-categories") ? { default_challenge_categories: categories } : categories };
    } },
  });
  const target = { category_id: 2, step_id: 4, amount_id: 7 };
  const payload = { ...target, broker_id: 12, step_slug: "first", is_placeholder: false, matrix: [[cell]],
    assetclass_affiliate_link: "https://example.com/assetclass" };
  assert.equal((await actions.saveMatrixAction(payload)).success, true);
  assert.equal((await actions.cloneMatrixAction(12, target)).success, true);
  assert.equal((await actions.publishMatrixAction(12, { ...target, is_published: false })).success, false);
  assert.equal((await actions.cloneMatrixAction(12, { ...target, amount_id: 9 })).success, false);
  assert.equal((await actions.saveMatrixAction({ ...payload, affiliate_link: "bad" })).success, false);
  assert.equal((await actions.saveMatrixAction({ ...payload, assetclass_affiliate_link: "bad" })).success, false);
  user = { user_type: "platform_user", role: "super-admin", permissions: [{ type: "super-admin", action: "manage" }] };
  const publish = { ...target, is_published: false };
  assert.equal((await actions.publishMatrixAction(12, publish)).success, true);
  const placeholder = { ...payload, broker_id: 0, is_placeholder: true };
  delete placeholder.amount_id;
  assert.equal((await actions.saveMatrixAction(placeholder)).success, true);
  const futures = { ...payload, category_id: 3, step_id: 6, step_slug: "third", amount_id: 9 };
  const futuresPlaceholder = { ...placeholder, category_id: 3, step_id: 6, step_slug: "third" };
  for (const input of [futures, futuresPlaceholder]) {
    assert.equal((await actions.saveMatrixAction(input)).success, true);
    const [, sent] = writes.pop();
    assert.equal(sent.category_id, 3);
    assert.equal(Object.hasOwn(sent, "assetclass_affiliate_link"), false);
  }
  user = null;
  assert.equal((await actions.cloneMatrixAction(12, target)).success, false);
  const savedMatrix = [[{ ...cell, type: "text" }]];
  assert.deepEqual(writes, [
    ["/challenges/12", { ...payload, matrix: savedMatrix }], ["/challenges/12/clone", target],
    ["/challenges/12/publish", publish], ["/challenges/matrix/placeholders", { ...placeholder, matrix: savedMatrix }],
  ]);
});
