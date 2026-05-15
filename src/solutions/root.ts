import type { SolutionDef } from "../types";
import { same } from "../util.js";

export const solutions:SolutionDef[] = [
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		const s = Math.pow(a.value, 1 / b.value)
		if (!Number.isInteger(s)) return
		if (!Number.isFinite(s)) return
		return {
			type:"num",
			value:s
		}
	},
	// (a^b)√b = a
	(a,b) => {
		if (a.type !== "pow") return
		if (!same(a.termB, b)) return
		return a
	},
]