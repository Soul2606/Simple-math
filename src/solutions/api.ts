import type { Expr, Solution } from "../types";
import { filterMap, normalized } from "../util.js";
import { solutions as sAdd } from "./add.js";
import { solutions as sMul } from "./mult.js";
import { solutions as sDiv } from "./div.js";
import { solutions as sPow } from "./pow.js";
import { solutions as sRoot } from "./root.js";

function base(a:Expr, b:Expr, solutions:Solution[]):Expr[] {
	return filterMap(solutions, f => {
		let res = f(a,b)
		if (res === undefined) return undefined
		switch (res.type) {
			case "add":
			case "mul":
				res = normalized(res)
				break;
		}
		return res
	})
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