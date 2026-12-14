/* ═══════════════════════════════════════════════════════
   ENTRENAMIENTO DE FUERZA — catálogo, rutinas base y cálculos
   Sin React ni localStorage: todo lo de aquí son datos y funciones puras.
═══════════════════════════════════════════════════════ */

export const MUSCULOS = {
  pecho:'Pecho', espalda:'Espalda', hombros:'Hombros', biceps:'Bíceps', triceps:'Tríceps', antebrazos:'Antebrazos',
  cuadriceps:'Cuádriceps', isquios:'Isquiotibiales', gluteos:'Glúteos', pantorrillas:'Pantorrillas',
  abdomen:'Abdomen', lumbar:'Zona lumbar', otro:'Otro',
};

export const EQUIPOS = {
  barra:'Barra', mancuernas:'Mancuernas', maquina:'Máquina', polea:'Polea', corporal:'Sin equipo', kettlebell:'Pesa rusa', banda:'Banda elástica', otro:'Otro',
};

/* [id, nombre, músculo principal, secundarios, equipo, tipo, técnica (pasos separados por |), error común, otros nombres]
   tipo: kg = peso × repeticiones · reps = repeticiones (peso extra opcional) · seg = segundos */
const FILAS = [
  // ── Pecho
  ['press_banca','Press de banca','pecho','triceps,hombros','barra','kg','Pies firmes en el suelo y omóplatos juntos contra la banca|Baja la barra controlada hasta la mitad del pecho|Empuja hacia arriba sin despegar los glúteos','Rebotar la barra en el pecho. Si vas pesado, pide que alguien te cuide.','press banca,press plano,bench press,banca plana,pecho plano'],
  ['press_inclinado','Press inclinado con barra','pecho','hombros,triceps','barra','kg','Banca a unos 30 grados|Baja la barra a la parte alta del pecho|Sube en línea recta, con los codos a unos 45 grados del cuerpo','Inclinar demasiado la banca: el trabajo se va a los hombros.','banca inclinada,inclinado barra,incline press'],
  ['press_manc','Press de banca con mancuernas','pecho','triceps,hombros','mancuernas','kg','Mancuernas a los lados del pecho, muñecas rectas|Empuja hacia arriba juntándolas sin chocarlas|Baja lento hasta sentir que el pecho se estira','Bajar con los codos totalmente abiertos, a 90 grados del cuerpo.','press mancuernas,press plano mancuernas,dumbbell press'],
  ['press_inc_manc','Press inclinado con mancuernas','pecho','hombros,triceps','mancuernas','kg','Banca a unos 30 grados y omóplatos juntos|Empuja hacia arriba y un poco hacia adentro|Baja controlado hasta la altura del pecho','Arquear mucho la espalda para mover más peso.','inclinado mancuernas,incline dumbbell press'],
  ['press_maquina','Press de pecho en máquina','pecho','triceps,hombros','maquina','kg','Ajusta el asiento: los agarres van a la altura del pecho|Empuja sin separar la espalda del respaldo|Vuelve lento, sin que las placas choquen','Estirar los codos de golpe al final.','chest press,press en maquina,press sentado pecho'],
  ['aperturas_manc','Aperturas con mancuernas','pecho','hombros','mancuernas','kg','Codos apenas flexionados, siempre en el mismo ángulo|Abre los brazos hasta sentir el estiramiento|Cierra como si abrazaras un árbol','Usar mucho peso y terminar haciendo un press.','aperturas,flyes,vuelos de pecho'],
  ['peck_deck','Aperturas en máquina','pecho','hombros','maquina','kg','Espalda pegada al respaldo|Junta los brazos apretando el pecho|Vuelve lento hasta un estiramiento cómodo','Llevar los brazos muy atrás y forzar los hombros.','peck deck,pec deck,mariposa,contractora'],
  ['cruce_poleas','Cruce de poleas','pecho','hombros','polea','kg','Un pie adelante y el tronco un poco inclinado|Lleva las manos al centro con los codos casi fijos|Aprieta un segundo y vuelve lento','Balancear el cuerpo para mover el peso.','crossover,cruces en polea,cable fly'],
  ['flexiones','Flexiones de brazos','pecho','triceps,hombros,abdomen','corporal','reps','Manos un poco más abiertas que los hombros|Cuerpo en línea recta, abdomen apretado|Baja el pecho cerca del suelo y empuja','Dejar caer la cadera. Si cuesta, apoya las rodillas.','lagartijas,push ups,pushups,planchas de brazo'],
  ['fondos','Fondos en paralelas','pecho','triceps,hombros','corporal','reps','Tronco un poco inclinado hacia adelante|Baja hasta que los codos queden a 90 grados|Empuja sin balancearte','Bajar de más si te molesta el hombro.','fondos,dips,paralelas'],
  // ── Espalda
  ['dominadas','Dominadas','espalda','biceps,antebrazos','corporal','reps','Agarre un poco más ancho que los hombros|Lleva el pecho hacia la barra, codos hacia abajo|Baja completo y controlado','Dar impulso con las piernas. Parte con banda o máquina asistida.','pull ups,pullups,barra fija'],
  ['dominadas_supinas','Dominadas supinas','espalda','biceps','corporal','reps','Palmas mirando hacia ti, al ancho de los hombros|Sube llevando el pecho a la barra|Baja lento hasta estirar los brazos','Quedarte a medio recorrido.','chin ups,chinups,dominadas agarre supino'],
  ['jalon','Jalón al pecho','espalda','biceps','polea','kg','Muslos firmes bajo el soporte|Lleva la barra a la parte alta del pecho|Vuelve lento hasta estirar los brazos','Tirar la barra detrás de la nuca o echarse muy atrás.','jalon en polea,polea al pecho,lat pulldown,jalon polea alta,polea alta'],
  ['jalon_neutro','Jalón con agarre cerrado','espalda','biceps','polea','kg','Agarre neutro, palmas enfrentadas|Baja los codos pegados al cuerpo|Saca pecho al final del recorrido','Encoger los hombros al subir el peso.','jalon cerrado,jalon triangulo'],
  ['remo_barra','Remo con barra','espalda','biceps,lumbar','barra','kg','Cadera atrás, espalda recta, rodillas semiflexionadas|Lleva la barra hacia el ombligo|Baja controlado sin soltar la postura','Redondear la espalda o enderezarse en cada repetición.','barbell row,remo inclinado'],
  ['remo_manc','Remo con mancuerna','espalda','biceps','mancuernas','kg','Una mano y una rodilla apoyadas en la banca|Lleva la mancuerna hacia la cadera|Baja hasta estirar el brazo','Girar el tronco para subir más peso.','remo a una mano,remo unilateral,dumbbell row'],
  ['remo_polea','Remo sentado en polea','espalda','biceps','polea','kg','Espalda recta y rodillas semiflexionadas|Lleva el agarre al abdomen juntando los omóplatos|Estira los brazos lento','Balancearse hacia adelante y atrás.','remo bajo,polea baja,remo polea,cable row,seated row'],
  ['remo_maquina','Remo en máquina','espalda','biceps','maquina','kg','Pecho apoyado en el respaldo|Tira con los codos hacia atrás|Aprieta los omóplatos un segundo','Separar el pecho del apoyo.','machine row,remo con apoyo'],
  ['remo_t','Remo en T','espalda','biceps,lumbar','barra','kg','Cadera atrás y espalda recta|Lleva el peso hacia el pecho bajo|Baja sin perder la postura','Cargar tanto que el recorrido quede a la mitad.','t bar row,remo en punta'],
  ['pullover_polea','Pullover en polea','espalda','triceps','polea','kg','Brazos casi estirados frente a la polea alta|Lleva la barra hasta los muslos|Sube lento hasta la altura de los ojos','Doblar los codos y convertirlo en tríceps.','pull over,pullover'],
  ['encogimientos','Encogimientos de hombros','espalda','antebrazos','mancuernas','kg','Peso a los lados, brazos estirados|Sube los hombros hacia las orejas|Baja lento','Girar los hombros en círculos.','trapecio,shrugs,encogimiento'],
  ['remo_invertido','Remo invertido','espalda','biceps,abdomen','corporal','reps','Cuelga bajo una barra fija, cuerpo recto|Lleva el pecho hacia la barra|Baja controlado','Dejar caer la cadera.','australian pull up,remo con peso corporal,dominada australiana'],
  // ── Hombros
  ['press_militar','Press militar con barra','hombros','triceps,abdomen','barra','kg','De pie, glúteos y abdomen apretados|Sube la barra en línea recta sobre la cabeza|Baja hasta la altura de las clavículas','Arquear la zona lumbar para ayudarse.','press hombro barra,overhead press,ohp,press de hombros'],
  ['press_hombro_manc','Press de hombros con mancuernas','hombros','triceps','mancuernas','kg','Sentado, espalda apoyada|Empuja desde la altura de las orejas hacia arriba|Baja lento','Chocar las mancuernas arriba.','press hombro mancuernas,press mancuernas hombro,shoulder press'],
  ['press_hombro_maq','Press de hombros en máquina','hombros','triceps','maquina','kg','Ajusta el asiento: agarres a la altura de los hombros|Empuja sin separar la espalda|Baja controlado','Subir los hombros hacia las orejas.','press hombro maquina'],
  ['elev_lateral','Elevaciones laterales','hombros','','mancuernas','kg','Codos apenas flexionados|Sube hasta la altura de los hombros|Baja en dos o tres segundos','Usar impulso. Aquí sirve más bajar el peso y hacerlo bien.','laterales,vuelos laterales,lateral raise,elevacion lateral'],
  ['elev_lateral_polea','Elevación lateral en polea','hombros','','polea','kg','Polea abajo, del lado contrario|Sube el brazo hasta la altura del hombro|Baja sin soltar la tensión','Inclinarse para ayudar.','lateral polea'],
  ['elev_frontal','Elevaciones frontales','hombros','pecho','mancuernas','kg','Brazos casi estirados|Sube al frente hasta la altura de los ojos|Baja lento','Balancear la espalda.','frontales,front raise,vuelos frontales'],
  ['pajaros','Pájaros','hombros','espalda','mancuernas','kg','Tronco inclinado, espalda recta|Abre los brazos hacia los lados|Aprieta los omóplatos y baja lento','Subir con la espalda en vez del hombro.','vuelos posteriores,deltoide posterior,rear delt,elevaciones posteriores,pajaro'],
  ['face_pull','Face pull','hombros','espalda','polea','kg','Cuerda a la altura de la cara|Tira hacia la frente separando las manos|Vuelve lento','Usar tanto peso que el cuerpo se va hacia adelante.','tiron a la cara,jalon a la cara'],
  ['remo_menton','Remo al mentón','hombros','espalda,biceps','barra','kg','Agarre al ancho de los hombros|Sube los codos hasta la altura del hombro|Baja controlado','Subir más arriba del hombro o agarrar muy cerrado.','upright row,remo vertical'],
  // ── Bíceps y antebrazos
  ['curl_barra','Curl de bíceps con barra','biceps','antebrazos','barra','kg','Codos pegados al cuerpo|Sube sin mover los hombros|Baja completo en dos o tres segundos','Balancear la espalda.','curl barra,biceps barra,barbell curl,curl barra z'],
  ['curl_manc','Curl de bíceps con mancuernas','biceps','antebrazos','mancuernas','kg','Palmas hacia adelante al subir|Codos quietos a los lados|Baja lento','Adelantar los codos.','curl mancuernas,curl alterno,biceps mancuernas,curl biceps,curl de biceps'],
  ['curl_martillo','Curl martillo','biceps','antebrazos','mancuernas','kg','Palmas mirándose entre sí|Sube sin girar la muñeca|Baja controlado','Usar impulso con la cadera.','martillo,hammer curl'],
  ['curl_predicador','Curl predicador','biceps','','maquina','kg','Axilas bien apoyadas en el borde|Sube sin despegar los brazos|Baja casi hasta estirar','Estirar el codo de golpe abajo.','curl scott,banco scott,preacher curl'],
  ['curl_polea','Curl de bíceps en polea','biceps','antebrazos','polea','kg','De pie frente a la polea baja|Sube con los codos fijos|Baja sin que las placas choquen','Echarse hacia atrás.','biceps polea,cable curl'],
  ['curl_muneca','Curl de muñeca','antebrazos','','mancuernas','kg','Antebrazos apoyados en los muslos|Sube solo con la muñeca|Baja lento','Mover el codo.','antebrazo,wrist curl'],
  ['paseo_granjero','Paseo del granjero','antebrazos','espalda,abdomen','mancuernas','seg','Un peso en cada mano, hombros atrás|Camina derecho con pasos cortos|Abdomen firme','Encorvarse por cargar de más.','farmer walk,caminata del granjero,granjero'],
  // ── Tríceps
  ['triceps_polea','Extensión de tríceps en polea','triceps','','polea','kg','Codos pegados al cuerpo|Empuja hacia abajo hasta estirar|Vuelve hasta los 90 grados','Separar los codos y empujar con el peso del cuerpo.','pushdown,triceps cuerda,jalon de triceps,triceps en polea,extension triceps'],
  ['press_frances','Press francés','triceps','','barra','kg','Acostado, brazos verticales|Dobla solo los codos hacia la frente|Estira sin mover los hombros','Abrir los codos.','skull crusher,rompecraneos,frances'],
  ['triceps_cabeza','Extensión de tríceps sobre la cabeza','triceps','','mancuernas','kg','Una mancuerna con las dos manos sobre la cabeza|Baja detrás de la nuca|Estira los codos hacia arriba','Arquear la espalda baja.','copa,triceps copa,overhead extension,triceps tras nuca'],
  ['press_cerrado','Press de banca con agarre cerrado','triceps','pecho,hombros','barra','kg','Manos al ancho de los hombros|Baja con los codos cerca del cuerpo|Empuja hasta estirar','Juntar demasiado las manos y forzar las muñecas.','banca cerrada,close grip'],
  ['fondos_banca','Fondos en banca','triceps','pecho,hombros','corporal','reps','Manos en el borde de la banca, cuerpo cerca|Baja hasta los 90 grados|Empuja con los brazos','Bajar de más y forzar los hombros.','fondos triceps,bench dips'],
  ['patada_triceps','Patada de tríceps','triceps','','mancuernas','kg','Tronco inclinado, brazo pegado al cuerpo|Estira el codo hacia atrás|Vuelve lento','Bajar el codo en cada repetición.','kickback'],
  // ── Cuádriceps
  ['sentadilla','Sentadilla con barra','cuadriceps','gluteos,lumbar,abdomen','barra','kg','Barra sobre los trapecios, abdomen apretado|Baja llevando la cadera atrás y abajo|Rodillas en la dirección de los pies y empuja el suelo','Juntar las rodillas o despegar los talones.','sentadillas,squat,back squat,sentadilla libre'],
  ['sentadilla_frontal','Sentadilla frontal','cuadriceps','gluteos,abdomen','barra','kg','Barra sobre los hombros por delante, codos altos|Baja con el tronco derecho|Sube empujando con todo el pie','Dejar caer los codos.','front squat'],
  ['sentadilla_goblet','Sentadilla goblet','cuadriceps','gluteos,abdomen','mancuernas','kg','Mancuerna vertical pegada al pecho|Baja entre las piernas con la espalda recta|Sube apretando los glúteos','Inclinarse hacia adelante.','goblet,sentadilla con mancuerna,sentadilla copa'],
  ['sentadilla_corporal','Sentadilla sin peso','cuadriceps','gluteos','corporal','reps','Pies al ancho de los hombros|Baja como si te sentaras en una silla|Sube sin bloquear las rodillas','Despegar los talones del suelo.','sentadilla libre sin peso,air squat,sentadillas sin peso'],
  ['sentadilla_smith','Sentadilla en Smith','cuadriceps','gluteos','maquina','kg','Pies un poco más adelante que la barra|Baja controlado|Empuja con todo el pie','Poner los pies muy atrás y cargar las rodillas.','multipower,smith'],
  ['prensa','Prensa de piernas','cuadriceps','gluteos,isquios','maquina','kg','Pies al ancho de los hombros en la plataforma|Baja hasta los 90 grados sin despegar la cadera|Empuja sin bloquear las rodillas','Bajar tanto que la zona lumbar se despega.','prensa,leg press,prensa 45,prensa inclinada'],
  ['hack','Sentadilla hack','cuadriceps','gluteos','maquina','kg','Espalda y cadera apoyadas|Baja controlado|Empuja con todo el pie','Despegar la cadera del respaldo.','hack squat,jaca'],
  ['ext_cuadriceps','Extensión de cuádriceps','cuadriceps','','maquina','kg','Rodillas alineadas con el eje de la máquina|Estira las piernas y aprieta un segundo|Baja lento','Dar patadas con impulso.','sillon de cuadriceps,extension de piernas,leg extension,silla de cuadriceps,extensiones'],
  ['zancadas','Estocadas','cuadriceps','gluteos,isquios','mancuernas','kg','Paso largo, tronco derecho|Baja la rodilla de atrás cerca del suelo|Empuja con el talón de adelante','Dar el paso muy corto.','zancadas,lunges,desplantes,estocada'],
  ['zancadas_corporal','Estocadas sin peso','cuadriceps','gluteos,isquios','corporal','reps','Paso largo y tronco derecho|Baja la rodilla de atrás cerca del suelo|Cuenta las repeticiones de cada pierna','Perder el equilibrio por poner los pies en línea.','estocadas sin peso,zancadas sin peso'],
  ['bulgara','Sentadilla búlgara','cuadriceps','gluteos,isquios','mancuernas','kg','Pie de atrás apoyado en una banca|Baja recto con el peso en la pierna de adelante|Empuja con el talón','Quedar muy cerca de la banca.','bulgaras,split squat,bulgarian'],
  ['subidas_cajon','Subidas al cajón','cuadriceps','gluteos','mancuernas','kg','Todo el pie sobre el cajón|Sube empujando con la pierna de arriba|Baja controlado','Impulsarse con la pierna de abajo.','step up,step ups,subida a cajon'],
  ['sentadilla_pared','Sentadilla en la pared','cuadriceps','gluteos','corporal','seg','Espalda apoyada en la pared|Rodillas a 90 grados|Aguanta respirando normal','Apoyar las manos en los muslos.','wall sit,silla en la pared'],
  // ── Isquiotibiales y lumbar
  ['peso_muerto','Peso muerto','isquios','gluteos,lumbar,espalda','barra','kg','Barra pegada a las canillas, espalda recta|Empuja el suelo con las piernas|Termina de pie, sin echarte atrás','Redondear la espalda. Baja el peso hasta que la postura aguante.','deadlift,peso muerto convencional'],
  ['rumano','Peso muerto rumano','isquios','gluteos,lumbar','barra','kg','Rodillas apenas flexionadas|Lleva la cadera atrás y baja la barra pegada a las piernas|Sube apretando los glúteos','Doblar las rodillas y hacer una sentadilla.','rdl,romanian deadlift,peso muerto piernas rigidas,rumano barra'],
  ['rumano_manc','Peso muerto rumano con mancuernas','isquios','gluteos,lumbar','mancuernas','kg','Mancuernas pegadas a los muslos|Cadera atrás hasta sentir el estiramiento|Sube con la espalda recta','Bajar más de lo que tu flexibilidad permite.','rumano mancuernas,peso muerto mancuernas'],
  ['curl_femoral','Curl femoral','isquios','pantorrillas','maquina','kg','Rodillas alineadas con el eje de la máquina|Lleva los talones hacia los glúteos|Vuelve lento','Levantar la cadera.','femoral,camilla femoral,leg curl,curl de piernas,curl femoral acostado,curl femoral sentado'],
  ['buenos_dias','Buenos días','isquios','lumbar,gluteos','barra','kg','Barra liviana sobre los trapecios|Inclínate desde la cadera con la espalda recta|Vuelve apretando los glúteos','Usar mucho peso o encorvarse.','good morning'],
  ['hiperext','Extensiones lumbares','lumbar','gluteos,isquios','corporal','reps','Cadera apoyada en el banco|Baja con la espalda recta|Sube solo hasta quedar en línea','Subir de más y arquear la espalda.','hiperextensiones,back extension,lumbares'],
  ['superman','Superman','lumbar','gluteos','corporal','reps','Boca abajo, brazos estirados|Sube brazos y piernas a la vez|Aguanta un segundo y baja','Tirar la cabeza hacia atrás.','supermanes'],
  // ── Glúteos
  ['hip_thrust','Hip thrust','gluteos','isquios','barra','kg','Espalda alta en la banca, barra en la cadera|Empuja con los talones hasta quedar en línea|Aprieta los glúteos un segundo','Arquear la espalda arriba. Usa una almohadilla en la barra.','empuje de cadera,puente con barra,empuje de gluteo'],
  ['puente_gluteo','Puente de glúteos','gluteos','isquios','corporal','reps','De espaldas, pies cerca de los glúteos|Sube la cadera hasta quedar en línea|Baja lento','Empujar con la punta de los pies.','glute bridge,puente,elevacion de cadera'],
  ['patada_gluteo','Patada de glúteo en polea','gluteos','isquios','polea','kg','Tobillera en la polea baja|Lleva la pierna atrás sin mover la espalda|Vuelve lento','Arquear la zona lumbar.','patada gluteo,kickback gluteo'],
  ['abduccion','Abducción de cadera','gluteos','','maquina','kg','Espalda apoyada|Abre las piernas controlado|Vuelve sin que las placas choquen','Usar impulso.','abductores,abductor,abduccion en maquina'],
  ['aduccion','Aducción de cadera','otro','','maquina','kg','Espalda apoyada|Junta las piernas apretando|Vuelve lento','Abrir más de lo que te resulta cómodo.','aductores,aductor'],
  ['swing','Swing con pesa rusa','gluteos','isquios,lumbar,abdomen','kettlebell','kg','Cadera atrás con la espalda recta|Impulsa la pesa con un golpe de cadera|Los brazos solo acompañan','Levantar la pesa con los brazos o hacer sentadilla.','kettlebell swing,swing kettlebell'],
  // ── Pantorrillas
  ['gemelos_pie','Elevación de talones de pie','pantorrillas','','maquina','kg','Punta de los pies en el borde|Sube lo más alto posible|Baja hasta sentir el estiramiento','Hacerlo rápido y a medio recorrido.','gemelos,pantorrillas,calf raise,elevacion de talones,pantorrilla de pie'],
  ['gemelos_sentado','Elevación de talones sentado','pantorrillas','','maquina','kg','Peso sobre los muslos|Sube los talones y aprieta|Baja lento','Rebotar abajo.','gemelos sentado,soleo,pantorrilla sentado'],
  ['gemelos_corporal','Elevación de talones sin peso','pantorrillas','','corporal','reps','En un escalón, afirmado de algo|Sube completo|Baja lento','Doblar las rodillas.','talones sin peso'],
  // ── Abdomen
  ['plancha','Plancha','abdomen','hombros,lumbar','corporal','seg','Codos bajo los hombros|Cuerpo en línea, glúteos apretados|Respira normal','Dejar caer o subir la cadera.','plank,plancha frontal'],
  ['plancha_lateral','Plancha lateral','abdomen','hombros','corporal','seg','Codo bajo el hombro|Cadera arriba, cuerpo en línea|Haz los dos lados','Girar el tronco hacia adelante.','side plank'],
  ['abdominales','Abdominales','abdomen','','corporal','reps','Rodillas flexionadas, zona lumbar apoyada|Sube los hombros apretando el abdomen|Baja lento','Tirar del cuello con las manos.','crunch,crunches,abdominal corto,abdominales cortos'],
  ['elev_piernas','Elevación de piernas','abdomen','','corporal','reps','Acostado o colgado de una barra|Sube las piernas sin impulso|Baja lento','Arquear la espalda al bajar.','leg raise,elevaciones de piernas'],
  ['abdominal_polea','Abdominales en polea','abdomen','','polea','kg','De rodillas, cuerda junto a la cabeza|Enrolla el tronco hacia abajo|Vuelve lento','Tirar con los brazos.','crunch polea,cable crunch'],
  ['giros_rusos','Giros rusos','abdomen','','corporal','reps','Sentado, tronco un poco atrás|Gira de lado a lado|Pies en el suelo si recién empiezas','Mover solo los brazos.','russian twist,giro ruso'],
  ['escaladores','Escaladores','abdomen','hombros,cuadriceps','corporal','seg','Posición de flexión, brazos firmes|Lleva las rodillas al pecho alternando|Cadera baja','Subir la cadera.','mountain climbers,escalador'],
  ['bicho_muerto','Bicho muerto','abdomen','','corporal','reps','De espaldas, brazos y rodillas arriba|Baja un brazo y la pierna contraria|Zona lumbar pegada al suelo','Despegar la espalda.','dead bug'],
  ['rueda_abdominal','Rueda abdominal','abdomen','hombros,espalda','otro','reps','De rodillas, abdomen apretado|Rueda hacia adelante hasta donde controles|Vuelve sin arquear la espalda','Ir muy lejos y hundir la zona lumbar.','ab wheel,rueda'],
  // ── Cuerpo completo
  ['burpees','Burpees','cuadriceps','pecho,hombros,abdomen','corporal','reps','Baja, pies atrás, pecho al suelo|Vuelve a juntar los pies|Salta con los brazos arriba','Perder la postura por ir rápido.','burpee'],
  ['thruster','Thruster','cuadriceps','hombros,gluteos,triceps','barra','kg','Sentadilla frontal completa|Aprovecha el impulso y empuja sobre la cabeza|Baja directo a la próxima','Separarlo en dos movimientos lentos.','thrusters'],
  ['cargada','Cargada de potencia','espalda','gluteos,isquios,hombros','barra','kg','Parte como un peso muerto|Extiende la cadera con fuerza|Recibe la barra en los hombros','Tirar con los brazos. Aprende este con un entrenador.','power clean,clean,cargada'],
  ['jalon_banda','Remo con banda elástica','espalda','biceps','banda','reps','Banda afirmada en un punto seguro|Lleva los codos hacia atrás|Vuelve lento','Usar una banda gastada: revísala antes.','remo con banda,remo banda,banda elastica'],
];

export const EJERCICIOS = FILAS.map(([id,nombre,m,sec,eq,t,tec,error,alias])=>({
  id, nombre, m, sec:sec?sec.split(','):[], eq, t, tec:tec.split('|'), error, alias:alias||'',
}));
const POR_ID = new Map(EJERCICIOS.map(e=>[e.id,e]));
export const buscarEj = (id, propios=[]) => POR_ID.get(id) || propios.find(p=>p.id===id) || null;

/* ── Rutinas para partir. items: [ejercicio, series, reps mín, reps máx, descanso en segundos] ── */
export const PLANTILLAS = [
  {id:'t_full', nombre:'Cuerpo completo', emoji:'💪', nivel:'Principiante', dias:'2 a 3 días por semana', desc:'Todo el cuerpo en una sesión. La mejor forma de partir en el gimnasio.',
   items:[['prensa',3,10,12,90],['press_maquina',3,10,12,90],['jalon',3,10,12,90],['rumano_manc',3,10,12,90],['press_hombro_manc',2,10,12,75],['plancha',3,30,30,45]]},
  {id:'t_casa', nombre:'En casa sin equipo', emoji:'🏠', nivel:'Principiante', dias:'3 días por semana', desc:'Solo necesitas un poco de espacio y unos 25 minutos.',
   items:[['sentadilla_corporal',3,12,15,60],['flexiones',3,6,12,60],['puente_gluteo',3,12,15,60],['zancadas_corporal',3,8,12,60],['superman',3,10,15,45],['plancha',3,20,30,45]]},
  {id:'t_torso', nombre:'Torso', emoji:'🏋️', nivel:'Intermedio', dias:'2 días, alternado con Pierna', desc:'Pecho, espalda, hombros y brazos.',
   items:[['press_banca',4,6,10,120],['remo_barra',4,8,10,120],['press_hombro_manc',3,8,12,90],['jalon',3,10,12,90],['curl_manc',3,10,12,60],['triceps_polea',3,10,12,60]]},
  {id:'t_pierna', nombre:'Pierna', emoji:'🦵', nivel:'Intermedio', dias:'2 días, alternado con Torso', desc:'Cuádriceps, isquiotibiales, glúteos y pantorrillas.',
   items:[['sentadilla',4,6,10,150],['rumano',3,8,10,120],['prensa',3,10,12,90],['curl_femoral',3,10,12,75],['gemelos_pie',4,10,15,60],['elev_piernas',3,10,15,60]]},
  {id:'t_empuje', nombre:'Empuje', emoji:'🔥', nivel:'Intermedio', dias:'Con Tirón y Pierna', desc:'Pecho, hombros y tríceps.',
   items:[['press_banca',4,6,10,120],['press_inc_manc',3,8,12,90],['press_militar',3,8,10,120],['elev_lateral',4,12,15,60],['triceps_polea',3,10,12,60]]},
  {id:'t_tiron', nombre:'Tirón', emoji:'🧲', nivel:'Intermedio', dias:'Con Empuje y Pierna', desc:'Espalda, hombro posterior y bíceps.',
   items:[['dominadas',4,5,10,120],['remo_polea',3,8,12,90],['remo_manc',3,8,12,90],['face_pull',3,12,15,60],['curl_barra',3,8,12,60],['curl_martillo',2,10,12,60]]},
  {id:'t_gluteo', nombre:'Glúteos y pierna', emoji:'🍑', nivel:'Intermedio', dias:'2 días por semana', desc:'Foco en glúteos, con trabajo de pierna completo.',
   items:[['hip_thrust',4,8,12,120],['bulgara',3,8,12,90],['rumano',3,8,12,120],['abduccion',3,12,15,60],['curl_femoral',3,10,12,75],['patada_gluteo',3,12,15,60]]},
];
export const itemDePlantilla = ([e,series,lo,hi,desc]) => ({e,series,lo,hi,desc});

/* ── Gasto estimado. METs del Compendio 2024 (códigos 02054, 02052 y 02050) ── */
export const INTENSIDADES = [
  {id:'suave',  l:'Tranquilo', met:3.5, d:'Pausas largas, peso cómodo'},
  {id:'normal', l:'Normal',    met:5,   d:'Te costó, con pausas normales'},
  {id:'fuerte', l:'Intenso',   met:6,   d:'Pesado y con poca pausa'},
];
export const kcalSesion = (met, pesoKg, mins) => Math.round(met * (pesoKg||70) * (mins/60));

export const REFERENCIAS = [
  {t:'Cuánto moverse a la semana', d:'La OMS recomienda al menos 150 minutos de actividad moderada y trabajar los grandes grupos musculares 2 o más días.', f:'OMS, Directrices sobre actividad física', u:'https://www.who.int/es/news-room/fact-sheets/detail/physical-activity'},
  {t:'Series por músculo', d:'Para ganar músculo, la guía de 2026 apunta a unas 10 series semanales por grupo. Para partir bastan menos.', f:'American College of Sports Medicine, 2026', u:'https://acsm.org/resistance-training-guidelines-update-2026/'},
  {t:'Cuándo subir el peso', d:'Cuando haces 1 o 2 repeticiones más que tu objetivo, sube entre 2 y 10%.', f:'American College of Sports Medicine, 2009', u:'https://pubmed.ncbi.nlm.nih.gov/19204579/'},
  {t:'Calorías quemadas', d:'Se estiman según tu peso, los minutos y la intensidad. Son una aproximación: entrenar con pesas gasta menos de lo que suelen decir las máquinas.', f:'Compendio de Actividades Físicas, 2024', u:'https://pacompendium.com/conditioning-exercise'},
];

/* ═══════════ Cálculos ═══════════ */
export const norm = (t='') => t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
export const fmt = (n, dec=1) => Number(n||0).toLocaleString('es-CL',{maximumFractionDigits:dec});

/* 1RM estimado (Epley). Sobre 12 repeticiones deja de ser confiable → null */
export const unRM = (kg, reps) => (kg>0 && reps>=1 && reps<=12) ? (reps===1 ? kg : kg*(1+reps/30)) : null;

const VACIAS = new Set(['de','con','en','la','el','a','al','por','y','del','una','un']);
const tokens = (t) => norm(t).split(' ').filter(w=>w&&!VACIAS.has(w)).map(w=>w.length>4?w.replace(/s$/,''):w);
const CACHE_TOK = new Map();
const tokCache = (t) => { if(!CACHE_TOK.has(t)) CACHE_TOK.set(t, tokens(t)); return CACHE_TOK.get(t); };

export const filtrarEj = (lista, texto) => {
  const q = tokens(texto);
  if(!q.length) return lista;
  return lista.filter(e=>{
    const t = tokCache(`${e.nombre} ${e.alias||''} ${MUSCULOS[e.m]||''} ${EQUIPOS[e.eq]||''}`);
    return q.every(w=>t.some(x=>x.startsWith(w)));
  });
};

/* Mejor coincidencia de un nombre escrito a mano; null si no hay una clara. */
export const reconocerEj = (texto, propios=[]) => {
  const q = tokens(texto);
  if(!q.length) return null;
  let mejor=null, punt=0;
  for(const e of [...propios, ...EJERCICIOS]){
    for(const n of [e.nombre, ...(e.alias?e.alias.split(','):[])]){
      const t = tokCache(n);
      if(!t.length) continue;
      const comunes = q.filter(w=>t.includes(w)).length;
      const p = (2*comunes)/(q.length+t.length);
      if(p>punt){ punt=p; mejor=e; }
    }
  }
  return punt>=0.75 ? mejor : null;
};

/* Lee una rutina pegada como texto, una línea por ejercicio:
   "Press banca 4x10 60kg", "Plancha 3x30s", "Remo 4 series de 8-12" */
export const leerRutina = (texto, propios=[]) => {
  const out=[], ignoradas=[]; let titulo='';
  for(const cruda of String(texto||'').slice(0,6000).split(/\r?\n/)){
    let l = cruda.replace(/^\s*(?:[-*•·–]+|\d{1,2}\s*[.)\-:])\s*/,'').trim();
    if(!l) continue;
    const orig = l;
    let series=null, lo=null, hi=null, seg=false, kg=null, m;
    if((m=l.match(/(\d{1,2})\s*(?:x|×|\*|por|series?\s*(?:de|x|×|por)?)\s*(\d{1,3})(?:\s*(?:-|–|a)\s*(\d{1,3}))?\s*(s|seg|segs|segundos|min|minutos?)?(?![a-záéíóúñ0-9])\.?/i))){
      const mins = /^min/i.test(m[4]||''); seg = !!m[4];
      series=+m[1]; lo=+m[2]*(mins?60:1); hi=m[3]?+m[3]*(mins?60:1):lo;
      l=l.replace(m[0],' ');
    }
    if((m=l.match(/(?:@|con\s+)?\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:kgs?|kilos?)\b/i))){ kg=parseFloat(m[1].replace(',','.')); l=l.replace(m[0],' '); }
    l = l.replace(/\b(reps?|repeticiones|series?|sets?)\b/gi,' ').replace(/[()[\]:;,|]+/g,' ').replace(/\s[-–@x]\s*$/,' ').replace(/\s+/g,' ').replace(/^[-–\s]+|[-–\s]+$/g,'');
    if(!l || !/[a-záéíóúñ]/i.test(l)) continue;
    const ej = reconocerEj(l, propios);
    // Sin series ni ejercicio conocido: es un título ("Lunes: pecho"), no un ejercicio
    if(series==null && !ej){ if(!titulo && !out.length) titulo=orig.replace(/[:\s]+$/,'').slice(0,40); else ignoradas.push(orig.slice(0,60)); continue; }
    if(lo!=null && hi<lo) [lo,hi]=[hi,lo];
    const t = ej ? ej.t : (seg?'seg':'kg');
    out.push({ej, texto:l.slice(0,40), t, series:Math.min(12,Math.max(1,series||3)), lo:lo||(t==='seg'?30:10), hi:hi||(t==='seg'?30:12), desc:90, ...(kg?{kg}:{})});
    if(out.length>=30) break;
  }
  return {titulo, items:out, ignoradas};
};

/* Historial: [{date, w}] con w = entrada de ejercicio que trae `sets`.
   sets: [{e, n, t, m, s:[[kg, reps|segundos], ...]}] */
export const ordenarHist = (dias) => dias
  .flatMap(({date, exs})=>(Array.isArray(exs)?exs:[]).filter(x=>Array.isArray(x?.sets)&&x.sets.length).map(w=>({date,w})))
  .sort((a,b)=>b.date.localeCompare(a.date)||(b.w.uid||0)-(a.w.uid||0));

export const ultimaVez = (hist, id) => {
  for(const {date,w} of hist){ const x=w.sets.find(s=>s.e===id); if(x?.s?.length) return {date, s:x.s}; }
  return null;
};

/* Valor con que se compara un ejercicio según su tipo */
export const mejorSerie = (t, s) => {
  if(t==='kg'){
    let kg=0, rm=0, serie=null;
    // Con más de 12 repeticiones se calcula como si fueran 12: queda corto, pero no inventa marcas
    for(const [k,r] of s){ if(r>0 && k>kg){ kg=k; serie=[k,r]; } const x=unRM(k,Math.min(r,12)); if(x&&x>rm) rm=x; }
    return {v:rm, kg, rm, serie};
  }
  const v=Math.max(0,...s.map(x=>x[1]||0));
  return {v, kg:0, rm:0, serie:s.find(x=>x[1]===v)||null};
};

/* Marcas por ejercicio: {id: {n,t,kg,rm,v,date,veces}} */
export const marcas = (hist) => {
  const out={};
  for(const {date,w} of [...hist].reverse()) for(const x of w.sets){
    const b=mejorSerie(x.t,x.s); const a=out[x.e];
    if(!a){ out[x.e]={n:x.n,t:x.t,...b,date,veces:1}; continue; }
    a.veces++; a.n=x.n;
    if(b.v>a.v){ a.v=b.v; a.date=date; }
    if(b.rm>a.rm) a.rm=b.rm;
    if(b.kg>a.kg){ a.kg=b.kg; a.serie=b.serie; }
    else if(x.t!=='kg' && b.v===a.v) a.serie=b.serie;
  }
  return out;
};

/* Qué marcas supera una sesión. Solo cuenta si ya había registro anterior. */
export const nuevasMarcas = (sets, hist) => {
  const prev = marcas(hist);
  return sets.filter(x=>{ const a=prev[x.e]; return a && a.v>0 && mejorSerie(x.t,x.s).v > a.v+0.001; }).map(x=>x.n);
};

export const progresoEj = (hist, id) => [...hist].reverse().flatMap(({date,w})=>{
  const x=w.sets.find(s=>s.e===id); if(!x) return [];
  const b=mejorSerie(x.t,x.s); return b.v>0?[{date, v:Math.round(b.v*10)/10}]:[];
});

export const volumen = (sets=[]) => sets.reduce((s,x)=>s+(x.t==='seg'?0:x.s.reduce((a,[k,r])=>a+(k||0)*(r||0),0)),0);
export const numSeries = (sets=[]) => sets.reduce((s,x)=>s+x.s.length,0);

/* Series por músculo: el principal suma 1, los que ayudan 0,5 */
export const seriesPorMusculo = (sesiones, propios=[]) => {
  const out={};
  for(const {w} of sesiones) for(const x of w.sets){
    const e=buscarEj(x.e,propios); const n=x.s.length;
    const m=e?.m||x.m||'otro';
    out[m]=(out[m]||0)+n;
    for(const s of e?.sec||[]) out[s]=(out[s]||0)+n*0.5;
  }
  return out;
};

/* ¿Toca subir? Todas las series de la última vez llegaron al tope del rango.
   Devuelve el peso sugerido (entre 2 y 10% más) o null. */
export const sugerirSubida = (t, ult, item) => {
  if(t!=='kg' || !ult?.s?.length || !item?.hi || ult.s.length<(item.series||1)) return null;
  const kg=Math.max(...ult.s.map(x=>x[0]||0));
  if(kg<10 || !ult.s.every(([k,r])=>k===kg && r>=item.hi)) return null;
  return kg + (kg<25?1:kg<100?2.5:5);
};

/* Series que aparecen al partir un ejercicio: copia la última vez o usa el objetivo */
export const seriesIniciales = (t, item, ult) => {
  const n=Math.max(1,item.series||3);
  return Array.from({length:n},(_,i)=>{
    const u=ult?.s?.[Math.min(i,ult.s.length-1)];
    if(u) return {kg:u[0]||'', r:u[1]||'', ok:false};
    return {kg:t==='kg'&&item.kg?item.kg:'', r:item.lo||'', ok:false};
  });
};

export const textoSerie = (t,[k,r]) => t==='seg' ? `${k?`${fmt(k,2)} kg · `:''}${r} s` : k>0 ? `${fmt(k,2)} kg × ${r}` : `${r} reps`;
export const textoObjetivo = (it,t) => `${it.series} × ${it.lo===it.hi?it.lo:`${it.lo}–${it.hi}`}${t==='seg'?' s':''}`;
