import type { SolutionDef } from "../types";
import { mul, num, pow } from "../util.js";

export const solutions:SolutionDef[] = [
	// num ^ num = num
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		const s = a.value ** b.value
		if (!Number.isInteger(s)) return
		if (!Number.isFinite(s)) return
		return num(s)
	},
	// (a^b)^c = a^(b*c)
	(a,b) => {
		if (a.type !== "pow") return
		return pow(
			a.termA,
			mul(a.termB, b)
		)
	},
]