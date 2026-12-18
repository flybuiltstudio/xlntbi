import style from "./cegauto/style.css?raw";
import ssrHu from "./cegauto/ssr-hu-2027.html?raw";
import ssrEn from "./cegauto/ssr-en-2027.html?raw";
import { lazyMount } from "./lazy-mount";

// The server-rendered snapshot keeps the text readable without JavaScript; mounting rebuilds it.
const markup = (snapshot: string) =>
  `<style>${style}</style><div id="fcce" class="fcce">${snapshot}</div>`;

export const companyCarHu2027 = {
  html: markup(ssrHu),
  script: "",
  mount: lazyMount(() => import("./cegauto/mount-hu-2027.js")),
};
export const companyCarEn2027 = {
  html: markup(ssrEn),
  script: "",
  mount: lazyMount(() => import("./cegauto/mount-en-2027.js")),
};
