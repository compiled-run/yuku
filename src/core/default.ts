import { Core } from "yuku";
import wasm from "../../zig-out/bin/yuku-tsui.wasm";

export const dialect: Core = new Core({ wasm });
