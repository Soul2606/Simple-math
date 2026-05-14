import type { Solution } from "../types";

export const solutions:Solution[] = [
	(a,b)=>{
		if (a.type !== "num" || b.type !== "num") return
		return {
			type:"num",
			value:a.value * b.value
		}
	}
]