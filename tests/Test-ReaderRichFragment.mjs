import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { verifyReaderFragment } from "./reader-rich-fragment.mjs";

const fixture = readFileSync(new URL("reader-rich-control.html", import.meta.url), "utf8");
const fragment = fixture.split("<!--StartFragment-->")[1].split("<!--EndFragment-->")[0];
const expected = JSON.parse(readFileSync(new URL("reader-rich-control.expected.json", import.meta.url), "utf8"));

const positive = verifyReaderFragment(fragment, expected);
assert.equal(positive.blockedImages, 1);
assert.equal(positive.eligible, false);
assert.match(positive.html, /Image not loaded: SAMPLE IMAGE/u);
assert.doesNotMatch(positive.html, /<img|src=/u);
assert.match(positive.html, /href="#target"/u);

const withoutImage = fragment.replace(/<img [^>]+>/u, "");
const textOnly = {
  text: expected.text.replace(" SAMPLE IMAGE", ""),
  elements: expected.elements.filter(({ tag }) => tag !== "img"),
};
assert.equal(verifyReaderFragment(withoutImage, textOnly).eligible, true);
for (const altered of [
  withoutImage.replace(' id="target"', ""),
  withoutImage.replace('<h1>', '<h1 id="target">'),
]) {
  const verdict = verifyReaderFragment(altered, textOnly);
  assert.equal(verdict.unresolvedLinks, 1);
  assert.equal(verdict.eligible, false);
}

const source = "https://mail.example.invalid/thread?account=1#mail-route";
const copiedLocal = withoutImage.replace('href="#target"', 'href="https://mail.example.invalid/thread?account=1#target"');
const normalized = verifyReaderFragment(copiedLocal, textOnly, source);
assert.equal(normalized.normalizedLinks, 1);
assert.match(normalized.html, /href="#target"/u);
assert.throws(() => verifyReaderFragment(copiedLocal, textOnly));
assert.throws(() => verifyReaderFragment(copiedLocal, textOnly, source.replace("account=1", "account=2")));
assert.throws(() => verifyReaderFragment(copiedLocal.replace(' id="target"', ""), textOnly, source));
const externalHref = "https://example.invalid/reference?edition=2&part=1#target";
const external = withoutImage.replace("part=1", "part=1#target");
const externalExpected = {
  ...textOnly,
  elements: textOnly.elements.map((entry) => entry.text === "REFERENCE LINK" ? { ...entry, href: externalHref } : entry),
};
const notRewritten = verifyReaderFragment(external, externalExpected, source);
assert.equal(notRewritten.normalizedLinks, 0);
assert.match(notRewritten.html, /part=1#target/u);

const mutations = [
  fragment.replace("<h1>ALPHA HEADING</h1>", ""),
  fragment.replace('<h2 id="target">CHARLIE TARGET</h2>', ""),
  fragment.replace("edition=2", "edition=3"),
  fragment.replace('href="#target"', 'href="https://example.invalid/message#target"'),
  fragment.replace("SAMPLE IMAGE", "Different alt text"),
  fragment.replace("<td>SECOND CELL</td></tr>", "</tr><tr><td>SECOND CELL</td></tr>"),
  fragment.replace('scope="col"', 'scope="row"'),
  fragment.replace('href="#target"', 'href="javas&#99;ript:alert(1)"'),
  fragment.replace("BRAVO PARAGRAPH", "BRAVO PARAGRAPH<script>bad()</script>"),
  fragment.replace("<h1>", "<h1 hidden>"),
  fragment + "<svg><script>bad()</script></svg>",
];
for (const mutated of mutations) assert.throws(() => verifyReaderFragment(mutated, expected));

const untrustedAttrs = fragment.replace("<h1>", '<h1 style="background:url(https://example.invalid/track)" onclick="bad()">')
  .replace('<img alt=', '<img srcset="https://example.invalid/pixel" onerror="bad()" alt=');
const sanitized = verifyReaderFragment(untrustedAttrs, expected);
assert.doesNotMatch(sanitized.html, /onclick|onerror|srcset|style=|\/track|\/pixel/u);
console.log(`PASS: rich structure, safe serialization, image fallback, broken anchor detection and ${mutations.length} rejected mutations.`);
