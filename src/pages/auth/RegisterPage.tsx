import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HardHat, Loader2, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function RegisterPage() {
  const [form, setForm] = useState({ 
    nom: '', 
    prenom: '', 
    email: '', 
    telephone: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({
    password: false,
    confirmPassword: false
  });
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/home';

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  // Password strength validation
  const validatePassword = (password: string) => {
    const checks = {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    return checks;
  };

  const passwordChecks = validatePassword(form.password);
  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;
  
  const getPasswordStrengthText = () => {
    if (passwordStrength === 5) return { text: "Très fort", color: "text-green-600", bg: "bg-green-100" };
    if (passwordStrength >= 3) return { text: "Moyen", color: "text-yellow-600", bg: "bg-yellow-100" };
    if (passwordStrength > 0) return { text: "Faible", color: "text-red-600", bg: "bg-red-100" };
    return { text: "", color: "", bg: "" };
  };

  const strengthInfo = getPasswordStrengthText();
  const passwordsMatch = form.password && form.confirmPassword && form.password === form.confirmPassword;
  const isPasswordValid = passwordStrength === 5;
  const isFormValid = form.nom && form.prenom && form.email && isPasswordValid && passwordsMatch;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isPasswordValid) {
      toast.error('Veuillez choisir un mot de passe plus fort');
      return;
    }
    
    if (!passwordsMatch) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    
    setLoading(true);
    try {
      await register(form);
      toast.success('Compte créé avec succès');
      navigate(redirect);
    } catch {
      toast.error("Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md animate-fade-in">
        {/* <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
            <HardHat className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold font-display">Telabora</h1>
        </div> */}
              <div className="text-center">
          <div className="flex flex-col items-center justify-center mb-3">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <img src="/assets/Telabora-logo.png" alt="Telabora" className="w-25 h-25" />
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
            {/* Bienvenue sur  */}
            <span className="text-primary">Telabora</span>
          </h1>
          {/* <p className="text-sm md:text-base text-muted-foreground mb-5 leading-relaxed">
            Toute votre activité BTP en un seul endroit : chantiers, devis, calculs structurels.
            Connectez-vous 
          </p> */}
        </div>

        <Card className="border shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-xl">Créer un compte</CardTitle>
            <CardDescription>Rejoignez la plateforme BTP</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                
                 <div className="space-y-2">
                  <Label htmlFor="nom">Nom</Label>
                  <Input 
                    id="nom" 
                    placeholder="votre nom" 
                    value={form.nom} 
                    onChange={(e) => update('nom', e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prenom">Prénom</Label>
                  <Input 
                    id="prenom" 
                    placeholder="votre prénom" 
                    value={form.prenom} 
                    onChange={(e) => update('prenom', e.target.value)} 
                    required 
                  />
                </div>
               
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="votre@email.com" 
                  value={form.email} 
                  onChange={(e) => update('email', e.target.value)} 
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="telephone">Téléphone</Label>
                <Input 
                  id="telephone" 
                  placeholder="votre numéro de téléphone" 
                  value={form.telephone} 
                  onChange={(e) => update('telephone', e.target.value)} 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={form.password} 
                    onChange={(e) => update('password', e.target.value)}
                    onFocus={() => setTouched({ ...touched, password: true })}
                    className={cn(form.password && !isPasswordValid && touched.password && "border-red-500")}
                    required 
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                
                {/* Password strength indicator */}
                {touched.password && form.password && (
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full transition-all duration-300",
                            passwordStrength === 5 ? "w-full bg-green-500" :
                            passwordStrength >= 3 ? "w-3/4 bg-yellow-500" :
                            "w-1/4 bg-red-500"
                          )}
                        />
                      </div>
                      {strengthInfo.text && (
                        <span className={cn("ml-2 text-xs font-medium px-2 py-0.5 rounded", strengthInfo.bg, strengthInfo.color)}>
                          {strengthInfo.text}
                        </span>
                      )}
                    </div>
                    
                    <div className="text-xs space-y-1">
                      <p className="font-medium mb-1">Le mot de passe doit contenir :</p>
                      <div className="grid grid-cols-2 gap-1">
                        <div className={cn("flex items-center gap-1", passwordChecks.minLength ? "text-green-600" : "text-gray-400")}>
                          {passwordChecks.minLength ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          <span>8 caractères minimum</span>
                        </div>
                        <div className={cn("flex items-center gap-1", passwordChecks.hasUpperCase ? "text-green-600" : "text-gray-400")}>
                          {passwordChecks.hasUpperCase ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          <span>Lettre majuscule</span>
                        </div>
                        <div className={cn("flex items-center gap-1", passwordChecks.hasLowerCase ? "text-green-600" : "text-gray-400")}>
                          {passwordChecks.hasLowerCase ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          <span>Lettre minuscule</span>
                        </div>
                        <div className={cn("flex items-center gap-1", passwordChecks.hasNumber ? "text-green-600" : "text-gray-400")}>
                          {passwordChecks.hasNumber ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          <span>Chiffre</span>
                        </div>
                        <div className={cn("col-span-2 flex items-center gap-1", passwordChecks.hasSpecialChar ? "text-green-600" : "text-gray-400")}>
                          {passwordChecks.hasSpecialChar ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                          <span>Caractère spécial (!@#$%^&*)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <div className="relative">
                  <Input 
                    id="confirmPassword" 
                    type={showConfirmPassword ? "text" : "password"} 
                    placeholder="••••••••" 
                    value={form.confirmPassword} 
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    onFocus={() => setTouched({ ...touched, confirmPassword: true })}
                    className={cn(
                      form.confirmPassword && !passwordsMatch && touched.confirmPassword && "border-red-500",
                      form.confirmPassword && passwordsMatch && "border-green-500"
                    )}
                    required 
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                
                {touched.confirmPassword && form.confirmPassword && (
                  <div className={cn("text-xs mt-1 flex items-center gap-1", passwordsMatch ? "text-green-600" : "text-red-600")}>
                    {passwordsMatch ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                    <span>{passwordsMatch ? "Les mots de passe correspondent" : "Les mots de passe ne correspondent pas"}</span>
                  </div>
                )}
              </div>
              
              <Button 
                type="submit" 
                className="w-full" 
                disabled={loading || !isFormValid}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Créer mon compte
              </Button>
            </form>
            
            <p className="text-center text-sm text-muted-foreground mt-4">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-primary font-medium hover:underline">
                Se connecter
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}