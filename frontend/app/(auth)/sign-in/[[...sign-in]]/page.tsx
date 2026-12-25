import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <SignIn
      forceRedirectUrl="/select-role"
      path="/sign-in"
      routing="path"
      signUpUrl="/sign-up"
    />
  );
}
