import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { create, get, removeAllChildren } from "./util.js";
import * as solutions from "./solutions/api.js";



const main = get("main")


var formula:Expr = {
	type:"add",
	terms:[
		{
			type:"num",
			value:1
		},
		{
			type:"num",
			value:1
		},
		{
			type:"mul",
			terms:[
				{
					type:"num",
					value:2
				},
				{
					type:"num",
					value:3
				},
			]
		},
		{
			type:"mul",
			terms:[
				{
					type:"num",
					value:2
				},
				{
					type:"num",
					value:3
				},
			]
		},
		{
			type:"div",
			termA:{
				type:"num",
				value:12
			},
			termB:{
				type:"num",
				value:4
			},
		},
		{
			type:"pow",
			termA:{
				type:"num",
				value:2
			},
			termB:{
				type:"num",
				value:5
			},
		},
		{
			type:"root",
			termA:{
				type:"num",
				value:9
			},
			termB:{
				type:"num",
				value:2
			},
		},
	]
}

update()




function update() {
	function replace(value:Expr) {
		formula = value
		update()
	}
	main.replaceChildren(render(formula, replace))
}




function variadicOperation(
	expr:VarOpp,
	className:string,
	symbol:string,
	solve:(a:Expr, b:Expr)=>Expr[],
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")
	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, term] of terms.entries()) {

		const el = render(term, v => {
			terms[idx] = v
			update()
		}, dry)

		if (precedence(expr) > precedence(term)) {
			root.append(createParentheses(el))
		} else {
			root.append(el)
		}

		if (idx === terms.length - 1) continue

		const p = create("p")
		p.textContent = symbol

		if (!dry) p.addEventListener("click", e => {
			e.preventDefault()
			const a = terms[idx]
			const b = terms[idx+1]
			if (!a || !b) return
		
			selectSolution(solve(a, b), ()=>{}, results=>{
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
	expr:BinOpp,
	className:string,
	solutions:Expr[],
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const root = create("div")
	root.className = "value " + className
 
	root.append(render(expr.termA, v => {
		expr.termA = v
		update()
	}, dry))

	const line = create("div")
	line.style.borderColor = "black"
	line.style.borderStyle = "solid"
	line.style.borderWidth = "10px"
	if (!dry) line.addEventListener("click", () => {
		selectSolution(solutions, replace)
	})
	root.append(line)

	root.append(render(expr.termB, v => {
		expr.termB = v
		update()
	}, dry))

	return root
}




function createNumber(value:number) {
	const root = create("p")
	root.className = "value number"
	root.textContent = String(value)
	return root
}




function createAddition(expr:AddExpr, replace:(val:Expr)=>void, dry:boolean) {
	return variadicOperation(
		expr,
		"addition",
		"+",
		solutions.add,
		replace,
		dry
	)
}




function createMultiplication(expr:MulExpr, replace:(val:Expr)=>void, dry:boolean) {
	return variadicOperation(
		expr,
		"multiplication",
		"*",
		solutions.mul,
		replace,
		dry
	)
}




function createDivision(expr:DivExpr, replace:(val:Expr)=>void, dry:boolean) {
	return binaryOperation(
		expr,
		"division",
		solutions.div(expr.termA, expr.termB),
		replace,
		dry
	)
}




function createPower(expr:PowExpr, replace:(val:Expr)=>void, dry:boolean) {
	return binaryOperation(
		expr,
		"power",
		solutions.pow(expr.termA, expr.termB),
		replace,
		dry
	)
}




function createRoot(expr:RootExpr, replace:(val:Expr)=>void, dry:boolean) {
	const root = create("div")
	root.className = "value root"

	root.append(render(expr.termA, v => {
		expr.termA = v
		update()
	}, dry))

	const btn = create("p")
	btn.textContent = "√"
	root.append(btn)

	root.append(render(expr.termB, v => {
		expr.termB = v
		update()
	}, dry))

	if (!dry) btn.addEventListener("click", e => {
		e.preventDefault()
		selectSolution(solutions.root(expr.termA, expr.termB), replace)
	})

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
function selectSolution(solutions:Expr[], replace:(val:Expr)=>void, onSelect?:(sel:Expr)=>void) {
	const sol = solutions
	if (sol.length === 0) return
	if (sol.length === 1) {
		if (onSelect) onSelect(sol[0]!)
		replace(sol[0]!)
		return
	}
	dialogue.showModal()
	removeAllChildren(options)
	for (const result of sol) {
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

