import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { add, addDragEventListener, create, filterMap, get, moveArrayItem, mul, normalizedAll, num, removeAllChildren } from "./util.js";
import * as solutions from "./solutions/api.js";
import { dev } from "./equations.js";
import { transformations } from "./transformation.js";



const main = get("main")

const url = new URLSearchParams(window.location.search)
var formula:Expr = dev[Number(url.get("level"))] ?? num(0)






function update() {
	formula = normalizedAll(formula)
	console.log(JSON.stringify(formula));

	function replace(value:Expr) {
		formula = value
		update()
	}
	main.replaceChildren(render(formula, replace))
}




var dragging:undefined|{
	draggedIdx:number
	owner:HTMLElement
}

const draggingDisplay = get("dragging")
window.addEventListener("mousemove", e => {
	draggingDisplay.style.top  = String(e.y) + "px"
	draggingDisplay.style.left = String(e.x) + "px"
})

function variadicOperation(
	expr:VarOpp,
	className:string,
	button:(left:Expr|undefined,right:Expr|undefined)=>Element|undefined,
	solve:Solution,
	replace:(val:Expr)=>void
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")

	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, term] of terms.entries()) {

		let el
		if (term.type === "num" && expr.type === "add") {
			el = createNumber(
				term.value,
				v => {
					terms[idx] = v
					update()
				},
				Math.abs(term.value)
			)
			initialize(el)
		} else {
			el = render(term, v => {
				terms[idx] = v
				update()
			})
		}

		const a = terms[idx-1]
		const b = terms[idx]
		
		
		const p = button(a, b)
		if (p) {
			p.addEventListener("click", e => {
				if (dragging) return
				e.preventDefault()
				e.stopPropagation()
				if (a === undefined || b === undefined) return
			
				selectExpression(solve(a, b), sel => {
					if (terms.length <= 2) {
						replace(sel)
					} else {
						terms[idx-1] = sel
						terms.splice(idx, 1)
						update()
					}
				})
					
				
			})
	
			root.append(p)
		}
		

		if (precedence(expr) > precedence(term)) {
			root.append(createParentheses(el))
		} else {
			root.append(el)
		}

		addDragEventListener(el, () => {
			dragging = {
				draggedIdx:idx,
				owner:root
			}
			removeAllChildren(draggingDisplay)
			const clone = render(term, ()=>{}).cloneNode(true) as Element
			clone.classList.remove("selected")
			draggingDisplay.append(clone)
		})

		el.addEventListener("click", e => {
			if (!dragging) return
			if (dragging.owner !== root) return
			expr.terms = moveArrayItem(expr.terms, dragging.draggedIdx, idx)
			dragging = undefined
			removeAllChildren(draggingDisplay)
			update()
		}) 
	}

	return root
}




function binaryOperation(
	button:Element,
	expr:BinOpp,
	className:string,
	solve:Solution,
	replace:(val:Expr)=>void
) {
	const root = create("div")
	root.className = "value " + className

	const a = render(expr.termA, v => {
		expr.termA = v
		update()
	})

	button.addEventListener("click", e => {
		if (dragging) return
		e.stopPropagation()
		selectExpression(solve(expr.termA, expr.termB), sel => {
			replace(sel)
		})
	})

	const b = render(expr.termB, v => {
		expr.termB = v
		update()
	})

	return {root, exprA:a, exprB:b}
}




function createNumber(value:number, replace:(val:Expr)=>void, renderValue?:number) {
	const root = create("span")
	root.className = "value number noselect"
	root.textContent = renderValue === undefined ? String(value) : String(renderValue)

	root.addEventListener("click", e => {
		// If you swap the order of these two following lines. Then the dragging feature will break for deep expressions.
		if (dragging) return
		e.stopPropagation()
		selectExpression(
			filterMap(transformations, f => {
				return f(value)
			}),
			sel => {
				replace(sel)
			}
		)
	})

	return root
}




function createAddition(expr:AddExpr, replace:(val:Expr)=>void) {
	return variadicOperation(
		expr,
		"addition",
		(left, right) => {
			if (!right) return
			if (
				right.type === "num" && right.value < 0
				|| left
			) {
				const span = create("span")
				span.textContent = right.type === "num" && right.value < 0 ? "-" : "+"
				return span
			}
		},
		solutions.add,
		replace
	)
}




function createMultiplication(expr:MulExpr, replace:(val:Expr)=>void) {
	return variadicOperation(
		expr,
		"multiplication",
		(left, right)=>{
			if (!left || !right) return
			const span = create("span")
			span.textContent = "*"
			return span
		},
		solutions.mul,
		replace
	)
}




function createDivision(expr:DivExpr, replace:(val:Expr)=>void):HTMLDivElement {

	const line = create("div")
	line.className = "fraction-line"

	const {root, exprA, exprB} = binaryOperation(
		line,
		expr,
		"division",
		solutions.div,
		replace
	)

	root.append(exprA)
	root.append(line)
	root.append(exprB)

	return root
}




function createPower(expr:PowExpr, replace:(val:Expr)=>void):HTMLDivElement {
	const symbol = create("span")
	symbol.textContent = "^"
	const {root, exprA, exprB} = binaryOperation(
		symbol,
		expr,
		"power",
		solutions.pow,
		replace
	)

	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function createRoot(expr:RootExpr, replace:(val:Expr)=>void):HTMLDivElement {
	const symbol = create("span")
	symbol.textContent = "√"
	
	const {root, exprA, exprB} = binaryOperation(
		symbol,
		expr,
		"root",
		solutions.root,
		replace
	)
	
	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function render(expr: Expr, replace:(val:Expr)=>void):Element {
	let exprEl
	//replace is passed through two functions
	switch (expr.type) {
		case "num":
			exprEl = createNumber(expr.value, replace, undefined)
			break
		case "add":
			exprEl = createAddition(expr, replace)
			break
		case "mul":
			exprEl = createMultiplication(expr, replace)
			break
		case "div":
			exprEl = createDivision(expr, replace)
			break
		case "pow":
			exprEl = createPower(expr, replace)
			break
		case "root":
			exprEl = createRoot(expr, replace)
			break
		default:
			const err = create("span")
			err.textContent = "Error: not supported"
			exprEl = err
			break
	}

	initialize(exprEl)

	return exprEl
}




const dialogue = get<HTMLDialogElement>("solution")
const options = get("solutions")
function selectExpression(expressions:Expr[], onSelect:(sel:Expr)=>void) {
	const exps = expressions

	if (exps.length === 0) return
	if (exps.length === 1) {
		onSelect(exps[0]!)
		return
	}

	dialogue.showModal()
	removeAllChildren(options)

	for (const result of exps) {
		const preview = render(result, ()=>{}).cloneNode(true) // render dry
		preview.addEventListener("click", e => {
			e.stopPropagation()
			onSelect(result)
			removeAllChildren(options)
			dialogue.close()
		})
		options.append(preview)
	}
}




function createParentheses(target:Element) {
	const root = create("div")
	root.className = "parentheses"

	root.append(target)

	return root
}




function precedence(expr:Expr) {
	switch (expr.type) {
		case "num":
			return 999
		case "add":
			return 1
		case "mul":
			return 2
		case "div":
			return 2
		case "pow":
			return 3
		case "root":
			return 3
		default:
			return 0
	}
}




var selected:undefined|HTMLElement
const initialized = new WeakSet<HTMLElement>()

function initialize(exprEl:HTMLElement) {
	if (initialized.has(exprEl)) throw new Error("Already initialized");
	initialized.add(exprEl)
	
	exprEl.addEventListener("mouseover", e => {
		if (dragging && !Array.from(dragging.owner.children).includes(exprEl)) return
		e.stopPropagation()
		if (selected) selected.classList.remove("selected")
		exprEl.classList.add("selected")
		selected = exprEl
	})
}



// !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! update() must be called last !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
update()
