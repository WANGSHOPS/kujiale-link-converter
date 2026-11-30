"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  convert,
  extractDesignId,
  parseInputs,
  toSourceUrl,
} = require("./converter.js");

test("converts the supplied panoramic URL", () => {
  const result = convert(
    "https://pano.kujiale.com/cloud/design/3FO37T2Y45MO/show?friendid=3FO4FRTYN4PF&fromqrcode=true",
  );
  assert.equal(result.valid, true);
  assert.equal(result.designId, "3FO37T2Y45MO");
  assert.equal(
    result.sourceUrl,
    "https://www.kujiale.com/pcenter/design/3FO37T2Y45MO/list",
  );
});

test("accepts an existing source URL", () => {
  assert.equal(
    extractDesignId(
      "https://www.kujiale.com/pcenter/design/3FO37RT0HUC9/list",
    ),
    "3FO37RT0HUC9",
  );
});

test("accepts lowercase IDs and returns uppercase output", () => {
  assert.equal(
    toSourceUrl("3fo37t2y45mo"),
    "https://www.kujiale.com/pcenter/design/3FO37T2Y45MO/list",
  );
});

test("rejects unrelated links", () => {
  assert.equal(
    convert("https://www.kujiale.com/design/query/t_xiandai_p_1").valid,
    false,
  );
});

test("parses multiple pasted URLs", () => {
  assert.deepEqual(
    parseInputs(
      "https://pano.kujiale.com/cloud/design/3FO37T2Y45MO/show\nhttps://pano.kujiale.com/cloud/design/3FO37RT0HUC9/show",
    ),
    [
      "https://pano.kujiale.com/cloud/design/3FO37T2Y45MO/show",
      "https://pano.kujiale.com/cloud/design/3FO37RT0HUC9/show",
    ],
  );
});
