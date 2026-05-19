import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { add, create, get, mul, normalizedAll, num, removeAllChildren } from "./util.js";
import * as solutions from "./solutions/api.js";
import { dev } from "./equations.js";



const main = get("main")


var formula:Expr = dev[4]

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




function variadicOperation(
	expr:VarOpp,
	className:string,
	button:(left:Expr,right:Expr)=>Element,
	solve:Solution,
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")
	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, term] of terms.entries()) {

		const el = term.type === "num" && expr.type === "add"
		? createNumber(Math.abs(term.value))
		: render(term, v => {
			terms[idx] = v
			update()
		}, dry)

		if (precedence(expr) > precedence(term)) {
			root.append(createParentheses(el))
		} else {
			root.append(el)
		}

		if (idx === terms.length - 1) continue

		const a = terms[idx]
		const b = terms[idx+1]
		if (!a || !b) throw new Error("Missing left and right expression");
		
		const p = button(a, b)

		if (!dry) p.addEventListener("click", e => {
			e.preventDefault()
			const a = terms[idx]
			const b = terms[idx+1]
			if (!a || !b) return
		
			selectExpression(solve(a, b), ()=>{}, results=>{
				if (terms.length <= 2) {
					replace(results)
				} else {
					terms[idx] = results
					terms.splice(idx + 1, 1)
					update()
				}
			})
				
			
		})

		root.append(p)
	}

	return root
}




function binaryOperation(
	button:Element,
	expr:BinOpp,
	solve:Solution,
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const a = render(expr.termA, v => {
		expr.termA = v
		update()
	}, dry)

	if (!dry) button.addEventListener("click", () => {
		selectExpression(solve(expr.termA, expr.termB), replace)
	})

	const b = render(expr.termB, v => {
		expr.termB = v
		update()
	}, dry)

	return {exprA:a, exprB:b}
}




function createNumber(value:number) {
	const root = create("span")
	root.className = "value number"
	root.textContent = String(value)
	return root
}




function createAddition(expr:AddExpr, replace:(val:Expr)=>void, dry:boolean) {
	return variadicOperation(
		expr,
		"addition",
		(left, right) => {
			const span = create("span")
			span.textContent = right.type === "num" && right.value < 0 ? "-" : "+"
			return span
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
		()=>{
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
	const root = create("div")
	root.className = "value division"

	const line = create("div")
	line.className = "fraction-line"

	const {exprA, exprB} = binaryOperation(
		line,
		expr,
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
	const root = create("div")
	root.className = "value power"

	const symbol = create("span")
	symbol.textContent = "^"
	const {exprA, exprB} = binaryOperation(
		symbol,
		expr,
		solutions.pow,
		replace,
		dry
	)

	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function createRoot(expr:RootExpr, replace:(val:Expr)=>void, dry:boolean) {
	const root = create("div")
	root.className = "value root"

	const symbol = create("span")
	symbol.textContent = "√"
	
	const {exprA, exprB} = binaryOperation(
		symbol,
		expr,
		solutions.root,
		replace,
		dry
	)
	
	root.append(exprA)
	root.append(symbol)
	root.append(exprB)

	return root
}




function render(expr: Expr, replace:(val:Expr)=>void, dry = false) {
	//replace is passed through two functions
	switch (expr.type) {
		case "num":
			return createNumber(expr.value)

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
function selectExpression(expressions:Expr[], replace:(val:Expr)=>void, onSelect?:(sel:Expr)=>void) {
	const exps = expressions
	if (exps.length === 0) return
	if (exps.length === 1) {
		if (onSelect) onSelect(exps[0]!)
		replace(exps[0]!)
		return
	}
	dialogue.showModal()
	removeAllChildren(options)
	for (const result of exps) {
		const preview = render(result, ()=>{}, true) // render dry
		preview.addEventListener("click", () => {
			if (onSelect) onSelect(result)
			replace(result)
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

