import { expect, it } from "vitest";
import { accountInitials } from "./account-initials";

it.each([
  ["Ada Lovelace", "AL"],
  ["Ada King Lovelace", "AL"],
  ["ada", "AD"],
  ["x", "X"],
  ["émile zola", "ÉZ"],
  ["", "?"],
  ["--", "?"],
])("shows %j as %s", (label, initials) => {
  expect(accountInitials(label)).toBe(initials);
});
