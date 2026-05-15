import type { Expr, Solution, SolutionDef } from "../types";
import { filterMap, normalized } from "../util.js";
import { solutions as sAdd } from "./add.js";
import { solutions as sMul } from "./mult.js";
import { solutions as sDiv } from "./div.js";
import { solutions as sPow } from "./pow.js";
import { solutions as sRoot } from "./root.js";

function base(a:Expr, b:Expr, solutions:SolutionDef[]):Expr[] {
	return filterMap(solutions, f => {
		let res = f(a,b)
		if (res === undefined) return undefined
		res = [res].flat()
		for (const [idx, el] of res.entries()) {
			switch (el.type) {
				case "add":
				case "mul":
					res[idx] = normalized(el)
					break;
			}
		}
		return res
	}).flat()
}



export function add(a:Expr, b:Expr) {
	return base(a,b,sAdd)
}


export function mul(a:Expr, b:Expr) {
	return base(a,b,sMul)
}


export function div(a:Expr, b:Expr) {
	return base(a,b,sDiv)
}


export function pow(a:Expr, b:Expr) {
	return base(a,b,sPow)
}


export function root(a:Expr, b:Expr) {
	return base(a,b,sRoot)
}