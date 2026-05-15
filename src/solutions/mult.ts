import type { SolutionDef } from "../types";
import { add, same, mul, num, pow, div } from "../util.js";

export const solutions:SolutionDef[] = [
	// num * num = num
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		return num(a.value * b.value)
	},
	// x*0 = 0
	(a,b) => {
		if (a.type === "num" && a.value === 0) return num(0)
		if (b.type === "num" && b.value === 0) return num(0)
		return
	},
	// a/b * c/d = (a*c)/(b*d)
	(a,b) => {
		if (a.type !== "div" || b.type !== "div") return
		return div(
			mul(a.termA, b.termA),
			mul(a.termB, b.termB)
		)
	},
	// x*x = x^2
	(a,b) => {
		if (!same(a,b)) return
		return pow(
			a,
			num(2)
		)
	},
	//x^a * x^b = x^(a+b)
	(a,b) => {
		if (a.type !== "pow" || b.type !== "pow") return
		if (!same(a.termA, b.termA)) return
		return pow(
			a.termA,
			add(a.termB, b.termB)
		)
	},
]