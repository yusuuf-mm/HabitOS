import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../pages/Login";
import { BrowserRouter } from "react-router-dom";

// Mock the useAuth hook
const mockLogin = vi.fn();

vi.mock("@/hooks/useAuth", () => ({
    useAuth: () => ({
        login: mockLogin,
        isAuthenticated: false,
        isLoading: false,
    }),
}));

describe("Login Page", () => {
    it("renders login form", () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        expect(screen.getByRole("heading", { name: /Welcome back\./i })).toBeInTheDocument();
        expect(screen.getByText(/Continue building a life that works for you/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/you@example.com/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
    });

    it("toggles password visibility with a keyboard-accessible control", () => {
        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
        const toggle = screen.getByRole("button", { name: /show password/i });
        expect(passwordInput).toHaveAttribute("type", "password");
        fireEvent.click(toggle);
        expect(passwordInput).toHaveAttribute("type", "text");
        expect(screen.getByRole("button", { name: /hide password/i })).toHaveAttribute("aria-pressed", "true");
    });

    it("shows a clear message when authentication is rejected", async () => {
        mockLogin.mockReset().mockResolvedValue({ success: false, error: "Incorrect email or password." });

        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: "test@example.com" } });
        fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), { target: { value: "wrong-password" } });
        fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Incorrect email or password.");
    });

    it("calls login on form submission", async () => {
        mockLogin.mockResolvedValue({ success: true });

        render(
            <BrowserRouter>
                <Login />
            </BrowserRouter>
        );

        const emailInput = screen.getByPlaceholderText(/you@example.com/i);
        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
        const submitButton = screen.getByRole("button", { name: /sign in/i });

        fireEvent.change(emailInput, { target: { value: "test@example.com" } });
        fireEvent.change(passwordInput, { target: { value: "password123" } });
        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith({
                email: "test@example.com",
                password: "password123",
            });
        });
    });
});
