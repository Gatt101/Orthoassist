import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <SignUp
      forceRedirectUrl="/select-role"
      path="/sign-up"
      routing="path"
      signInUrl="/sign-in"
    />
  );
}
