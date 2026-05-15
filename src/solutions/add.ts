import type { Expr, Solution } from "../types";
import { add, equal, mul, num } from "../util.js";

export const solutions:Solution[] = [
	// num + num = solve
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		return num(a.value + b.value)
	},
	// x + x = 2x
	(a,b)=>{
		if (!equal(a,b)) return
		return mul(
			num(2),
			a
		)
	},
	// ax + bx = (a+b)x
	(a,b)=>{
		if (a.type !== "mul" || b.type !== "mul") return
		if (a.terms.length !== 2 || b.terms.length !== 2) return
		const termsA = a.terms as [Expr, Expr]
		const termsB = a.terms as [Expr, Expr]
		if (!equal(termsA[1], termsB[1])) return

		return mul(
			add(
				termsA[0],
				termsB[0]
			),
			termsA[1]
		)
	},
]