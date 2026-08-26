import { SignUp } from "@clerk/clerk-react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6 py-16">
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        afterSignUpUrl="/dashboard"
        appearance={{
          variables: {
            colorPrimary: "#5EEAD4",
            colorBackground: "#111A2E",
            colorText: "#E7EBF5",
            colorInputBackground: "#16213A",
            colorInputText: "#E7EBF5",
            borderRadius: "0.75rem",
          },
        }}
      />
    </main>
  );
}
