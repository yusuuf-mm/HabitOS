import { AuthExperience } from "@/components/AuthExperience";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

export default function Register() {
  const { register, isAuthenticated, isLoading } = useAuth();

  if (isAuthenticated && !isLoading) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AuthExperience>
      <AuthForm
        mode="register"
        onSubmit={({ email, password, name }) => register({ email, password, name: name || "" })}
        isLoading={isLoading}
      />
    </AuthExperience>
  );
}
