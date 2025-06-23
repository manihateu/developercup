import dynamic from "next/dynamic";

export const KeyboardModel = dynamic(() => import("./KeyBoard"), {
  ssr: false,
});
