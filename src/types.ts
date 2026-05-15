export type Expr =
| NumExpr
| VarOpp
| BinOpp

export type VarOpp =
| AddExpr
| MulExpr

export type BinOpp =
| DivExpr
| PowExpr
| RootExpr

export type NumExpr = {
	type: "num"
	value: number
}

export type AddExpr = {
	type: "add"
	terms: Expr[]
}

export type MulExpr = {
	type: "mul"
	terms: Expr[]
}

export type DivExpr = {
	type: "div"
	termA: Expr
	termB: Expr
}

export type PowExpr = {
	type: "pow"
	termA: Expr
	termB: Expr
}

export type RootExpr = {
	type: "root"
	termA: Expr
	termB: Expr
}

export type Solution = (a:Expr, b:Expr)=>Expr|undefined

export type SolutionDef = (a:Expr, b:Expr)=>Expr|Expr[]|undefined