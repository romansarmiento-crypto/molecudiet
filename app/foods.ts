export type Semaforo = 'verde' | 'amarillo' | 'rojo';

export type Food = {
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
export type Meal = { name: string; desc: string; emoji: string; recipe?: string[] };
export const BREAKFASTS: Meal[] = [
  { name:'Huevos revueltos con aguacate y pan integral', desc:'Proteína + grasa saludable + carbohidrato integral', emoji:'🍳', recipe:['Bate 2 huevos con una pizca de sal.','Calienta una sartén con aceite de oliva a fuego medio.','Revuelve los huevos hasta que cuajen ligeramente.','Tuesta el pan integral y sirve con aguacate laminado.'] },
  { name:'Yogur griego con nueces, chía y arándanos', desc:'Proteína láctea + omega-3 + fibra soluble', emoji:'🥛', recipe:['Sirve una porción de yogur griego natural en un bowl.','Añade 1 cucharada de chía y mezcla.','Agrega arándanos y nueces troceadas.','Deja reposar 5 minutos para que la chía gelifique.'] },
  { name:'Avena con leche, almendras y fresas', desc:'Beta-glucanos + grasa + antioxidantes', emoji:'🥣', recipe:['Cocina la avena con leche a fuego medio durante 5 minutos.','Remueve hasta que espese.','Sirve y añade fresas laminadas y almendras troceadas.','Endulza con canela si lo deseas.'] },
  { name:'Tostada integral con salmón ahumado y aguacate', desc:'Proteína + omega-3 + grasa monoinsaturada', emoji:'🥑', recipe:['Tuesta una rebanada de pan integral.','Unta aguacate machacado con limón.','Coloca el salmón ahumado encima.','Termina con pimienta negra y eneldo.'] },
  { name:'Omelette de espinaca con queso y tomate', desc:'Proteína + hierro + licopeno', emoji:'🥚', recipe:['Bate 2 huevos y salpimienta.','Saltea espinaca y tomate en una sartén con aceite.','Vierte los huevos y cocina a fuego medio.','Añade queso y dobla el omelette cuando esté casi listo.'] },
];

export const LUNCHES: Meal[] = [
  { name:'Salmón a la plancha con quinoa y brócoli', desc:'Omega-3 + proteína completa + fibra crucífera', emoji:'🐟', recipe:['Cocina la quinoa en agua (1:2) por 15 minutos.','Cocina el brócoli al vapor 5 minutos.','Sazona el salmón y ásalo a la plancha 3-4 min por lado.','Sirve todo junto con un chorrito de aceite de oliva y limón.'] },
  { name:'Pollo con ensalada de aguacate y garbanzos', desc:'Proteína magra + grasa monoinsaturada + fibra', emoji:'🍗', recipe:['Cocina los garbanzos (si son de lata, escúrrelos).','Asa la pechuga de pollo con especias hasta dorar.','Mezcla garbanzos, aguacate y verduras en un bowl.','Aliña con aceite de oliva, limón y sal.'] },
  { name:'Tacos de frijoles con guacamole y pico de gallo', desc:'Proteína vegetal + grasa + fibra', emoji:'🌮', recipe:['Calienta los frijoles y machácalos ligeramente.','Prepara el guacamole machacando aguacate con limón y sal.','Pica tomate, cebolla y cilantro para el pico de gallo.','Calienta las tortillas y arma los tacos con frijoles, guacamole y pico.'] },
  { name:'Bowl de arroz integral con tofu y verduras', desc:'Proteína vegetal + carbohidrato integral + fibra', emoji:'🍱', recipe:['Cocina el arroz integral según indicaciones.','Saltea el tofu en cubos con aceite de oliva y especias.','Saltea las verduras al gusto.','Sirve todo en un bowl y aliña con salsa de soya baja en sodio.'] },
  { name:'Lentejas guisadas con arroz integral y ensalada', desc:'Proteína completa + fibra + antioxidantes', emoji:'🫘', recipe:['Sofríe cebolla, ajo y zanahoria en aceite de oliva.','Añade las lentejas y cubre con agua o caldo.','Cocina a fuego medio 25-30 minutos hasta que ablanden.','Sirve con arroz integral y una ensalada fresca.'] },
];

export const DINNERS: Meal[] = [
  { name:'Pescado blanco con espinacas salteadas y batata', desc:'Proteína ligera + hierro + carbohidrato complejo', emoji:'🐠', recipe:['Asa la batata en cubos con aceite y sal por 20 minutos.','Sazona el pescado blanco y cocínalo a la plancha.','Saltea las espinacas con ajo y aceite de oliva.','Sirve el pescado sobre las espinacas con la batata al lado.'] },
  { name:'Tofu salteado con verduras y arroz integral', desc:'Proteína vegetal + fibra + carbohidrato integral', emoji:'🍲', recipe:['Cocina el arroz integral.','Saltea el tofu en cubos hasta dorar.','Añade las verduras y saltea 5 minutos más.','Aliña con salsa de soya baja en sodio y sirve con el arroz.'] },
  { name:'Omelette de champiñones con ensalada verde', desc:'Proteína + umami + fibra', emoji:'🍳', recipe:['Saltea los champiñones laminados con aceite de oliva.','Bate 2 huevos y vierte en la sartén.','Añade los champiñones y dobla el omelette.','Sirve con una ensalada verde aliñada con limón.'] },
  { name:'Pechuga de pavo con puré de coliflor y brócoli', desc:'Proteína magra + fibra + sulforafano', emoji:'🦃', recipe:['Cocina la coliflor al vapor y haz puré con aceite de oliva.','Cocina el brócoli al vapor.','Asa la pechuga de pavo con especias.','Sirve el pavo con el puré y el brócoli.'] },
  { name:'Ensalada tibia de quinoa, aguacate y huevo', desc:'Proteína completa + grasa + fibra', emoji:'🥗', recipe:['Cocina la quinoa y deja templar.','Cocina el huevo (duro o poché) al gusto.','Mezcla quinoa, aguacate y hojas verdes.','Coloca el huevo encima y aliña con aceite de oliva y limón.'] },
];
