import { Attribution } from "ox/erc8021";
export function builderCodeSuffix(code, { required = false } = {}) {
  const value = code?.trim();
  if (!value) {
    if (required) throw Error("Base Builder Code is missing. No transaction sent.");
    return undefined;
  }
  if (!/^[A-Za-z0-9_-]{1,255}$/.test(value)) throw Error("Invalid Base Builder Code. No transaction sent.");
  return Attribution.toDataSuffix({ codes: [value] });
}
