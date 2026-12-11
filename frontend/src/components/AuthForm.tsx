import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AuthFormProps {
  mode: "login" | "register";
  onSubmit: (data: { email: string; password: string; name?: string }) => Promise<{ success: boolean; error?: string }>;
  isLoading?: boolean;
}

function passwordIssuesFor(password: string): string[] {
  const issues: string[] = [];
  if (password.length < 8) issues.push("at least 8 characters");
  if (!/[A-Z]/.test(password)) issues.push("one capital letter");
  if (!/\d/.test(password)) issues.push("one number");
  return issues;
}

export function AuthForm({ mode, onSubmit, isLoading = false }: AuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLogin = mode === "login";
  const currentPasswordIssues = !isLogin ? passwordIssuesFor(password) : [];

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!isLogin) {
      const issues = passwordIssuesFor(password);
      if (issues.length > 0) {
        setError(
          `Your password needs ${issues.join(", ")}. Please add ${issues.length === 1 ? "it" : "them"} and try again.`,
        );
        return;
      }
    }

    const result = await onSubmit({
      email,
      password,
      ...(mode === "register" ? { name } : {}),
    });

    if (!result.success && result.error) setError(result.error);
  };

  return (
    <div className="auth-form-shell">
      <header className="auth-form-heading">
        <p className="auth-eyebrow">{isLogin ? "Your space is ready" : "Begin where you are"}</p>
        <h1>{isLogin ? "Welcome back." : "Start building better days."}</h1>
        <p>
          {isLogin
            ? "Continue building a life that works for you."
            : "Create your space to understand your behaviours, build meaningful habits and make progress."}
        </p>
      </header>

      {error && (
        <div className="auth-error" role="alert" aria-live="assertive">
          <AlertCircle aria-hidden="true" size={18} />
          <span>{error}</span>
        </div>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        {!isLogin && (
          <div className="auth-field">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Alex Chen"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              disabled={isLoading}
              className="auth-input"
            />
          </div>
        )}

        <div className="auth-field">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={isLoading}
            className="auth-input"
          />
        </div>

        <div className="auth-field">
          <Label htmlFor="password">Password</Label>
          <div className="auth-password-control">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={isLoading}
              aria-describedby={!isLogin ? "password-guidance" : undefined}
              className="auth-input auth-password-input"
            />
            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              disabled={isLoading}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
          {!isLogin ? (
            <p id="password-guidance" className="auth-field-hint" aria-live="polite">
              {password.length === 0
                ? "Use at least 8 characters, with one capital letter and one number."
                : currentPasswordIssues.length > 0
                  ? `Add: ${currentPasswordIssues.join(" · ")}`
                  : "Password looks good."}
            </p>
          ) : (
            <p className="auth-field-hint auth-recovery-note">
              Password recovery isn&apos;t available yet.
            </p>
          )}
        </div>

        <Button type="submit" className="auth-submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 size={17} className="auth-spinner" aria-hidden="true" />
              {isLogin ? "Signing in…" : "Creating account…"}
            </>
          ) : (
            <>
              {isLogin ? "Sign in" : "Create account"}
              <ArrowRight size={17} aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="auth-switch-prompt">
        {isLogin ? (
          <>
            New here? <Link to="/register">Create an account</Link>
          </>
        ) : (
          <>
            Already have an account? <Link to="/login">Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
