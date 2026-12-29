/**
 * Basic dice rolling utilities for The Ninth Age simulator
 */

/**
 * Roll a single D6
 * @returns A random number between 1 and 6 (inclusive)
 */
export function rollD6(): number {
	return Math.floor(Math.random() * 6) + 1;
}

/**
 * Roll a D3 (simulated as (D6+1)/2 rounded down)
 * @returns A random number between 1 and 3 (inclusive)
 */
export function rollD3(): number {
	return Math.ceil(rollD6() / 2);
}

/**
 * Roll multiple dice and return the sum.
 * With "min" or "max", one extra die is rolled and the highest or lowest die is discarded.
 * @param count Number of dice to sum
 * @param rollDie Function that rolls a single die
 * @param mode "min" keeps the lowest dice, "max" keeps the highest dice
 * @returns Sum of the kept dice
 */
function rollSum(count: number, rollDie: () => number, mode?: "min" | "max"): number {
	const diceToRoll = mode ? count + 1 : count;
	let sum = 0;
	let lowest = Number.POSITIVE_INFINITY;
	let highest = 0;
	for (let i = 0; i < diceToRoll; i++) {
		const roll = rollDie();
		sum += roll;
		lowest = Math.min(lowest, roll);
		highest = Math.max(highest, roll);
	}

	if (mode === "min") return sum - highest;
	if (mode === "max") return sum - lowest;
	return sum;
}

/**
 * Roll casting dice based on bound spell rules
 * - Regular spell: all D6
 * - Bound spell: first die is D6, rest are D3
 * @param count Number of dice to roll
 * @param isBoundSpell Whether this is a bound spell
 * @returns Array of individual die rolls
 */
export function rollCastingDice(count: number, isBoundSpell: boolean): number[] {
	const rolls: number[] = [];
	for (let i = 0; i < count; i++) {
		if (isBoundSpell && i > 0) {
			rolls.push(rollD3());
		} else {
			rolls.push(rollD6());
		}
	}
	return rolls;
}

/**
 * Roll multiple D6 dice and return each individual roll
 * @param count Number of dice to roll
 * @returns Array of individual die rolls
 */
export function rollDispelDice(count: number): number[] {
	const rolls: number[] = [];
	for (let i = 0; i < count; i++) {
		rolls.push(rollD6());
	}
	return rolls;
}

/**
 * Parse dice expression and return the result
 * Supports: "d6", "2d6", "d3", "2d6+3", "d3+1", or plain numbers
 * Minimized/maximized rolls: "d6min", "2d6max", "2d3max+1" (roll one extra die, keep the lowest/highest)
 * @param expression The dice expression to parse
 * @returns The result of rolling the expression
 */
export function parseDiceExpression(expression: string | number): number {
	// If it's already a number, return it
	if (typeof expression === "number") {
		return expression;
	}

	// Remove all whitespace
	const expr = expression.replace(/\s+/g, "").toLowerCase();

	// If it's just a plain number string
	if (/^\d+$/.test(expr)) {
		return Number.parseInt(expr, 10);
	}

	// Match pattern: [count]d[sides][min|max][+/-modifier]
	// Examples: "d6", "2d6", "d3", "2d6+3", "3d3+1", "2d6max", "d3min+1"
	const match = expr.match(/^(\d*)d([36])(min|max)?([+-]\d+)?$/);

	if (!match) {
		throw new Error(`Invalid dice expression: ${expression}`);
	}

	const count = match[1] ? Number.parseInt(match[1], 10) : 1;
	const rollDie = match[2] === "3" ? rollD3 : rollD6;
	const mode = match[3] as "min" | "max" | undefined;
	const modifier = match[4] ? Number.parseInt(match[4], 10) : 0;

	return rollSum(count, rollDie, mode) + modifier;
}

/**
 * Check whether a value is a dice expression that parseDiceExpression accepts
 * @param expression The dice expression to check
 * @returns True if the expression is valid
 */
export function isValidDiceExpression(expression: string | number): boolean {
	try {
		parseDiceExpression(expression);
		return true;
	} catch {
		return false;
	}
}

/**
 * Check if a die roll should be rerolled based on split success/failure reroll types.
 * A die can only be rerolled once - this function determines if ANY reroll applies.
 * @param roll The original roll value (1-6)
 * @param target The target number needed to succeed
 * @param failureReroll Type of failure reroll: 'none' | '1s' | 'all'
 * @param successReroll Type of success reroll: 'none' | '6s' | 'all'
 * @returns True if the roll should be rerolled
 */
export function shouldRerollSplit(
	roll: number,
	target: number | "auto" | "none",
	failureReroll: "none" | "1s" | "all",
	successReroll: "none" | "6s" | "all",
): boolean {
	if (failureReroll === "none" && successReroll === "none") return false;

	let rollIsSuccess: boolean;
	if (target === "auto") rollIsSuccess = true;
	else if (target === "none") rollIsSuccess = false;
	else rollIsSuccess = roll >= target;

	if (!rollIsSuccess) {
		if (failureReroll === "all" || (failureReroll === "1s" && roll === 1)) return true;
	} else {
		if (successReroll === "all" || (successReroll === "6s" && roll === 6)) return true;
	}

	return false;
}

/**
 * Check if a roll succeeds based on the target
 * @param roll The die roll value (1-6)
 * @param target The target number or special value
 * @returns True if the roll succeeds
 */
export function isSuccess(roll: number, target: number | "auto" | "none"): boolean {
	if (target === "auto") {
		return true;
	}
	if (target === "none") {
		return false;
	}
	return roll >= target;
}
