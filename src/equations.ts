import type { Expr } from "./types.js";
import { num, add, mul, div, pow, root } from "./util.js";

export const dev = [
	add(
		num(1),
		num(1)
	),
	add(
		mul(
			num(2),
			num(1)
		),
		mul(
			num(2),
			num(6)
		)
	),
	add(
		num(1),
		num(1),
		num(-2),
		num(3),
		mul(
			num(2),
			num(2),
			num(3),
		),
		div(
			num(6),
			num(3)
		),
		pow(
			num(2),
			num(3)
		),
		root(
			num(9),
			num(2)
		)
	),
	mul(
		div(
			num(1),
			num(2)
		),
		div(
			num(3),
			num(2)
		)
	),
	// Test. Very bad Structure
	add(
		num(1),
		num(2),
		add(
			num(1),
			add(
				num(1),
				num(1)
			)
		),
		div(
			add(add(num(1))),
			add(num(1))
		),
		mul(
			num(5),
			mul(
				num(1),
				num(2)
			),
			add(add(num(3)))
		)
	),
	add(
		num(1),
		num(2),
		mul(
			num(3),
			num(2),
			add(
				num(1),
				num(1),
				num(3)
			)
		)
	)
] as const

type Level = {
	equation:Expr
	complexityLimit:number,
	whitelist:(Expr["type"])[]
}

export const levels:Level[] = [
	{
		equation:add(
			num(1),
			num(1)
		),
		complexityLimit:3,
		whitelist:["num", "add"]
	},
	{
		equation:pow(
			add(
				num(6),
				num(6)
			),
			num(2)
		),
		complexityLimit:3,
		whitelist:["num", "add"]
	},
]
