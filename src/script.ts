import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { create, get } from "./util.js";
import { solutions as sRoot } from "./solutions/root.js";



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
	solve:Solution,
	replace:(val:Expr)=>void
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")
	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, term] of terms.entries()) {
		root.append(render(term, v => {
			terms[idx] = v
			update()
		}))

		if (idx === terms.length - 1) continue

		const p = create("p")
		p.textContent = symbol

		p.addEventListener("click", e => {
			e.preventDefault()
			const a = terms[idx]
			const b = terms[idx+1]
			if (!a || !b) return
		
			const results = solve(a, b)
			if (results == undefined) return
			if (terms.length <= 2) {
				replace(results)
			} else {
				terms[idx] = results
				terms.splice(idx + 1, 1)
				update()
			}
			
		})

		root.append(p)
	}

	return root
}




function binaryOperation(
	expr:BinOpp,
	className:string,
	solve:Solution,
	replace:(val:Expr)=>void
) {
	const root = create("div")
	root.className = "value " + className

	root.append(render(expr.termA, v => {
		expr.termA = v
		update()
	}))

	const line = create("div")
	line.style.borderColor = "black"
	line.style.borderStyle = "solid"
	line.style.borderWidth = "10px"
	line.addEventListener("click", () => {
		const solution = solve(expr.termA, expr.termB)
		if (!solution) return
		replace(solution)
	})
	root.append(line)

	root.append(render(expr.termB, v => {
		expr.termB = v
		update()
	}))

	return root
}




function createNumber(value:number) {
	const root = create("p")
	root.className = "value number"
	root.textContent = String(value)
	return root
}




function createAddition(expr:AddExpr, replace:(val:Expr)=>void) {
	return variadicOperation(
		expr,
		"addition",
		"+",
		(a, b) => {
			if (a.type !== "num") return
			if (b.type !== "num") return
			return {
				type:"num",
				value:a.value + b.value,
			}
		},
		replace
	)
}




function createMultiplication(expr:MulExpr, replace:(val:Expr)=>void) {
	return variadicOperation(
		expr,
		"multiplication",
		"*",
		(a, b) => {
			if (a.type !== "num") return
			if (b.type !== "num") return
			return {
				type:"num",
				value:a.value * b.value,
			}
		},
		replace
	)
}




function createDivision(expr:DivExpr, replace:(val:Expr)=>void) {
	return binaryOperation(
		expr,
		"division",
		(a, b) => {
			if (a.type !== "num") return
			if (b.type !== "num") return
			const solution = a.value / b.value
			if (!Number.isInteger(solution)) return
			return {
				type:"num",
				value:solution,
			}
		},
		replace
	)
}




function createPower(expr:PowExpr, replace:(val:Expr)=>void) {
	return binaryOperation(
		expr,
		"power",
		(a, b) => {
			if (a.type !== "num") return
			if (b.type !== "num") return
			const solution = a.value ** b.value
			if (!Number.isInteger(solution)) return
			return {
				type:"num",
				value:solution,
			}
		},
		replace
	)
}




function createRoot(expr:RootExpr, replace:(val:Expr)=>void) {
	const root = create("div")
	root.className = "value root"

	root.append(render(expr.termA, v => {
		expr.termA = v
		update()
	}))

	const btn = create("p")
	btn.textContent = "√"
	root.append(btn)

	root.append(render(expr.termB, v => {
		expr.termB = v
		update()
	}))

	btn.addEventListener("click", e => {
		e.preventDefault()
		let res:Expr|undefined
		for (const solution of sRoot) {
			res = solution(expr.termA, expr.termB)
			if (res) break
		}
		if (res) replace(res)
	})

	return root
}




function render(expr: Expr, replace:(val:Expr)=>void) {
	//replace is passed through two functions
	switch (expr.type) {
		case "num":
			return createNumber(expr.value)

		case "add":
			return createAddition(expr, replace)

		case "mul":
			return createMultiplication(expr, replace)

		case "div":
			return createDivision(expr, replace)

		case "pow":
			return createPower(expr, replace)

		case "root":
			return createRoot(expr, replace)

		default:
			const err = create("span")
			err.textContent = "Error: not supported"
			return err
	}
}
