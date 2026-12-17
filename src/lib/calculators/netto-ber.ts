import style from "./netto-ber/style.css?raw";
import markupHu from "./netto-ber/markup-hu-2027.html?raw";
import markupEn from "./netto-ber/markup-en-2027.html?raw";
import scriptHu from "./netto-ber/script-hu-2027.txt?raw";
import scriptEn from "./netto-ber/script-en-2027.txt?raw";
import mountHu from "./netto-ber/mount-hu-2027.js";
import mountEn from "./netto-ber/mount-en-2027.js";

const markup = (source: string) => `<style>${style}</style>${source}`;

export const netSalaryHu2027 = { html: markup(markupHu), script: scriptHu, mount: mountHu };
export const netSalaryEn2027 = { html: markup(markupEn), script: scriptEn, mount: mountEn };
