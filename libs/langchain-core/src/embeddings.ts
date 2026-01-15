import { AsyncCaller, type AsyncCallerParams } from "./utils/async_caller.js";

/**
 * The parameters required to initialize an instance of the Embeddings
 * class.
 *
 * @remarks
 * This type extends {@link AsyncCallerParams} which includes:
 * - `maxConcurrency`: Maximum number of concurrent API calls
 * - `maxRetries`: Maximum number of retries for failed API calls
 * - `fetch`: Custom fetch implementation for environments like React Native
 *
 * @example
 * ```typescript
 * import { OpenAIEmbeddings } from "@langchain/openai";
 *
 * // Using a custom fetch for React Native compatibility
 * const embeddings = new OpenAIEmbeddings({
 *   model: "text-embedding-ada-002",
 *   fetch: myCustomFetch,
 * });
 * ```
 */
export type EmbeddingsParams = AsyncCallerParams;

export interface EmbeddingsInterface<TOutput = number[]> {
  /**
   * An abstract method that takes an array of documents as input and
   * returns a promise that resolves to an array of vectors for each
   * document.
   * @param documents An array of documents to be embedded.
   * @returns A promise that resolves to an array of vectors for each document.
   */
  embedDocuments(documents: string[]): Promise<TOutput[]>;

  /**
   * An abstract method that takes a single document as input and returns a
   * promise that resolves to a vector for the query document.
   * @param document A single document to be embedded.
   * @returns A promise that resolves to a vector for the query document.
   */
  embedQuery(document: string): Promise<TOutput>;
}

/**
 * An abstract class that provides methods for embedding documents and
 * queries using LangChain.
 */
export abstract class Embeddings<TOutput = number[]>
  implements EmbeddingsInterface<TOutput>
{
  /**
   * The async caller should be used by subclasses to make any async calls,
   * which will thus benefit from the concurrency and retry logic.
   */
  caller: AsyncCaller;

  constructor(params: EmbeddingsParams) {
    this.caller = new AsyncCaller(params ?? {});
  }

  /**
   * An abstract method that takes an array of documents as input and
   * returns a promise that resolves to an array of vectors for each
   * document.
   * @param documents An array of documents to be embedded.
   * @returns A promise that resolves to an array of vectors for each document.
   */
  abstract embedDocuments(documents: string[]): Promise<TOutput[]>;

  /**
   * An abstract method that takes a single document as input and returns a
   * promise that resolves to a vector for the query document.
   * @param document A single document to be embedded.
   * @returns A promise that resolves to a vector for the query document.
   */
  abstract embedQuery(document: string): Promise<TOutput>;
}
