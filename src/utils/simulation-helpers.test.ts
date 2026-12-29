import { describe, expect, it } from "vitest";
import { createDefaultInput, validateInput } from "./simulation-helpers";

describe("validateInput", () => {
	it.each(["", "1", "d3", "d6+1", "d3max", "2d6min+1"])("should accept multiple wounds %j", (multipleWounds) => {
		expect(validateInput({ ...createDefaultInput(), multipleWounds })).toBe(true);
	});

	it.each([" ", "d6maxx", "d8", "abc", "d6+"])("should reject multiple wounds %j", (multipleWounds) => {
		expect(validateInput({ ...createDefaultInput(), multipleWounds })).toBe(false);
	});

	it.each(["", " ", "d6maxx"])("should reject number of attacks %j", (numAttacks) => {
		expect(validateInput({ ...createDefaultInput(), numAttacks })).toBe(false);
	});
});
