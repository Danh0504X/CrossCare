const password = require("../dist/src/modules/auth/password.js");

test("hashes with per-account salts and only verifies the original password", async () => {
  const original = "local-test-only-value";
  const first = await password.hashPassword(original);
  const second = await password.hashPassword(original);
  expect(first).not.toBe(second);
  expect(first).not.toContain(original);
  await expect(password.verifyPassword(original, first)).resolves.toBe(true);
  await expect(password.verifyPassword("different", first)).resolves.toBe(
    false,
  );
});
