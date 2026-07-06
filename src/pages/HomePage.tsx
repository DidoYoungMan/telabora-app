import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Megaphone, Newspaper, Sparkles } from 'lucide-react';
import {  Plus,  MapPin, SlidersHorizontal, LocateFixed, X } from 'lucide-react';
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

interface AnnonceRow {
  _id?: string; id?: string;
  nom: string; prix?: number; devise?: string;
  description?: string; images?: string[];
  categorie?: string;
  pays?: string; etat?: string; commune?: string; quartier?: string;
  contact?: { telephone?: string; email?: string; siteweb?: string };
}

export default function HomePage() {
 const [annonces, setAnnonces] = useState<AnnonceRow[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [zoneCountry, setZoneCountry] = useState<string>('');
  const [perimetreKm, setPerimetreKm] = useState<number>(0); // 0 = aucun filtre distance
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const rows = await base44.entities.Annonce.list('-created_date');

        console.log('NRORNEORMOEROE=----[home] annonces', rows);
        setAnnonces((rows || []).filter((a: AnnonceRow) => (a as any).statut !== 'inactive'));
      } catch (e) {
        console.warn('[home] annonces indisponibles', e);
      }
    })();
  }, []);

  const askGeolocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setUserPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (err) => console.warn('[geo]', err),
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const referencePos = useMemo(() => {
    if (userPos) return userPos;
    if (zoneCountry && COUNTRY_COORDS[zoneCountry]) return COUNTRY_COORDS[zoneCountry];
    return null;
  }, [userPos, zoneCountry]);

  const filteredAnnonces = useMemo(() => {
    let list = [...annonces];
    if (selectedCat !== 'all') list = list.filter(a => a.categorie === selectedCat);
    if (zoneCountry) list = list.filter(a => !a.pays || a.pays === zoneCountry);

    if (referencePos) {
      const withDist = list.map(a => {
        const c = annonceCoords(a);
        return { a, dist: c ? haversineKm(referencePos, c) : Number.POSITIVE_INFINITY };
      });
      const filtered = perimetreKm > 0 ? withDist.filter(x => x.dist <= perimetreKm) : withDist;
      filtered.sort((x, y) => x.dist - y.dist);
      return filtered.map(x => ({ ...x.a, _dist: Number.isFinite(x.dist) ? x.dist : undefined }));
    }
    return list.map(a => ({ ...a }));
  }, [annonces, selectedCat, zoneCountry, referencePos, perimetreKm]);

  const FiltersPanel = (
    <div className="space-y-4">
      <div>
        <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">Position</div>
        <Button onClick={askGeolocation} variant={userPos ? 'default' : 'outline'} size="sm" className="gap-1.5 w-full">
          <LocateFixed className="w-4 h-4" />
          {userPos ? 'Position activée' : 'Utiliser ma position'}
        </Button>
      </div>
      <div>
        <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">Pays / Zone</div>
        <select value={zoneCountry} onChange={e => setZoneCountry(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-border bg-card text-sm">
          <option value="">Toutes les zones</option>
          {COUNTRIES_DATA.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
        </select>
      </div>
      <div>
        <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">
          Périmètre {perimetreKm > 0 ? `: ${perimetreKm} km` : '(illimité)'}
        </div>
        <input type="range" min={0} max={500} step={10} value={perimetreKm}
          onChange={e => setPerimetreKm(Number(e.target.value))} className="w-full" />
      </div>
    </div>
  );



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
            <h2 className="text-yyy1xl md:text-2xl font-bold">Nos applications</h2>
            {/* <p className="text-sm text-muted-foreground mt-1">Cliquez sur une app pour la découvrir.</p> */}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {APPS.map((app) => (
            <Link key={app.id} to={app.presentationPath} className="group">
            {/* <Link key={app.id} to={`${app.presentationPath}/Home`} className="group"> */}
              <Card className="h-full transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 border-border/60">
                <CardContent className="p-2 flex items-center gap-4">
                   <div className={`relative w-10 h-10 rounded-xl overflow-hidden bg-gradient-to-br ${app.couleur} flex-shrink-0 ring-1 ring-border/40`}>
                    <img
                      src={app.image}
                      alt={app.nom}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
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
                 
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Pubs + Blogs mixed */}
     <section className="bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-between gap-2 mb-6 flex-wrap">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-primary" />
              <h2 className="text-yyy1xl md:text-2xl font-bold">Publicités & Actualités</h2>
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile: filter icon -> dialog */}
              <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
                <DialogTrigger asChild>
                  <Button size="icon" variant="outline" className="md:hidden">
                    <SlidersHorizontal className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-sm">
                  <DialogHeader><DialogTitle>Filtres</DialogTitle></DialogHeader>
                  <div className="mt-2">
                    <div className="text-xs font-semibold uppercase text-muted-foreground mb-2">Catégorie</div>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <button onClick={() => { setSelectedCat('all'); }}
                        className={`px-3 py-2 rounded-full text-xs font-semibold border ${selectedCat==='all' ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}>
                        Toutes
                      </button>
                      {CATEGORIES.map(c => {
                        const Icon = c.icon;
                        const active = selectedCat === c.id;
                        return (
                          <button key={c.id} onClick={() => setSelectedCat(c.id)}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border ${active ? 'bg-primary text-primary-foreground border-primary' : 'border-border'}`}>
                            <Icon className="w-3.5 h-3.5" /> {c.label}
                          </button>
                        );
                      })}
                    </div>
                    {FiltersPanel}
                  </div>
                </DialogContent>
              </Dialog>
              <Button asChild size="sm" className="gap-1.5">
                <Link to="/annonces/publier"><Plus className="w-4 h-4" /> Publier</Link>
              </Button>
            </div>
          </div>

          {/* Desktop: horizontal rounded categories */}
          <div className="hidden md:flex items-center gap-2 mb-4 flex-wrap">
            <button onClick={() => setSelectedCat('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${selectedCat==='all' ? 'bg-primary text-primary-foreground border-primary' : 'border-border bg-card hover:border-primary/40'}`}>
              Toutes
            </button>
            {CATEGORIES.map(c => {
              const Icon = c.icon;
              const active = selectedCat === c.id;
              return (
                <button key={c.id} onClick={() => setSelectedCat(c.id)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all ${active ? 'bg-primary text-primary-foreground border-primary' : 'border-border bg-card hover:border-primary/40'}`}>
                  <Icon className="w-3.5 h-3.5" /> {c.label}
                </button>
              );
            })}
            <div className="ml-auto flex items-center gap-2">
              <Button onClick={askGeolocation} size="sm" variant={userPos ? 'default' : 'outline'} className="gap-1.5">
                <LocateFixed className="w-3.5 h-3.5" /> {userPos ? 'Position OK' : 'Ma position'}
              </Button>
              <select value={zoneCountry} onChange={e => setZoneCountry(e.target.value)}
                className="px-3 py-1.5 rounded-full border border-border bg-card text-xs font-semibold">
                <option value="">Toutes zones</option>
                {COUNTRIES_DATA.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
              </select>
              <select value={perimetreKm} onChange={e => setPerimetreKm(Number(e.target.value))}
                className="px-3 py-1.5 rounded-full border border-border bg-card text-xs font-semibold">
                <option value={0}>Illimité</option>
                <option value={10}>10 km</option>
                <option value={50}>50 km</option>
                <option value={100}>100 km</option>
                <option value={500}>500 km</option>
              </select>
              {(zoneCountry || perimetreKm > 0 || userPos) && (
                <button onClick={() => { setZoneCountry(''); setPerimetreKm(0); setUserPos(null); }}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <X className="w-3 h-3" /> Réinitialiser
                </button>
              )}
            </div>
          </div>

          {filteredAnnonces.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
              {filteredAnnonces.map((a: any) => {
                const img = a.images?.[0];
                const zone = [a.commune, a.etat, a.pays].filter(Boolean).join(', ');
                const cat = getCategorie(a.categorie);
                return (
                  <Card key={a._id || a.id} className="overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="aspect-square overflow-hidden bg-muted relative">
                      {img ? (
                        <img src={img} alt={a.nom} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">Sans image</div>
                      )}
                      <Badge className="absolute top-2 left-2 text-[10px]">Pub</Badge>
                      {cat && (
                        <Badge variant="secondary" className="absolute top-2 right-2 text-[10px]">{cat.label}</Badge>
                      )}
                    </div>
                    <CardContent className="p-3">
                      <div className="font-semibold text-sm line-clamp-1">{a.nom}</div>
                      {zone && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {zone}
                          {a._dist != null && <span className="ml-auto font-mono">{Math.round(a._dist)} km</span>}
                        </div>
                      )}
                      {a.prix != null && (
                        <div className="text-sm font-mono-data text-primary mt-1">
                          {Number(a.prix).toLocaleString('fr-FR')} {a.devise || ''}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : annonces.length > 0 && (
            <div className="text-center text-sm text-muted-foreground py-8">
              Aucune annonce ne correspond à vos filtres.
            </div>
          )}

          {/* <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          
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
          </div> */}
        </div>
      </section>

      {/* Footer */}
      {/* <footer className="bg-sidebar text-sidebar-foreground py-8 mt-auto">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm">© 2026 Telabora · Suite BTP pour l'Afrique</div>
          <div className="text-xs text-sidebar-foreground/60">Telabora · BâtiDevis · Ubuhinga Structure</div>
        </div>
      </footer> */}
       <footer className="bg-sidebar text-sidebar-foreground py-8 mt-10">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* <div className="text-sm">© 2026 Telabora · Contactez-nous sur Whatsapp  : <a href="tel:+257 62 198 887" className="text-primary hover:underline">+257 62 198 887</a></div>
           */}
          <div className="text-sm">
            © 2026 Telabora · Contactez-nous sur Whatsapp :
            <a
              href="https://api.whatsapp.com/send?phone=25762198887"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              +257 62 198 887
            </a>
          </div>
          <div className="text-xs text-sidebar-foreground/60">
            Telabora. Tous droits réservés. 
            {/* Conformité RGPD assurée. */}
          </div>
        </div>
      </footer>
    </div>
  );
}