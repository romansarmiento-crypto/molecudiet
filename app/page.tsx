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
  { id:'tomate', name:'Tomate', emoji:'🍅', category:'Verdura', semaforo:'verde', companion:'Grasa saludable + proteína', companionExamples:['Aceite de oliva','Aguacate','Huevo','Queso'], explanation:'Bajo IG; rico en licopeno y fibra.', molecularTip:'El licopeno se absorbe mejor con aceite de oliva.' },
  { id:'lechuga', name:'Lechuga', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Atún','Aguacate','Aceite de oliva'], explanation:'Muy bajo IG; aporta fibra y agua.', molecularTip:'La fibra y el agua aumentan la saciedad.' },
  { id:'pepino', name:'Pepino', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Hummus','Aguacate','Huevo'], explanation:'Muy bajo IG y alto en agua.', molecularTip:'Su fibra soluble ralentiza el vaciamiento gástrico.' },
  { id:'cebolla', name:'Cebolla', emoji:'🧅', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Aguacate'], explanation:'Bajo IG; aporta quercetina y compuestos sulfurados.', molecularTip:'La quercetina mejora la sensibilidad a la insulina.' },
  { id:'pimiento', name:'Pimiento / Pimentón', emoji:'🫑', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aguacate','Aceite de oliva'], explanation:'Bajo IG; muy rico en vitamina C.', molecularTip:'Vitamina C y carotenoides reducen el estrés oxidativo.' },
  { id:'col', name:'Col / Repollo', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Huevo','Aceite de oliva','Aguacate'], explanation:'Bajo IG; fibra y glucosinolatos.', molecularTip:'Los glucosinolatos se convierten en sulforafano antiinflamatorio.' },
  { id:'coliflor', name:'Coliflor', emoji:'🥦', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Pollo','Aceite de oliva','Huevo'], explanation:'Bajo IG; alternativa baja en almidón a la papa.', molecularTip:'Su fibra y compuestos azufrados favorecen la detoxificación.' },
  { id:'berenjena', name:'Berenjena', emoji:'🍆', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Huevo','Aceite de oliva','Queso'], explanation:'Bajo IG; rica en fibra y antioxidantes.', molecularTip:'Su fibra y polifenoles mejoran la sensibilidad a la insulina.' },
  { id:'champinones', name:'Champiñones', emoji:'🍄', category:'Verdura / Hongos', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Muy bajo IG; aportan umami y vitamina D.', molecularTip:'Sus polisacáridos modulan la microbiota intestinal.' },
  { id:'acelga', name:'Acelga', emoji:'🥬', category:'Verdura de hoja verde', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Pollo'], explanation:'Bajo IG; fibra, magnesio y hierro.', molecularTip:'El magnesio y la fibra mejoran la señalización de la insulina.' },
  { id:'kale', name:'Kale / Col rizada', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aguacate','Aceite de oliva'], explanation:'Bajo IG; muy denso en nutrientes y fibra.', molecularTip:'El sulforafano y la fibra mejoran la respuesta metabólica.' },
  { id:'apio', name:'Apio', emoji:'🥬', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Hummus','Mantequilla de maní','Queso','Huevo'], explanation:'Muy bajo IG; fibra y agua.', molecularTip:'Su fibra ralentiza la absorción de glucosa.' },
  { id:'ejotes', name:'Ejotes / Vainitas / Chauchas', emoji:'🫛', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Almendras'], explanation:'Bajo IG; fibra vegetal que ralentiza la absorción.', molecularTip:'Su fibra soluble forma un gel que enlentece el vaciamiento.' },
  { id:'alcachofa', name:'Alcachofa', emoji:'🌿', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Limón'], explanation:'Bajo IG; muy alta en fibra y cinarina.', molecularTip:'La cinarina y la fibra favorecen la digestión.' },
  { id:'esparragos', name:'Espárragos', emoji:'🌿', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Queso'], explanation:'Muy bajo IG; fibra y folato.', molecularTip:'Su fibra y compuestos azufrados favorecen el metabolismo.' },
  { id:'repollitos-bruselas', name:'Repollitos de Bruselas', emoji:'🥬', category:'Verdura crucífera', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Salmón','Aceite de oliva','Pollo'], explanation:'Bajo IG; fibra y sulforafano.', molecularTip:'El sulforafano activa Nrf2 y reduce el estrés oxidativo.' },
  { id:'calabacin', name:'Calabacín / Zucchini', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Muy bajo IG; alto en agua y fibra.', molecularTip:'Su fibra soluble ralentiza el vaciamiento gástrico.' },
  { id:'maiz-tierno', name:'Maíz tierno / Choclo', emoji:'🌽', category:'Verdura / Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Queso','Aguacate','Frijoles'], explanation:'IG moderado; combínalo con proteína y grasa.', molecularTip:'La grasa y la proteína moderan la absorción de azúcares.' },
  { id:'chayote', name:'Chayote / Guatila', emoji:'🥒', category:'Verdura', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Queso'], explanation:'Bajo IG; alto en agua y fibra.', molecularTip:'Su fibra soluble ralentiza la absorción de glucosa.' },

  // ─── TUBÉRCULOS ───
  { id:'papa', name:'Papa / Patata', emoji:'🥔', category:'Carbohidrato / Tubérculo', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aceite de oliva','Ensalada','Yogur griego'], explanation:'IG alto caliente; enfriada desarrolla almidón resistente.', molecularTip:'El almidón resistente se fermenta y produce butirato.' },
  { id:'yuca', name:'Yuca / Mandioca', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Carne magra','Aguacate','Ensalada'], explanation:'IG moderado-alto caliente; con proteína y grasa se modera.', molecularTip:'Al enfriar se forma almidón resistente que fermenta en el colon.' },
  { id:'batata', name:'Batata / Camote', emoji:'🍠', category:'Carbohidrato / Tubérculo', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aguacate','Aceite de oliva'], explanation:'IG moderado; buena fuente de betacaroteno y fibra.', molecularTip:'Carotenoides liposolubles: la grasa mejora su absorción.' },
  { id:'name', name:'Ñame', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Carne magra','Aguacate','Ensalada'], explanation:'IG moderado; similar a la yuca.', molecularTip:'El almidón resistente se fermenta produciendo butirato.' },
  { id:'arracacha', name:'Arracacha', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Carne','Aguacate','Ensalada'], explanation:'IG moderado; tubérculo andino rico en almidón.', molecularTip:'Sus carotenoides liposolubles mejoran con grasa.' },
  { id:'malanga', name:'Malanga', emoji:'🥔', category:'Tubérculo / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Carne','Aguacate','Ensalada'], explanation:'IG moderado; tubérculo tropical con almidón resistente.', molecularTip:'Su almidón resistente modera la respuesta glucémica.' },

  // ─── FRUTAS ───
  { id:'manzana', name:'Manzana', emoji:'🍎', category:'Fruta', semaforo:'verde', companion:'Grasa + proteína', companionExamples:['Almendras','Mantequilla de maní','Yogur griego','Nueces'], explanation:'Con cáscara aporta pectina que modera la glucosa.', molecularTip:'La pectina forma un gel que enlentece la absorción.' },
  { id:'platano-maduro', name:'Plátano maduro', emoji:'🍌', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Mantequilla de maní','Almendras','Yogur griego','Nueces'], explanation:'Más azúcares libres; combínalo con proteína o grasa.', molecularTip:'Grasa y proteína ralentizan el vaciamiento gástrico.' },
  { id:'platano-verde', name:'Plátano verde', emoji:'🍌', category:'Almidón resistente', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aguacate','Frijoles','Carne magra'], explanation:'Rico en almidón resistente; menor pico que el maduro.', molecularTip:'El almidón resistente fermenta en el colon y produce butirato.' },
  { id:'banano', name:'Banano', emoji:'🍌', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Mantequilla de maní','Almendras','Yogur griego','Nueces'], explanation:'Fruta con IG moderado; combínala con proteína o grasa.', molecularTip:'Grasa y proteína ralentizan el vaciamiento gástrico.' },
  { id:'pera', name:'Pera', emoji:'🍐', category:'Fruta', semaforo:'verde', companion:'Grasa + proteína', companionExamples:['Almendras','Nueces','Yogur griego','Queso'], explanation:'Con cáscara aporta pectina y fibra.', molecularTip:'La pectina enlentece la absorción de glucosa.' },
  { id:'naranja', name:'Naranja entera', emoji:'🍊', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Almendras','Yogur griego','Nueces','Huevo'], explanation:'La fruta entera con fibra impacta menos que el jugo.', molecularTip:'La fibra de la pulpa ralentiza la absorción de fructosa.' },
  { id:'mandarina', name:'Mandarina', emoji:'🍊', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Almendras','Yogur griego','Nueces','Huevo'], explanation:'Fruta entera con fibra; mejor que el jugo.', molecularTip:'La fibra de la pulpa ralentiza la absorción de fructosa.' },
  { id:'fresa', name:'Fresa / Frutilla', emoji:'🍓', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG; antioxidantes y fibra.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'arandanos', name:'Arándanos', emoji:'🫐', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG; muy ricos en antocianinas.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'frambuesas', name:'Frambuesas', emoji:'🍇', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG; muy alta en fibra.', molecularTip:'Su alta fibra ralentiza la absorción de azúcares.' },
  { id:'mora', name:'Mora', emoji:'🫐', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG; antioxidantes y fibra.', molecularTip:'Sus antocianinas mejoran la sensibilidad a la insulina.' },
  { id:'uvas', name:'Uvas', emoji:'🍇', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Queso','Nueces','Almendras','Yogur griego'], explanation:'IG moderado; con proteína y grasa se modera el pico.', molecularTip:'Grasa y proteína ralentizan el vaciamiento gástrico.' },
  { id:'sandia', name:'Sandía', emoji:'🍉', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Queso','Yogur griego','Almendras','Nueces'], explanation:'IG alto pero baja carga glucémica por su agua.', molecularTip:'Su alto contenido de agua diluye los azúcares.' },
  { id:'melon', name:'Melón', emoji:'🍈', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Jamón','Yogur griego','Almendras','Queso'], explanation:'IG moderado-alto; acompáñalo con proteína.', molecularTip:'La proteína ralentiza la absorción de azúcares.' },
  { id:'pina', name:'Piña / Ananá', emoji:'🍍', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Queso','Nueces'], explanation:'IG moderado; con proteína y grasa se modera.', molecularTip:'La bromelina mejora la digestión de proteínas.' },
  { id:'mango', name:'Mango', emoji:'🥭', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Nueces'], explanation:'IG moderado; muy maduro sube más.', molecularTip:'Grasa y proteína ralentizan la absorción de fructosa.' },
  { id:'papaya', name:'Papaya', emoji:'🍈', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Limón'], explanation:'IG moderado; rica en papaína y fibra.', molecularTip:'La papaína facilita la digestión de proteínas.' },
  { id:'guayaba', name:'Guayaba', emoji:'🍐', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Queso','Nueces'], explanation:'Bajo IG; muy rica en vitamina C y fibra.', molecularTip:'Su fibra y vitamina C reducen el estrés oxidativo.' },
  { id:'maracuya', name:'Maracuyá / Fruta de la pasión', emoji:'🟣', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Nueces'], explanation:'Bajo IG; mucha fibra en sus semillas.', molecularTip:'Su fibra ralentiza la absorción de azúcares.' },
  { id:'lulo', name:'Lulo / Naranjilla', emoji:'🟠', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Queso'], explanation:'Bajo IG; ácida y rica en vitamina C.', molecularTip:'Su fibra y acidez moderan la respuesta glucémica.' },
  { id:'granadilla', name:'Granadilla', emoji:'🟡', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Nueces','Chía'], explanation:'IG moderado; fibra en semillas.', molecularTip:'La fibra de las semillas ralentiza la absorción.' },
  { id:'kiwi', name:'Kiwi', emoji:'🥝', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo IG; vitamina C y fibra.', molecularTip:'Su fibra y actinidina favorecen la digestión.' },
  { id:'durazno', name:'Durazno / Melocotón', emoji:'🍑', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Nueces','Queso'], explanation:'Bajo IG; fibra y antioxidantes.', molecularTip:'Su fibra ralentiza la absorción de azúcares.' },
  { id:'limon', name:'Limón', emoji:'🍋', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Aguacate','Aceite de oliva','Huevo','Pescado'], explanation:'Muy bajo IG; ácido cítrico y vitamina C.', molecularTip:'El ácido cítrico reduce el IG de las comidas.' },
  { id:'toronja', name:'Toronja / Pomelo', emoji:'🍊', category:'Fruta', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Nueces','Huevo'], explanation:'Bajo IG; fibra y vitamina C.', molecularTip:'Su fibra ralentiza la absorción de azúcares.' },
  { id:'coco', name:'Coco', emoji:'🥥', category:'Grasa / Fruta', semaforo:'verde', companion:'Proteína + fibra', companionExamples:['Yogur griego','Almendras','Avena','Chía'], explanation:'Bajo en carbohidratos; grasa y fibra.', molecularTip:'Su grasa y fibra ralentizan el vaciamiento gástrico.' },
  { id:'higo', name:'Higo', emoji:'🟣', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Queso','Yogur griego','Almendras','Nueces'], explanation:'IG moderado; fibra y azúcares naturales.', molecularTip:'Su fibra ralentiza la absorción de azúcares.' },
  { id:'guanabana', name:'Guanábana', emoji:'🟢', category:'Fruta', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Chía','Nueces'], explanation:'IG moderado; fibra y azúcares naturales.', molecularTip:'Su fibra ralentiza la absorción de azúcares.' },

  // ─── LEGUMINOSAS ───
  { id:'frijoles-negros', name:'Frijoles negros', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Grasa + vitamina C', companionExamples:['Aguacate','Aceite de oliva','Limón','Pimiento'], explanation:'IG bajo; fibra y proteína vegetal.', molecularTip:'La fibra fermentable produce ácidos grasos que mejoran la insulina.' },
  { id:'frijoles-rojos', name:'Frijoles rojos', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Cereal integral + verduras', companionExamples:['Arroz integral','Aguacate','Limón','Ensalada'], explanation:'IG bajo; fibra y proteína vegetal.', molecularTip:'La fibra fermentable mejora la sensibilidad a la insulina.' },
  { id:'lentejas', name:'Lentejas', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Cereal integral + verduras', companionExamples:['Arroz integral','Espinaca','Zanahoria','Aceite de oliva'], explanation:'Combinan proteína vegetal y fibra.', molecularTip:'Leguminosa + cereal mejora el perfil de aminoácidos.' },
  { id:'garbanzos', name:'Garbanzos', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Verduras + grasa', companionExamples:['Aceite de oliva','Espinaca','Limón','Aguacate'], explanation:'IG bajo; fibra y proteína vegetal.', molecularTip:'Su fibra fermentable mejora la microbiota.' },
  { id:'arvejas', name:'Arvejas / Guisantes', emoji:'🫛', category:'Leguminosa', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Aguacate'], explanation:'IG bajo; fibra y proteína vegetal.', molecularTip:'Su fibra ralentiza la absorción de glucosa.' },
  { id:'habas', name:'Habas', emoji:'🫛', category:'Leguminosa', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Huevo','Pollo','Aceite de oliva','Aguacate'], explanation:'IG moderado; fibra y proteína vegetal.', molecularTip:'La fibra y la proteína moderan la respuesta glucémica.' },
  { id:'soya', name:'Soya / Soja', emoji:'🫘', category:'Leguminosa', semaforo:'verde', companion:'Cereal + verduras', companionExamples:['Arroz integral','Verduras','Aceite de oliva','Limón'], explanation:'IG muy bajo; proteína completa y fibra.', molecularTip:'Su proteína y fibra mejoran la saciedad y la insulina.' },
  { id:'tofu', name:'Tofu', emoji:'⬜', category:'Proteína vegetal', semaforo:'verde', companion:'Verduras + carbohidrato integral', companionExamples:['Brócoli','Arroz integral','Aceite de oliva','Aguacate'], explanation:'Proteína vegetal magra y bajo IG.', molecularTip:'Su proteína ralentiza el vaciamiento gástrico.' },
  { id:'tempeh', name:'Tempeh', emoji:'🟫', category:'Proteína vegetal', semaforo:'verde', companion:'Verduras + carbohidrato integral', companionExamples:['Brócoli','Quinoa','Aceite de oliva','Aguacate'], explanation:'Proteína fermentada vegetal y fibra.', molecularTip:'La fermentación mejora la biodisponibilidad de nutrientes.' },
  { id:'edamame', name:'Edamame', emoji:'🫛', category:'Leguminosa', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Salmón','Huevo','Aguacate','Aceite de oliva'], explanation:'IG bajo; proteína vegetal y fibra.', molecularTip:'Su proteína y fibra moderan la respuesta glucémica.' },

  // ─── CEREALES Y GRANOS ───
  { id:'arroz-blanco', name:'Arroz blanco', emoji:'🍚', category:'Carbohidrato refinado', semaforo:'amarillo', companion:'Grasa + fibra + proteína', companionExamples:['Aguacate','Aceite de oliva','Verduras','Chía'], explanation:'IG alto (~73); con grasa y fibra se aplana la curva.', molecularTip:'La grasa estimula GLP-1 y frena el vaciamiento gástrico.' },
  { id:'arroz-integral', name:'Arroz integral', emoji:'🍚', category:'Carbohidrato integral', semaforo:'verde', companion:'Proteína + grasa + fibra', companionExamples:['Pollo','Salmón','Aguacate','Verduras'], explanation:'IG medio-bajo; fibra y salvado.', molecularTip:'La fibra del salvado ralentiza la absorción de glucosa.' },
  { id:'avena', name:'Avena', emoji:'🥣', category:'Carbohidrato complejo', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Arándanos','Chía'], explanation:'Rica en beta-glucanos que ralentizan la absorción.', molecularTip:'Los beta-glucanos aumentan la viscosidad intestinal.' },
  { id:'quinoa', name:'Quinoa', emoji:'🌾', category:'Cereal integral', semaforo:'verde', companion:'Proteína + verduras', companionExamples:['Pollo','Salmón','Brócoli','Aguacate'], explanation:'IG bajo; proteína completa y fibra.', molecularTip:'Su fibra y proteína moderan la respuesta glucémica.' },
  { id:'maiz', name:'Maíz', emoji:'🌽', category:'Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Frijoles','Aguacate','Pollo','Queso'], explanation:'IG moderado; con proteína y grasa se modera.', molecularTip:'La nixtamalización modera el IG y mejora la niacina.' },
  { id:'arepa', name:'Arepa', emoji:'🫓', category:'Cereal / almidón', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Queso','Aguacate','Frijoles'], explanation:'IG moderado-alto; acompáñala con proteína y grasa.', molecularTip:'La grasa y la proteína frenan el vaciamiento gástrico.' },
  { id:'pan-blanco', name:'Pan blanco', emoji:'🍞', category:'Carbohidrato refinado', semaforo:'rojo', companion:'Proteína + grasa + fibra', companionExamples:['Huevo','Aguacate','Salmón','Verduras'], explanation:'Dispara la glucosa; acompáñalo con proteína, grasa y fibra.', molecularTip:'La proteína y la grasa enlentecen el vaciamiento.' },
  { id:'pan-integral', name:'Pan integral', emoji:'🍞', category:'Carbohidrato integral', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Huevo','Aguacate','Queso','Tomate'], explanation:'IG moderado; más fibra que el blanco.', molecularTip:'La fibra del salvado ralentiza la absorción.' },
  { id:'pasta', name:'Pasta (al dente)', emoji:'🍝', category:'Carbohidrato', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Pollo','Salmón','Aceite de oliva','Pesto'], explanation:'Al dente tiene menor IG que sobrecocida.', molecularTip:'El almidón retrógrado resiste la amilasa.' },
  { id:'pasta-integral', name:'Pasta integral', emoji:'🍝', category:'Carbohidrato integral', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Salmón','Aceite de oliva','Verduras'], explanation:'IG medio-bajo; fibra y almidón resistente.', molecularTip:'La fibra y el almidón resistente moderan la glucosa.' },
  { id:'tortilla-maiz', name:'Tortilla de maíz', emoji:'🫓', category:'Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Frijoles','Aguacate','Pollo','Queso'], explanation:'IG moderado; con proteína y grasa se modera.', molecularTip:'La nixtamalización mejora el perfil nutricional.' },
  { id:'cuscus', name:'Cuscús', emoji:'🍚', category:'Cereal', semaforo:'amarillo', companion:'Proteína + grasa + fibra', companionExamples:['Pollo','Aceite de oliva','Verduras','Aguacate'], explanation:'IG moderado; acompáñalo con proteína y grasa.', molecularTip:'La grasa y la proteína ralentizan el vaciamiento.' },
  { id:'cebada', name:'Cebada', emoji:'🌾', category:'Cereal integral', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Pollo','Aceite de oliva','Verduras','Aguacate'], explanation:'IG bajo; rica en beta-glucanos.', molecularTip:'Los beta-glucanos ralentizan la absorción de glucosa.' },
  { id:'amaranto', name:'Amaranto', emoji:'🌾', category:'Cereal integral', semaforo:'verde', companion:'Proteína + grasa', companionExamples:['Huevo','Almendras','Yogur griego','Aguacate'], explanation:'IG bajo; proteína completa y fibra.', molecularTip:'Su fibra y proteína moderan la respuesta glucémica.' },
  { id:'granola', name:'Granola', emoji:'🥣', category:'Cereal', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Yogur griego','Almendras','Leche','Frutas'], explanation:'Puede tener azúcar añadido; revisa la etiqueta.', molecularTip:'La proteína y la grasa moderan el pico glucémico.' },
  { id:'cereal-azucarado', name:'Cereal azucarado', emoji:'🥣', category:'Ultraprocesado', semaforo:'rojo', companion:'Proteína + grasa + fibra', companionExamples:['Yogur griego','Almendras','Chía','Frutas del bosque'], explanation:'Dispara glucosa e insulina; añade proteína y grasa.', molecularTip:'El azúcar añadido favorece el almacenamiento de grasa.' },

  // ─── PROTEÍNAS ───
  { id:'pollo', name:'Pechuga de pollo', emoji:'🍗', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + fibra', companionExamples:['Quinoa','Brócoli','Batata','Ensalada'], explanation:'Proteína magra que modera la glucosa y da saciedad.', molecularTip:'La proteína estimula CCK y GLP-1.' },
  { id:'pavo', name:'Pavo', emoji:'🦃', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + fibra', companionExamples:['Quinoa','Brócoli','Batata','Ensalada'], explanation:'Proteína magra y saciante.', molecularTip:'La proteína ralentiza el vaciamiento gástrico.' },
  { id:'carne-res', name:'Carne de res', emoji:'🥩', category:'Proteína + grasa', semaforo:'verde', companion:'Verduras + fibra', companionExamples:['Brócoli','Ensalada','Aguacate','Quinoa'], explanation:'Proteína y grasa; sin carbohidratos.', molecularTip:'La proteína y grasa moderan la respuesta glucémica.' },
  { id:'cerdo', name:'Cerdo magro', emoji:'🥩', category:'Proteína + grasa', semaforo:'verde', companion:'Verduras + fibra', companionExamples:['Brócoli','Ensalada','Aguacate','Quinoa'], explanation:'Proteína y grasa; sin carbohidratos.', molecularTip:'La proteína y grasa moderan la respuesta glucémica.' },
  { id:'huevo', name:'Huevo', emoji:'🥚', category:'Proteína + grasa', semaforo:'verde', companion:'Verduras + carbohidrato integral', companionExamples:['Espinaca','Aguacate','Pan integral','Tomate'], explanation:'Combinación natural de proteína y grasa.', molecularTip:'La proteína activa GLP-1 y modera la glucosa.' },
  { id:'salmon', name:'Salmón', emoji:'🐟', category:'Proteína + omega-3', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Quinoa','Brócoli','Espinaca','Batata'], explanation:'Proteína y omega-3 que mejoran la sensibilidad a la insulina.', molecularTip:'EPA/DHA mejoran la señalización de la insulina.' },
  { id:'atun', name:'Atún', emoji:'🐟', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Quinoa','Ensalada','Aguacate','Tomate'], explanation:'Proteína magra y omega-3.', molecularTip:'La proteína modera el vaciamiento gástrico.' },
  { id:'sardina', name:'Sardina', emoji:'🐟', category:'Proteína + omega-3', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Pan integral','Ensalada','Aguacate','Tomate'], explanation:'Proteína, omega-3 y calcio.', molecularTip:'Los omega-3 mejoran la sensibilidad a la insulina.' },
  { id:'trucha', name:'Trucha', emoji:'🐟', category:'Proteína + omega-3', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Quinoa','Brócoli','Batata','Ensalada'], explanation:'Proteína magra y omega-3.', molecularTip:'La proteína ralentiza el vaciamiento gástrico.' },
  { id:'tilapia', name:'Tilapia', emoji:'🐟', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Arroz integral','Brócoli','Aguacate','Ensalada'], explanation:'Proteína magra de fácil digestión.', molecularTip:'La proteína modera la respuesta glucémica.' },
  { id:'pescado-blanco', name:'Pescado blanco', emoji:'🐠', category:'Proteína magra', semaforo:'verde', companion:'Carbohidrato integral + verduras', companionExamples:['Batata','Espinaca','Aguacate','Quinoa'], explanation:'Proteína magra y ligera.', molecularTip:'La proteína modera la respuesta glucémica.' },
  { id:'camarones', name:'Camarones', emoji:'🦐', category:'Proteína magra', semaforo:'verde', companion:'Verduras + carbohidrato integral', companionExamples:['Ensalada','Aguacate','Arroz integral','Brócoli'], explanation:'Proteína magra y baja en grasa.', molecularTip:'La proteína ralentiza el vaciamiento gástrico.' },
  { id:'jamon', name:'Jamón', emoji:'🥓', category:'Proteína procesada', semaforo:'amarillo', companion:'Verduras + fibra', companionExamples:['Ensalada','Aguacate','Huevo','Tomate'], explanation:'Proteína con sal añadida; modera el consumo.', molecularTip:'La proteína modera la glucosa; vigila el sodio.' },
  { id:'chorizo', name:'Chorizo', emoji:'🌭', category:'Proteína procesada', semaforo:'rojo', companion:'Verduras + fibra', companionExamples:['Ensalada','Aguacate','Pimiento','Cebolla'], explanation:'Ultraprocesado alto en grasa saturada y sodio.', molecularTip:'Su grasa saturada y sodio afectan la salud metabólica.' },

  // ─── LÁCTEOS ───
  { id:'yogur-griego', name:'Yogur griego', emoji:'🥛', category:'Proteína + probióticos', semaforo:'verde', companion:'Fruta + fibra + grasa', companionExamples:['Arándanos','Almendras','Avena','Chía'], explanation:'Proteína y probióticos; combínalo con fruta y fibra.', molecularTip:'Los probióticos mejoran la sensibilidad a la insulina.' },
  { id:'yogur-natural', name:'Yogur natural', emoji:'🥛', category:'Lácteo', semaforo:'verde', companion:'Fruta + fibra', companionExamples:['Fresa','Avena','Almendras','Chía'], explanation:'Proteína y probióticos sin azúcar añadido.', molecularTip:'Los probióticos modulan la microbiota intestinal.' },
  { id:'leche', name:'Leche', emoji:'🥛', category:'Lácteo', semaforo:'amarillo', companion:'Proteína + grasa', companionExamples:['Avena','Almendras','Huevo','Frutas'], explanation:'Contiene lactosa; acompáñala con proteína y grasa.', molecularTip:'La proteína y grasa ralentizan la absorción de lactosa.' },
  { id:'queso', name:'Queso', emoji:'🧀', category:'Proteína + grasa', semaforo:'verde', companion:'Fruta + fibra', companionExamples:['Manzana','Uvas','Nueces','Tomate'], explanation:'Proteína y grasa; bajo en carbohidratos.', molecularTip:'La proteína y grasa moderan la respuesta glucémica.' },
  { id:'queso-fresco', name:'Queso fresco', emoji:'🧀', category:'Proteína magra', semaforo:'verde', companion:'Fruta + fibra', companionExamples:['Tomate','Aguacate','Manzana','Ensalada'], explanation:'Proteína magra y bajo en grasa.', molecularTip:'La proteína modera el vaciamiento gástrico.' },
  { id:'kefir', name:'Kéfir', emoji:'🥛', category:'Probióticos', semaforo:'verde', companion:'Fruta + fibra', companionExamples:['Arándanos','Avena','Almendras','Chía'], explanation:'Probióticos y proteína fermentada.', molecularTip:'Los probióticos mejoran la microbiota y la insulina.' },
  { id:'mantequilla', name:'Mantequilla', emoji:'🧈', category:'Grasa', semaforo:'amarillo', companion:'Proteína + fibra', companionExamples:['Huevo','Pan integral','Verduras','Aguacate'], explanation:'Grasa saturada; úsala con moderación.', molecularTip:'La grasa ralentiza el vaciamiento gástrico.' },

  // ─── GRASAS Y SEMILLAS ───
  { id:'aguacate', name:'Aguacate', emoji:'🥑', category:'Grasa saludable', semaforo:'verde', companion:'Carbohidrato + proteína', companionExamples:['Pan integral','Huevo','Arroz','Ensalada'], explanation:'Grasa monoinsaturada y fibra; aplana el pico.', molecularTip:'El ácido oleico mejora la sensibilidad a la insulina.' },
  { id:'aceite-oliva', name:'Aceite de oliva', emoji:'🫒', category:'Grasa saludable', semaforo:'verde', companion:'Carbohidratos + verduras', companionExamples:['Pan integral','Pasta','Ensalada','Arroz'], explanation:'Grasa monoinsaturada con polifenoles.', molecularTip:'Los polifenoles reducen la inflamación.' },
  { id:'aceite-coco', name:'Aceite de coco', emoji:'🥥', category:'Grasa', semaforo:'amarillo', companion:'Verduras + proteína', companionExamples:['Huevo','Verduras','Pollo','Aguacate'], explanation:'Grasa saturada; úsalo con moderación.', molecularTip:'La grasa ralentiza el vaciamiento gástrico.' },
  { id:'almendras', name:'Almendras', emoji:'🌰', category:'Grasa + proteína vegetal', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Avena','Yogur griego','Plátano'], explanation:'Grasa, proteína y magnesio.', molecularTip:'El magnesio mejora la señalización de la insulina.' },
  { id:'nueces', name:'Nueces', emoji:'🌰', category:'Grasa + omega-3', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Avena','Yogur griego','Plátano'], explanation:'Omega-3 vegetal y polifenoles.', molecularTip:'Los omega-3 reducen la inflamación.' },
  { id:'mani', name:'Maní / Cacahuate', emoji:'🥜', category:'Grasa + proteína vegetal', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Avena','Yogur griego','Plátano'], explanation:'Grasa, proteína y magnesio.', molecularTip:'La grasa y la proteína moderan la glucosa.' },
  { id:'mantequilla-mani', name:'Mantequilla de maní', emoji:'🥜', category:'Grasa + proteína vegetal', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Avena','Pan integral','Plátano'], explanation:'Grasa y proteína; elige sin azúcar añadido.', molecularTip:'La grasa y proteína ralentizan la absorción.' },
  { id:'chia', name:'Semillas de chía', emoji:'🌱', category:'Fibra + omega-3', semaforo:'verde', companion:'Líquidos + fruta', companionExamples:['Yogur griego','Avena','Batido','Frutas'], explanation:'Fibra soluble que forma gel y ralentiza la absorción.', molecularTip:'El gel de chía enlentece el vaciamiento gástrico.' },
  { id:'linaza', name:'Linaza', emoji:'🌱', category:'Fibra + omega-3', semaforo:'verde', companion:'Líquidos + fruta', companionExamples:['Yogur griego','Avena','Batido','Frutas'], explanation:'Fibra y omega-3 vegetal.', molecularTip:'Su fibra soluble ralentiza la absorción de glucosa.' },
  { id:'pistachos', name:'Pistachos', emoji:'🌰', category:'Grasa + proteína vegetal', semaforo:'verde', companion:'Frutas + carbohidratos', companionExamples:['Manzana','Yogur griego','Avena','Plátano'], explanation:'Grasa, proteína y fibra.', molecularTip:'La grasa y la proteína moderan la glucosa.' },
  { id:'aceitunas', name:'Aceitunas', emoji:'🫒', category:'Grasa saludable', semaforo:'verde', companion:'Proteína + verduras', companionExamples:['Ensalada','Huevo','Tomate','Queso'], explanation:'Grasa monoinsaturada y polifenoles.', molecularTip:'Los polifenoles reducen el estrés oxidativo.' },

  // ─── BEBIDAS ───
  { id:'agua', name:'Agua', emoji:'💧', category:'Bebida', semaforo:'verde', companion:'Cualquier alimento', companionExamples:['Limón','Hierbas','Pepino','Hielo'], explanation:'Sin calorías ni impacto glucémico.', molecularTip:'La hidratación adecuada mejora la sensibilidad a la insulina.' },
  { id:'te-verde', name:'Té verde', emoji:'🍵', category:'Bebida', semaforo:'verde', companion:'Cualquier alimento', companionExamples:['Limón','Menta','Jengibre','Hielo'], explanation:'Sin azúcar; catequinas antioxidantes.', molecularTip:'Las catequinas mejoran la oxidación de grasas y la insulina.' },
  { id:'cafe', name:'Café sin azúcar', emoji:'☕', category:'Bebida', semaforo:'verde', companion:'Cualquier alimento', companionExamples:['Canela','Leche','Cacao','Hielo'], explanation:'Sin azúcar; modera el consumo si eres sensible.', molecularTip:'Los polifenoles del café mejoran la sensibilidad a la insulina.' },
  { id:'jugo-naranja', name:'Jugo de naranja', emoji:'🧃', category:'Bebida azucarada natural', semaforo:'rojo', companion:'Fibra + proteína (mejor fruta entera)', companionExamples:['Naranja entera','Yogur griego','Almendras','Avena'], explanation:'Concentra azúcares libres sin fibra.', molecularTip:'Sin la matriz fibrosa, la fructosa llega rápido al hígado.' },
  { id:'refresco', name:'Refresco azucarado', emoji:'🥤', category:'Bebida ultraprocesada', semaforo:'rojo', companion:'Evitar', companionExamples:['Agua','Té verde','Agua con limón','Café sin azúcar'], explanation:'Picos rápidos de glucosa e insulina.', molecularTip:'La fructosa líquida estimula la grasa hepática.' },
  { id:'cerveza', name:'Cerveza', emoji:'🍺', category:'Bebida alcohólica', semaforo:'rojo', companion:'Evitar o moderar', companionExamples:['Agua','Comida con proteína','Verduras','Frutos secos'], explanation:'Alcohol y carbohidratos fermentables.', molecularTip:'El alcohol altera el metabolismo hepático de la glucosa.' },

  // ─── ULTRAPROCESADOS ───
  { id:'dulces', name:'Dulces / Golosinas', emoji:'🍬', category:'Ultraprocesado', semaforo:'rojo', companion:'Evitar o acompañar con proteína', companionExamples:['Frutos secos','Yogur griego','Frutas','Queso'], explanation:'Azúcar libre que dispara glucosa e insulina.', molecularTip:'El azúcar libre activa la vía de recompensa dopaminérgica.' },
  { id:'papas-fritas', name:'Papas fritas', emoji:'🍟', category:'Ultraprocesado', semaforo:'rojo', companion:'Proteína + verduras', companionExamples:['Huevo','Ensalada','Pollo','Aguacate'], explanation:'Almidón frito y grasa oxidada.', molecularTip:'La fritura añade grasas trans y compuestos proinflamatorios.' },
  { id:'comida-rapida', name:'Comida rápida', emoji:'🍔', category:'Ultraprocesado', semaforo:'rojo', companion:'Verduras + proteína magra', companionExamples:['Ensalada','Agua','Pollo a la plancha','Aguacate'], explanation:'Alta en grasa, azúcar y sodio.', molecularTip:'El exceso de grasa saturada y azúcar afecta la insulina.' },
  { id:'helado', name:'Helado', emoji:'🍨', category:'Ultraprocesado', semaforo:'rojo', companion:'Proteína + frutos secos', companionExamples:['Almendras','Nueces','Yogur griego','Frutas'], explanation:'Azúcar y grasa que disparan la glucosa.', molecularTip:'El azúcar libre y la grasa saturada afectan el metabolismo.' },
  { id:'chocolate', name:'Chocolate', emoji:'🍫', category:'Ultraprocesado', semaforo:'amarillo', companion:'Proteína + frutos secos', companionExamples:['Almendras','Nueces','Café','Frutas'], explanation:'Cuanto más cacao y menos azúcar, mejor.', molecularTip:'Los flavanoles del cacao mejoran la función endotelial.' },
  { id:'pastel', name:'Pastel / Tortas', emoji:'🎂', category:'Ultraprocesado', semaforo:'rojo', companion:'Proteína + fibra', companionExamples:['Yogur griego','Almendras','Frutas','Queso'], explanation:'Azúcar y harinas refinadas.', molecularTip:'El azúcar añadido favorece el almacenamiento de grasa.' },
];

const SEMAFORO_DATA = [
  { key:'verde', title:'Verde', subtitle:'Estables', description:'Combinaciones que aplanan la curva de glucosa.', items:['Proteína + grasa + fibra','Huevo + aguacate + espinaca','Salmón + brócoli + quinoa','Yogur griego + almendras + arándanos','Leguminosas + aceite de oliva'] },
  { key:'amarillo', title:'Amarillo', subtitle:'Con moderación', description:'Carbohidratos que necesitan un acompañante para no disparar la insulina.', items:['Arroz + pollo + verduras','Pasta al dente + aceite de oliva','Papa + huevo + ensalada','Plátano + mantequilla de maní','Pan integral + aguacate'] },
  { key:'rojo', title:'Rojo', subtitle:'Picos de insulina', description:'Combinaciones que disparan la glucosa. Evítalas o acompáñalas con proteína y fibra.', items:['Pan blanco solo','Jugo de fruta en ayunas','Cereal azucarado con leche','Refresco + comida rápida','Dulces sin proteína ni fibra'] },
];

const BREAKFASTS = [
  { name:'Huevos revueltos con aguacate y pan integral', desc:'Proteína + grasa saludable + carbohidrato integral', emoji:'🍳' },
  { name:'Yogur griego con nueces, chía y arándanos', desc:'Proteína láctea + omega-3 + fibra soluble', emoji:'🥛' },
  { name:'Avena con leche, almendras y fresas', desc:'Beta-glucanos + grasa + antioxidantes', emoji:'🥣' },
  { name:'Tostada integral con salmón ahumado y aguacate', desc:'Proteína + omega-3 + grasa monoinsaturada', emoji:'🥑' },
  { name:'Omelette de espinaca con queso y tomate', desc:'Proteína + hierro + licopeno', emoji:'🥚' },
];

const LUNCHES = [
  { name:'Salmón a la plancha con quinoa y brócoli', desc:'Omega-3 + proteína completa + fibra crucífera', emoji:'🐟' },
  { name:'Pollo con ensalada de aguacate y garbanzos', desc:'Proteína magra + grasa monoinsaturada + fibra', emoji:'🍗' },
  { name:'Tacos de frijoles con guacamole y pico de gallo', desc:'Proteína vegetal + grasa + fibra', emoji:'🌮' },
  { name:'Bowl de arroz integral con tofu y verduras', desc:'Proteína vegetal + carbohidrato integral + fibra', emoji:'🍱' },
  { name:'Lentejas guisadas con arroz integral y ensalada', desc:'Proteína completa + fibra + antioxidantes', emoji:'🫘' },
];

const DINNERS = [
  { name:'Pescado blanco con espinacas salteadas y batata', desc:'Proteína ligera + hierro + carbohidrato complejo', emoji:'🐠' },
  { name:'Tofu salteado con verduras y arroz integral', desc:'Proteína vegetal + fibra + carbohidrato integral', emoji:'🍲' },
  { name:'Omelette de champiñones con ensalada verde', desc:'Proteína + umami + fibra', emoji:'🍳' },
  { name:'Pechuga de pavo con puré de coliflor y brócoli', desc:'Proteína magra + fibra + sulforafano', emoji:'🦃' },
  { name:'Ensalada tibia de quinoa, aguacate y huevo', desc:'Proteína completa + grasa + fibra', emoji:'🥗' },
];

const semaforoStyles: Record<string, { bg: string; border: string; badge: string; text: string; dot: string }> = {
  verde:    { bg:'bg-emerald-50', border:'border-emerald-200', badge:'bg-emerald-500', text:'text-emerald-700', dot:'bg-emerald-500' },
  amarillo: { bg:'bg-amber-50',   border:'border-amber-200',   badge:'bg-amber-500',   text:'text-amber-700',   dot:'bg-amber-500'   },
  rojo:     { bg:'bg-red-50',     border:'border-red-200',     badge:'bg-red-500',     text:'text-red-700',     dot:'bg-red-500'     },
};

/* ─── ICONOS SVG ─── */
function IconSearch({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}
function IconFlask({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M9 3h6" />
      <path d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />
    </svg>
  );
}
function IconPlate({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}
function IconTraffic({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="7" y="2" width="10" height="20" rx="3" />
      <circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconSparkles({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
  );
}
function IconRobot({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="4" y="8" width="16" height="11" rx="3" />
      <path d="M12 4v4" />
      <circle cx="9" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="13.5" r="1" fill="currentColor" stroke="none" />
      <path d="M9 17h6" />
    </svg>
  );
}

/* ─── GRÁFICA DE GLUCOSA ─── */
function GlucoseChart({ semaforo }: { semaforo: Semaforo }) {
  const peakY = semaforo === 'rojo' ? 24 : semaforo === 'amarillo' ? 50 : 72;
  const spikeColor = semaforo === 'rojo' ? '#ef4444' : '#f59e0b';
  const spikePath = `M0,100 C28,100 36,${peakY} 76,${peakY} C116,${peakY} 126,100 176,100 L320,100`;
  const flatPath = 'M0,100 C40,100 56,88 96,87 C136,86 158,92 204,94 C246,96 284,96 320,96';

  return (
    <div>
      <svg viewBox="0 0 320 120" className="h-auto w-full" role="img" aria-label="Curva de glucosa comparativa">
        <line x1="0" y1="100" x2="320" y2="100" stroke="#e2e8f0" strokeWidth="1" />
        <line x1="0" y1="20" x2="320" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
        <path d={spikePath} fill="none" stroke={spikeColor} strokeWidth="2.5" strokeLinecap="round" />
        <path d={flatPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="76" cy={peakY} r="4" fill={spikeColor} />
        <circle cx="96" cy="87" r="4" fill="#10b981" />
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: spikeColor }} />
          Sin acompañante
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Con acompañante molecular
        </span>
      </div>
    </div>
  );
}

/* ─── COMPONENTES AUXILIARES ─── */
function TabBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
        active
          ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200'
          : 'text-slate-500 hover:text-slate-800'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function MealCard({
  label,
  labelColor,
  data,
}: {
  label: string;
  labelColor: string;
  data: { name: string; desc: string; emoji: string };
}) {
  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`text-[11px] font-semibold uppercase tracking-wide ${labelColor}`}>{label}</div>
        <span className="text-2xl">{data.emoji}</span>
      </div>
      <h4 className="mt-3 font-semibold leading-snug text-slate-900">{data.name}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">{data.desc}</p>
    </div>
  );
}

/* ─── COMPONENTE PRINCIPAL ─── */
export default function MolecuDiet() {
  const [tab, setTab] = useState<Tab>('calc');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Food | null>(null);
  const [menu, setMenu] = useState<{
    breakfast: (typeof BREAKFASTS)[number];
    lunch: (typeof LUNCHES)[number];
    dinner: (typeof DINNERS)[number];
  } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiCache = useRef<Map<string, Food>>(new Map());

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return FOODS.filter((f) => {
      const hay = normalize(`${f.name} ${f.category}`);
      return tokens.every((t) => hay.includes(t));
    }).slice(0, 8);
  }, [query]);

  const suggestionsList = useMemo(() => {
    if (!query.trim()) return FOODS.slice(0, 8);
    return filtered;
  }, [query, filtered]);

  const handleSelect = (food: Food) => {
    setSelected(food);
    setQuery(food.name);
    setShowSuggestions(false);
    setAiError(null);
  };

  const searchWithAI = async (term: string) => {
    const key = normalize(term);
    if (!key || aiLoading) return;
    setAiError(null);
    setShowSuggestions(false);

    const cached = aiCache.current.get(key);
    if (cached) {
      handleSelect(cached);
      return;
    }

    setSelected(null);
    setAiLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch('/api/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: term.trim() }),
        signal: controller.signal,
      });

      const text = await res.text();
      let data: any = null;
      try {
        data = JSON.parse(text);
      } catch {
        data = { error: `Respuesta inválida del servidor (HTTP ${res.status})` };
      }

      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`);
      const food = data as Food;
      aiCache.current.set(key, food);
      handleSelect(food);
    } catch (e: any) {
      if (e?.name === 'AbortError') {
        setAiError('La búsqueda tardó demasiado. Intenta de nuevo o prueba otro alimento.');
      } else {
        setAiError(e?.message || 'No se pudo buscar con IA');
      }
    } finally {
      clearTimeout(timer);
      setAiLoading(false);
    }
  };

  const generateMenu = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    setMenu({ breakfast: pick(BREAKFASTS), lunch: pick(LUNCHES), dinner: pick(DINNERS) });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="h-0.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-600" />
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600 shadow-sm">
                <span className="text-lg leading-none">🧬</span>
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight tracking-tight text-slate-900">MolecuDiet</h1>
                <p className="text-[11px] leading-tight text-slate-500">Nutrición molecular inteligente</p>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Prototipo educativo
            </span>
          </div>
          <div className="pb-3">
            <nav className="grid w-full grid-cols-3 gap-1 rounded-xl border border-slate-200/70 bg-slate-100 p-1 sm:inline-grid sm:w-auto">
              <TabBtn active={tab === 'calc'} onClick={() => setTab('calc')} icon={<IconFlask />} label="Calculadora" />
              <TabBtn active={tab === 'menu'} onClick={() => setTab('menu')} icon={<IconPlate />} label="Menú" />
              <TabBtn active={tab === 'semaforo'} onClick={() => setTab('semaforo')} icon={<IconTraffic />} label="Semáforo" />
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* ═══════════ TAB CALCULADORA ═══════════ */}
        {tab === 'calc' && (
          <section className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600">Calculadora</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Combinaciones moleculares</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Busca cualquier alimento y descubre su acompañante ideal para aplanar la curva de glucosa. Si no está en la base local, la IA lo analiza al momento.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Buscar alimento</label>
              <div className="relative mt-2 max-w-xl">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <IconSearch />
                </span>
                <input
                  type="text"
                  aria-label="Buscar alimento"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                    setAiError(null);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim()) {
                      e.preventDefault();
                      if (filtered.length > 0) handleSelect(filtered[0]);
                      else searchWithAI(query);
                    }
                  }}
                  placeholder="Ej. Remolacha, plátano verde, quinoa, kale..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-4 text-sm shadow-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-emerald-400"
                />
                {showSuggestions && (
                  <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                    {suggestionsList.length > 0 ? (
                      suggestionsList.map((food) => (
                        <li key={food.id}>
                          <button
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => handleSelect(food)}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50"
                          >
                            <span className="text-xl">{food.emoji}</span>
                            <div>
                              <p className="text-sm font-medium text-slate-800">{food.name}</p>
                              <p className="text-xs text-slate-500">{food.category}</p>
                            </div>
                            <span className={`ml-auto h-2.5 w-2.5 rounded-full ${semaforoStyles[food.semaforo].dot}`} />
                          </button>
                        </li>
                      ))
                    ) : (
                      <li className="px-4 py-3 text-sm text-slate-500">
                        No está en la lista local. Búscalo con IA 👇
                      </li>
                    )}
                    {query.trim() && (
                      <li className="border-t border-slate-100">
                        <button
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => searchWithAI(query)}
                          disabled={aiLoading}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-emerald-50 disabled:opacity-60"
                        >
                          <span className="text-emerald-600"><IconRobot /></span>
                          <div>
                            <p className="text-sm font-medium text-emerald-700">
                              {aiLoading ? 'Buscando con IA...' : `Buscar "${query.trim()}" con IA`}
                            </p>
                            <p className="text-xs text-slate-500">Análisis molecular para cualquier alimento</p>
                          </div>
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">
                Prueba: remolacha, plátano verde, quinoa, salmón, kale…
              </p>
            </div>

            {aiError && (
              <div className="flex max-w-2xl flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
                <span className="flex-1">{aiError}</span>
                <button
                  onClick={() => searchWithAI(query)}
                  disabled={aiLoading}
                  className="self-start rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 sm:self-auto"
                >
                  Reintentar
                </button>
              </div>
            )}

            {aiLoading && (
              <div className="flex max-w-2xl items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                <p className="text-sm text-slate-600">Analizando con IA molecular... (máx. ~15 seg)</p>
              </div>
            )}

            {selected && (
              <div className="grid gap-4 md:grid-cols-2">
                {/* Tarjeta alimento */}
                <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{selected.emoji}</span>
                      <div>
                        <h4 className="font-bold text-slate-900">{selected.name}</h4>
                        <p className="text-xs text-slate-500">{selected.category}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                        semaforoStyles[selected.semaforo].bg
                      } ${semaforoStyles[selected.semaforo].text} ${semaforoStyles[selected.semaforo].border}`}
                    >
                      {selected.semaforo.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-slate-600">{selected.explanation}</p>
                </div>

                {/* Tarjeta acompañante */}
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-600">
                    Acompañante molecular ideal
                  </p>
                  <h4 className="mt-1 font-bold text-slate-900">{selected.companion}</h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.companionExamples.map((ex) => (
                      <span
                        key={ex}
                        className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                    <p className="text-[11px] font-semibold text-blue-700">Tip molecular</p>
                    <p className="mt-1 text-xs leading-relaxed text-blue-800">{selected.molecularTip}</p>
                  </div>
                </div>

                {/* Gráfica */}
                <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm md:col-span-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Curva de glucosa estimada
                  </p>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900">Impacto según la combinación</h4>
                  <div className="mt-4">
                    <GlucoseChart semaforo={selected.semaforo} />
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ═══════════ TAB MENÚ ═══════════ */}
        {tab === 'menu' && (
          <section className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600">Menú diario</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tu día molecular</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Un ejemplo de desayuno, almuerzo y cena construido con el principio: proteína + grasa + carbohidrato inteligente.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {['Proteína', 'Grasa saludable', 'Carbohidrato inteligente', 'Fibra'].map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600"
                >
                  {c}
                </span>
              ))}
            </div>

            <div>
              <button
                onClick={generateMenu}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:shadow-lg active:scale-[0.98]"
              >
                <IconSparkles />
                {menu ? 'Generar otro menú' : 'Generar menú molecular'}
              </button>
            </div>

            {menu ? (
              <div className="grid gap-4 md:grid-cols-3">
                <MealCard label="Desayuno" labelColor="text-emerald-600" data={menu.breakfast} />
                <MealCard label="Almuerzo" labelColor="text-blue-600" data={menu.lunch} />
                <MealCard label="Cena" labelColor="text-indigo-600" data={menu.dinner} />
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500">
                Pulsa el botón para generar una propuesta diaria.
              </div>
            )}
          </section>
        )}

        {/* ═══════════ TAB SEMÁFORO ═══════════ */}
        {tab === 'semaforo' && (
          <section className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-600">Semáforo</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Semáforo molecular</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Clasificación visual de combinaciones según su impacto en la glucosa y la insulina.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {SEMAFORO_DATA.map((s) => {
                const st = semaforoStyles[s.key];
                return (
                  <div key={s.key} className={`rounded-2xl border p-5 ${st.border} ${st.bg}`}>
                    <div className="flex items-center gap-2">
                      <span className={`h-3 w-3 rounded-full ${st.dot}`} />
                      <h4 className={`text-sm font-bold ${st.text}`}>
                        {s.title} — {s.subtitle}
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.description}</p>
                    <ul className="mt-4 space-y-2">
                      {s.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                          <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${st.dot}`} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 text-xs leading-relaxed text-slate-500">
              Nota: la clasificación es orientativa y educativa. El impacto real depende de porciones, preparación, contexto de la comida y metabolismo individual. No sustituye consejo médico.
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200/70 py-6 text-center text-xs text-slate-500">
        MolecuDiet · Prototipo educativo · No sustituye consejo médico
      </footer>
    </div>
  );
}
