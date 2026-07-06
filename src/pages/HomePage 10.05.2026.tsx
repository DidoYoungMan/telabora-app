import { Link } from 'react-router-dom';
import { ArrowRight, Megaphone, Newspaper, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { APPS } from '@/data/apps';
import { FOURNISSEURS, BLOG_POSTS } from '@/data/fournisseurs';

import { base44 } from '@/api/base44Client';
import { CATEGORIES, getCategorie, annonceCoords, haversineKm, COUNTRY_COORDS } from '@/lib/categories';
import { COUNTRIES_DATA } from '@/lib/geoData';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';



export default function HomePage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />

      {/* Hero */}
      <section className="border-b border-border bg-gradient-to-br from-background via-background to-muted/40">
        {/* <div className="container mx-auto px-4 py-2 md:py-2 text-center max-w-3xl">
          <Badge variant="outline" className="mb-2 gap-1.5">
            <Sparkles className="w-3 h-3 text-primary" /> Suite professionnelle BTP
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
            Toute votre activité BTP, <span className="text-primary">au même endroit</span>
          </h1>
          <p className="text-lg text-muted-foreground">
            Choisissez une application pour commencer. Une seule connexion donne accès à toutes les apps Telabora.
          </p>
        </div> */}
      </section>

      {/* Apps Grid */}
      <section className="container mx-auto px-4 py-3 md:py-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-1xl md:text-2xl font-bold">Nos applications</h2>
            {/* <p className="text-sm text-muted-foreground mt-1">Cliquez sur une app pour la découvrir.</p> */}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {APPS.map((app) => (
            <Link key={app.id} to={app.presentationPath} className="group">
              <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 border-border/60">
                <CardContent className="p-2 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    {/* <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">
                      {app.sousTitre}
                    </div> */}
                    <h3 className="text-base font-bold leading-tight truncate">{app.nom}</h3>
                    {/* <div className="mt-2 flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] h-5">{app.badge}</Badge>
                      <span className="inline-flex items-center text-xs font-medium text-primary">
                        Ouvrir <ArrowRight className="w-3 h-3 ml-0.5" />
                      </span>
                    </div> */}
                  </div>
                  <div className={`relative w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br ${app.couleur} flex-shrink-0 ring-1 ring-border/40`}>
                    <img
                      src={app.image}
                      alt={app.nom}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Pubs + Blogs mixed */}
      <section className="bg-muted/30 border-y border-border">
        <div className="container mx-auto px-2 py-5">
          <div className="flex items-center gap-2 mb-6">
            <Megaphone className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-bold">Publicités & Actualités</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* Mix fournisseurs + blogs */}
            {[...FOURNISSEURS.slice(0, 2), BLOG_POSTS[0], ...FOURNISSEURS.slice(2), BLOG_POSTS[1]].map((item, i) => {
              const isBlog = 'titre' in item;
              return (
                <Card key={i} className="overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow">
                  <div className="aspect-square overflow-hidden bg-muted relative">
                    <img src={item.image} alt={isBlog ? item.titre : item.produit} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <Badge className="absolute top-2 left-2 text-[10px]" variant={isBlog ? 'secondary' : 'default'}>
                      {isBlog ? <><Newspaper className="w-3 h-3 mr-1" /> Blog</> : 'Pub'}
                    </Badge>
                  </div>
                  <CardContent className="p-3">
                    {isBlog ? (
                      <>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{item.categorie}</div>
                        <div className="font-semibold text-sm leading-snug line-clamp-2 mt-0.5">{item.titre}</div>
                        <div className="text-xs text-muted-foreground mt-1">{item.date}</div>
                      </>
                    ) : (
                      <>
                        <div className="font-semibold text-sm">{item.produit}</div>
                        <div className="text-xs text-muted-foreground">{item.fournisseur} · {item.ville}</div>
                        <div className="text-sm font-mono-data text-primary mt-1">{item.prix}</div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-sidebar text-sidebar-foreground py-8 mt-auto">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm">© 2026 Telabora · Suite BTP pour l'Afrique</div>
          <div className="text-xs text-sidebar-foreground/60">Telabora · BâtiDevis · Ubuhinga Structure</div>
        </div>
      </footer>
    </div>
  );
}