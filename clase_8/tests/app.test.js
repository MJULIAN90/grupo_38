// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, test } from "vitest";

// Carga el DOM de index.html y luego ejecuta app.js para que registre el listener.
async function setup() {
  document.body.innerHTML = `
    <div class="container">
      <button id="joke-btn">Get a Dad Joke</button>
      <div id="joke-output"></div>
    </div>`;
  vi.resetModules();
  await import("../app.js");
  return {
    button: document.getElementById("joke-btn"),
    output: document.getElementById("joke-output"),
  };
}

function mockFetchResponse({ ok, body }) {
  return vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });
}

// Espera a que se resuelvan las promesas pendientes del click.
const flush = () => new Promise((r) => setTimeout(r, 0));

describe("app.js (frontend)", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('muestra "Loading..." y deshabilita el botón mientras espera', async () => {
    let resolveFetch;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((r) => {
            resolveFetch = r;
          }),
      ),
    );
    const { button, output } = await setup();

    button.click();

    expect(button.disabled).toBe(true);
    expect(output.textContent).toBe("Loading...");

    resolveFetch({ ok: true, json: () => Promise.resolve({ joke: "ok" }) });
    await flush();
    expect(button.disabled).toBe(false);
  });

  it("hace POST a /api/joke", async () => {
    const fetchMock = mockFetchResponse({ ok: true, body: { joke: "x" } });
    vi.stubGlobal("fetch", fetchMock);
    const { button } = await setup();

    button.click();
    await flush();

    expect(fetchMock).toHaveBeenCalledWith("/api/joke", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
  });

  it("muestra el chiste cuando la respuesta es correcta", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetchResponse({ ok: true, body: { joke: "Un chiste de papá" } }),
    );
    const { button, output } = await setup();

    button.click();
    await flush();

    expect(output.textContent).toBe("Un chiste de papá");
    expect(button.disabled).toBe(false);
  });

  it("muestra el error del servidor cuando la respuesta no es ok", async () => {
    vi.stubGlobal(
      "fetch",
      mockFetchResponse({
        ok: false,
        body: { error: "Error generating joke" },
      }),
    );
    const { button, output } = await setup();

    button.click();
    await flush();

    expect(output.textContent).toBe("Error: Error generating joke");
    expect(button.disabled).toBe(false);
  });

  it("muestra un mensaje de red si fetch falla", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { button, output } = await setup();

    button.click();
    await flush();

    expect(output.textContent).toBe("Network error. Please try again.");
    expect(button.disabled).toBe(false);
  });
});

// calculadora

// sumar
describe("aca todo lo de sumar", () => {
  it("texto", () => {
    expect(1 + 1).toBe(2);
  });
  // it('texto',  () => {})
  // it('texto',  () => {})
  // it('texto',  () => {})
  // it('texto',  () => {})

  test.skip("texto", () => {});
  test.skip("texto", () => {});
  test.skip("texto", () => {});
  it("texto", () => {
    expect(1 + 1).toBe(2);
  });
});

// restar
// describe('aca todo lo de restar', () => {  })
