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

export type Meal = { name: string; desc: string; emoji: string };

const RAW: [string, string, string, string, Semaforo, string, string[], string, string][] = [
  ['brocoli','Brócoli','🥦','Verdura crucífera','verde','Proteína + grasa',['Salmón','Pollo','Aceite de oliva','Huevo'],'Fibra, sulforafano y vitamina C.','El sulforafano activa Nrf2 y reduce el estrés oxidativo.'],
  ['espinaca','Espinaca','🥬','Verdura de hoja verde','verde','Proteína + grasa',['Huevo','Salmón','Aguacate','Pollo'],'Fibra, hierro, magnesio y folato.','Magnesio y nitratos mejoran la función endotelial.'],
  ['remolacha','Remolacha / Betarraga','🫜','Verdura','amarillo','Proteína + grasa + hoja verde',['Huevo','Aceite de oliva','Nueces','Espinaca'],'IG moderado por azúcares naturales.','Nitratos mejoran la función endotelial.'],
  ['zanahoria','Zanahoria','🥕','Verdura','amarillo','Grasa saludable + proteína',['Aceite de oliva','Hummus','Aguacate','Yogur griego'],'Cocida IG moderado; cruda impacta menos.','Carotenoides liposolubles: la grasa mejora su absorción.'],
  ['ahuyama','Ahuyama / Calabaza','🎃','Verdura / Carbohidrato suave','amarillo','Proteína + grasa',['Huevo','Queso','Aceite de oliva','Almendras'],'Carbohidratos suaves y fibra.','Carotenoides liposolubles: la grasa mejora su absorción.'],
  ['tomate','Tomate','🍅','Verdura','verde','Grasa saludable + proteína',['Aceite de oliva','Aguacate','Huevo','Queso'],'Bajo IG; rico en licopeno y fibra.','El licopeno se absorbe mejor con aceite de oliva.'],
  ['lechuga','Lechuga','🥬','Verdura de hoja verde','verde','Proteína + grasa',['Pollo','Atún','Aguacate','Aceite de oliva'],'Muy bajo IG; fibra y agua.','La fibra y el agua aumentan la saciedad.'],
  ['pepino','Pepino','🥒','Verdura','verde','Proteína + grasa',['Yogur griego','Hummus','Aguacate','Huevo'],'Muy bajo IG y alto en agua.','Su fibra soluble ralentiza el vaciamiento gástrico.'],
  ['cebolla','Cebolla','🧅','Verdura','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Aguacate'],'Bajo IG; quercetina y compuestos sulfurados.','La quercetina mejora la sensibilidad a la insulina.'],
  ['pimiento','Pimiento / Pimentón','🫑','Verdura','verde','Proteína + grasa',['Huevo','Pollo','Aguacate','Aceite de oliva'],'Bajo IG; muy rico en vitamina C.','Vitamina C y carotenoides reducen el estrés oxidativo.'],
  ['col','Col / Repollo','🥬','Verdura crucífera','verde','Proteína + grasa',['Pollo','Huevo','Aceite de oliva','Aguacate'],'Bajo IG; fibra y glucosinolatos.','Los glucosinolatos se convierten en sulforafano.'],
  ['coliflor','Coliflor','🥦','Verdura crucífera','verde','Proteína + grasa',['Salmón','Pollo','Aceite de oliva','Huevo'],'Bajo IG; alternativa baja en almidón.','Su fibra y compuestos azufrados favorecen la detoxificación.'],
  ['berenjena','Berenjena','🍆','Verdura','verde','Proteína + grasa',['Pollo','Huevo','Aceite de oliva','Queso'],'Bajo IG; fibra y antioxidantes.','Su fibra y polifenoles mejoran la insulina.'],
  ['champinones','Champiñones','🍄','Verdura / Hongos','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Queso'],'Muy bajo IG; umami y vitamina D.','Sus polisacáridos modulan la microbiota.'],
  ['kale','Kale / Col rizada','🥬','Verdura crucífera','verde','Proteína + grasa',['Huevo','Salmón','Aguacate','Aceite de oliva'],'Bajo IG; denso en nutrientes y fibra.','El sulforafano y la fibra mejoran la respuesta metabólica.'],
  ['acelga','Acelga','🥬','Verdura de hoja verde','verde','Proteína + grasa',['Huevo','Salmón','Aguacate','Pollo'],'Bajo IG; fibra, magnesio y hierro.','El magnesio y la fibra mejoran la señalización de la insulina.'],
  ['apio','Apio','🥬','Verdura','verde','Proteína + grasa',['Hummus','Mantequilla de maní','Queso','Huevo'],'Muy bajo IG; fibra y agua.','Su fibra ralentiza la absorción de glucosa.'],
  ['ejotes','Ejotes / Vainitas','🫛','Verdura','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Almendras'],'Bajo IG; fibra que ralentiza la absorción.','Su fibra soluble forma un gel que enlentece el vaciamiento.'],
  ['calabacin','Calabacín / Zucchini','🥒','Verdura','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Queso'],'Muy bajo IG; alto en agua y fibra.','Su fibra soluble ralentiza el vaciamiento gástrico.'],
  ['chayote','Chayote / Guatila','🥒','Verdura','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Queso'],'Bajo IG; alto en agua y fibra.','Su fibra soluble ralentiza la absorción de glucosa.'],
  ['papa','Papa / Patata','🥔','Carbohidrato / Tubérculo','amarillo','Proteína + grasa + fibra',['Huevo','Aceite de oliva','Ensalada','Yogur griego'],'IG alto caliente; enfriada desarrolla almidón resistente.','El almidón resistente se fermenta y produce butirato.'],
  ['yuca','Yuca / Mandioca','🥔','Tubérculo / almidón','amarillo','Proteína + grasa + fibra',['Huevo','Carne magra','Aguacate','Ensalada'],'IG moderado-alto caliente.','Al enfriar se forma almidón resistente.'],
  ['batata','Batata / Camote','🍠','Carbohidrato / Tubérculo','amarillo','Proteína + grasa',['Huevo','Pollo','Aguacate','Aceite de oliva'],'IG moderado; betacaroteno y fibra.','Carotenoides liposolubles: la grasa mejora su absorción.'],
  ['name','Ñame','🥔','Tubérculo / almidón','amarillo','Proteína + grasa + fibra',['Huevo','Carne magra','Aguacate','Ensalada'],'IG moderado; similar a la yuca.','El almidón resistente se fermenta produciendo butirato.'],
  ['manzana','Manzana','🍎','Fruta','verde','Grasa + proteína',['Almendras','Mantequilla de maní','Yogur griego','Nueces'],'Con cáscara aporta pectina.','La pectina forma un gel que enlentece la absorción.'],
  ['platano-maduro','Plátano maduro','🍌','Fruta','amarillo','Proteína + grasa',['Mantequilla de maní','Almendras','Yogur griego','Nueces'],'Más azúcares libres; combínalo con proteína.','Grasa y proteína ralentizan el vaciamiento gástrico.'],
  ['platano-verde','Plátano verde','🍌','Almidón resistente','amarillo','Proteína + grasa + fibra',['Huevo','Aguacate','Frijoles','Carne magra'],'Rico en almidón resistente; menor pico.','El almidón resistente fermenta en el colon.'],
  ['banano','Banano','🍌','Fruta','amarillo','Proteína + grasa',['Mantequilla de maní','Almendras','Yogur griego','Nueces'],'Fruta con IG moderado.','Grasa y proteína ralentizan el vaciamiento gástrico.'],
  ['pera','Pera','🍐','Fruta','verde','Grasa + proteína',['Almendras','Nueces','Yogur griego','Queso'],'Con cáscara aporta pectina y fibra.','La pectina enlentece la absorción de glucosa.'],
  ['naranja','Naranja entera','🍊','Fruta','verde','Proteína + grasa',['Almendras','Yogur griego','Nueces','Huevo'],'La fruta entera impacta menos que el jugo.','La fibra de la pulpa ralentiza la absorción de fructosa.'],
  ['mandarina','Mandarina','🍊','Fruta','verde','Proteína + grasa',['Almendras','Yogur griego','Nueces','Huevo'],'Fruta entera con fibra.','La fibra de la pulpa ralentiza la absorción de fructosa.'],
  ['fresa','Fresa / Frutilla','🍓','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Avena','Chía'],'Bajo IG; antioxidantes y fibra.','Sus antocianinas mejoran la sensibilidad a la insulina.'],
  ['arandanos','Arándanos','🫐','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Avena','Chía'],'Bajo IG; ricos en antocianinas.','Sus antocianinas mejoran la sensibilidad a la insulina.'],
  ['uvas','Uvas','🍇','Fruta','amarillo','Proteína + grasa',['Queso','Nueces','Almendras','Yogur griego'],'IG moderado; con proteína se modera.','Grasa y proteína ralentizan el vaciamiento gástrico.'],
  ['sandia','Sandía','🍉','Fruta','amarillo','Proteína + grasa',['Queso','Yogur griego','Almendras','Nueces'],'IG alto pero baja carga glucémica.','Su alto contenido de agua diluye los azúcares.'],
  ['melon','Melón','🍈','Fruta','amarillo','Proteína + grasa',['Jamón','Yogur griego','Almendras','Queso'],'IG moderado-alto; con proteína.','La proteína ralentiza la absorción de azúcares.'],
  ['pina','Piña / Ananá','🍍','Fruta','amarillo','Proteína + grasa',['Yogur griego','Almendras','Queso','Nueces'],'IG moderado; con proteína y grasa.','La bromelina mejora la digestión de proteínas.'],
  ['mango','Mango','🥭','Fruta','amarillo','Proteína + grasa',['Yogur griego','Almendras','Chía','Nueces'],'IG moderado; muy maduro sube más.','Grasa y proteína ralentizan la absorción de fructosa.'],
  ['papaya','Papaya','🍈','Fruta','amarillo','Proteína + grasa',['Yogur griego','Almendras','Chía','Limón'],'IG moderado; rica en papaína y fibra.','La papaína facilita la digestión de proteínas.'],
  ['guayaba','Guayaba','🍐','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Queso','Nueces'],'Bajo IG; vitamina C y fibra.','Su fibra y vitamina C reducen el estrés oxidativo.'],
  ['maracuya','Maracuyá','🟣','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Chía','Nueces'],'Bajo IG; mucha fibra en semillas.','Su fibra ralentiza la absorción de azúcares.'],
  ['kiwi','Kiwi','🥝','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Avena','Chía'],'Bajo IG; vitamina C y fibra.','Su fibra y actinidina favorecen la digestión.'],
  ['durazno','Durazno / Melocotón','🍑','Fruta','verde','Proteína + grasa',['Yogur griego','Almendras','Nueces','Queso'],'Bajo IG; fibra y antioxidantes.','Su fibra ralentiza la absorción de azúcares.'],
  ['limon','Limón','🍋','Fruta','verde','Proteína + grasa',['Aguacate','Aceite de oliva','Huevo','Pescado'],'Muy bajo IG; ácido cítrico y vitamina C.','El ácido cítrico reduce el IG de las comidas.'],
  ['frijoles-negros','Frijoles negros','🫘','Leguminosa','verde','Grasa + vitamina C',['Aguacate','Aceite de oliva','Limón','Pimiento'],'IG bajo; fibra y proteína vegetal.','La fibra fermentable mejora la sensibilidad a la insulina.'],
  ['frijoles-rojos','Frijoles rojos','🫘','Leguminosa','verde','Cereal integral + verduras',['Arroz integral','Aguacate','Limón','Ensalada'],'IG bajo; fibra y proteína vegetal.','La fibra fermentable mejora la sensibilidad a la insulina.'],
  ['lentejas','Lentejas','🫘','Leguminosa','verde','Cereal integral + verduras',['Arroz integral','Espinaca','Zanahoria','Aceite de oliva'],'Combinan proteína vegetal y fibra.','Leguminosa + cereal mejora el perfil de aminoácidos.'],
  ['garbanzos','Garbanzos','🫘','Leguminosa','verde','Verduras + grasa',['Aceite de oliva','Espinaca','Limón','Aguacate'],'IG bajo; fibra y proteína vegetal.','Su fibra fermentable mejora la microbiota.'],
  ['arvejas','Arvejas / Guisantes','🫛','Leguminosa','verde','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Aguacate'],'IG bajo; fibra y proteína vegetal.','Su fibra ralentiza la absorción de glucosa.'],
  ['habas','Habas','🫛','Leguminosa','amarillo','Proteína + grasa',['Huevo','Pollo','Aceite de oliva','Aguacate'],'IG moderado; fibra y proteína vegetal.','La fibra y la proteína moderan la respuesta glucémica.'],
  ['soya','Soya / Soja','🫘','Leguminosa','verde','Cereal + verduras',['Arroz integral','Verduras','Aceite de oliva','Limón'],'IG muy bajo; proteína completa y fibra.','Su proteína y fibra mejoran la saciedad y la insulina.'],
  ['tofu','Tofu','⬜','Proteína vegetal','verde','Verduras + carbohidrato integral',['Brócoli','Arroz integral','Aceite de oliva','Aguacate'],'Proteína vegetal magra y bajo IG.','Su proteína ralentiza el vaciamiento gástrico.'],
  ['arroz-blanco','Arroz blanco','🍚','Carbohidrato refinado','amarillo','Grasa + fibra + proteína',['Aguacate','Aceite de oliva','Verduras','Chía'],'IG alto (~73); con grasa y fibra se aplana.','La grasa estimula GLP-1 y frena el vaciamiento gástrico.'],
  ['arroz-integral','Arroz integral','🍚','Carbohidrato integral','verde','Proteína + grasa + fibra',['Pollo','Salmón','Aguacate','Verduras'],'IG medio-bajo; fibra y salvado.','La fibra del salvado ralentiza la absorción de glucosa.'],
  ['avena','Avena','🥣','Carbohidrato complejo','verde','Proteína + grasa',['Yogur griego','Almendras','Arándanos','Chía'],'Rica en beta-glucanos que ralentizan la absorción.','Los beta-glucanos aumentan la viscosidad intestinal.'],
  ['quinoa','Quinoa','🌾','Cereal integral','verde','Proteína + verduras',['Pollo','Salmón','Brócoli','Aguacate'],'IG bajo; proteína completa y fibra.','Su fibra y proteína moderan la respuesta glucémica.'],
  ['maiz','Maíz','🌽','Cereal','amarillo','Proteína + grasa + fibra',['Frijoles','Aguacate','Pollo','Queso'],'IG moderado; con proteína y grasa se modera.','La nixtamalización modera el IG y mejora la niacina.'],
  ['arepa','Arepa','🫓','Cereal / almidón','amarillo','Proteína + grasa + fibra',['Huevo','Queso','Aguacate','Frijoles'],'IG moderado-alto; acompáñala con proteína.','La grasa y la proteína frenan el vaciamiento gástrico.'],
  ['pan-blanco','Pan blanco','🍞','Carbohidrato refinado','rojo','Proteína + grasa + fibra',['Huevo','Aguacate','Salmón','Verduras'],'Dispara la glucosa; acompáñalo con proteína.','La proteína y la grasa enlentecen el vaciamiento.'],
  ['pan-integral','Pan integral','🍞','Carbohidrato integral','amarillo','Proteína + grasa',['Huevo','Aguacate','Queso','Tomate'],'IG moderado; más fibra que el blanco.','La fibra del salvado ralentiza la absorción.'],
  ['pasta','Pasta (al dente)','🍝','Carbohidrato','amarillo','Proteína + grasa',['Pollo','Salmón','Aceite de oliva','Pesto'],'Al dente tiene menor IG que sobrecocida.','El almidón retrógrado resiste la amilasa.'],
  ['pasta-integral','Pasta integral','🍝','Carbohidrato integral','verde','Proteína + grasa',['Pollo','Salmón','Aceite de oliva','Verduras'],'IG medio-bajo; fibra y almidón resistente.','La fibra y el almidón resistente moderan la glucosa.'],
  ['tortilla-maiz','Tortilla de maíz','🫓','Cereal','amarillo','Proteína + grasa + fibra',['Frijoles','Aguacate','Pollo','Queso'],'IG moderado; con proteína y grasa se modera.','La nixtamalización mejora el perfil nutricional.'],
  ['cuscus','Cuscús','🍚','Cereal','amarillo','Proteína + grasa + fibra',['Pollo','Aceite de oliva','Verduras','Aguacate'],'IG moderado; acompáñalo con proteína y grasa.','La grasa y la proteína ralentizan el vaciamiento.'],
  ['cebada','Cebada','🌾','Cereal integral','verde','Proteína + grasa',['Pollo','Aceite de oliva','Verduras','Aguacate'],'IG bajo; rica en beta-glucanos.','Los beta-glucanos ralentizan la absorción de glucosa.'],
  ['amaranto','Amaranto','🌾','Cereal integral','verde','Proteína + grasa',['Huevo','Almendras','Yogur griego','Aguacate'],'IG bajo; proteína completa y fibra.','Su fibra y proteína moderan la respuesta glucémica.'],
  ['granola','Granola','🥣','Cereal','amarillo','Proteína + grasa',['Yogur griego','Almendras','Leche','Frutas'],'Puede tener azúcar añadido; revisa la etiqueta.','La proteína y la grasa moderan el pico glucémico.'],
  ['cereal-azucarado','Cereal azucarado','🥣','Ultraprocesado','rojo','Proteína + grasa + fibra',['Yogur griego','Almendras','Chía','Frutas del bosque'],'Dispara glucosa e insulina.','El azúcar añadido favorece el almacenamiento de grasa.'],
  ['pollo','Pechuga de pollo','🍗','Proteína magra','verde','Carbohidrato integral + fibra',['Quinoa','Brócoli','Batata','Ensalada'],'Proteína magra que modera la glucosa.','La proteína estimula CCK y GLP-1.'],
  ['pavo','Pavo','🦃','Proteína magra','verde','Carbohidrato integral + fibra',['Quinoa','Brócoli','Batata','Ensalada'],'Proteína magra y saciante.','La proteína ralentiza el vaciamiento gástrico.'],
  ['carne-res','Carne de res','🥩','Proteína + grasa','verde','Verduras + fibra',['Brócoli','Ensalada','Aguacate','Quinoa'],'Proteína y grasa; sin carbohidratos.','La proteína y grasa moderan la respuesta glucémica.'],
  ['cerdo','Cerdo magro','🥩','Proteína + grasa','verde','Verduras + fibra',['Brócoli','Ensalada','Aguacate','Quinoa'],'Proteína y grasa; sin carbohidratos.','La proteína y grasa moderan la respuesta glucémica.'],
  ['huevo','Huevo','🥚','Proteína + grasa','verde','Verduras + carbohidrato integral',['Espinaca','Aguacate','Pan integral','Tomate'],'Combinación natural de proteína y grasa.','La proteína activa GLP-1 y modera la glucosa.'],
  ['salmon','Salmón','🐟','Proteína + omega-3','verde','Carbohidrato integral + verduras',['Quinoa','Brócoli','Espinaca','Batata'],'Proteína y omega-3 que mejoran la insulina.','EPA/DHA mejoran la señalización de la insulina.'],
  ['atun','Atún','🐟','Proteína magra','verde','Carbohidrato integral + verduras',['Quinoa','Ensalada','Aguacate','Tomate'],'Proteína magra y omega-3.','La proteína modera el vaciamiento gástrico.'],
  ['sardina','Sardina','🐟','Proteína + omega-3','verde','Carbohidrato integral + verduras',['Pan integral','Ensalada','Aguacate','Tomate'],'Proteína, omega-3 y calcio.','Los omega-3 mejoran la sensibilidad a la insulina.'],
  ['tilapia','Tilapia','🐟','Proteína magra','verde','Carbohidrato integral + verduras',['Arroz integral','Brócoli','Aguacate','Ensalada'],'Proteína magra de fácil digestión.','La proteína modera la respuesta glucémica.'],
  ['pescado-blanco','Pescado blanco','🐠','Proteína magra','verde','Carbohidrato integral + verduras',['Batata','Espinaca','Aguacate','Quinoa'],'Proteína magra y ligera.','La proteína modera la respuesta glucémica.'],
  ['camarones','Camarones','🦐','Proteína magra','verde','Verduras + carbohidrato integral',['Ensalada','Aguacate','Arroz integral','Brócoli'],'Proteína magra y baja en grasa.','La proteína ralentiza el vaciamiento gástrico.'],
  ['jamon','Jamón','🥓','Proteína procesada','amarillo','Verduras + fibra',['Ensalada','Aguacate','Huevo','Tomate'],'Proteína con sal añadida; modera el consumo.','La proteína modera la glucosa; vigila el sodio.'],
  ['chorizo','Chorizo','🌭','Proteína procesada','rojo','Verduras + fibra',['Ensalada','Aguacate','Pimiento','Cebolla'],'Ultraprocesado alto en grasa saturada y sodio.','Su grasa saturada y sodio afectan la salud metabólica.'],
  ['yogur-griego','Yogur griego','🥛','Proteína + probióticos','verde','Fruta + fibra + grasa',['Arándanos','Almendras','Avena','Chía'],'Proteína y probióticos.','Los probióticos mejoran la sensibilidad a la insulina.'],
  ['yogur-natural','Yogur natural','🥛','Lácteo','verde','Fruta + fibra',['Fresa','Avena','Almendras','Chía'],'Proteína y probióticos sin azúcar añadido.','Los probióticos modulan la microbiota intestinal.'],
  ['leche','Leche','🥛','Lácteo','amarillo','Proteína + grasa',['Avena','Almendras','Huevo','Frutas'],'Contiene lactosa; acompáñala con proteína.','La proteína y grasa ralentizan la absorción de lactosa.'],
  ['queso','Queso','🧀','Proteína + grasa','verde','Fruta + fibra',['Manzana','Uvas','Nueces','Tomate'],'Proteína y grasa; bajo en carbohidratos.','La proteína y grasa moderan la respuesta glucémica.'],
  ['queso-fresco','Queso fresco','🧀','Proteína magra','verde','Fruta + fibra',['Tomate','Aguacate','Manzana','Ensalada'],'Proteína magra y bajo en grasa.','La proteína modera el vaciamiento gástrico.'],
  ['kefir','Kéfir','🥛','Probióticos','verde','Fruta + fibra',['Arándanos','Avena','Almendras','Chía'],'Probióticos y proteína fermentada.','Los probióticos mejoran la microbiota y la insulina.'],
  ['mantequilla','Mantequilla','🧈','Grasa','amarillo','Proteína + fibra',['Huevo','Pan integral','Verduras','Aguacate'],'Grasa saturada; úsala con moderación.','La grasa ralentiza el vaciamiento gástrico.'],
  ['aguacate','Aguacate','🥑','Grasa saludable','verde','Carbohidrato + proteína',['Pan integral','Huevo','Arroz','Ensalada'],'Grasa monoinsaturada y fibra.','El ácido oleico mejora la sensibilidad a la insulina.'],
  ['aceite-oliva','Aceite de oliva','🫒','Grasa saludable','verde','Carbohidratos + verduras',['Pan integral','Pasta','Ensalada','Arroz'],'Grasa monoinsaturada con polifenoles.','Los polifenoles reducen la inflamación.'],
  ['aceite-coco','Aceite de coco','🥥','Grasa','amarillo','Verduras + proteína',['Huevo','Verduras','Pollo','Aguacate'],'Grasa saturada; úsalo con moderación.','La grasa ralentiza el vaciamiento gástrico.'],
  ['almendras','Almendras','🌰','Grasa + proteína vegetal','verde','Frutas + carbohidratos',['Manzana','Avena','Yogur griego','Plátano'],'Grasa, proteína y magnesio.','El magnesio mejora la señalización de la insulina.'],
  ['nueces','Nueces','🌰','Grasa + omega-3','verde','Frutas + carbohidratos',['Manzana','Avena','Yogur griego','Plátano'],'Omega-3 vegetal y polifenoles.','Los omega-3 reducen la inflamación.'],
  ['mani','Maní / Cacahuate','🥜','Grasa + proteína vegetal','verde','Frutas + carbohidratos',['Manzana','Avena','Yogur griego','Plátano'],'Grasa, proteína y magnesio.','La grasa y la proteína moderan la glucosa.'],
  ['mantequilla-mani','Mantequilla de maní','🥜','Grasa + proteína vegetal','verde','Frutas + carbohidratos',['Manzana','Avena','Pan integral','Plátano'],'Grasa y proteína; elige sin azúcar añadido.','La grasa y proteína ralentizan la absorción.'],
  ['chia','Semillas de chía','🌱','Fibra + omega-3','verde','Líquidos + fruta',['Yogur griego','Avena','Batido','Frutas'],'Fibra soluble que forma gel.','El gel de chía enlentece el vaciamiento gástrico.'],
  ['linaza','Linaza','🌱','Fibra + omega-3','verde','Líquidos + fruta',['Yogur griego','Avena','Batido','Frutas'],'Fibra y omega-3 vegetal.','Su fibra soluble ralentiza la absorción de glucosa.'],
  ['pistachos','Pistachos','🌰','Grasa + proteína vegetal','verde','Frutas + carbohidratos',['Manzana','Yogur griego','Avena','Plátano'],'Grasa, proteína y fibra.','La grasa y la proteína moderan la glucosa.'],
  ['aceitunas','Aceitunas','🫒','Grasa saludable','verde','Proteína + verduras',['Ensalada','Huevo','Tomate','Queso'],'Grasa monoinsaturada y polifenoles.','Los polifenoles reducen el estrés oxidativo.'],
  ['agua','Agua','💧','Bebida','verde','Cualquier alimento',['Limón','Hierbas','Pepino','Hielo'],'Sin calorías ni impacto glucémico.','La hidratación mejora la sensibilidad a la insulina.'],
  ['te-verde','Té verde','🍵','Bebida','verde','Cualquier alimento',['Limón','Menta','Jengibre','Hielo'],'Sin azúcar; catequinas antioxidantes.','Las catequinas mejoran la oxidación de grasas.'],
  ['cafe','Café sin azúcar','☕','Bebida','verde','Cualquier alimento',['Canela','Leche','Cacao','Hielo'],'Sin azúcar; modera el consumo si eres sensible.','Los polifenoles del café mejoran la insulina.'],
  ['jugo-naranja','Jugo de naranja','🧃','Bebida azucarada natural','rojo','Fibra + proteína',['Naranja entera','Yogur griego','Almendras','Avena'],'Concentra azúcares libres sin fibra.','Sin la matriz fibrosa, la fructosa llega rápido al hígado.'],
  ['refresco','Refresco azucarado','🥤','Bebida ultraprocesada','rojo','Evitar',['Agua','Té verde','Agua con limón','Café sin azúcar'],'Picos rápidos de glucosa e insulina.','La fructosa líquida estimula la grasa hepática.'],
  ['cerveza','Cerveza','🍺','Bebida alcohólica','rojo','Evitar o moderar',['Agua','Comida con proteína','Verduras','Frutos secos'],'Alcohol y carbohidratos fermentables.','El alcohol altera el metabolismo hepático de la glucosa.'],
  ['dulces','Dulces / Golosinas','🍬','Ultraprocesado','rojo','Evitar o acompañar con proteína',['Frutos secos','Yogur griego','Frutas','Queso'],'Azúcar libre que dispara glucosa e insulina.','El azúcar libre activa la vía de recompensa dopaminérgica.'],
  ['papas-fritas','Papas fritas','🍟','Ultraprocesado','rojo','Proteína + verduras',['Huevo','Ensalada','Pollo','Aguacate'],'Almidón frito y grasa oxidada.','La fritura añade grasas trans y compuestos proinflamatorios.'],
  ['comida-rapida','Comida rápida','🍔','Ultraprocesado','rojo','Verduras + proteína magra',['Ensalada','Agua','Pollo a la plancha','Aguacate'],'Alta en grasa, azúcar y sodio.','El exceso de grasa saturada y azúcar afecta la insulina.'],
  ['helado','Helado','🍨','Ultraprocesado','rojo','Proteína + frutos secos',['Almendras','Nueces','Yogur griego','Frutas'],'Azúcar y grasa que disparan la glucosa.','El azúcar libre y la grasa saturada afectan el metabolismo.'],
  ['chocolate','Chocolate','🍫','Ultraprocesado','amarillo','Proteína + frutos secos',['Almendras','Nueces','Café','Frutas'],'Cuanto más cacao y menos azúcar, mejor.','Los flavanoles del cacao mejoran la función endotelial.'],
  ['pastel','Pastel / Tortas','🎂','Ultraprocesado','rojo','Proteína + fibra',['Yogur griego','Almendras','Frutas','Queso'],'Azúcar y harinas refinadas.','El azúcar añadido favorece el almacenamiento de grasa.'],
];

export const FOODS: Food[] = RAW.map(([id, name, emoji, category, semaforo, companion, companionExamples, explanation, molecularTip]) => ({
  id, name, emoji, category, semaforo, companion, companionExamples, explanation, molecularTip,
}));

export const SEMAFORO_DATA = [
  { key:'verde', title:'Verde', subtitle:'Estables', description:'Combinaciones que aplanan la curva de glucosa.', items:['Proteína + grasa + fibra','Huevo + aguacate + espinaca','Salmón + brócoli + quinoa','Yogur griego + almendras + arándanos','Leguminosas + aceite de oliva'] },
  { key:'amarillo', title:'Amarillo', subtitle:'Con moderación', description:'Carbohidratos que necesitan un acompañante para no disparar la insulina.', items:['Arroz + pollo + verduras','Pasta al dente + aceite de oliva','Papa + huevo + ensalada','Plátano + mantequilla de maní','Pan integral + aguacate'] },
  { key:'rojo', title:'Rojo', subtitle:'Picos de insulina', description:'Combinaciones que disparan la glucosa. Evítalas o acompáñalas con proteína y fibra.', items:['Pan blanco solo','Jugo de fruta en ayunas','Cereal azucarado con leche','Refresco + comida rápida','Dulces sin proteína ni fibra'] },
];

export const BREAKFASTS: Meal[] = [
  { name:'Huevos revueltos con aguacate y pan integral', desc:'Proteína + grasa saludable + carbohidrato integral', emoji:'🍳' },
  { name:'Yogur griego con nueces, chía y arándanos', desc:'Proteína láctea + omega-3 + fibra soluble', emoji:'🥛' },
  { name:'Avena con leche, almendras y fresas', desc:'Beta-glucanos + grasa + antioxidantes', emoji:'🥣' },
  { name:'Tostada integral con salmón ahumado y aguacate', desc:'Proteína + omega-3 + grasa monoinsaturada', emoji:'🥑' },
  { name:'Omelette de espinaca con queso y tomate', desc:'Proteína + hierro + licopeno', emoji:'🥚' },
];

export const LUNCHES: Meal[] = [
  { name:'Salmón a la plancha con quinoa y brócoli', desc:'Omega-3 + proteína completa + fibra crucífera', emoji:'🐟' },
  { name:'Pollo con ensalada de aguacate y garbanzos', desc:'Proteína magra + grasa monoinsaturada + fibra', emoji:'🍗' },
  { name:'Tacos de frijoles con guacamole y pico de gallo', desc:'Proteína vegetal + grasa + fibra', emoji:'🌮' },
  { name:'Bowl de arroz integral con tofu y verduras', desc:'Proteína vegetal + carbohidrato integral + fibra', emoji:'🍱' },
  { name:'Lentejas guisadas con arroz integral y ensalada', desc:'Proteína completa + fibra + antioxidantes', emoji:'🫘' },
];

export const DINNERS: Meal[] = [
  { name:'Pescado blanco con espinacas salteadas y batata', desc:'Proteína ligera + hierro + carbohidrato complejo', emoji:'🐠' },
  { name:'Tofu salteado con verduras y arroz integral', desc:'Proteína vegetal + fibra + carbohidrato integral', emoji:'🍲' },
  { name:'Omelette de champiñones con ensalada verde', desc:'Proteína + umami + fibra', emoji:'🍳' },
  { name:'Pechuga de pavo con puré de coliflor y brócoli', desc:'Proteína magra + fibra + sulforafano', emoji:'🦃' },
  { name:'Ensalada tibia de quinoa, aguacate y huevo', desc:'Proteína completa + grasa + fibra', emoji:'🥗' },
];
