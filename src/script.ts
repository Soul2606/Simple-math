import { create, get } from "./util.js";



const main = get("main")




function variadicOperation(
	elements:Element[],
	className:string,
	symbol:string,
	events:{
		onClick?:(el:Element)=>void,
		onSolve?:(a:Element, b:Element)=>Element|undefined
	}
) {
	if (elements.length <= 1) console.warn("Too few elements")
	const root = create("div")
	root.className = `value ${className}`

	for (const [idx, el] of elements.entries()) {
		root.append(el)

		if (idx === elements.length - 1) continue

		const p = create("p")
		p.textContent = symbol

		p.addEventListener("click", e => {
			e.preventDefault()

			if (events.onClick) events.onClick(p)
			
			const children = Array.from(root.children)
			const idx = children.indexOf(p)
			if (idx < 1) return
			const a = children[idx-1]
			const b = children[idx+1]
			if (!a || !b) return
			if (events.onSolve) {
				const results = events.onSolve(a, b)
				if (results == undefined) return
				b.remove()
				p.remove()
				a.replaceWith(results)

				prune()
			}
		})

		root.append(p)
	}

	return root
}




function binaryOperation(elementA:Element, elementB:Element, className:string, solve:(a:Element, b:Element)=>Element|undefined) {
	const root = create("div")
	root.className = "value " + className

	root.append(elementA)

	const line = create("hr")
	line.addEventListener("click", () => {
		const solution = solve(elementA, elementB)
		if (!solution) return
		root.replaceWith(solution)
	})
	root.append(line)

	root.append(elementB)

	return root
}




function createNumber(value:number) {
	const root = create("p")
	root.className = "value number"
	root.textContent = String(value)
	return root
}




function prune() {

	for (const element of main.children) {
		recurse(element)
	}

	function recurse(element:Element) {
		if (element.classList.contains("addition")) {
			basic(element)
		} else if (element.classList.contains("multiplication")) {
			basic(element)
		}
	}

	function basic(element:Element) {
		const values = Array.from(element.children).filter(child =>
			child.classList.contains("value")
		)
		if (values.length === 1) {
			element.replaceWith(values[0]!)
		} else if (values.length === 0) {
			console.warn("Element with no values");
			element.remove()
		} else {
			for (const child of values) {
				recurse(child)
			}
		}
	}
}




function createAddition(elements:Element[]) {
	return variadicOperation(
		elements,
		"addition",
		"+",
		{
			onSolve(a, b) {
				if (!a.classList.contains("number")) return
				if (!b.classList.contains("number")) return
				return createNumber(Number(a.textContent) + Number(b.textContent)) as Element
			},
		}
	)
}




function createMultiplication(elements:Element[]) {
	return variadicOperation(
		elements,
		"multiplication",
		"*",
		{
			onSolve(a, b) {
				if (!a.classList.contains("number")) return
				if (!b.classList.contains("number")) return
				return createNumber(Number(a.textContent) * Number(b.textContent)) as Element
			},
		}
	)
}




function createDivision(elementA:Element, elementB:Element) {
	return binaryOperation(
		elementA,
		elementB,
		"division",
		(a,b) => {
			if (!a.classList.contains("number")) return
			if (!b.classList.contains("number")) return
			const solution = Number(elementA.textContent) / Number(elementB.textContent)
			if (!Number.isInteger(solution)) return
			return createNumber(solution)
		}
	)
}




function createPower(elementA:Element, elementB:Element) {
	return binaryOperation(
		elementA,
		elementB,
		"power",
		(a,b) => {
			if (!a.classList.contains("number")) return
			if (!b.classList.contains("number")) return
			const solution = Number(elementA.textContent) ** Number(elementB.textContent)
			if (!Number.isInteger(solution)) return
			return createNumber(solution)
		}
	)
}




main.append(
	createAddition([
		createNumber(1),
		createNumber(1),
		createMultiplication([
			createNumber(2),
			createNumber(3)
		]),
		createDivision(
			createNumber(12),
			createNumber(4)
		),
		createPower(
			createNumber(2),
			createNumber(3)
		)
	])
)
