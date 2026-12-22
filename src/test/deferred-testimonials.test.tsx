import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DeferredHomeTestimonials } from "@/components/landing/DeferredHomeTestimonials";

vi.mock("@/components/landing/HomeTestimonials", async () => {
  const { useState } = await import("react");
  return { HomeTestimonials: () => {
    const [selected, setSelected] = useState(1);
    return <button onClick={() => setSelected(2)}>Testimony {selected}</button>;
  } };
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("homepage testimonial loading", () => {
  it("loads near the section and retains carousel selection after scrolling away", async () => {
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
    render(<DeferredHomeTestimonials />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    act(() => notify([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await act(async () => notify([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    fireEvent.click(await screen.findByRole("button", { name: "Testimony 1" }));
    act(() => notify([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(screen.getByRole("button", { name: "Testimony 2" })).toBeInTheDocument();
    expect(disconnect).toHaveBeenCalled();
  });
  it("loads when viewport observation is unavailable", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<DeferredHomeTestimonials />);
    expect(await screen.findByRole("button", { name: "Testimony 1" })).toBeInTheDocument();
  });
});