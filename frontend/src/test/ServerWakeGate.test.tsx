import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ServerWakeGate } from "../components/ServerWakeGate";

const WAKING_TEXT = "Waking the server, this can take about 30 seconds";

// MOCKED: fetch is stubbed. These tests do not contact a real backend.
describe("ServerWakeGate", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("does not show the waking state when /health answers quickly", async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 200 } as Response);

    render(
      <ServerWakeGate>
        <div>app ready</div>
      </ServerWakeGate>,
    );

    expect(screen.getByText("app ready")).toBeInTheDocument();
    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(WAKING_TEXT)).not.toBeInTheDocument();
  });

  it("shows the exact waking text after two seconds and clears it when /health returns", async () => {
    vi.useFakeTimers();
    let resolveFetch: (value: Response) => void = () => undefined;
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveFetch = resolve;
      }),
    );

    render(
      <ServerWakeGate>
        <div>app ready</div>
      </ServerWakeGate>,
    );

    await act(async () => {
      vi.advanceTimersByTime(1_999);
    });
    expect(screen.queryByText(WAKING_TEXT)).not.toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByText(WAKING_TEXT)).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    await act(async () => {
      resolveFetch({ ok: true, status: 200 } as Response);
      await Promise.resolve();
    });
    expect(screen.queryByText(WAKING_TEXT)).not.toBeInTheDocument();
  });

  it("shows a retry state when /health fails and retries on click", async () => {
    fetchMock
      .mockRejectedValueOnce(new Error("network down"))
      .mockResolvedValueOnce({ ok: true, status: 200 } as Response);

    render(
      <ServerWakeGate>
        <div>app ready</div>
      </ServerWakeGate>,
    );

    const retryButton = await screen.findByRole("button", { name: "Retry" });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    fireEvent.click(retryButton);

    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument(),
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
