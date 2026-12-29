/**
 * Unit tests for dice rolling utilities
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import {
	isSuccess,
	parseDiceExpression,
	rollCastingDice,
	rollD3,
	rollD6,
	rollDispelDice,
	shouldRerollSplit,
} from "./dice";

describe("rollD6", () => {
	it("should return a number between 1 and 6", () => {
		for (let i = 0; i < 100; i++) {
			const result = rollD6();
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(6);
			expect(Number.isInteger(result)).toBe(true);
		}
	});

	it("should produce all possible values over many rolls", () => {
		const results = new Set<number>();
		for (let i = 0; i < 1000; i++) {
			results.add(rollD6());
		}
		// With 1000 rolls, we should see all 6 values
		expect(results.size).toBe(6);
	});
});

describe("rollD3", () => {
	it("should return a number between 1 and 3", () => {
		for (let i = 0; i < 100; i++) {
			const result = rollD3();
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(3);
			expect(Number.isInteger(result)).toBe(true);
		}
	});

	it("should produce all possible values over many rolls", () => {
		const results = new Set<number>();
		for (let i = 0; i < 500; i++) {
			results.add(rollD3());
		}
		expect(results.size).toBe(3);
	});
});

describe("rollCastingDice", () => {
	it("should roll all D6 for regular spells", () => {
		for (let i = 0; i < 50; i++) {
			const rolls = rollCastingDice(3, false);
			expect(rolls).toHaveLength(3);
			for (const roll of rolls) {
				expect(roll).toBeGreaterThanOrEqual(1);
				expect(roll).toBeLessThanOrEqual(6);
			}
		}
	});

	it("should roll first D6 then D3s for bound spells", () => {
		for (let i = 0; i < 50; i++) {
			const rolls = rollCastingDice(4, true);
			expect(rolls).toHaveLength(4);
			// First die should be D6
			expect(rolls[0]).toBeGreaterThanOrEqual(1);
			expect(rolls[0]).toBeLessThanOrEqual(6);
			// Rest should be D3 (1-3)
			for (let j = 1; j < rolls.length; j++) {
				expect(rolls[j]).toBeGreaterThanOrEqual(1);
				expect(rolls[j]).toBeLessThanOrEqual(3);
			}
		}
	});

	it("should handle single die bound spell (all D6)", () => {
		for (let i = 0; i < 50; i++) {
			const rolls = rollCastingDice(1, true);
			expect(rolls).toHaveLength(1);
			expect(rolls[0]).toBeGreaterThanOrEqual(1);
			expect(rolls[0]).toBeLessThanOrEqual(6);
		}
	});

	it("should produce lower averages for bound spells", () => {
		let regularSum = 0;
		let boundSum = 0;
		const iterations = 1000;

		for (let i = 0; i < iterations; i++) {
			regularSum += rollCastingDice(4, false).reduce((a, b) => a + b, 0);
			boundSum += rollCastingDice(4, true).reduce((a, b) => a + b, 0);
		}

		const regularAvg = regularSum / iterations;
		const boundAvg = boundSum / iterations;

		// Regular 4d6 avg ~14, Bound 1d6+3d3 avg ~9
		expect(regularAvg).toBeGreaterThan(boundAvg);
		expect(regularAvg).toBeGreaterThan(12);
		expect(boundAvg).toBeLessThan(11);
	});
});

describe("rollDispelDice", () => {
	it("should roll all D6", () => {
		for (let i = 0; i < 50; i++) {
			const rolls = rollDispelDice(5);
			expect(rolls).toHaveLength(5);
			for (const roll of rolls) {
				expect(roll).toBeGreaterThanOrEqual(1);
				expect(roll).toBeLessThanOrEqual(6);
			}
		}
	});

	it("should return empty array for 0 dice", () => {
		const rolls = rollDispelDice(0);
		expect(rolls).toHaveLength(0);
	});

	it("should handle single die", () => {
		const rolls = rollDispelDice(1);
		expect(rolls).toHaveLength(1);
		expect(rolls[0]).toBeGreaterThanOrEqual(1);
		expect(rolls[0]).toBeLessThanOrEqual(6);
	});
});

describe("parseDiceExpression", () => {
	it("should return a number when given a number", () => {
		expect(parseDiceExpression(10)).toBe(10);
		expect(parseDiceExpression(0)).toBe(0);
		expect(parseDiceExpression(100)).toBe(100);
	});

	it("should parse plain number strings", () => {
		expect(parseDiceExpression("10")).toBe(10);
		expect(parseDiceExpression("5")).toBe(5);
		expect(parseDiceExpression("0")).toBe(0);
	});

	it("should parse d6 expressions", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("d6");
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(6);
		}
	});

	it("should parse d3 expressions", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("d3");
			expect(result).toBeGreaterThanOrEqual(1);
			expect(result).toBeLessThanOrEqual(3);
		}
	});

	it("should parse 2d6 expressions", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("2d6");
			expect(result).toBeGreaterThanOrEqual(2);
			expect(result).toBeLessThanOrEqual(12);
		}
	});

	it("should parse expressions with positive modifiers", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("d6+3");
			expect(result).toBeGreaterThanOrEqual(4);
			expect(result).toBeLessThanOrEqual(9);
		}
	});

	it("should parse expressions with negative modifiers", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("2d6-2");
			expect(result).toBeGreaterThanOrEqual(0);
			expect(result).toBeLessThanOrEqual(10);
		}
	});

	it("should parse complex expressions", () => {
		for (let i = 0; i < 50; i++) {
			const result = parseDiceExpression("3d3+1");
			expect(result).toBeGreaterThanOrEqual(4);
			expect(result).toBeLessThanOrEqual(10);
		}
	});

	it("should handle whitespace", () => {
		expect(() => parseDiceExpression("  d6  ")).not.toThrow();
		expect(() => parseDiceExpression("2d6+3")).not.toThrow();
	});

	it("should throw on invalid expressions", () => {
		expect(() => parseDiceExpression("invalid")).toThrow();
		expect(() => parseDiceExpression("d8")).toThrow(); // Only d3 and d6 supported
		expect(() => parseDiceExpression("2d10")).toThrow();
		expect(() => parseDiceExpression("abc")).toThrow();
	});

	describe("minimized and maximized rolls", () => {
		afterEach(() => {
			vi.restoreAllMocks();
		});

		/** Make the next D6 rolls return the given values */
		function mockD6Rolls(...rolls: number[]) {
			const random = vi.spyOn(Math, "random");
			for (const roll of rolls) {
				random.mockReturnValueOnce((roll - 0.5) / 6);
			}
			return random;
		}

		// D3 results are derived from D6 rolls: 1-2 → 1, 3-4 → 2, 5-6 → 3
		it.each([
			{ expression: "d6max", rolls: [2, 5], expected: 5 },
			{ expression: "d6min", rolls: [2, 5], expected: 2 },
			{ expression: "1d6max", rolls: [6, 1], expected: 6 },
			{ expression: "2d6max", rolls: [3, 1, 6], expected: 9 },
			{ expression: "2d6min", rolls: [3, 1, 6], expected: 4 },
			{ expression: "3d6max", rolls: [4, 4, 2, 5], expected: 13 },
			{ expression: "2d6min", rolls: [5, 5, 5], expected: 10 },
			{ expression: "d3max", rolls: [1, 6], expected: 3 },
			{ expression: "d3min", rolls: [1, 6], expected: 1 },
			{ expression: "2d3max", rolls: [1, 4, 6], expected: 5 },
			{ expression: "2d3min", rolls: [1, 4, 6], expected: 3 },
			{ expression: "2d6max+3", rolls: [3, 1, 6], expected: 12 },
			{ expression: "d3min-1", rolls: [4, 6], expected: 1 },
			{ expression: " 2D6 MAX + 1 ", rolls: [3, 1, 6], expected: 10 },
		])("should resolve $expression with rolls $rolls to $expected", ({ expression, rolls, expected }) => {
			const random = mockD6Rolls(...rolls);
			expect(parseDiceExpression(expression)).toBe(expected);
			expect(random).toHaveBeenCalledTimes(rolls.length);
		});

		it("should not roll an extra die without min or max", () => {
			const random = mockD6Rolls(3, 1);
			expect(parseDiceExpression("2d6")).toBe(4);
			expect(random).toHaveBeenCalledTimes(2);
		});

		it.each(["max", "6max", "d6maxmin", "d6mid", "d6+1max", "maxd6", "d8max"])("should reject %s", (expression) => {
			expect(() => parseDiceExpression(expression)).toThrow();
		});
	});
});

describe("isSuccess", () => {
	it("should check if roll meets or exceeds target", () => {
		expect(isSuccess(4, 4)).toBe(true);
		expect(isSuccess(5, 4)).toBe(true);
		expect(isSuccess(6, 4)).toBe(true);
		expect(isSuccess(3, 4)).toBe(false);
		expect(isSuccess(2, 4)).toBe(false);
		expect(isSuccess(1, 4)).toBe(false);
	});

	it("should handle auto-success", () => {
		expect(isSuccess(1, "auto")).toBe(true);
		expect(isSuccess(6, "auto")).toBe(true);
	});

	it("should handle auto-fail", () => {
		expect(isSuccess(1, "none")).toBe(false);
		expect(isSuccess(6, "none")).toBe(false);
	});

	it("should work with all target numbers", () => {
		expect(isSuccess(2, 2)).toBe(true);
		expect(isSuccess(1, 2)).toBe(false);
		expect(isSuccess(6, 6)).toBe(true);
		expect(isSuccess(5, 6)).toBe(false);
	});
});

describe("shouldRerollSplit", () => {
	describe("both none", () => {
		it("should never reroll when both are none", () => {
			expect(shouldRerollSplit(1, 4, "none", "none")).toBe(false);
			expect(shouldRerollSplit(6, 4, "none", "none")).toBe(false);
			expect(shouldRerollSplit(3, 4, "none", "none")).toBe(false);
			expect(shouldRerollSplit(4, 4, "none", "none")).toBe(false);
		});
	});

	describe("failure rerolls only", () => {
		it("should reroll 1s when failure reroll is 1s", () => {
			expect(shouldRerollSplit(1, 4, "1s", "none")).toBe(true);
			expect(shouldRerollSplit(2, 4, "1s", "none")).toBe(false);
			expect(shouldRerollSplit(3, 4, "1s", "none")).toBe(false);
			expect(shouldRerollSplit(4, 4, "1s", "none")).toBe(false); // success, not 1
			expect(shouldRerollSplit(6, 4, "1s", "none")).toBe(false); // success, not 1
		});

		it("should reroll all fails when failure reroll is all", () => {
			expect(shouldRerollSplit(1, 4, "all", "none")).toBe(true);
			expect(shouldRerollSplit(2, 4, "all", "none")).toBe(true);
			expect(shouldRerollSplit(3, 4, "all", "none")).toBe(true);
			expect(shouldRerollSplit(4, 4, "all", "none")).toBe(false); // success
			expect(shouldRerollSplit(5, 4, "all", "none")).toBe(false); // success
			expect(shouldRerollSplit(6, 4, "all", "none")).toBe(false); // success
		});
	});

	describe("success rerolls only", () => {
		it("should reroll 6s when success reroll is 6s", () => {
			expect(shouldRerollSplit(1, 4, "none", "6s")).toBe(false); // fail, not 6
			expect(shouldRerollSplit(4, 4, "none", "6s")).toBe(false); // success but not 6
			expect(shouldRerollSplit(5, 4, "none", "6s")).toBe(false); // success but not 6
			expect(shouldRerollSplit(6, 4, "none", "6s")).toBe(true); // success and 6
		});

		it("should reroll all successes when success reroll is all", () => {
			expect(shouldRerollSplit(1, 4, "none", "all")).toBe(false); // fail
			expect(shouldRerollSplit(2, 4, "none", "all")).toBe(false); // fail
			expect(shouldRerollSplit(3, 4, "none", "all")).toBe(false); // fail
			expect(shouldRerollSplit(4, 4, "none", "all")).toBe(true); // success
			expect(shouldRerollSplit(5, 4, "none", "all")).toBe(true); // success
			expect(shouldRerollSplit(6, 4, "none", "all")).toBe(true); // success
		});
	});

	describe("combined rerolls", () => {
		it("should reroll both 1s and 6s when both are set", () => {
			expect(shouldRerollSplit(1, 4, "1s", "6s")).toBe(true); // 1 is a fail
			expect(shouldRerollSplit(2, 4, "1s", "6s")).toBe(false); // fail but not 1
			expect(shouldRerollSplit(4, 4, "1s", "6s")).toBe(false); // success but not 6
			expect(shouldRerollSplit(6, 4, "1s", "6s")).toBe(true); // 6 is a success
		});

		it("should reroll all dice when both are all", () => {
			expect(shouldRerollSplit(1, 4, "all", "all")).toBe(true); // fail -> reroll
			expect(shouldRerollSplit(2, 4, "all", "all")).toBe(true); // fail -> reroll
			expect(shouldRerollSplit(3, 4, "all", "all")).toBe(true); // fail -> reroll
			expect(shouldRerollSplit(4, 4, "all", "all")).toBe(true); // success -> reroll
			expect(shouldRerollSplit(5, 4, "all", "all")).toBe(true); // success -> reroll
			expect(shouldRerollSplit(6, 4, "all", "all")).toBe(true); // success -> reroll
		});

		it("should handle reroll fails and 6s together", () => {
			expect(shouldRerollSplit(1, 4, "all", "6s")).toBe(true); // fail -> reroll
			expect(shouldRerollSplit(3, 4, "all", "6s")).toBe(true); // fail -> reroll
			expect(shouldRerollSplit(4, 4, "all", "6s")).toBe(false); // success but not 6
			expect(shouldRerollSplit(6, 4, "all", "6s")).toBe(true); // 6 -> reroll
		});
	});

	describe("auto and none targets", () => {
		it("should handle auto-success targets", () => {
			// All rolls are successes when target is auto
			expect(shouldRerollSplit(1, "auto", "all", "none")).toBe(false); // no fails
			expect(shouldRerollSplit(1, "auto", "none", "all")).toBe(true); // all are successes
			expect(shouldRerollSplit(6, "auto", "none", "6s")).toBe(true); // 6 is a success
			expect(shouldRerollSplit(3, "auto", "none", "6s")).toBe(false); // success but not 6
		});

		it("should handle auto-fail targets", () => {
			// All rolls are failures when target is none
			expect(shouldRerollSplit(1, "none", "all", "none")).toBe(true); // all are fails
			expect(shouldRerollSplit(6, "none", "all", "none")).toBe(true); // all are fails
			expect(shouldRerollSplit(1, "none", "1s", "none")).toBe(true); // 1 is a fail
			expect(shouldRerollSplit(6, "none", "1s", "none")).toBe(false); // fail but not 1
			expect(shouldRerollSplit(6, "none", "none", "all")).toBe(false); // no successes
		});
	});
});
