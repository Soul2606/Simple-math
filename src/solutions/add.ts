import type { Expr, SolutionDef } from "../types";
import { add, div, same, mul, num } from "../util.js";

export const solutions:SolutionDef[] = [
	// num + num = solve
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		return num(a.value + b.value)
	},
	// x + x = 2x
	(a,b)=>{
		if (!same(a,b)) return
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
		if (!same(termsA[1], termsB[1])) return

		return mul(
			add(
				termsA[0],
				termsB[0]
			),
			termsA[1]
		)
	},
	// a/c + b/c = (a+b)/c
	(a,b)=>{
		if (a.type !== "div" || b.type !== "div") return
		if (!same(a.termB, b.termB)) return
		return div(
			add(a.termA, b.termA),
			a.termB
		)
	},
	// a/b + c/d = (ad+bc)/(bd)
	(a,b)=>{
		if (a.type !== "div" || b.type !== "div") return
		if (same(a.termB, b.termB)) return
		return div(
			add(
				mul(a.termA, b.termB),
				mul(b.termA, a.termB)
			),
			mul(a.termB, b.termB)
		)
	},

]