import logo from "@/assets/xlntbi-logo.webp.asset.json";
import style from "./adomatrix/style.css?raw";
import markupHu from "./adomatrix/markup-hu-2027.html?raw";
import markupEn from "./adomatrix/markup-en-2027.html?raw";
import scriptHu from "./adomatrix/script-hu-2027.txt?raw";
import scriptEn from "./adomatrix/script-en-2027.txt?raw";
import mountHu from "./adomatrix/mount-hu-2027.js";
import mountEn from "./adomatrix/mount-en-2027.js";

const markup = (source: string) =>
  `<style>${style}</style>${source.replaceAll("__XLNT_LOGO__", logo.url)}`;
export const adomatrixHu2027 = { html: markup(markupHu), script: scriptHu, mount: mountHu };
export const adomatrixEn2027 = { html: markup(markupEn), script: scriptEn, mount: mountEn };
