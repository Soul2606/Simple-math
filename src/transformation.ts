import type { Expr, NumExpr } from "./types"
import { add, mul, num, primeFactorization } from "./util.js"

type Trans = (x:number)=>Expr|undefined

export const transformations:Trans[] = [
	// x = (x-1) + 1
	x => {
		return add(
			num(x - 1),
			num(1)
		)
	},
	// Factor
	x => {
		return mul(
			...primeFactorization(x).map(num)
		)
	},
]
