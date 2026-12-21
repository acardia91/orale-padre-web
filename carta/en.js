/* ÓRALE PADRE · carta en inglés (diccionario fijo, no está en Supabase).
   Clave = el texto tal cual sale en la carta en castellano; valor = inglés.
   Lo usan /carta/ (San Luis, Remedios, Sevilla Este) y /tomares/carta/
   (donde no haya desc_en / nombre_en). Lo que no esté aquí sale en castellano.
   Las cartas de los 3 locales vienen de Last App: por eso no se escribe en la base
   (una reimportación lo borraría). Si cambia un texto en Last App, añadirlo aquí. */
window.OP_EN = {
  /* ── Categorías ── */
  'Bebidas': 'Drinks',
  'Botanas': 'Sharing plates',
  'Bowls': 'Bowls',
  'Burritos': 'Burritos',
  'Combos': 'Combos',
  'Martes 3x2 en tacos': 'Taco Tuesday 3 for 2',
  'Menú mediodía': 'Lunch menu',
  'Postres': 'Desserts',
  'Promo lunes y miércoles': 'Monday & Wednesday deal',
  'Quesadillas': 'Quesadillas',
  'Salsas': 'Sauces',
  'Tacos': 'Tacos',
  'Para abrir boca': 'Starters',
  'Entrantes': 'Starters',
  'Nachos': 'Nachos',
  'Cervezas': 'Beers',
  'Refrescos': 'Soft drinks',
  'Cócteles': 'Cocktails',

  /* ── Descripciones ── */
  '2 burritos a elegir + Nachos Bacanos + 2 bebidas (refresco, cortada o agua). La Doña Juana no entra en combo.':
    '2 burritos of your choice + Nachos Bacanos + 2 drinks (soft drink, small draught beer or water). Doña Juana is not included in combos.',
  '3 Tacos de alitas de pollo deshuesada cocinadas a baja temperatura, cebolla morada, cilantro, 4 quesos y remate de salsa órale':
    '3 tacos of slow-cooked boneless chicken wings, red onion, coriander, 4 cheeses and a finish of Órale sauce.',
  '3 Tacos de cochinita pibil cocinada a baja temperatura, guacamole casero y 4 quesos.':
    '3 tacos of slow-cooked cochinita pibil (achiote pulled pork), homemade guacamole and 4 cheeses.',
  '3 Tacos de guiso de carrilleras al estilo órale, cebolla morada, cilantro, 4 quesos y chorreón de salsa mayo-lima':
    '3 tacos of Órale-style braised pork cheeks, red onion, coriander, 4 cheeses and a drizzle of lime mayo.',
  '3 Tacos de pollo pastor, cebolla morada, cilantro, 4 quesos y remate de nuestra mayo chipotle.':
    '3 tacos of chicken al pastor, red onion, coriander, 4 cheeses and a finish of our chipotle mayo.',
  '3 tacos combinados de tus favoritos.': '3 tacos, mix and match your favourites.',
  '6 tacos a elegir, por parejas + Nachos Bacanos + 2 bebidas (refresco, cortada o agua).':
    '6 tacos of your choice, in pairs + Nachos Bacanos + 2 drinks (soft drink, small draught beer or water).',
  'Alita de pollo macerada, horneada a baja temperatura, bañada en salsa bbq casera con un toque mexicano, chorro de nuestra mayo-lima y cubiertas de totopos.':
    'Marinated chicken wings, slow-baked and coated in homemade BBQ sauce with a Mexican twist, a drizzle of our lime mayo and topped with tortilla chips.',
  'Antojo de crema de Ferrero Rocher': 'A Ferrero Rocher cream treat.',
  'Bowl cochinita pibil cocinada a baja temperatura con salsa de chipotle, arroz, lechuga fresca, frijoles, pico de gallo con piña salteada y remate de con nata agria.':
    'Bowl of slow-cooked cochinita pibil with chipotle sauce, rice, fresh lettuce, beans, pico de gallo with sautéed pineapple and a finish of sour cream.',
  'Bowl de Pulled Pork! Carne de cerdo deshilachada con salsa BBQ, pico de gallo, guacamole casero, lechuga, totopos, arroz y por encima bañado con nuestra crema agria.':
    'Pulled pork bowl! Shredded pork in BBQ sauce, pico de gallo, homemade guacamole, lettuce, tortilla chips, rice and topped with our sour cream.',
  'Bowl de carne sazonada, arroz, frijoles refritos, guacamole estilo Órale, queso cheddar, pico de gallo clásico, lechuga, y todo bañado en nuestra salsa verde.':
    'Bowl of seasoned beef, rice, refried beans, Órale-style guacamole, cheddar, classic pico de gallo and lettuce, all topped with our green sauce.',
  'Bowl de guiso de carrilleras ibéricas al estilo anticucho con pico de gallo, arroz, cebolla encurtida, patatas paja, mayonesa de lima y salsa verde.':
    'Bowl of Iberian pork cheeks braised anticucho-style with pico de gallo, rice, pickled onion, shoestring fries, lime mayo and green sauce.',
  'Bowl de pollo marinado y braseado al punto, arroz, guacamole casero, pico de gallo fresco, frijoles, nata agria y lechuga crujiente.':
    'Bowl of marinated chargrilled chicken, rice, homemade guacamole, fresh pico de gallo, beans, sour cream and crisp lettuce.',
  'Burrito a elegir + chips + bebida (refresco, cortada o agua). La Doña Juana no entra en combo.':
    'Burrito of your choice + chips + drink (soft drink, small draught beer or water). Doña Juana is not included in combos.',
  'Burrito al más estilo hindú: Pollo especiado, deshilachado y cocinado a baja temperatura en suave mantequilla, arroz, guacamole casero, pico de gallo, lechuga y totopos crujientes; todo envuelto en una deliciosa salsa mayo con sriracha y coco.':
    'An Indian-style burrito: spiced shredded chicken slow-cooked in mellow butter, rice, homemade guacamole, pico de gallo, lettuce and crunchy tortilla chips, all wrapped with a delicious sriracha-coconut mayo.',
  'Burrito de Cochinita pibil cocinada a baja temperatura con salsa de chipotle, arroz, frijoles, lechuga fresca, cebolla encurtida, pico de gallo con piña salteada y remate de con nata agria.':
    'Burrito of slow-cooked cochinita pibil with chipotle sauce, rice, beans, fresh lettuce, pickled onion, pico de gallo with sautéed pineapple and a finish of sour cream.',
  'Burrito de Delicioso pollo al pastor marinado con chiles morita y achiote, cocinado a baja temperatura y deshilachado. Arroz con cilantro y lima, salsa verde, guacamole casero, pico de gallo, frijoles, totopos rotos, nata agria y una mezcla de 4 quesos fu':
    'Burrito of delicious chicken al pastor marinated with morita chillies and achiote, slow-cooked and shredded. Coriander-lime rice, green sauce, homemade guacamole, pico de gallo, beans, crushed tortilla chips, sour cream and a blend of 4 melted cheeses.',
  'Burrito de Guiso de carrilleras ibéricas al estilo anticucho con pico de gallo, arroz, cebolla encurtida, patatas paja, mayonesa de lima y salsa verde.':
    'Burrito of Iberian pork cheeks braised anticucho-style with pico de gallo, rice, pickled onion, shoestring fries, lime mayo and green sauce.',
  'Burrito de Jugoso pollo macerado y rebozado crujiente de panko y risketos sobre ensalada de maíz mexicana, lechuga, arroz, crema agria, mayo de coco y sriracha, salsa cheddar y cebolla encurtida.':
    'Burrito of juicy marinated chicken in a crispy panko and cheese-puff coating, on Mexican corn salad, lettuce, rice, sour cream, sriracha-coconut mayo, cheddar sauce and pickled onion.',
  'Burrito+chips+Bebida': 'Burrito + chips + drink',
  'Final feliz de deliciosa crema Kinder!': 'A happy ending of delicious Kinder cream!',
  'Heura salteada bien sabrosa, arroz, frijoles refritos, salsa verde, pico de gallo, guacamole casero y lechuga fresca. 100% vegetal, 100% sabrosón':
    'Tasty sautéed Heura (plant-based chicken), rice, refried beans, green sauce, pico de gallo, homemade guacamole and fresh lettuce. 100% plant-based, 100% delicious.',
  'Irresistible sabor de las Galletas Lotus en cada cucharada': 'The irresistible taste of Lotus biscuits in every spoonful.',
  'Muerte por delicioso filipino de chocolate blanco': 'Death by delicious white-chocolate Filipinos.',
  'Muerte por delicioso filipino de chocolate blanco con baño de dulce de leche.': 'Death by delicious white-chocolate Filipinos with a dulce de leche topping.',
  'Nachos órale CON PULLED PORK bañado en salsa bbq, totopos especiados bañados en guacamole casero. chorreo de salsa de queso cheddar, pico de gallo y baño final con crema agria.':
    'Órale nachos WITH PULLED PORK in BBQ sauce, spiced tortilla chips with homemade guacamole, a drizzle of cheddar sauce, pico de gallo and a final topping of sour cream.',
  'Nuestro Burrito clásico en Órale padre incluye carne sazonada, arroz, frijoles refritos, guacamole estilo Órale, queso cheddar, pico de gallo clásico, lechuga, y todo bañado en nuestra salsa verde.':
    'Our classic Órale Padre burrito: seasoned beef, rice, refried beans, Órale-style guacamole, cheddar, classic pico de gallo and lettuce, all topped with our green sauce.',
  'Nuestro Burro padrísimo de Pulled Pork! Carne de cerdo deshilachada con salsa BBQ, pico de gallo, guacamole casero, lechuga, totopos, arroz y nuestra salsa de crema agria.':
    'Our awesome pulled pork burrito! Shredded pork in BBQ sauce, pico de gallo, homemade guacamole, lettuce, tortilla chips, rice and our sour cream sauce.',
  'Para llorar y volar fuerte con oreo de chocolate blanco.': 'White-chocolate Oreo: so good it will make you cry.',
  'Patatas horneadas, las aplastamos, las cubrimos de especias y las bañamos con salsa ranchera, bacon crujiente y una mezcla de cuatro quesos. Todo vuelve al horno para que se gratine y mezcle a la perfección.':
    'Baked potatoes, smashed, covered in spices and topped with ranch sauce, crispy bacon and a blend of four cheeses. Back in the oven until golden and perfectly melted.',
  'Pollo empanado crujiente, arroz, cheddar, bacon, cebolla encurtida, lechuga, totopos rotos y doble mayo Korean BBQ. La fusión Seúl-Sevilla que necesitabas. Crujiente, dulce, leve picante y adictivo.':
    'Crispy breaded chicken, rice, cheddar, bacon, pickled onion, lettuce, crushed tortilla chips and double Korean BBQ mayo. The Seoul-Seville fusion you needed: crunchy, sweet, a little spicy and addictive.',
  'Pollo marinado y braseado al punto, envuelto en guacamole casero, pico de gallo fresco, frijoles, nata agria y lechuga crujiente. Sabor explosivo en cada bocado. ¡Pura locura!':
    'Marinated chargrilled chicken wrapped with homemade guacamole, fresh pico de gallo, beans, sour cream and crisp lettuce. Explosive flavour in every bite. Pure madness!',
  'Quesadilla brutal de pulled pork BBQ, bañada en nuestra fusión de 4 quesos ultra fundentes. Dorada al punto en grill para un toque crujiente y acompañada de nuestra adictiva salsa chipotle.':
    'A massive BBQ pulled pork quesadilla with our blend of 4 extra-melty cheeses. Grilled golden for a crispy touch and served with our addictive chipotle sauce.',
  'Quesadilla espectacular de Pollo Mantequilla, envuelta en nuestra mezcla de 4 quesos ultra cremosos. Dorada al punto en grill para un toque crujiente y acompañada de una irresistible mayo de coco. Un sutil toque de especias hindúes que te transportará a l':
    'A spectacular butter chicken quesadilla with our blend of 4 extra-creamy cheeses. Grilled golden for a crispy touch and served with an irresistible coconut mayo. A subtle hint of Indian spices.',
  'Selecciona tus dos burritos': 'Choose your two burritos',
  'Sin gluten': 'Gluten-free',
  'Totopos clásicos de toda la vida con nuestro toque! Guacamole casero, salsa de queso cheddar, pico de gallo y chorreo de nata agria.':
    'Classic tortilla chips with our own twist! Homemade guacamole, cheddar sauce, pico de gallo and a drizzle of sour cream.',
  'Totopos especiados en nuestro guacamole casero, con salsa de queso cheddar, carne picada sazonada, pico de gallo, mezcla de cuatro quesos y un toque final de nata agria.':
    'Spiced tortilla chips with our homemade guacamole, cheddar sauce, seasoned minced beef, pico de gallo, a blend of four cheeses and a final touch of sour cream.',

  /* ── Grupos de opciones ── */
  'Bebida 1': 'Drink 1',
  'Bebida 2': 'Drink 2',
  'Burrito 1': 'Burrito 1',
  'Burrito 2': 'Burrito 2',
  'Elige tu bebida': 'Choose your drink',
  'Elige tu burrito': 'Choose your burrito',
  'Elige tu burro': 'Choose your burrito',
  'Selecciona tu Burro 1': 'Choose burrito 1',
  'Selecciona tu burro 2': 'Choose burrito 2',
  'Tacos 1 y 2': 'Tacos 1 & 2',
  'Tacos 3 y 4': 'Tacos 3 & 4',
  'Tacos 5 y 6': 'Tacos 5 & 6',
  '¿Quieres agregar salsas extras a tu burro doña dolores?': 'Extra sauces for your Doña Dolores?',
  '¿Quieres agregar salsas extras a tu burro lady cochinita?': 'Extra sauces for your Lady Cochinita?',
  '¿Quieres agregar salsas extras a tu burro pollo padre?': 'Extra sauces for your Pollo Padre?',
  '¿Quieres agregar una salsa extra?': 'Add an extra sauce?',
  '¿Quieres añadir salsas extras a tu Don Juárez?': 'Extra sauces for your Don Juárez?',

  /* ── Opciones y nombres de producto (los nombres propios no se traducen) ── */
  'Agua': 'Water',
  'Agua Botella Pequeña': 'Small bottle of water',
  'Aquarius Limón': 'Aquarius Lemon',
  'Aquarius Naranja': 'Aquarius Orange',
  'Coca-Cola Normal': 'Coca-Cola',
  'Coca-Cola botellín': 'Coca-Cola (glass bottle)',
  'Coca-Cola Zero botellín': 'Coca-Cola Zero (glass bottle)',
  'Cortada Cruzcampo': 'Cruzcampo small draught',
  'Cortada Heineken': 'Heineken small draught',
  'Copa Heineken': 'Heineken draught glass',
  'Botellin Cruzcampo': 'Cruzcampo small bottle',
  'Tercio Cruzcampo': 'Cruzcampo bottle (33 cl)',
  'Tercio Cruzcampo Especial': 'Cruzcampo Especial bottle (33 cl)',
  'Tercio Cruzcampo Sin Gluten': 'Cruzcampo Gluten-free bottle (33 cl)',
  'Tercio Dos Equis': 'Dos Equis bottle (33 cl)',
  'Tercio Heineken 0.0': 'Heineken 0.0 bottle (33 cl)',
  'Tercio Sol': 'Sol bottle (33 cl)',
  'Aguila Sin Filtrar': 'Águila Unfiltered',
  'Fanta Limón': 'Fanta Lemon',
  'Fanta Naranja': 'Fanta Orange',
  'Neste Maracuyá': 'Nestea Passion Fruit',
  'Extra picante': 'Extra spicy',
  'Extra: Mayo chipotle': 'Extra: chipotle mayo',
  'Extra: Mayo lima': 'Extra: lime mayo',
  'Extra: Mayo sriracha coco': 'Extra: sriracha-coconut mayo',
  'Extra: Salsa de queso': 'Extra: cheese sauce',
  'Extra: Salsa valentina': 'Extra: Valentina hot sauce',
  'Extra: Salsa verde': 'Extra: green sauce',
  'Sin extras': 'No extras',
  'Margarita clásica': 'Classic margarita',
  'Margarita frozen': 'Frozen margarita',
  'Bomba de Ferrero': 'Ferrero bomb',
  'Cheesecake Pistacho': 'Pistachio cheesecake',
  'Filipino Blanco': 'White-chocolate Filipinos',
  'Filipino blanco con dulce de leche': 'White-chocolate Filipinos with dulce de leche',
  'Galleta Lotus': 'Lotus biscuit',
  'Oreo Blanco': 'White Oreo',
  'Guacamole Extra': 'Extra guacamole',
  'Menú Mediodía': 'Lunch menu',
  'Postre Menú Mediodía': 'Lunch menu dessert',
  'Promo Lunes y Miércoles': 'Monday & Wednesday deal',
  'Salsa Mayo chipotle': 'Chipotle mayo',
  'Salsa Mayo lima': 'Lime mayo',
  'Salsa Sriracha de coco': 'Sriracha-coconut sauce',
  'Salsa Verde mexicana': 'Mexican green sauce',
  'Salsa Verde-guacamole': 'Green guacamole sauce',
  'Salsa de Cheddar': 'Cheddar sauce',
  '3X2 Tacos Combinados': '3 for 2 mixed tacos',
  '3X2 Tacos Pastor': '3 for 2 Pastor tacos',
  '3x2 Tacos Baby Cochinita': '3 for 2 Baby Cochinita tacos',
  '3x2 Tacos Búffalo': '3 for 2 Buffalo tacos',
  '3x2 Tacos Chancho': '3 for 2 Chancho tacos',
  'Taco Carrillada ibérica': 'Iberian pork cheek taco',
  'Taco Cerdo braseado': 'Braised pork taco',
  'Taco Chorizo con queso': 'Chorizo & cheese taco',
  'Taco Cochinita pibil': 'Cochinita pibil taco',
  'Taco Pollo al pastor': 'Chicken al pastor taco',
  'Taco Secreto ibérico': 'Iberian secreto pork taco',
  'Taco Pringá': 'Pringá taco (Seville slow-cooked meats)',
  'Taco Smash burger': 'Smash burger taco',

  /* ── Etiquetas y variantes de Tomares ── */
  'Para 2': 'For 2',
  'Para compartir': 'To share',
  '100% vegetal': '100% plant-based',
  'Con cochinita pibil': 'With cochinita pibil',
  'Con pollo al pastor': 'With chicken al pastor',
  '¿Cómo de picante?': 'How spicy?',
  'Poco picante': 'A little spicy',
  'Picante': 'Spicy',
  'Muy picante': 'Very spicy',
  'Costra de 4 quesos': '4-cheese crust',
  'Con costra de 4 quesos gratinada': 'With a grilled 4-cheese crust',
  'Añade proteína': 'Add protein'
};
