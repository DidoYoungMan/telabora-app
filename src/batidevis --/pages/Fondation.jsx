import { useState } from "react";
import { Landmark } from "lucide-react";
import SectionHeader from "../components/SectionHeader";
import SemelleIsolee from "../components/fondation/SemelleIsolee";
import SemelleFilante from "../components/fondation/SemelleFilante";
import FondationFilante from "../components/fondation/FondationFilante";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Fondation() {
  return (
    <div>
      <SectionHeader
        icon={Landmark}
        title="Fondation"
        subtitle="Calcul des matériaux pour les différents types de fondation"
      />

      <Tabs defaultValue="isolee" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-11">
          <TabsTrigger value="isolee" className="text-xs md:text-sm">A. Semelle isolée</TabsTrigger>
          <TabsTrigger value="filante" className="text-xs md:text-sm">B. Semelle filante</TabsTrigger>
          <TabsTrigger value="fondation" className="text-xs md:text-sm">C. Fondation filante</TabsTrigger>
        </TabsList>

        <TabsContent value="isolee">
          <SemelleIsolee />
        </TabsContent>

        <TabsContent value="filante">
          <SemelleFilante />
        </TabsContent>

        <TabsContent value="fondation">
          <FondationFilante />
        </TabsContent>
      </Tabs>
    </div>
  );
}