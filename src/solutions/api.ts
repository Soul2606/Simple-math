import type { Expr, Solution, SolutionDef } from "../types";
import { filterMap, normalized, normalizedAll } from "../util.js";
import { solutions as sAdd } from "./add.js";
import { solutions as sMul } from "./mult.js";
import { solutions as sDiv } from "./div.js";
import { solutions as sPow } from "./pow.js";
import { solutions as sRoot } from "./root.js";


function base(a:Expr, b:Expr, solutions:SolutionDef[]):Expr[] {
	return filterMap(solutions, f => {
		return f(a,b)
	})
	.flat()
	.map(normalizedAll)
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