import { getAll } from "./dist/util.js";

for (const element of getAll("level")) {
	element.addEventListener("click", () => {
		const level = element.dataset.level;
		window.location.href = "index.html?level=" + level;
	});
}