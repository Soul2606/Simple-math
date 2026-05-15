import type { SolutionDef } from "../types";
import { div, same, num, root } from "../util.js";

export const solutions:SolutionDef[] = [
	// num / num = num
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		const s = a.value / b.value
		if (!Number.isInteger(s)) return
		return num(s)
	},
	// x / x = 1
	(a,b)=>{
		if (same(a,b)) return num(1)
		return
	},
	// √a / √b = √(a/b)
	(a,b)=>{
		if (a.type !== "root" || b.type !== "root") return
		if (!same(a.termB, b.termB)) return
		return root(
			div(a.termA, a.termA),
			a.termB
		)
	},
]