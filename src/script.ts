import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { add, addDragEventListener, create, filterMap, get, moveArrayItem, mul, normalizedAll, num, removeAllChildren } from "./util.js";
import * as solutions from "./solutions/api.js";
import { dev } from "./equations.js";
import { transformations } from "./transformation.js";



const main = get("main")

const url = new URLSearchParams(window.location.search)
var formula:Expr = dev[Number(url.get("level"))] ?? num(0)

update()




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
	owner:Expr
}

const draggingDisplay = get("dragging")
window.addEventListener("mousemove", e => {
	draggingDisplay.style.top  = String(e.pageY)
	draggingDisplay.style.left = String(e.pageX)
})

function variadicOperation(
	expr:VarOpp,
	className:string,
	button:(left:Expr|undefined,right:Expr|undefined)=>Element|undefined,
	solve:Solution,
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")

	const root = create("div")
	root.className = `value ${className}`
	exprEvents(root)

	for (const [idx, term] of terms.entries()) {

		const el = term.type === "num" && expr.type === "add"
		? createNumber(
			term.value,
			v => {
				terms[idx] = v
				update()
			},
			Math.abs(term.value)
		)
		: render(term, v => {
			terms[idx] = v
			update()
		}, dry)

		const a = terms[idx-1]
		const b = terms[idx]
		
		
		const p = button(a, b)
		if (p) {
			if (!dry) p.addEventListener("click", e => {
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
				owner:expr
			}
			removeAllChildren(draggingDisplay)
			draggingDisplay.append(el.cloneNode(true))
		})

		el.addEventListener("click", e => {
			if (!dragging) return
			if (dragging.owner !== expr) return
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
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const root = create("div")
	root.className = "value " + className
	exprEvents(root)

	const a = render(expr.termA, v => {
		expr.termA = v
		update()
	}, dry)

	if (!dry) button.addEventListener("click", e => {
		e.stopPropagation()
		selectExpression(solve(expr.termA, expr.termB), sel => {
			replace(sel)
		})
	})

	const b = render(expr.termB, v => {
		expr.termB = v
		update()
	}, dry)

	return {root, exprA:a, exprB:b}
}




function createNumber(value:number, replace:(val:Expr)=>void, renderValue?:number, dry = false) {
	const root = create("span")
	root.className = "value number noselect"
	root.textContent = renderValue === undefined ? String(value) : String(renderValue)
	exprEvents(root)

	if (!dry) root.addEventListener("click", e => {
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




function createAddition(expr:AddExpr, replace:(val:Expr)=>void, dry:boolean) {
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
		replace,
		dry
	)
}




function createMultiplication(expr:MulExpr, replace:(val:Expr)=>void, dry:boolean) {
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
		replace,
		dry
	)
}




function createDivision(expr:DivExpr, replace:(val:Expr)=>void, dry:boolean):HTMLDivElement {

	const line = create("div")
	line.className = "fraction-line"

	const {root, exprA, exprB} = binaryOperation(
		line,
		expr,
		"division",
		solutions.div,
		replace,
		dry
	)

	root.append(exprA)
	root.append(line)
	root.append(exprB)

	return root
}




function createPower(expr:PowExpr, replace:(val:Expr)=>void, dry:boolean):HTMLDivElement {
	const symbol = create("span")
	symbol.textContent = "^"
	const {root, exprA, exprB} = binaryOperation(
		symbol,
		expr,
		"power",
		solutions.pow,
		replace,
		dry
	)

	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function createRoot(expr:RootExpr, replace:(val:Expr)=>void, dry:boolean):HTMLDivElement {
	const symbol = create("span")
	symbol.textContent = "√"
	
	const {root, exprA, exprB} = binaryOperation(
		symbol,
		expr,
		"root",
		solutions.root,
		replace,
		dry
	)
	
	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function render(expr: Expr, replace:(val:Expr)=>void, dry = false):Element {
	//replace is passed through two functions
	switch (expr.type) {
		case "num":
			return createNumber(expr.value, replace, undefined, dry)

		case "add":
			return createAddition(expr, replace, dry)

		case "mul":
			return createMultiplication(expr, replace, dry)

		case "div":
			return createDivision(expr, replace, dry)

		case "pow":
			return createPower(expr, replace, dry)

		case "root":
			return createRoot(expr, replace, dry)

		default:
			const err = create("span")
			err.textContent = "Error: not supported"
			return err
	}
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
		const preview = render(result, ()=>{}, true) // render dry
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

function exprEvents(exprEl:HTMLElement) {
	exprEl.addEventListener("mouseover", e => {
		e.stopPropagation()
		if (selected) selected.classList.remove("selected")
		exprEl.classList.add("selected")
		selected = exprEl
	})
}

