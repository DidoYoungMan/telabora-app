import { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HardHat, Loader2, FileText, Shield } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';


export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [privacyDialogOpen, setPrivacyDialogOpen] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/home';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate(redirect);
    } catch {
      toast.error('Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center">
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <img src="/assets/Telabora-logo.png" alt="Telabora" className="w-25 h-25" />
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
            Bienvenue sur <span className="text-primary">Telabora</span>
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mb-5 leading-relaxed">
            Toute votre activité BTP en un seul endroit : chantiers, devis, calculs structurels.
            Connectez-vous 
          </p>
        </div>

        <Card className="border shadow-lg">
          <CardContent className="p-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Se connecter
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Pas encore de compte ?{' '}
              <Link to="/register" className="text-primary font-medium hover:underline">
                Créer un compte
              </Link>
            </p>
            <div className="text-center text-xs text-muted-foreground mt-4 pt-3 border-t">
              <Dialog open={privacyDialogOpen} onOpenChange={setPrivacyDialogOpen}>
                <DialogTrigger asChild>
                  <button className="text-primary hover:underline inline-flex items-center gap-1">
                    {/* <Shield className="h-3 w-3" /> */}
                    Politique de confidentialité
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5 text-primary" />
                      Politique de Confidentialité
                    </DialogTitle>
                    <DialogDescription>
                      Dernière mise à jour : 10 mai 2026
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 text-sm">
                    {/* Article 1 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 1 — Objet de la Politique</h3>
                      <p className="text-muted-foreground">
                        La présente Politique de Confidentialité décrit la manière dont la plateforme Telabora collecte, 
                        utilise, traite, protège et conserve les données personnelles, techniques et professionnelles de 
                        ses utilisateurs. Telabora accorde une importance particulière à la confidentialité, à la sécurité 
                        des données techniques de chantier ainsi qu'à la protection des informations professionnelles de 
                        ses utilisateurs. L'utilisation de la plateforme implique l'acceptation de la présente politique.
                      </p>
                    </div>

                    {/* Article 2 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 2 — Données Collectées</h3>
                      <p className="text-muted-foreground mb-2">
                        Dans le cadre de l'utilisation de ses services, Telabora peut collecter plusieurs catégories de données :
                      </p>
                      <div className="space-y-2 ml-4">
                        <div>
                          <span className="font-medium">2.1 Données d'identification :</span>
                          <p className="text-muted-foreground">Nom et prénom, dénomination sociale, fonction professionnelle, adresse e-mail, numéro de téléphone, informations de facturation.</p>
                        </div>
                        <div>
                          <span className="font-medium">2.2 Données techniques et de projet :</span>
                          <p className="text-muted-foreground">Plans et documents techniques, relevés de mesures, paramètres de calcul structurel, charges permanentes et d'exploitation, sections, matériaux et hypothèses de dimensionnement, données de métré et d'avant-métré, rapports de chantier, photographies et fichiers transmis par les utilisateurs.</p>
                        </div>
                        <div>
                          <span className="font-medium">2.3 Données de connexion et d'utilisation :</span>
                          <p className="text-muted-foreground">Adresse IP, type d'appareil et navigateur, système d'exploitation, journaux de connexion, horodatage des accès, historique d'utilisation des modules.</p>
                        </div>
                        <div>
                          <span className="font-medium">2.4 Données de géolocalisation :</span>
                          <p className="text-muted-foreground">Lorsque certaines fonctionnalités l'exigent, Telabora peut collecter des données de localisation associées aux rapports de chantier, aux missions terrain ou aux suivis techniques à distance.</p>
                        </div>
                      </div>
                    </div>

                    {/* Article 3 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 3 — Finalités du Traitement</h3>
                      <p className="text-muted-foreground">
                        Les données collectées sont utilisées exclusivement pour : fournir les services techniques proposés par la plateforme, 
                        effectuer les calculs automatisés de dimensionnement et de quantification, générer des rapports techniques et 
                        documents de chantier, assurer la gestion des comptes utilisateurs, faciliter la collaboration entre les intervenants 
                        d'un projet, garantir la sécurité, la traçabilité et l'intégrité des données, prévenir les accès frauduleux ou non 
                        autorisés, améliorer les performances et fonctionnalités de la plateforme, fournir une assistance technique et commerciale.
                      </p>
                    </div>

                    {/* Article 4 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 4 — Base Légale du Traitement</h3>
                      <p className="text-muted-foreground">
                        Le traitement des données repose sur : l'exécution des services demandés par l'utilisateur, l'intérêt légitime de 
                        sécurisation et d'amélioration de la plateforme, les obligations légales applicables, le consentement de l'utilisateur 
                        lorsque celui-ci est requis.
                      </p>
                    </div>

                    {/* Article 5 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 5 — Sécurité et Protection des Données</h3>
                      <p className="text-muted-foreground">
                        Telabora met en œuvre des mesures techniques, organisationnelles et sécuritaires visant à protéger les données contre : 
                        l'accès non autorisé, la perte accidentelle, l'altération, la divulgation, la destruction illicite. Les données peuvent 
                        être hébergées sur des infrastructures cloud sécurisées utilisant : le chiffrement des communications, des protocoles 
                        d'authentification, des sauvegardes périodiques, des systèmes de contrôle d'accès. Malgré toutes les mesures raisonnables 
                        mises en place, aucun système informatique ne peut garantir une sécurité absolue.
                      </p>
                    </div>

                    {/* Article 6 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 6 — Conservation des Données</h3>
                      <p className="text-muted-foreground">
                        Les données sont conservées pendant la durée nécessaire à la fourniture des services. En cas de suppression du compte 
                        utilisateur : les données peuvent être archivées temporairement pour des raisons légales, comptables ou de sécurité ; 
                        les données techniques et projets peuvent être conservés jusqu'à douze (12) mois avant suppression définitive, sauf 
                        obligation légale contraire.
                      </p>
                    </div>

                    {/* Article 7 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 7 — Partage des Données</h3>
                      <p className="text-muted-foreground">
                        Telabora ne vend ni ne loue les données de ses utilisateurs. Les données peuvent uniquement être partagées avec : 
                        les prestataires techniques indispensables au fonctionnement de la plateforme, les services d'hébergement, les services 
                        de paiement, les autorités compétentes lorsque la loi l'exige. Tous les partenaires techniques sont soumis à des 
                        obligations de confidentialité.
                      </p>
                    </div>

                    {/* Article 8 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 8 — Droits des Utilisateurs</h3>
                      <p className="text-muted-foreground">
                        Sous réserve des lois applicables, les utilisateurs disposent notamment des droits suivants : droit d'accès, droit de 
                        rectification, droit de suppression, droit d'opposition, droit à la limitation du traitement, droit à la récupération 
                        de leurs données. Toute demande peut être adressée via les canaux officiels de Telabora.
                      </p>
                    </div>

                    {/* Article 9 */}
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 9 — Modifications de la Politique</h3>
                      <p className="text-muted-foreground">
                        Telabora se réserve le droit de modifier la présente Politique de Confidentialité à tout moment afin de refléter : 
                        les évolutions techniques, les évolutions légales, les améliorations des services. La version mise à jour sera 
                        publiée sur la plateforme.
                      </p>
                    </div>

                    {/* Conditions Générales */}
                    <div className="pt-4 border-t">
                      <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Conditions Générales d'Utilisation (CGU)
                      </h3>
                      <p className="text-muted-foreground italic mb-2">Dernière mise à jour : 10 mai 2026</p>
                      
                      <div className="space-y-3 mt-3">
                        <div>
                          <span className="font-medium">Article 1 — Objet :</span>
                          <p className="text-muted-foreground">Les présentes Conditions Générales d'Utilisation définissent les règles applicables à l'utilisation de la plateforme Telabora. Tout accès ou utilisation des services implique l'acceptation pleine et entière des présentes conditions.</p>
                        </div>
                        <div>
                          <span className="font-medium">Article 2 — Description des Services :</span>
                          <p className="text-muted-foreground">Telabora fournit notamment : des outils de gestion et suivi de chantier, des modules de calcul et de dimensionnement structurel, des outils d'avant-métré et de quantification, des systèmes de centralisation documentaire, des espaces collaboratifs techniques, des rapports automatisés.</p>
                        </div>
                        <div>
                          <span className="font-medium">Article 3 — Accès à la Plateforme :</span>
                          <p className="text-muted-foreground">L'utilisateur est responsable des équipements utilisés, de la confidentialité de ses identifiants, et de toute activité effectuée depuis son compte.</p>
                        </div>
                        <div>
                          <span className="font-medium">Article 4 — Responsabilité Technique :</span>
                          <p className="text-muted-foreground">Les résultats générés doivent impérativement être vérifiés, contrôlés et validés par un professionnel qualifié. Telabora ne pourra être tenu responsable des erreurs de saisie, hypothèses incorrectes, ou conséquences liées à une mauvaise interprétation des résultats.</p>
                        </div>
                        <div>
                          <span className="font-medium">Article 5 — Propriété Intellectuelle :</span>
                          <p className="text-muted-foreground">Les logiciels, algorithmes, interfaces et contenus techniques sont protégés. Les utilisateurs conservent la propriété de leurs données techniques.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              {' '}et{' '}
              <Dialog>
                <DialogTrigger asChild>
                  <button className="text-primary hover:underline inline-flex items-center gap-1">
                    {/* <FileText className="h-3 w-3" /> */}
                    conditions d'utilisation
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Conditions Générales d'Utilisation
                    </DialogTitle>
                    <DialogDescription>
                      Dernière mise à jour : 10 mai 2026
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 text-sm">
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 1 — Objet</h3>
                      <p className="text-muted-foreground">Les présentes Conditions Générales d'Utilisation définissent les règles applicables à l'utilisation de la plateforme Telabora. Tout accès ou utilisation des services implique l'acceptation pleine et entière des présentes conditions.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 2 — Description des Services</h3>
                      <p className="text-muted-foreground">Telabora fournit notamment : des outils de gestion et suivi de chantier, des modules de calcul et de dimensionnement structurel, des outils d'avant-métré et de quantification, des systèmes de centralisation documentaire, des espaces collaboratifs techniques, des rapports automatisés. Les fonctionnalités peuvent évoluer à tout moment sans obligation de préavis.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 3 — Accès à la Plateforme</h3>
                      <p className="text-muted-foreground">L'utilisateur est responsable : des équipements utilisés pour accéder au service, de la confidentialité de ses identifiants, de toute activité effectuée depuis son compte. Telabora peut suspendre ou limiter un compte en cas d'utilisation abusive, de fraude, de tentative d'intrusion, ou de violation des présentes conditions.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 4 — Responsabilité Technique et Limitation de Garantie</h3>
                      <p className="text-muted-foreground">Les modules de calcul, de dimensionnement et d'estimation proposés par Telabora constituent des outils d'assistance technique destinés à faciliter les études et analyses. Les résultats fournis par la plateforme doivent impérativement être vérifiés, contrôlés et validés par un professionnel qualifié avant toute exécution de travaux. Telabora ne pourra être tenu responsable des erreurs de saisie, hypothèses incorrectes, données incomplètes, pertes financières, dommages directs ou indirects, ou conséquences liées à une mauvaise interprétation des résultats.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 5 — Propriété Intellectuelle</h3>
                      <p className="text-muted-foreground">Les logiciels, algorithmes, interfaces, bases de données, logos, éléments graphiques et contenus techniques de Telabora sont protégés par les lois relatives à la propriété intellectuelle. Toute reproduction, copie, extraction, modification, distribution ou ingénierie inverse est interdite sans autorisation écrite préalable. Les utilisateurs conservent la propriété de leurs documents et données techniques.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 6 — Disponibilité des Services</h3>
                      <p className="text-muted-foreground">Telabora s'efforce d'assurer une disponibilité continue de ses services. Toutefois, des interruptions temporaires peuvent survenir notamment pour maintenance, mise à jour, sécurité, amélioration technique, ou incidents indépendants de notre volonté. Aucune indemnisation ne pourra être exigée en cas d'interruption temporaire du service.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 7 — Résiliation</h3>
                      <p className="text-muted-foreground">Telabora peut suspendre ou résilier un compte utilisateur en cas de non-respect des présentes conditions, d'activité frauduleuse, d'utilisation portant atteinte à la sécurité de la plateforme, ou d'usage illégal des services. L'utilisateur peut également demander la suppression de son compte conformément à la Politique de Confidentialité.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 8 — Droit Applicable et Juridiction</h3>
                      <p className="text-muted-foreground">Les présentes CGU sont régies par les lois applicables au Burundi. En cas de litige, les parties s'efforceront de rechercher une solution amiable avant toute procédure judiciaire. À défaut d'accord amiable, les juridictions compétentes du ressort du siège social de Telabora seront seules compétentes.</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-base mb-2">Article 9 — Contact</h3>
                      <p className="text-muted-foreground">Pour toute question juridique, technique ou relative aux données personnelles, les utilisateurs peuvent contacter les services officiels de Telabora.</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              {' '}disponibles sur le site.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}