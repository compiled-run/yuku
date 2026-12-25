import base64 from "../zig-out/bin/yuku-tsui.wasm";

/** The TSUI core as base64 WebAssembly, the same bytes `parse` and `print` run where no addon loads. */
const wasm: string = base64;
export default wasm;
