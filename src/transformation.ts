import type { Expr, NumExpr } from "./types"
import { add, num } from "./util"

type Trans = (val:number)=>Expr|undefined

export const transformations:Trans[] = [
	// x = (x-1) + 1
	val => {
		return add(
			num(val - 1),
			num(1)
		)
	},
]
