import test from "node:test";
import assert from "node:assert/strict";
import { safeDownloadName, formatFileSize } from "../src/file-utils.js";
test("download names cannot contain directory traversal or control characters", () => {
  assert.equal(safeDownloadName("../../private/report.pdf"), "report.pdf");
  assert.equal(safeDownloadName("C:\\private\\report.pdf"), "report.pdf");
  assert.equal(safeDownloadName("report\n.pdf"), "report_.pdf");
  assert.equal(safeDownloadName(""), "arquivo");
});
test("missing and negative sizes do not show misleading values", () => {
  assert.equal(formatFileSize(-1), "Tamanho não informado");
  assert.equal(formatFileSize(1048576), "1 MB");
});
