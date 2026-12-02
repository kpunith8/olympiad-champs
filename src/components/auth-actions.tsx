import {
  LoginLink,
  RegisterLink,
} from "@kinde-oss/kinde-auth-nextjs/components";

export function AuthActions() {
  return (
    <>
      <LoginLink className="login-button" postLoginRedirectURL="/dashboard">
        Log In
      </LoginLink>
      <RegisterLink className="start-button" postLoginRedirectURL="/dashboard">
        Sign Up
      </RegisterLink>
    </>
  );
}
