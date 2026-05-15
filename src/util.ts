import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, NumExpr, PowExpr, RootExpr, VarOpp } from "./types";

export function get<T extends HTMLElement = HTMLElement>(id:string) {
	const el = document.getElementById(id)
	if (!el) {
		throw new Error(`Cannot get element from id: ${id}`);
	}
	return el as T
}




export function getAll<T extends HTMLElement = HTMLElement>(className:string) {
	return Array.from(document.querySelectorAll<T>("."+className))
}




export function create<K extends keyof HTMLElementTagNameMap>(
	element: K,
	ns?: string
): HTMLElementTagNameMap[K] {
	if (ns) return document.createElementNS(ns, element) as HTMLElementTagNameMap[K]
	return document.createElement(element)
}




export function removeAllChildren(element:HTMLElement) {
	while (element.hasChildNodes()) {
		element.firstChild?.remove()
	}
}




export function filterMap<R, T>(arr:T[], func:(val:T, idx:number)=>R|undefined) {
	const map:R[] = []
	for (const [idx, val] of arr.entries()) {
		const res = func(val, idx)
		if (res !== undefined) map.push(res)
	}
	return map
}




export function equal(a:Expr, b:Expr):boolean {
	if (b.type !== a.type) return false
	switch (a.type) {
		case "num":
			//@ts-ignore
			return equalNum(a, b)
		case "add":
		case "mul":
			//@ts-ignore
			return equalVariadic(a, b)
		case "div":
		case "pow":
		case "root":
			//@ts-ignore
			return equalBinary(a,b)
	
		default:
			return false
	}
}




function equalNum(a:NumExpr, b:NumExpr):boolean {
	return a.value === b.value
}




function equalVariadic(a:VarOpp, b:VarOpp):boolean {
	if (a.type !== b.type) return false
	if (a.terms.length !== b.terms.length) return false
	const used:number[] = []
	return a.terms.every(av => {
		return b.terms.some((bv, idx) => {
			if (used.includes(idx)) return
			if (equal(av, bv)) {
				used.push(idx)
				return true
			}
		})
	})
}




function equalBinary(a:BinOpp, b:BinOpp):boolean {
	if (a.type !== b.type) return false
	return equal(a.termA, b.termA) && equal(a.termB, b.termB)
}




export function normalized(expr: VarOpp):Expr {

	const result:Expr[] = []

	function recurse(terms: Expr[]) {
		for (const term of terms) {
			if (term.type === expr.type) {
				recurse(term.terms)
			} else {
				result.push(term)
			}
		}
	}

	recurse(expr.terms)
	if (result.length === 1) return result[0]!
	return {
		type:expr.type,
		terms:result
	}
}




export function num(value:number):NumExpr {
	return {
		type:"num",
		value
	}
}

export function add(...terms:Expr[]):AddExpr {
	return {
		type:"add",
		terms
	}
}

export function mul(...terms:Expr[]):MulExpr {
	return {
		type:"mul",
		terms
	}
}

export function div(termA:Expr, termB:Expr):DivExpr {
	return {
		type:"div",
		termA,
		termB
	}
}

export function pow(termA:Expr, termB:Expr):PowExpr {
	return {
		type:"pow",
		termA,
		termB
	}
}

export function root(termA:Expr, termB:Expr):RootExpr {
	return {
		type:"root",
		termA,
		termB
	}
}