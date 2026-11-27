import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CircleNotch, Eye, EyeSlash, WarningCircle } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { readGuestProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const signUpSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

function Field({ id, label, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Sign-in / sign-up form used by the auth pages and the locked-lesson overlay.
 * Guest progress is merged into the account by AuthProvider after success.
 */
export function AuthForm({ mode, onSuccess, idPrefix = "auth" }) {
  const isSignUp = mode === "register";
  const { accountsEnabled, isLoading, signIn, signUp } = useAuth();
  const [serverError, setServerError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm({
    resolver: zodResolver(isSignUp ? signUpSchema : signInSchema),
    defaultValues: isSignUp ? { name: "", email: "", password: "" } : { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const id = (name) => `${idPrefix}-${name}`;
  const inputClass = (name) => cn(errors[name] && "border-destructive animate-field-error-blink");

  if (!isLoading && !accountsEnabled) {
    return (
      <div className="flex gap-3 rounded-md border border-warning/30 bg-warning/5 p-3 text-sm" data-testid="accounts-unavailable">
        <WarningCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div>
          <div className="font-medium">Accounts are unavailable right now</div>
          <p className="text-muted-foreground">We'll keep checking — sign-in will appear here as soon as the server is reachable.</p>
        </div>
      </div>
    );
  }

  const onSubmit = async (values) => {
    setServerError(null);
    const hadGuestProgress = Object.keys(readGuestProgress()).length > 0;
    try {
      const u = isSignUp ? await signUp(values) : await signIn(values);
      toast.success(isSignUp ? `Welcome, ${u.name}!` : `Welcome back, ${u.name}`, {
        description: hadGuestProgress ? "Your progress from this session was added to your account." : "Your progress now syncs across devices.",
      });
      onSuccess?.(u);
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate data-testid={`${idPrefix}-form`}>
      {isSignUp && (
        <Field id={id("name")} label="Name" error={errors.name?.message}>
          <Input id={id("name")} autoComplete="name" className={inputClass("name")} aria-invalid={!!errors.name} data-testid="auth-name" {...form.register("name")} />
        </Field>
      )}
      <Field id={id("email")} label="Email" error={errors.email?.message}>
        <Input id={id("email")} type="email" autoComplete="email" className={inputClass("email")} aria-invalid={!!errors.email} data-testid="auth-email" {...form.register("email")} />
      </Field>
      <Field id={id("password")} label="Password" error={errors.password?.message}>
        <div className="relative">
          <Input
            id={id("password")}
            type={showPassword ? "text" : "password"}
            autoComplete={isSignUp ? "new-password" : "current-password"}
            className={cn("pr-10", inputClass("password"))}
            aria-invalid={!!errors.password}
            data-testid="auth-password"
            {...form.register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {isSignUp && !errors.password && <p className="text-xs text-muted-foreground">At least 8 characters.</p>}
      </Field>

      {serverError && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive" role="alert" data-testid="auth-error">
          {serverError}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting || isLoading} data-testid="auth-submit">
        {isSubmitting && <CircleNotch className="h-4 w-4 animate-spin" />}
        {isSignUp ? "Create account" : "Sign in"}
      </Button>
    </form>
  );
}
