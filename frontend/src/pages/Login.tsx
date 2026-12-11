import { AuthExperience } from "@/components/AuthExperience";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

export default function Login() {
  const { login, isAuthenticated, isLoading } = useAuth();

  if (isAuthenticated && !isLoading) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthExperience>
      <AuthForm
        mode="login"
        onSubmit={({ email, password }) => login({ email, password })}
        isLoading={isLoading}
      />
    </AuthExperience>
  );
}
