import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DeferredCorrecaoCalc } from "@/components/landing/DeferredCorrecaoCalc";

vi.mock("@/components/calculators/CorrecaoCalc", () => ({
  CorrecaoCalc: () => <input aria-label="Test calculation" defaultValue="100" />,
}));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("homepage calculator loading", () => {
  it("waits until the form approaches the viewport and preserves edits after scrolling away", async () => {
    let notify: IntersectionObserverCallback;
    const disconnect = vi.fn();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit) {
        notify = callback;
        expect(options.rootMargin).toBe("600px");
      }
      observe = vi.fn();
      disconnect = disconnect;
    });
    render(<DeferredCorrecaoCalc />);
    expect(screen.queryByLabelText("Test calculation")).not.toBeInTheDocument();
    act(() => notify([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.queryByLabelText("Test calculation")).not.toBeInTheDocument();
    await act(async () => notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    const input = await screen.findByLabelText("Test calculation");
    (input as HTMLInputElement).value = "250";
    act(() => notify([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.getByLabelText("Test calculation")).toHaveValue("250");
    expect(disconnect).toHaveBeenCalled();
  });
  it("still provides the calculator when viewport observation is unavailable", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<DeferredCorrecaoCalc />);
    expect(await screen.findByLabelText("Test calculation")).toBeInTheDocument();
  });
});