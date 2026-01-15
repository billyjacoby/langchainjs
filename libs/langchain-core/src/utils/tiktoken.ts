import {
  Tiktoken,
  type TiktokenEncoding,
  type TiktokenModel,
  getEncodingNameForModel,
} from "js-tiktoken/lite";
import { AsyncCaller } from "./async_caller.js";

/**
 * Options for tiktoken encoding functions.
 */
export interface TiktokenOptions {
  /**
   * Custom fetch implementation to use for loading tiktoken data.
   * Defaults to the global `fetch` function.
   *
   * This is useful for environments like React Native where the global
   * fetch may not be available or a custom implementation is needed.
   */
  fetch?: typeof fetch;
}

const cache: Record<string, Promise<Tiktoken>> = {};

/**
 * Get a Tiktoken encoder for the specified encoding.
 *
 * @param encoding - The encoding to use (e.g., "cl100k_base", "p50k_base")
 * @param options - Optional configuration including custom fetch implementation
 * @returns A Promise that resolves to a Tiktoken encoder
 *
 * @example
 * ```typescript
 * import { getEncoding } from "@langchain/core/utils/tiktoken";
 *
 * // Using default fetch
 * const encoder = await getEncoding("cl100k_base");
 *
 * // Using custom fetch (e.g., for React Native)
 * const encoder = await getEncoding("cl100k_base", {
 *   fetch: myCustomFetch,
 * });
 * ```
 */
export async function getEncoding(
  encoding: TiktokenEncoding,
  options?: TiktokenOptions
) {
  if (!(encoding in cache)) {
    const caller = new AsyncCaller({ fetch: options?.fetch });
    cache[encoding] = caller
      .fetch(`https://tiktoken.pages.dev/js/${encoding}.json`)
      .then((res) => res.json())
      .then((data) => new Tiktoken(data))
      .catch((e) => {
        delete cache[encoding];
        throw e;
      });
  }

  return await cache[encoding];
}

/**
 * Get a Tiktoken encoder for the specified model.
 *
 * @param model - The model name (e.g., "gpt-4", "gpt-3.5-turbo")
 * @param options - Optional configuration including custom fetch implementation
 * @returns A Promise that resolves to a Tiktoken encoder
 *
 * @example
 * ```typescript
 * import { encodingForModel } from "@langchain/core/utils/tiktoken";
 *
 * // Using default fetch
 * const encoder = await encodingForModel("gpt-4");
 *
 * // Using custom fetch (e.g., for React Native)
 * const encoder = await encodingForModel("gpt-4", {
 *   fetch: myCustomFetch,
 * });
 * ```
 */
export async function encodingForModel(
  model: TiktokenModel,
  options?: TiktokenOptions
) {
  return getEncoding(getEncodingNameForModel(model), options);
}
