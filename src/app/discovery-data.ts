export type Region = 'tunisie' | 'international';

export interface GuideIdea {
  id: string;
  region: Region;
  fr: string;
  ar: string;
  desc: string;
  descAr: string;
  themes: string[];
  trip?: string;
}

export const themes = [
  {id:'famille', icon:'users', fr:'Vacances en famille', ar:'عطلة عائلية'},
  {id:'noces', icon:'heart', fr:'Voyages de noces', ar:'شهر العسل'},
  {id:'aventure', icon:'sun', fr:'Aventures', ar:'مغامرات'},
  {id:'circuits', icon:'compass', fr:'Circuits organisés', ar:'جولات منظّمة'},
  {id:'escapades', icon:'globe', fr:'Escapades', ar:'رحلات قصيرة'}
];

export const guides: GuideIdea[] = [
  {id:'tozeur',region:'tunisie',fr:'Tozeur et ses oasis',ar:'توزر وواحاتها',desc:'Sous les palmiers de Tozeur, suivez les petits canaux d’irrigation. Dans le quartier d’Ouled El Hadef, levez les yeux vers les motifs en relief des façades en briques.',descAr:'اتبع قنوات الري الصغيرة تحت نخيل توزر. وفي حيّ أولاد الهادف تأمّل الزخارف البارزة على الواجهات المبنية بالآجر.',themes:['famille','circuits','escapades'],trip:'tozeur-sahara'},
  {id:'douz',region:'tunisie',fr:'Douz et le Sahara',ar:'دوز والصحراء',desc:'Depuis Douz, partez à pied ou à dos de dromadaire avec un guide. Pour une nuit au campement, précisez le confort souhaité et le rythme de marche.',descAr:'انطلق من دوز سيراً أو على ظهر جمل برفقة دليل. وللمبيت في مخيّم صحراوي، حدّد مستوى الراحة ووتيرة المشي التي تناسبك.',themes:['aventure','noces','circuits']},
  {id:'chott',region:'tunisie',fr:'Chott el-Jérid',ar:'شط الجريد',desc:'Entre Tozeur et Kébili, la route traverse une étendue de sel. Prévoyez une halte photo aux premières lueurs du jour avec votre guide.',descAr:'بين توزر وقبلي، يقطع الطريق مساحات واسعة من الملح. اتفق مع دليلك على وقفة للتصوير عند أوّل ضوء للصباح.',themes:['aventure','escapades','circuits']},
  {id:'chebika',region:'tunisie',fr:'Chebika, Tamerza et Midès',ar:'الشبيكة وتمغزة وميداس',desc:'Trois oasis de montagne pour une excursion depuis Tozeur. Alternez balade à pied, source de Chebika et points de vue sur les canyons de Midès.',descAr:'ثلاث واحات جبلية في رحلة انطلاقاً من توزر. اجمع بين المشي وزيارة عين الشبيكة ومشاهدة أخاديد ميداس.',themes:['aventure','circuits','escapades']},
  {id:'djerba',region:'tunisie',fr:'Djerba',ar:'جربة',desc:'Associez les plages de l’île aux ateliers de poterie de Guellala et aux étals de Houmt Souk.',descAr:'اجمع بين شواطئ الجزيرة وورش الفخّار في قلالة وجولة بين أسواق حومة السوق.',themes:['famille','noces']},
  {id:'sousse',region:'tunisie',fr:'Sousse et Hammamet',ar:'سوسة والحمامات',desc:'Parcourez la médina de Sousse et son ribat, puis prolongez le séjour au bord de la mer à Hammamet.',descAr:'اكتشف مدينة سوسة العتيقة ورباطها، ثم واصل رحلتك على شاطئ البحر في الحمامات.',themes:['famille','escapades','circuits']},
  {id:'tunis',region:'tunisie',fr:'Tunis, Carthage et Sidi Bou Saïd',ar:'تونس وقرطاج وسيدي بوسعيد',desc:'Une escapade culturelle entre souks de la médina, vestiges de Carthage et ruelles blanches et bleues de Sidi Bou Saïd.',descAr:'رحلة ثقافية بين أسواق المدينة العتيقة وآثار قرطاج وأزقّة سيدي بوسعيد البيضاء والزرقاء.',themes:['escapades','circuits','noces'],trip:'sidi-bou-said'},
  {id:'europe',region:'international',fr:'Europe et Balkans',ar:'أوروبا والبلقان',desc:'Imaginez un circuit entre la Macédoine du Nord, l’Albanie et le Monténégro. L’agence peut étudier les étapes selon votre point de départ.',descAr:'تخيّل جولة بين مقدونيا الشمالية وألبانيا والجبل الأسود. ناقش مع الوكالة المحطات التي تناسب مدينة انطلاقك.',themes:['circuits','aventure']},
  {id:'istanbul',region:'international',fr:'Istanbul et le Bosphore',ar:'إسطنبول والبوسفور',desc:'Passez d’une rive à l’autre en ferry et consacrez une matinée aux marchés de la vieille ville.',descAr:'اعبر بين ضفّتي المدينة بالعبّارة وخصّص صباحاً لزيارة أسواق البلدة القديمة.',themes:['famille','escapades','circuits'],trip:'istanbul'},
  {id:'cappadoce',region:'international',fr:'Les vallées de Cappadoce',ar:'وديان كابادوكيا',desc:'En Turquie, explorez les villages et les vallées à pied, puis choisissez un belvédère pour le lever du soleil.',descAr:'استكشف قرى تركيا ووديانها سيراً، ثم اختر مكاناً مرتفعاً لمشاهدة شروق الشمس.',themes:['noces','aventure','circuits'],trip:'cappadoce'},
  {id:'asie',region:'international',fr:'Asie',ar:'آسيا',desc:'Composez une étape à Bangkok ou à Kuala Lumpur entre marchés, architecture et cuisine de rue.',descAr:'خطّط لجولة في بانكوك أو كوالالمبور بين الأسواق والعمارة وأطباق الشارع.',themes:['aventure','noces','circuits']},
  {id:'pays-arabes',region:'international',fr:'Pays arabes',ar:'البلدان العربية',desc:'Des médinas du Maroc aux sites historiques de Jordanie, choisissez une ville ou un circuit guidé en petit groupe.',descAr:'من المدن المغربية العتيقة إلى مواقع الأردن التاريخية، اختر مدينة أو جولة مع دليل ضمن مجموعة صغيرة.',themes:['famille','circuits','escapades']},
  {id:'balneaire',region:'international',fr:'Séjours balnéaires',ar:'إقامات شاطئية',desc:'Une pause à deux ou en famille sur la côte turque ou la mer Rouge. Précisez la formule de repas et la proximité de la plage souhaitées.',descAr:'استراحة للزوجين أو للعائلة على الساحل التركي أو البحر الأحمر. حدّد نظام الوجبات والمسافة التي تفضّلها عن الشاطئ.',themes:['famille','noces','escapades']}
];

export const promotions = [
  {icon:'sun',fr:'Offre du moment',ar:'عرض الفترة',title:'Oasis et dunes de Tozeur',titleAr:'واحات توزر وكثبانها',desc:'Deux jours autour de Tozeur, entre palmeraie et découverte du désert.',descAr:'يومان حول توزر بين واحة النخيل واكتشاف الصحراء.',price:'390 TND / personne',priceAr:'390 د.ت للفرد'},
  {icon:'hotel',fr:'Forfait tout inclus',ar:'إقامة شاملة',title:'En famille à Hammamet',titleAr:'عطلة عائلية في الحمامات',desc:'Trois nuits en hôtel avec repas. Les prestations comprises sont à préciser sur le devis.',descAr:'ثلاث ليالٍ في فندق مع وجبات. تُحدّد الخدمات المشمولة في عرض السعر.',price:'690 TND / personne',priceAr:'690 د.ت للفرد'},
  {icon:'clock',fr:'Dernière minute',ar:'اللحظة الأخيرة',title:'Quelques jours à Istanbul',titleAr:'أيام في إسطنبول',desc:'Quatre jours pour parcourir les marchés et les rives du Bosphore. Départ et places à confirmer.',descAr:'أربعة أيام بين الأسواق وضفاف البوسفور. موعد الانطلاق والمقاعد يُؤكّدان مع الوكالة.',price:'1 290 TND / personne',priceAr:'1,290 د.ت للفرد'}
];

export const popularPrices:Record<string,{fr:string;ar:string}> = {
  'omra': {fr:'À partir de 2 490 TND / pers.',ar:'ابتداءً من 2,490 د.ت للفرد'},
  'tozeur-sahara': {fr:'À partir de 590 TND / pers.',ar:'ابتداءً من 590 د.ت للفرد'},
  'istanbul': {fr:'À partir de 1 490 TND / pers.',ar:'ابتداءً من 1,490 د.ت للفرد'},
  'sidi-bou-said': {fr:'À partir de 320 TND / pers.',ar:'ابتداءً من 320 د.ت للفرد'},
  'cappadoce': {fr:'À partir de 1 790 TND / pers.',ar:'ابتداءً من 1,790 د.ت للفرد'}
};

export const journal = [
  {id:'festival',kind:'Festival',kindAr:'مهرجان',fr:'Festival international des oasis',ar:'المهرجان الدولي للواحات',when:'22–26 décembre 2026 · Tozeur',whenAr:'22–26 ديسمبر 2026 · توزر',desc:'La 47ᵉ édition met la culture oasienne à l’honneur. Demandez à l’agence le programme détaillé avant d’organiser votre visite.',descAr:'تحتفي الدورة السابعة والأربعون بثقافة الواحات. اطلب البرنامج المفصّل من الوكالة قبل ترتيب زيارتك.',source:'https://www.webmanagercenter.com/2026/11/28/578025/festival-des-oasis-de-tozeur-cinq-jours-de-festivites-du-22-au-26-decembre/'},
  {id:'douz-festival',kind:'Traditions',kindAr:'تقاليد',fr:'Festival international du Sahara',ar:'المهرجان الدولي للصحراء',when:'Décembre 2026 · Douz · dates à confirmer',whenAr:'ديسمبر 2026 · دوز · تُؤكَّد الأيام لاحقاً',desc:'Un rendez-vous autour de la culture nomade, de la poésie populaire et des traditions équestres. Vérifiez le calendrier final avant le départ.',descAr:'موعد مع الثقافة البدوية والشعر الشعبي وتقاليد الفروسية. تحقّق من الروزنامة النهائية قبل السفر.',source:'https://news.gnet.tn/douz-les-preparatifs-de-la-58eme-edition-du-festival-international-du-sahara-demarrent/'},
  {id:'itineraire',kind:'Idée de circuit',kindAr:'فكرة لمسار',fr:'De la palmeraie aux oasis de montagne',ar:'من بساتين النخيل إلى الواحات الجبلية',when:'Tozeur · Chebika · Midès',whenAr:'توزر · الشبيكة · ميداس',desc:'Notre parcours à composer relie les briques du vieux Tozeur, la source de Chebika et les falaises de Midès.',descAr:'مسار يمكن تخصيصه يجمع آجر توزر القديمة ومنبع الشبيكة ومنحدرات ميداس.',source:''}
];

export const localStories = [
  {icon:'pin',fr:'Les façades du Djérid',ar:'واجهات الجريد',desc:'À Ouled El Hadef, les briques couleur sable dessinent losanges et motifs géométriques. Une visite guidée donne le temps de repérer ces détails.',descAr:'في أولاد الهادف، يرسم الآجر بلون الرمل أشكالاً هندسية بارزة. خذ وقتك مع دليل لاكتشاف التفاصيل.'},
  {icon:'sun',fr:'À la table de Tozeur',ar:'على مائدة توزر',desc:'Goûtez la deglet nour de la palmeraie. Pour le déjeuner, demandez la chakhchoukha du Djérid, à l’agneau et à la galette de semoule, ou le barkoukech à gros grains.',descAr:'تذوّق دقلة النور من الواحة. وللغداء جرّب شخشوخة الجريد بلحم الضأن وخبز السميد، أو البركوكش بحبّاته الكبيرة.'},
  {icon:'moon',fr:'Une nuit dans le Sahara',ar:'ليلة في الصحراء',desc:'Partez de Douz avec un guide, à pied ou à dos de dromadaire. À la réservation, choisissez la durée de la balade et le type de campement.',descAr:'انطلق من دوز مع دليل، سيراً أو على ظهر جمل. عند الحجز اختر مدة الجولة ونوع المخيّم.'}
];

export const whyUs = [
  {icon:'chat',fr:'Un conseiller à Tozeur',ar:'مستشار في توزر',desc:'Expliquez votre projet en français ou en arabe à l’équipe que vous retrouverez à l’agence.',descAr:'ناقش مشروع رحلتك بالعربية أو الفرنسية مع الفريق الذي يستقبلك في الوكالة.'},
  {icon:'compass',fr:'Un itinéraire à votre rythme',ar:'مسار يناسب إيقاعك',desc:'Vos dates, votre budget et vos envies guident le choix des étapes, du transport et de l’hébergement.',descAr:'مواعيدك وميزانيتك ورغباتك تحدّد المحطات ووسائل النقل والإقامة.'},
  {icon:'phone',fr:'Un contact pendant le séjour',ar:'تواصل أثناء الإقامة',desc:'Avant le départ, convenez avec votre conseiller des coordonnées et des modalités d’assistance pendant votre voyage.',descAr:'قبل الانطلاق، اتفق مع مستشارك على وسائل الاتصال وترتيبات المساعدة أثناء الرحلة.'}
];

export const landscapes = [
  {file:'tozeur.webp',fr:'À l’ombre des palmiers de Tozeur',ar:'تحت ظلال نخيل توزر'},
  {file:'douz.webp',fr:'Sur la piste des dromadaires à Douz',ar:'على درب الجِمال في دوز'},
  {file:'chebika.webp',fr:'La vallée de l’oasis de Chebika',ar:'وادي واحة الشبيكة'},
  {file:'chott.webp',fr:'Les lumières du Chott el-Jérid',ar:'أنوار شط الجريد'},
  {file:'medina.webp',fr:'Les briques ouvragées de la médina de Tozeur',ar:'الآجر المزخرف في مدينة توزر العتيقة'}
];
