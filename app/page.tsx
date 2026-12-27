'use client';
import { useState, useMemo, useRef, type ReactNode } from 'react';

type Semaforo = 'verde' | 'amarillo' | 'rojo';
type Tab = 'calc' | 'menu' | 'semaforo';

type Food = {
  id: string;
  name: string;
  emoji: string;
  category: string;
  semaforo: Semaforo;
  companion: string;
  companionExamples: string[];
  explanation: string;
  molecularTip: string;
};

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

const FOODS: Food[] = [
  // ─── VERDURAS ───
  { id:'brocoli', name:'Brócoli', emoji:'🥦', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aceite de oliva','Huevo'], explanation:'Fibra, sulforafano y vitamina C. Ideal con proteínas.', molecularTip:'El sulforafano activa Nrf2 y reduce el estrés oxidativo.' },
  { id:'espinaca', name:'Espinaca', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Pollo'], explanation:'Fibra, hierro, magnesio y folato.', molecularTip:'Magnesio y nitratos mejoran la función endotelial.' },
  { id:'remolacha', name:'Remolacha / Betarraga', emoji:'🫜', category:'Verdura', semaforo:'amarillo', companion:'Proteína + grasa + hoja verde', companionExamples:['Huevo','Aceite de oliva','Nueces','Espinaca'], explanation:'IG moderado por azúcares naturales; con proteína y grasa se suaviza.', molecularTip:'Nitratos mejoran la función endotelial; la fibra modera la absorción.' },
  { id:'zanahoria', name:'Zanahoria', emoji:'🥕', category:'Verdura', semaforo:'amarillo', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Hummus','Aguacate','Yogur griego'], explanation:'Cocida tiene IG moderado; cruda y con grasa impacta menos.', molecularTip:'Carotenoides liposolubles: la grasa mejora su absorción.' },
  { id:'ahuyama', name:'Ahuyama / Calabaza / Zapallo', emoji:'🎃', category:'Verdura / Carbohidrato suave', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Huevo','Queso','Aceite de oliva','Almendras'], explanation:'Carbohidratos suaves y fibra; combínala con proteína y grasa.', molecularTip:'Carotenoides liposolubles: la grasa mejora su absorción.' },
  { id:'tomate', name:'Tomate', emoji:'🍅', category:'Verdura', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Aguacate','Huevo','Queso'], explanation:'Bajo IG; rico en licopeno y fib
