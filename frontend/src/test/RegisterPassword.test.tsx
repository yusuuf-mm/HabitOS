import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Register from "../pages/Register";
import { BrowserRouter } from "react-router-dom";

// MOCKED test: useAuth is mocked; no network calls are made.
const mockRegister = vi.fn();

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    register: mockRegister,
    isAuthenticated: false,
    isLoading: false,
  }),
}));

function renderRegister() {
  return render(
    <BrowserRouter>
      <Register />
    </BrowserRouter>
  );
}

describe("RegisterPage password guidance (MOCKED)", () => {
  beforeEach(() => {
    mockRegister.mockReset();
    mockRegister.mockResolvedValue({ success: true });
  });

  it("shows the password rules before typing", () => {
    renderRegister();
    expect(
      screen.getByText(/Use at least 8 characters, with one capital letter and one number/i)
    ).toBeInTheDocument();
  });

  it("prompts with the exact missing requirements while typing a weak password", () => {
    renderRegister();
    const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
    fireEvent.change(passwordInput, { target: { value: "abc123" } });
    expect(screen.getByText(/Add: at least 8 characters · one capital letter/i)).toBeInTheDocument();
  });

  it("blocks submission with a plain-English message instead of a bare 422", async () => {
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText(/Alex Chen/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "abc123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByText(/Your password needs at least 8 characters, one capital letter/i)).toBeInTheDocument();
    });
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("accepts a compliant password and calls register", async () => {
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText(/Alex Chen/i), {
      target: { value: "Test User" },
    });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), {
      target: { value: "Abc12345" },
    });
    expect(screen.getByText(/Password looks good/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "Abc12345",
        name: "Test User",
      });
    });
  });
});
