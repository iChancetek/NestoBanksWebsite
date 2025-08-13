import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Music, Shield, Zap, Eye, EyeOff } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
});

type LoginForm = z.infer<typeof loginSchema>;
type SignupForm = z.infer<typeof signupSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "", firstName: "", lastName: "" },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      return await apiRequest("POST", "/api/auth/login", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({ title: "Welcome back!", description: "You've been signed in successfully." });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      console.error("Login error:", error);
      const message = error?.message || "Sign in failed. Please try again.";
      toast({ title: "Sign In Failed", description: message, variant: "destructive" });
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (data: SignupForm) => {
      return await apiRequest("POST", "/api/auth/signup", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      toast({ title: "Welcome to Nesto Banks!", description: "Your account has been created successfully." });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      console.error("Signup error:", error);
      const message = error?.message || "Account creation failed. Please try again.";
      toast({ title: "Sign Up Failed", description: message, variant: "destructive" });
    },
  });
  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center mx-auto mb-4">
              <Music className="w-10 h-10 text-black" />
            </div>
            <h1 className="font-poppins font-bold text-3xl mb-2">
              Welcome to Nesto Banks
              <span className="text-gold">.</span>
            </h1>
            <p className="text-gray-400">
              One click to access your music library and exclusive content
            </p>
          </div>

          {/* Auth Toggle */}
          <div className="flex bg-dark-gray rounded-lg p-1 mb-6">
            <Button
              onClick={() => setIsLogin(true)}
              className={`flex-1 ${isLogin ? 'bg-gold text-black' : 'bg-transparent text-gray-400'}`}
            >
              Sign In
            </Button>
            <Button
              onClick={() => setIsLogin(false)}
              className={`flex-1 ${!isLogin ? 'bg-gold text-black' : 'bg-transparent text-gray-400'}`}
            >
              Create Account
            </Button>
          </div>

          {/* Auth Card */}
          <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 shadow-2xl relative z-0">
            <CardHeader>
              <CardTitle className="text-center text-xl text-gold">
                {isLogin ? "Welcome Back" : "Join Nesto Banks"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLogin ? (
                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gold">Email</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="email"
                              placeholder="your@email.com"
                              autoComplete="email"
                              autoFocus={false}
                              spellCheck={false}
                              className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gold">Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                spellCheck={false}
                                className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 pr-10 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10"
                              />
                              <Button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-auto p-1 bg-transparent hover:bg-transparent"
                              >
                                {showPassword ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={loginMutation.isPending}
                      className="w-full bg-gradient-to-r from-gold to-gold-dark text-black font-semibold py-3 hover:shadow-lg hover:shadow-gold/25 transition-all"
                    >
                      {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </Form>
              ) : (
                <Form {...signupForm}>
                  <form onSubmit={signupForm.handleSubmit((data) => signupMutation.mutate(data))} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={signupForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gold">First Name</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Nesto"
                                autoComplete="given-name"
                                spellCheck={false}
                                className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={signupForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gold">Last Name</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="Banks"
                                autoComplete="family-name"
                                spellCheck={false}
                                className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={signupForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gold">Email</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="email"
                              placeholder="your@email.com"
                              autoComplete="email"
                              autoFocus={false}
                              spellCheck={false}
                              onFocus={() => console.log('Signup email field focused')}
                              onChange={(e) => {
                                console.log('Signup email changed:', e.target.value);
                                field.onChange(e);
                              }}
                              className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10 cursor-text"
                              style={{ pointerEvents: 'auto', WebkitUserSelect: 'text', userSelect: 'text' }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={signupForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-gold">Password</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                {...field}
                                type={showPassword ? "text" : "password"}
                                placeholder="Create a strong password"
                                autoComplete="new-password"
                                spellCheck={false}
                                className="bg-darker-gray border-gold/20 text-white placeholder-gray-400 pr-10 focus:border-gold focus:bg-darker-gray focus:outline-none relative z-10"
                              />
                              <Button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 h-auto p-1 bg-transparent hover:bg-transparent"
                              >
                                {showPassword ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      disabled={signupMutation.isPending}
                      className="w-full bg-gradient-to-r from-gold to-gold-dark text-black font-semibold py-3 hover:shadow-lg hover:shadow-gold/25 transition-all"
                    >
                      {signupMutation.isPending ? "Creating Account..." : "Create Account"}
                    </Button>
                  </form>
                </Form>
              )}

              {/* Benefits */}
              <div className="border-t border-gold/20 pt-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Music className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Access your music library</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Shield className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Secure purchase history</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Zap className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Create custom playlists</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <Link href="/">
              <Button variant="outline" className="border-gold/30 text-gold hover:bg-gold/10">
                ← Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}