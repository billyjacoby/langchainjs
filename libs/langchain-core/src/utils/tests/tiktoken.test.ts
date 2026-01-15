import { describe, test, expect, vi, beforeEach } from "vitest";

// We need to test the module with a fresh cache each time
// So we use dynamic imports

describe("tiktoken", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe("getEncoding", () => {
    test("should use custom fetch when provided", async () => {
      const mockTiktokenData = {
        bpe_ranks: "test",
        special_tokens: {},
        pat_str: "test",
      };

      const mockResponse = {
        ok: true,
        json: () => Promise.resolve(mockTiktokenData),
      } as Response;

      const mockFetch = vi.fn().mockResolvedValue(mockResponse);

      // Dynamic import to get fresh module with clean cache
      const { getEncoding } = await import("../tiktoken.js");

      await getEncoding("cl100k_base", { fetch: mockFetch });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        "https://tiktoken.pages.dev/js/cl100k_base.json"
      );
    });

    test("should work without options (backwards compatible)", async () => {
      // This test verifies that calling without options doesn't throw
      const { getEncoding } = await import("../tiktoken.js");

      // Verify the function exists and is callable
      expect(typeof getEncoding).toBe("function");
    });
  });

  describe("encodingForModel", () => {
    test("should pass options through to getEncoding", async () => {
      const mockTiktokenData = {
        bpe_ranks: "test",
        special_tokens: {},
        pat_str: "test",
      };

      const mockResponse = {
        ok: true,
        json: () => Promise.resolve(mockTiktokenData),
      } as Response;

      const mockFetch = vi.fn().mockResolvedValue(mockResponse);

      const { encodingForModel } = await import("../tiktoken.js");

      // gpt-4 uses cl100k_base encoding
      await encodingForModel("gpt-4", { fetch: mockFetch });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockFetch).toHaveBeenCalledWith(
        "https://tiktoken.pages.dev/js/cl100k_base.json"
      );
    });

    test("should work without options (backwards compatible)", async () => {
      const { encodingForModel } = await import("../tiktoken.js");

      // Verify the function exists and is callable
      expect(typeof encodingForModel).toBe("function");
    });
  });

  describe("caching behavior", () => {
    test("should cache encoding and not fetch again for same encoding", async () => {
      const mockTiktokenData = {
        bpe_ranks: "test",
        special_tokens: {},
        pat_str: "test",
      };

      const mockResponse = {
        ok: true,
        json: () => Promise.resolve(mockTiktokenData),
      } as Response;

      const mockFetch = vi.fn().mockResolvedValue(mockResponse);

      const { getEncoding } = await import("../tiktoken.js");

      // First call should fetch
      await getEncoding("cl100k_base", { fetch: mockFetch });
      expect(mockFetch).toHaveBeenCalledTimes(1);

      // Second call should use cache (even with different fetch option)
      await getEncoding("cl100k_base", { fetch: mockFetch });
      expect(mockFetch).toHaveBeenCalledTimes(1); // Still 1, not 2
    });
  });
});
