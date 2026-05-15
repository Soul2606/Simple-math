import type { AddExpr, BinOpp, DivExpr, Expr, MulExpr, PowExpr, VarOpp, Solution, RootExpr } from "./types.js";
import { create, get, removeAllChildren } from "./util.js";
import { solutions as sRoot } from "./solutions/root.js";
import { solutions as sDiv } from "./solutions/div.js";
import { solutions as sPow } from "./solutions/pow.js";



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
	replace:(val:Expr)=>void,
	dry:boolean
) {
	const terms = expr.terms
	if (terms.length <= 1) console.warn("Too few elements")
	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, term] of terms.entries()) {
		root.append(render(term, v => {
			terms[idx] = v
			update()
		}, dry))

		if (idx === terms.length - 1) continue

		const p = create("p")
		p.textContent = symbol

		if (!dry) p.addEventListener("click", e => {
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
	solutions:Solution[],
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
		selectSolution(
			solutions.map(f => f(expr.termA, expr.termB)),
			replace
		)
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
		(a, b) => {
			if (a.type !== "num") return
			if (b.type !== "num") return
			return {
				type:"num",
				value:a.value + b.value,
			}
		},
		replace,
		dry
	)
}




function createMultiplication(expr:MulExpr, replace:(val:Expr)=>void, dry:boolean) {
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
		replace,
		dry
	)
}




function createDivision(expr:DivExpr, replace:(val:Expr)=>void, dry:boolean) {
	return binaryOperation(
		expr,
		"division",
		sDiv,
		replace,
		dry
	)
}




function createPower(expr:PowExpr, replace:(val:Expr)=>void, dry:boolean) {
	return binaryOperation(
		expr,
		"power",
		sPow,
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
		selectSolution(sRoot.map(f => f(expr.termA, expr.termB)), replace)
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
function selectSolution(solutions:(Expr|undefined)[], replace:(val:Expr)=>void, onSelect?:(sel:Expr)=>void) {
	const valid:Expr[] = solutions.filter(v => v !== undefined)
	if (valid.length === 1) {
		if (onSelect) onSelect(valid[0]!)
		replace(valid[0]!)
		return
	}
	dialogue.showModal()
	removeAllChildren(options)
	for (const result of valid) {
		const preview = render(result, ()=>{}, true)
		preview.addEventListener("click", () => {
			if (onSelect) onSelect(result)
			replace(result)
			removeAllChildren(options)
			dialogue.close()
		})
		options.append(preview)
	}
}

