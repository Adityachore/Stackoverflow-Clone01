import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/AuthContext";
import { useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";
import axios from "axios";

export default function SignUpPage() {
  const router = useRouter();
  const { registerWithOtp, loading } = useAuth();
  const backendUrl = process.env.BACKEND_URL || "http://localhost:5000";
  const [form, setform] = useState({ name: "", email: "", password: "", mobile: "" });
  const [showPassword, setShowPassword] = useState(false);
  
  // Password validation helpers
  const hasMinLength = form.password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(form.password);
  const hasNumber = /\d/.test(form.password);
  const isPasswordValid = hasMinLength && hasLetter && hasNumber;
  
  const handleChange = (e: any) => {
    setform({ ...form, [e.target.id]: e.target.value });
  };
  const handlesubmit = async (e: any) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("ALL Fields are required");
      return;
    }
    if (!isPasswordValid) {
      toast.error("Password must be at least 8 characters with at least 1 letter and 1 number");
      return;
    }
    try {
      const otpResponse = await registerWithOtp(form);
      if (typeof window !== "undefined" && otpResponse?.devOtp) {
        sessionStorage.setItem("regOtpDev", otpResponse.devOtp);
      }
      router.push({
        pathname: "/signup/verify",
        query: { email: form.email }
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const requiresVerification = error.response?.data?.requiresVerification;
        const email = error.response?.data?.email || form.email;
        const devOtp = error.response?.data?.devOtp;
        if (requiresVerification && email) {
          if (typeof window !== "undefined" && devOtp) {
            sessionStorage.setItem("regOtpDev", devOtp);
          }
          router.push({ pathname: "/signup/verify", query: { email } });
        }
      } else {
        console.error("Non-axios error:", error);
        toast.error("An unexpected error occurred");
      }
    }
  };
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 lg:mb-8">
          <Link href="/" className="flex items-center justify-center mb-4">
            <div className="w-6 h-6 lg:w-8 lg:h-8 bg-orange-500 rounded mr-2 flex items-center justify-center">
              <div className="w-4 h-4 lg:w-6 lg:h-6 bg-white rounded-sm flex items-center justify-center">
                <div className="w-3 h-3 lg:w-4 lg:h-4 bg-orange-500 rounded-sm"></div>
              </div>
            </div>
            <span className="text-lg lg:text-xl font-bold text-gray-800 dark:text-white">
              stack<span className="font-normal">overflow</span>
            </span>
          </Link>
        </div>
        <form onSubmit={handlesubmit}>
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader className="space-y-1 text-center">
              <CardTitle className="text-xl lg:text-2xl text-gray-900 dark:text-white">
                Create your account
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Join the Stack Overflow community
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                variant="outline"
                className="w-full bg-white text-gray-800 border-gray-300 hover:bg-gray-50 text-sm"
                type="button"
                onClick={() => window.location.href = `${backendUrl}/auth/google`}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign up with Google
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-muted-foreground">
                    Or continue with
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm text-gray-700 dark:text-gray-300">
                  Display name
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your display name"
                  value={form.name}
                  onChange={handleChange}
                  className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm text-gray-700 dark:text-gray-300">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={form.email}
                  onChange={handleChange}
                  className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mobile" className="text-sm text-gray-700 dark:text-gray-300">
                  Phone Number <span className="text-gray-400 dark:text-gray-500">(optional)</span>
                </Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={form.mobile}
                  onChange={handleChange}
                  className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm text-gray-700 dark:text-gray-300">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    className={`bg-white dark:bg-gray-700 text-gray-900 dark:text-white pr-10 ${form.password.length > 0 && !isPasswordValid ? 'border-red-500' : form.password.length > 0 && isPasswordValid ? 'border-green-500' : 'border-gray-300 dark:border-gray-600'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="text-xs space-y-1">
                  <p className={`flex items-center ${hasMinLength ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                    {hasMinLength ? '✓' : '○'} At least 8 characters
                  </p>
                  <p className={`flex items-center ${hasLetter ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                    {hasLetter ? '✓' : '○'} Contains at least 1 letter
                  </p>
                  <p className={`flex items-center ${hasNumber ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`}>
                    {hasNumber ? '✓' : '○'} Contains at least 1 number
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox id="terms" className="mt-1" />
                <Label htmlFor="terms" className="text-sm leading-relaxed">
                  I agree to the{" "}
                  <Link href="#" className="text-blue-600 hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="#" className="text-blue-600 hover:underline">
                    Privacy Policy
                  </Link>
                </Label>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-sm"
              >
                {loading ? "Signing up.." : "Sign up"}
              </Button>

              <div className="text-center text-sm">
                Already have an account?{" "}
                <Link href="/auth" className="text-blue-600 hover:underline">
                  Log in
                </Link>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
