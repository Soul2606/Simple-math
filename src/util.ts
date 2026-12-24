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




export function same(a:Expr, b:Expr):boolean {
	switch (a.type) {
		case "num":
			if (b.type !== a.type) return false
			return sameNum(a, b)
		case "add":
		case "mul":
			if (b.type !== a.type) return false
			return sameVariadic(a, b)
		case "div":
		case "pow":
		case "root":
			if (b.type !== a.type) return false
			return sameBinary(a,b)
		default:
			return false
	}
}




function sameNum(a:NumExpr, b:NumExpr):boolean {
	return a.value === b.value
}




function sameVariadic(a:VarOpp, b:VarOpp):boolean {
	if (a.type !== b.type) return false
	if (a.terms.length !== b.terms.length) return false
	const used:number[] = []
	return a.terms.every(av => {
		return b.terms.some((bv, idx) => {
			if (used.includes(idx)) return false
			if (same(av, bv)) {
				used.push(idx)
				return true
			}
		})
	})
}




function sameBinary(a:BinOpp, b:BinOpp):boolean {
	if (a.type !== b.type) return false
	return same(a.termA, b.termA) && same(a.termB, b.termB)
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




export function normalizedAll(expr: Expr): Expr {
	if ("terms" in expr) expr = normalized(expr);
	if ("terms" in expr) {
		expr.terms = expr.terms.map(normalizedAll);
	}
	else if ("termA" in expr) {
		expr.termA = normalizedAll(expr.termA);
		expr.termB = normalizedAll(expr.termB);
	}
	return expr;
}




function getFactors(num:number) {
	const factors:number[] = [];
	// Loop up to the number itself
	for (let i = 1; i <= num; i++) {
		if (num % i === 0) {
			factors.push(i);
		}
	}
	return factors;
}




export function primeFactorization(num:number) {
	const factors:number[] = [];
	let divisor = 2;

	while (num >= 2) {
		if (num % divisor === 0) {
			factors.push(divisor);
			num = num / divisor;
		} else {
			divisor++;
		}
	}
	return factors;
}




export function addDragEventListener(
	element:Element,
	onBeginDrag:(e:Event)=>void,
	onMousedown?:(e:Event)=>void
) {
	let down = false
	element.addEventListener("mousedown", e => {
		e.stopPropagation()
		if (onMousedown) onMousedown(e)
		down = true
	})
	element.addEventListener("mouseup", () => {
		down = false
	})
	element.addEventListener("mouseleave", e => {
		if (!down) return
		onBeginDrag(e)
		down = false
	})
}




export function moveArrayItem<T>(arr:T[], from:number, to:number) {
	const copy = [...arr]

	const [item] = copy.splice(from, 1)
	if (item === undefined) return copy
	copy.splice(to, 0, item)

	return copy
}

