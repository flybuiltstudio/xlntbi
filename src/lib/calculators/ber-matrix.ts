import style from "./ber-matrix/style.css?raw";
import markupHu from "./ber-matrix/markup-hu-2027.html?raw";
import markupEn from "./ber-matrix/markup-en-2027.html?raw";
import { lazyMount } from "./lazy-mount";

const markup = (body: string) => `<style>${style}</style><div class="xlnt-bm">${body}</div>`;

export const salaryMatrixHu2027 = {
  html: markup(markupHu),
  script: "",
  mount: lazyMount(() => import("./ber-matrix/mount-hu-2027.js")),
};
export const salaryMatrixEn2027 = {
  html: markup(markupEn),
  script: "",
  mount: lazyMount(() => import("./ber-matrix/mount-en-2027.js")),
};
