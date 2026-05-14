import type { Solution } from "../types";

export const solutions:Solution[] = [
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		const s = a.value ** b.value
		if (!Number.isInteger(s)) return
		if (!Number.isFinite(s)) return
		return {
			type:"num",
			value:s
		}
	}
]