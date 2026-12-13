import { test } from "node:test";
import assert from "node:assert/strict";
import { PHOTO_MAX_BYTES, isJpeg, isSafePhotoName, newPhotoName } from "./photo";

const UUID = "123e4567-e89b-12d3-a456-426614174000";

test("isJpeg accepts the JPEG signature and rejects PNG, empty and short input", () => {
  assert.equal(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00])), true);
  assert.equal(isJpeg(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), false);
  assert.equal(isJpeg(new Uint8Array([])), false);
  assert.equal(isJpeg(new Uint8Array([0xff, 0xd8])), false);
});

test("newPhotoName builds <id>-<uuid>.jpg", () => {
  assert.equal(newPhotoName(12, UUID), `12-${UUID}.jpg`);
});

test("isSafePhotoName accepts generated names only", () => {
  assert.equal(isSafePhotoName(newPhotoName(7, UUID)), true);
  for (const bad of ["../x.jpg", "7-../../etc.jpg", `7-${UUID}.png`, `${UUID}.jpg`, "", `7-${UUID}.jpg/`, `a\\7-${UUID}.jpg`]) {
    assert.equal(isSafePhotoName(bad), false, bad);
  }
});

test("PHOTO_MAX_BYTES is 2 MB", () => {
  assert.equal(PHOTO_MAX_BYTES, 2 * 1024 * 1024);
});
