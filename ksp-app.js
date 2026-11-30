const $=id=>document.getElementById(id);
let lang="ru";try{lang=localStorage.getItem("m-academy-lang")==="kk"?"kk":"ru"}catch{}
const sourceFields=["school","teacher","section","date","grade","present","absent","topic","learning","objectives","homework","adaptation","teacherAnswerKey"];
const AUTO_DRAFT_KEY="m-academy-ksp-autodraft-v1";let autoSaveTimer=null,autoSaveEnabled=false;
const phaseDefaultsRu=["Организационный момент","Актуализация знаний","Изучение нового материала","Индивидуальная работа","Парная работа","Групповая работа","Рефлексия"];
const phaseDefaultsKk=["Ұйымдастыру кезеңі","Өткенді қайталау","Жаңа материалды меңгеру","Жеке жұмыс","Жұптық жұмыс","Топтық жұмыс","Рефлексия"];
let phases=[];
const strings={ru:{pageTitle:"Краткосрочный (поурочный) план",intro:"Редактор КСП по типовой форме для среднего образования, утверждённой приказом МОН РК № 130. Проверьте обязательные поля и выгрузите документ в Word.",warning:"Данные сохраняются только в этом браузере. Не вводите списки и персональные данные учеников. Цели обучения сверяйте с типовой программой и КТП.",basicTitle:"Сведения об уроке",schoolL:"Организация образования",teacherL:"Фамилия, имя, отчество педагога",sectionL:"Раздел",dateL:"Дата",gradeL:"Класс",presentL:"Присутствующих",absentL:"Отсутствующих",topicL:"Тема урока",learningL:"Цели обучения в соответствии с учебной программой",objectivesL:"Цели урока",courseTitle:"Ход урока",courseHelp:"Обязательные графы формы № 130: этап/время, действия педагога, действия ученика, оценивание, ресурсы.",extraTitle:"Дополнительные элементы (по желанию)",extraHelp:"Эти поля дополняют, но не заменяют обязательные графы.",homeworkL:"Домашнее задание",adaptationL:"Дифференциация / адаптация",teacherAnswerKeyLabel:"Ключи и решения (не включаются в КСП)",previewBtn:"Предпросмотр КСП",saveBtn:"Сохранить в браузере",wordBtn:"↓ Word (.docx)",printBtn:"Печать / PDF",previewTitle:"Предпросмотр документа",addPhase:"+ Добавить этап",subjectFill:"Наполнить КСП по теме",source:"Основание: приказ МОН РК № 130, форма КСП для среднего образования. Экспорт в настоящем формате .docx, с альбомной ориентацией страницы A4.",teacher:"Действия педагога",student:"Действия ученика",evaluation:"Оценивание",resources:"Ресурсы",stage:"Этап урока / Время",remove:"Удалить",minutes:"мин",saveOk:"КСП сохранён в этом браузере.",saveErr:"Не удалось сохранить. Используйте экспорт Word.",required:"Перед использованием проверьте обязательные поля: ",print:"Предпросмотр создан. Можно экспортировать Word.",noTopic:"Тема урока",noGoals:"Цели обучения",noObjectives:"Цели урока",docTitle:"Краткосрочный (поурочный) план",counts:"Количество присутствующих",absents:"Количество отсутствующих",na:"Не заполнено",studio:"Lesson Studio",catalog:"Каталог 5–11",school:"Школа-лицей имени М. Ауэзова, Мерке",section:"Раздел",optional:"Дополнительно",confirm:"Удалить этап?"},kk:{pageTitle:"Қысқа мерзімді сабақ жоспары",intro:"ҚР БҒМ № 130 бұйрығындағы орта білім беру ұйымдарына арналған үлгі нысан бойынша ҚМЖ редакторы. Міндетті өрістерді тексеріп, Word құжатын жүктеңіз.",warning:"Деректер тек осы браузерде сақталады. Оқушылардың тізімі мен жеке деректерін енгізбеңіз. Оқу мақсаттарын үлгілік бағдарламамен және КТЖ-мен салыстырыңыз.",basicTitle:"Сабақ туралы мәлімет",schoolL:"Білім беру ұйымы",teacherL:"Педагогтің тегі, аты, әкесінің аты",sectionL:"Бөлім",dateL:"Күні",gradeL:"Сынып",presentL:"Қатысқандар саны",absentL:"Қатыспағандар саны",topicL:"Сабақтың тақырыбы",learningL:"Оқу бағдарламасына сәйкес оқу мақсаттары",objectivesL:"Сабақтың мақсаттары",courseTitle:"Сабақ барысы",courseHelp:"№ 130 нысанындағы міндетті бағандар: кезеңі/уақыты, педагогтің әрекеті, оқушының әрекеті, бағалау, ресурстар.",extraTitle:"Қосымша элементтер (міндетті емес)",extraHelp:"Бұл өрістер міндетті бағандарды алмастырмайды.",homeworkL:"Үй тапсырмасы",adaptationL:"Саралау / бейімдеу",teacherAnswerKeyLabel:"Жауаптар мен шешімдер (ҚМЖ-ға кірмейді)",previewBtn:"ҚМЖ-ны қарау",saveBtn:"Браузерде сақтау",wordBtn:"↓ Word (.docx)",printBtn:"Басып шығару / PDF",previewTitle:"Құжатты алдын ала қарау",addPhase:"+ Кезең қосу",subjectFill:"Тақырып бойынша ҚМЖ толтыру",source:"Негіз: ҚР БҒМ № 130 бұйрығы, орта білім беру ұйымдарына арналған ҚМЖ нысаны. Экспорт шынайы .docx форматында, A4 альбомдық бағытта.",teacher:"Педагогтің әрекеті",student:"Оқушының әрекеті",evaluation:"Бағалау",resources:"Ресурстар",stage:"Сабақ кезеңі / Уақыты",remove:"Жою",minutes:"мин",saveOk:"ҚМЖ осы браузерде сақталды.",saveErr:"Сақтау мүмкін емес. Word құжатын жүктеңіз.",required:"Қолданар алдында міндетті өрістерді тексеріңіз: ",print:"Алдын ала қарау жасалды. Word-қа жүктеуге болады.",noTopic:"Сабақ тақырыбы",noGoals:"Оқу мақсаттары",noObjectives:"Сабақ мақсаттары",docTitle:"Қысқа мерзімді (сабақ) жоспар",counts:"Қатысқандар саны",absents:"Қатыспағандар саны",na:"Толтырылмаған",studio:"Lesson Studio",catalog:"5–11 каталогы",school:"М. Әуезов атындағы мектеп-лицей, Меркі",section:"Бөлім",optional:"Қосымша",confirm:"Кезеңді жою керек пе?"}};
const t=k=>strings[lang][k]||k;const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function exactKtpLesson(params){
 const key=params.get("plan"),idx=params.get("row");
 if(!key||!/^\d{1,3}$/.test(idx||""))return null;
 const index=Number(idx);
 try{
  const all=JSON.parse(localStorage.getItem("m-academy-ktp-v1")||"{}");
  const p=all?.[key],r=p?.rows?.[index];
  if(!p||!Array.isArray(p.rows)||!r||typeof r.topic!=="string")return null;
  if(params.has("topic")&&params.get("topic")!==r.topic)return null;
  const stored=JSON.parse(localStorage.getItem("m-academy-ktp-journal-v1")||"{}");
  const item=stored?.[key]?.items?.[String(index)]||{};
  const date=String(item.date||r.date||"").trim();
  const match=date.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](20\d{2})$/);
  const iso=match?match[3]+"-"+match[2].padStart(2,"0")+"-"+match[1].padStart(2,"0"):date;
  const isDate=/^20\d{2}-\d{2}-\d{2}$/.test(iso)&&!Number.isNaN(Date.parse(iso))&&new Date(iso+"T00:00:00Z").toISOString().slice(0,10)===iso;
  return {grade:String(p.grade||""),subject:String(p.subject||""),year:String(p.year||""),row:{num:r.num||index+1,topic:r.topic,goals:String(r.goals||""),section:String(item.section||r.section||"")},index,planKey:key,rowIndex:index,ktpDate:isDate?iso:""};
 }catch{return null}
}
function getLesson(){
 const params=new URLSearchParams(location.search);
 const exact=exactKtpLesson(params);if(exact)return exact;
 let lesson=null;
 try{lesson=JSON.parse(sessionStorage.getItem("m-academy-ksp-lesson")||"null")||JSON.parse(sessionStorage.getItem("m-academy-current-lesson")||"null")}catch{}
 if(params.has("topic")){
  const topic=params.get("topic")||"",grade=params.get("grade")||"",subject=params.get("subject")||"";
  if(!lesson||lesson.row?.topic!==topic||String(lesson.grade)!==grade){
   lesson={grade,row:{num:"Каталог",topic,goals:""},subject,year:"2026–2027",index:0};
  }
 }
 return lesson;
}
function draftKey(lesson){
 if(!lesson||!lesson.row)return"";
 const row=lesson.row;
 return[lesson.grade,lesson.subject,lesson.year,row.num==="Каталог"?"catalog::"+row.topic:(row.num||lesson.index+1)].join("::");
}
function loadDraft(lesson){
 try{
  const all=JSON.parse(localStorage.getItem("m-academy-lesson-drafts-v1")||"{}");
  return all[draftKey(lesson)]||null;
 }catch{return null}
}
function createPhase(i,content=""){
 return{title:(lang==="ru"?phaseDefaultsRu:phaseDefaultsKk)[i]||"",minutes:[3,5,12,10,6,6,3][i]||5,teacher:content,student:"",evaluation:"",resources:""};
}
function stageGuidance(i){
 const ru=[
  ["Организует начало урока, проверяет готовность класса, озвучивает тему и ожидаемые результаты. Кратко объясняет критерии успеха.","Приветствуют педагога, готовят тетради, формулируют собственные ожидания от урока.","Наблюдение за готовностью; устные ответы и обратная связь.","Интерактивная доска, презентация с темой и целями."],
  ["Задаёт 2–3 диагностических вопроса по опорным понятиям и разбирает типичные ошибки.","Отвечают на вопросы, объясняют ход рассуждений, исправляют ошибки.","Устное формативное оценивание: точность терминов, аргументация ответа.","Карточки с вопросами, доска."],
  ["Объясняет новое содержание, демонстрирует разобранный пример и предлагает проверить результат альтернативным способом.","Записывают основные определения и формулы, задают вопросы, объясняют ключевые шаги примера.","Вопросы на понимание; проверка правильности промежуточных действий.","Учебник, математическая доска, презентация."],
  ["Выдаёт задания разного уровня сложности. Консультирует точечно, предлагает учащимся самостоятельно проверить результат.","Выполняют задания в тетрадях, записывают обоснование и сверяют результаты с критериями.","Дескрипторы: выбран верный метод; вычисления корректны; ответ обоснован.","Рабочий лист, тетрадь, карточки заданий."],
  ["Организует работу в парах, предлагает сравнить способы решения и обосновать расхождения.","В парах объясняют решения друг другу, задают уточняющие вопросы, проводят взаимопроверку.","Взаимооценивание: корректность решения, полнота объяснения, исправление ошибок.","Парные карточки, лист взаимопроверки."],
  ["Распределяет роли в группах, задаёт исследовательский вопрос, организует представление результатов.","Обсуждают гипотезы, решают задачу совместно, представляют общий вывод и защищают его.","Критерии: вклад участников, математическая правильность, аргументация вывода.","Математическая доска, групповые карточки, маркеры."],
  ["Проводит короткую рефлексию, предлагает самооценку по целям урока и даёт обратную связь.","Соотносят результат с целью, называют освоенные действия и затруднения, записывают вопрос на следующий урок.","Самооценивание по критериям достижения цели; устная обратная связь.","Карточка рефлексии или стикеры."]
 ];
 const kk=[
  ["Сабақты ұйымдастырады, сыныптың дайындығын тексереді, тақырыпты және күтілетін нәтижелерді түсіндіреді.","Оқушылар сабаққа дайындалып, мақсатпен танысады, өз күтілімдерін айтады.","Дайындықты бақылау, ауызша кері байланыс.","Интерактивті тақта, презентация."],
  ["Тірек білімді анықтайтын 2–3 сұрақ қойып, жиі кездесетін қателерді талдайды.","Сұрақтарға жауап беріп, ойлау жолын түсіндіреді, қатесін түзетеді.","Формативті бағалау: терминдерді дұрыс қолдану, дәлелдеу.","Карточкалар, тақта."],
  ["Жаңа материалды түсіндіріп, шығарылған мысалды көрсетеді және тексерудің өзге тәсілін ұсынады.","Анықтамалар мен формулаларды жазып, сұрақ қояды, шешу кезеңдерін түсіндіреді.","Түсіну сұрақтары, аралық есептеулердің дұрыстығы.","Оқулық, математикалық тақта, презентация."],
  ["Әртүрлі деңгейдегі тапсырмалар береді, қажет кезде қолдау көрсетеді.","Жеке жұмыс істейді, шешімін негіздеп жазады, нәтижесін тексереді.","Дескрипторлар: әдісті таңдау, дұрыс есептеу, дәлелді жауап.","Жұмыс парағы, дәптер, тапсырмалар карточкасы."],
  ["Жұптық жұмысты ұйымдастырып, шешу тәсілдерін салыстыруды тапсырады.","Шешімдерін өзара түсіндіріп, сұрақ қояды, бірін-бірі тексереді.","Өзара бағалау: шешім дұрыстығы және түсіндіру толықтығы.","Жұптық карточкалар, тексеру парағы."],
  ["Топтарға рөлдерді бөліп, зерттеу сұрағын ұсынып, нәтижені қорғатады.","Болжамдарды талқылап, бірлесіп шешім қабылдайды, қорытындыны қорғайды.","Критерийлер: қатысу, математикалық дәлдік, қорытындыны негіздеу.","Математикалық тақта, топтық карточкалар."],
  ["Қысқаша рефлексия жүргізіп, оқу мақсаттары бойынша өзін-өзі бағалауды ұйымдастырады.","Оқу нәтижесін бағалап, жетістігі мен қиындығын айтады, келесі сабаққа сұрақ жазады.","Өзін-өзі бағалау, ауызша кері байланыс.","Рефлексия парағы немесе стикерлер."]
 ];
 const data=(lang==="ru"?ru:kk)[i];return data?{teacher:data[0],student:data[1],evaluation:data[2],resources:data[3]}:null;
}
function fillGuidance(){
 phases.forEach((p,i)=>{
  const guide=stageGuidance(i);
  if(!guide)return;
  for(const key of ["teacher","student","evaluation","resources"])if(!String(p[key]||"").trim())p[key]=guide[key];
 });
}

function subjectReadyTemplate(){
 const name=$("topic").value.toLocaleLowerCase().trim();
 if(name!=="арифметическая прогрессия"&&name!=="арифметикалық прогрессия")return null;
 if(lang==="kk")return{
 section:"Тізбектер",objectives:"Арифметикалық прогрессияның айырмасын анықтау; n-ші мүшесін aₙ = a₁ + (n − 1)d формуласы бойынша табу; есептерді шығару.",
 phases:[
 ["Сабақтың мақсатын таныстырады, жетістік критерийлерін талқылайды: айырманы табу, n-ші мүшені есептеу, шешімді негіздеу.","Мақсатпен танысып, бағалау критерийлерін жазады.","Жұмысқа дайындығы және мақсатты түсінуі.","Слайд, тақта."],
 ["Тізбектерді жалғастыруды ұсынады: 2, 5, 8, ... және 10, 7, 4, ... . Айырмаларын сұрайды. Жауаптар: 11, 14; 1, −2; d = 3 және d = −3.","Тізбектерді жалғастырып, көршілес мүшелердің айырмасын салыстырады.","Екі тізбек дұрыс жалғасқан; айырма дұрыс анықталған.","Карточкалар, тақта."],
 ["Анықтама мен формуланы түсіндіреді: aₙ = a₁ + (n − 1)d. Мысал: a₁ = 3, d = 4, a₁₀ = 3 + 9·4 = 39. Теріс d туралы сұрайды.","Анықтаманы, формуланы жазып, мысалды талдайды; d таңбасының мағынасын түсіндіреді.","a₁, d, n айнымалыларын дұрыс атайды; a₁₀ = 39 нәтижесін негіздейді.","Презентация, математикалық тақта."],
 ["Деңгейлік тапсырмалар береді: A) 5, 8, 11, ... келесі үш мүшесі; B) a₁ = 7, d = −2, a₁₀; C) a₃ = 9, a₈ = 24 болса, d және a₁. Мұғалім жауабы: A) 14, 17, 20; B) −11; C) d = 3, a₁ = 3.","Жеке есептеп, формуланы қолданады және шешімін тексереді.","Дескрипторлар: айырманы табады; n-ші мүшенің формуласын қолданады; дұрыс жауап шығарады.","Жұмыс парағы, дәптер."],
 ["Жұптарға a₁ = 4, d = 3 үшін a₆ және a₁₀ табуды тапсырады. Жауаптары: 19 және 31.","Жұпта шешіп, бір-біріне түсіндіріп, өзара тексереді.","Өзара бағалау: формула және екі жауап дұрыс.","Жұптық карточка."],
 ["Екі топқа 2, 5, 8, 11, ... және 20, 17, 14, 11, ... тізбектерін зерттеуді тапсырады. Қай нөмірде тең? Жауап: n = 4.","Топпен болжам жасап, 2 + 3(n − 1) = 20 − 3(n − 1) теңдеуін шешеді, нәтижесін қорғайды.","Теңдеу дұрыс құрылған; n = 4 табылған; қорытынды негізделген.","Топтық парақ, интерактивті тақта."],
 ["Сұрақтар қояды: d < 0 болса, прогрессия қалай өзгереді? aₙ үшін не белгілі болуы керек? Қорытынды жасайды.","Өзін-өзі бағалап, жаңа білгенін және қиындықтарды атайды.","Бағалау критерийлері бойынша кері байланыс.","Рефлексия парағы."]
 ]};
 return{
 section:"Числовые последовательности",objectives:"Определять разность арифметической прогрессии; вычислять n-й член по формуле aₙ = a₁ + (n − 1)d; решать задачи на арифметическую прогрессию.",
 phases:[
 ["Объявляет тему и цели. Предлагает критерии успеха: находить разность, применять формулу n-го члена, обосновывать решение.","Знакомятся с целями, записывают критерии успеха.","Устная проверка понимания цели урока.","Слайд с темой и целями, интерактивная доска."],
 ["Предлагает продолжить 2, 5, 8, … и 10, 7, 4, … . Вопрос: как найти разность? Ответы: 11, 14; 1, −2; разности 3 и −3.","Продолжают последовательности, сравнивают соседние члены, формулируют наблюдение.","Дескрипторы: продолжает обе последовательности; правильно определяет разность.","Доска, устные карточки."],
 ["Объясняет определение арифметической прогрессии и формулу aₙ = a₁ + (n − 1)d. Разбирает пример a₁ = 3, d = 4: a₁₀ = 3 + 9·4 = 39. Обсуждает значение отрицательной разности.","Записывают определение и формулу; объясняют смысл a₁, d, n; проверяют вычисления в примере.","Дескрипторы: правильно называет параметры; применяет формулу; получает a₁₀ = 39.","Презентация, математическая доска, учебник."],
 ["Предлагает задания трёх уровней: A) 5, 8, 11, ... — три следующих члена; B) a₁ = 7, d = −2 — найти a₁₀; C) a₃ = 9, a₈ = 24 — найти d и a₁. Ответы педагогу: A) 14, 17, 20; B) −11; C) d = 3, a₁ = 3.","Решают самостоятельно, записывают вычисления, проверяют результаты по критериям.","Дескрипторы: вычисляет d; применяет формулу; правильно находит неизвестный член и начальный член.","Индивидуальный рабочий лист, тетрадь."],
 ["Даёт парную задачу: при a₁ = 4, d = 3 найти a₆ и a₁₀. Ответы: 19 и 31. Организует взаимопроверку.","Обсуждают два способа вычисления, представляют решение друг другу.","Взаимооценивание: формула записана верно, оба ответа правильные.","Парная карточка, лист проверки."],
 ["Предлагает исследование: последовательности 2, 5, 8, 11, … и 20, 17, 14, 11, … . Когда члены имеют равное значение? Подсказка: 2 + 3(n − 1) = 20 − 3(n − 1). Ответ: n = 4.","Распределяют роли, составляют уравнение, решают его, делают вывод о знаке разности d.","Критерии: построено верное уравнение; получено n = 4; вывод обоснован.","Групповой лист, интерактивная доска."],
 ["Проводит рефлексию: «Я умею находить разность…», «Если d отрицательна…», «Чтобы найти aₙ, нужно…».","Оценивают достижение целей и формулируют один вопрос, который остался.","Самооценивание по критериям урока, устная обратная связь.","Карточки рефлексии."]
 ]};
}
function fillSubjectTemplate(){
 const sample=subjectReadyTemplate()||window.MAcademyKspContent?.template($("topic").value,lang);
 const msg=$("subjectFillStatus");
 if(!sample){msg.textContent=lang==="ru"?"Для этой темы пока нет проверенного предметного шаблона. Общие графы можно редактировать вручную.":"Бұл тақырыпқа дайын тексерілген үлгі жоқ. Бағандарды қолмен толтыруға болады.";return}
 const hasExisting=phases.some((p,i)=>p.teacher&&p.teacher!==stageGuidance(i)?.teacher);
 if(hasExisting&&!confirm(lang==="ru"?"Заменить действия и задания этапов предметным шаблоном? Сначала сохраните нужные изменения.":"Кезең тапсырмаларын тақырыптық үлгімен ауыстыру керек пе?"))return;
 if(!$("section").value.trim())$("section").value=sample.section;
 if(!$("objectives").value.trim())$("objectives").value=sample.objectives;
 phases=sample.phases.map((entries,i)=>({title:phases[i]?.title||createPhase(i).title,minutes:phases[i]?.minutes??createPhase(i).minutes,teacher:entries[0],student:entries[1],evaluation:entries[2],resources:entries[3]}));
 renderEditor();renderDocument();
 msg.textContent=lang==="ru"?"Примерные задания и критерии добавлены. Проверьте соответствие теме, уровню класса и официальным целям обучения перед использованием. Сохраните КСП.":"Үлгі тапсырмалар мен критерийлер қосылды. Тақырыпқа және оқу бағдарламасына сәйкестігін тексеріңіз.";
}
$("subjectFill").addEventListener("click",fillSubjectTemplate);
let importedTasks=null;
function loadIncomingTasks(){
 try{
  const raw=sessionStorage.getItem("m-academy-task-selection");if(!raw)return;
  const data=JSON.parse(raw);if(!data||!Array.isArray(data.items)||!data.items.length)return;
  const topic=$("topic").value.trim().toLocaleLowerCase();
  if(topic&&data.topic?.trim().toLocaleLowerCase()!==topic)return;
  importedTasks=data;
  const panel=$("taskImportPanel");panel.hidden=false;
  const l=lang==="ru";
  $("taskImportTitle").textContent=l?"Задания из банка M-academy":"M-academy тапсырмалар банкінен";
  $("taskImportInfo").textContent=(data.topic||"")+" · "+data.items.length+" "+(l?"заданий, вариант":"тапсырма, нұсқа")+" "+data.variant;
  $("taskTargetLabel").textContent=l?"Добавить в этап:":"Кезеңге қосу:";
  $("importTasks").textContent=l?"Вставить задания":"Тапсырмаларды енгізу";
  $("discardTasks").textContent=l?"Не вставлять":"Енгізбеу";
  $("taskImportNote").textContent=l?"В действия педагога вставятся задания без ответов, ключи останутся в отдельном блоке для учителя.":"Педагог әрекетіне жауапсыз тапсырмалар, жеке бөлікке жауап кілттері енгізіледі.";
  const select=$("taskTarget");select.replaceChildren();
  phases.forEach((p,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=(i+1)+". "+p.title;select.append(o)});
  select.value=String(Math.min(3,phases.length-1));
 }catch{}
}
function importSelectedTasks(){
 if(!importedTasks||!phases.length)return;
 const data=importedTasks,index=Number($("taskTarget").value),phase=phases[index];
 if(!phase)return;
 const locale=lang==="kk"?"kk":"ru";
 const questions=data.items.map((item,i)=>(i+1)+". ["+item.level+"] "+(item.q?.[locale]||item.q?.ru||"")).join("\n");
 const keys=data.items.map((item,i)=>(i+1)+". "+String(item.ans)+" — "+String(item.solution||"")).join("\n");
 const preface=lang==="ru"?"Задания из банка M-academy, вариант ":"M-academy тапсырмалары, нұсқа ";
 phase.teacher=(phase.teacher.trim()+"\n\n"+preface+data.variant+":\n"+questions).trim();
 phase.student=(phase.student.trim()+"\n"+(lang==="ru"?"Выполняют задания соответствующего уровня, обосновывают ход решения.":"Деңгейлік тапсырмаларды орындап, шешу жолын түсіндіреді.")).trim();
 phase.evaluation=(phase.evaluation.trim()+"\n"+(lang==="ru"?"Дескрипторы: выбран подходящий метод; расчёты верны; ответ записан.":"Дескрипторлар: әдіс дұрыс таңдалған; есептеу дұрыс; жауап жазылған.")).trim();
 phase.resources=(phase.resources.trim()+"\nM-academy · "+data.items.length+" "+(lang==="ru"?"заданий":"тапсырма")).trim();
 $("teacherAnswerKey").value=(String($("teacherAnswerKey").value||"").trim()+"\n\n"+(lang==="ru"?"Вариант ":"Нұсқа ")+data.variant+":\n"+keys).trim();
 sessionStorage.removeItem("m-academy-task-selection");
 importedTasks=null;$("taskImportPanel").hidden=true;
 renderEditor();renderDocument();
 $("subjectFillStatus").textContent=lang==="ru"?"Задания добавлены в выбранный этап. Ключи сохранены в отдельном поле учителя.":"Тапсырмалар кезеңге енгізілді. Жауап кілттері мұғалім өрісінде сақталды.";
}
$("importTasks").addEventListener("click",importSelectedTasks);
$("discardTasks").addEventListener("click",()=>{sessionStorage.removeItem("m-academy-task-selection");importedTasks=null;$("taskImportPanel").hidden=true});
const KSP_PROFILE_KEY="m-academy-ksp-teacher-profile-v1";
function readObject(key){
 try{const x=JSON.parse(localStorage.getItem(key)||"{}");return x&&typeof x==="object"&&!Array.isArray(x)?x:{}}catch{return {}}
}
function normalizeKtpText(value){return String(value||"").trim().replace(/\\s+/g," ").toLocaleLowerCase("ru").replace(/ё/g,"е")}
function lessonSource(lesson){
 if(!lesson?.row?.topic)return null;
 const plans=readObject("m-academy-ktp-v1");
 const matched=[];
 for(const [key,p] of Object.entries(plans)){
  if(!p||!Array.isArray(p.rows)||String(p.grade)!==String(lesson.grade)||String(p.subject)!==String(lesson.subject))continue;
  if(lesson.year&&String(p.year)!==String(lesson.year))continue;
  for(let index=0;index<p.rows.length;index++){
   const row=p.rows[index];
   if(normalizeKtpText(row?.topic)===normalizeKtpText(lesson.row.topic))matched.push({key,index,plan:p,row});
  }
 }
 // Never guess between several occurrences or different KTP versions.
 return matched.length===1?matched[0]:null;
}
function insertKnownKtp(lesson){
 const match=lessonSource(lesson);
 if(!match)return;
 const r=match.row,record=readObject("m-academy-ktp-journal-v1")[match.key]?.items?.[String(match.index)]||{};
 if(!$("learning").value.trim()&&String(r.goals||"").trim())$("learning").value=String(r.goals).trim();
 if(!$("section").value.trim()&&String(record.section||r.section||"").trim())$("section").value=String(record.section||r.section).trim();
 if(!$("date").value&&String(record.date||r.date||"").match(/^20\\d{2}-\\d{2}-\\d{2}$/))$("date").value=String(record.date||r.date);
}
function profileFill(){
 const p=readObject(KSP_PROFILE_KEY);
 for(const id of ["school","teacher"]){const current=$(id).value.trim(),defaultSchool="Школа-лицей имени М. Ауэзова, Мерке";if((!current||(id==="school"&&current===defaultSchool))&&typeof p[id]==="string"&&p[id].trim())$(id).value=p[id]}
}
function profileSave(){
 const val={school:$("school").value.trim(),teacher:$("teacher").value.trim()};
 if(!val.school||!val.teacher){$("profileNotice").textContent=lang==="kk"?"Мектеп пен педагогтің аты-жөнін толтырыңыз.":"Заполните школу и ФИО педагога.";return}
 try{localStorage.setItem(KSP_PROFILE_KEY,JSON.stringify(val));$("profileNotice").textContent=lang==="kk"?"Деректер осы браузерде сақталды.":"Данные педагога сохранены в этом браузере."}
 catch{$("profileNotice").textContent=lang==="kk"?"Сақтау мүмкін болмады.":"Не удалось сохранить профиль."}
}
function savedSections(){
 const values=new Set();
 for(const p of Object.values(readObject("m-academy-ksp-v1"))){if(p?.fields?.section&&String(p.fields.section).length<150)values.add(String(p.fields.section))}
 for(const p of Object.values(readObject("m-academy-ktp-v1"))){for(const r of p?.rows||[]){if(r?.section&&String(r.section).length<150)values.add(String(r.section))}}
 const list=$("sectionSuggestions");if(!list)return;list.replaceChildren();
 for(const name of [...values].sort((a,b)=>a.localeCompare(b,"ru")).slice(0,80)){const opt=document.createElement("option");opt.value=name;list.append(opt)}
}
$("profileSave")?.addEventListener("click",profileSave);
function initialize(){
 const lesson=getLesson();
 if(lesson?.row?.topic){$("topic").value=lesson.row.topic;$("grade").value=lesson.grade||"";$("learning").value=lesson.row.goals||""}
 if(lesson?.ktpDate)$("date").value=lesson.ktpDate;
 if(lesson?.row?.section&&!$("section").value.trim())$("section").value=lesson.row.section;
 if(!lesson?.row?.topic){$("status").textContent=lang==="ru"?"Для автоматического заполнения откройте тему в Lesson Studio и нажмите «Оформить КСП № 130».":"Автоматты толтыру үшін Lesson Studio-да тақырыпты ашып, «№ 130 ҚМЖ рәсімдеу» батырмасын басыңыз."}
 const draft=loadDraft(lesson);
 if(draft){$("objectives").value=draft.goals||$("objectives").value}
 let source=null;try{source=JSON.parse(sessionStorage.getItem("m-academy-ksp-draft")||"null")}catch{}
 if(source&&lesson&&source.key===draftKey(lesson)){
  if(source.goals)$("objectives").value=source.goals;
  if(source.parts?.length)phases=source.parts.map((part,i)=>createPhase(i,part||""));
 }
 if(!phases.length)phases=Array.from({length:7},(_,i)=>createPhase(i,draft?.parts?.[i]||""));
 fillGuidance();
 // Keep statutory learning objectives sourced from KTP only; Studio draft goals are editable lesson objectives.
 if(lesson?.grade){$("grade").value=lesson.grade}
 const key=planStorageKey();
 let previous=null;
 try{
  previous=JSON.parse(localStorage.getItem("m-academy-ksp-v1")||"{}")[key];
  if(previous&&previous.fields){for(const [id,v] of Object.entries(previous.fields)){if(sourceFields.includes(id))$(id).value=v}phases=previous.phases||phases}
 }catch{}
 restoreAutoDraft(previous);
 profileFill();
 savedSections();
 insertKnownKtp(lesson);
 // Existing user-entered values take precedence; fill only missing statutory fields from the exact KTP row.
 if(lesson?.ktpDate&&!$("date").value)$("date").value=lesson.ktpDate;
 if(lesson?.row?.goals&&!$("learning").value.trim())$("learning").value=lesson.row.goals;
 fillGuidance();
 renderEditor();translate();renderDocument();loadIncomingTasks();
 autoSaveEnabled=true;
}
function planStorageKey(){const lesson=getLesson();if(lesson?.planKey&&Number.isInteger(lesson.rowIndex))return "ktp-row::"+encodeURIComponent(lesson.planKey)+"::"+lesson.rowIndex;return[ $("grade").value.trim(),$("topic").value.trim(),lesson?.subject||""].join("::")}
function autoDraftKey(){return planStorageKey()}
function readAutoDraft(){
 try{const all=JSON.parse(localStorage.getItem(AUTO_DRAFT_KEY)||"{}");return all&&typeof all==="object"&&!Array.isArray(all)?all:{}}catch{return {}}
}
function saveAutoDraft(){
 if(!autoSaveEnabled)return;
 const key=autoDraftKey(),all=readAutoDraft();
 if(!$("topic").value.trim()&&!$("section").value.trim()&&!$("teacher").value.trim())return;
 all[key]={fields:fields(),phases:phases.map(x=>({...x})),updated:new Date().toISOString()};
 try{
  const keys=Object.keys(all);
  if(keys.length>60)keys.sort((a,b)=>String(all[a]?.updated||"").localeCompare(String(all[b]?.updated||""))).slice(0,keys.length-60).forEach(k=>delete all[k]);
  localStorage.setItem(AUTO_DRAFT_KEY,JSON.stringify(all));
 }catch{}
}
function scheduleAutoDraft(){
 if(!autoSaveEnabled)return;
 if(autoSaveTimer)clearTimeout(autoSaveTimer);
 autoSaveTimer=setTimeout(saveAutoDraft,700);
}
function restoreAutoDraft(lastSaved){
 const draft=readAutoDraft()[autoDraftKey()];
 if(!draft||!draft.fields||!Array.isArray(draft.phases))return;
 if(lastSaved?.modified&&String(draft.updated||"")<=String(lastSaved.modified))return;
 const prompt=lang==="ru"?"Обнаружен несохранённый черновик КСП. Восстановить последние изменения?":"ҚМЖ-ның сақталмаған жобасы табылды. Соңғы өзгерістерді қалпына келтіресіз бе?";
 if(!confirm(prompt))return;
 for(const [id,val] of Object.entries(draft.fields)){if(sourceFields.includes(id))$(id).value=String(val??"")}
 phases=draft.phases.filter(x=>x&&typeof x==="object").slice(0,40).map(x=>({title:String(x.title||""),minutes:Number(x.minutes)||0,teacher:String(x.teacher||""),student:String(x.student||""),evaluation:String(x.evaluation||""),resources:String(x.resources||"")}));
}

function renderEditor(){
 const parent=$("phases");parent.replaceChildren();
 phases.forEach((p,i)=>{
  const article=document.createElement("article");article.className="phase";
  const top=document.createElement("div");top.className="phasehead";
  const title=document.createElement("input");title.value=p.title;title.setAttribute("aria-label",t("stage"));title.addEventListener("input",()=>p.title=title.value);
  const mins=document.createElement("input");mins.type="number";mins.min="0";mins.max="120";mins.value=p.minutes;mins.style.maxWidth="100px";mins.setAttribute("aria-label",t("minutes"));mins.addEventListener("input",()=>{p.minutes=Math.max(0,Math.min(120,Number(mins.value)||0));sumMinutes()});
  const suffix=document.createElement("span");suffix.textContent=t("minutes");
  const remove=document.createElement("button");remove.type="button";remove.className="btn";remove.textContent=t("remove");remove.addEventListener("click",()=>{if(confirm(t("confirm"))){phases.splice(i,1);renderEditor()}});
  top.append(title,mins,suffix,remove);
  const cells=document.createElement("div");cells.className="phasefields";
  for(const [key,label] of [["teacher",t("teacher")],["student",t("student")],["evaluation",t("evaluation")],["resources",t("resources")]]){
   const wrap=document.createElement("div");wrap.className="field";const lbl=document.createElement("label");lbl.textContent=label;const area=document.createElement("textarea");area.value=p[key]||"";area.addEventListener("input",()=>p[key]=area.value);lbl.htmlFor="phase-"+i+"-"+key;area.id=lbl.htmlFor;wrap.append(lbl,area);cells.append(wrap)
  }
  article.append(top,cells);parent.append(article)
 });sumMinutes();
}
function sumMinutes(){$("sumTime").textContent=phases.reduce((n,p)=>n+(Number(p.minutes)||0),0)+" "+t("minutes")}
function fields(){return Object.fromEntries(sourceFields.map(id=>[id,$(id).value.trim()]))}
function missing(){
 const f=fields(),values=[["school",t("schoolL")],["teacher",t("teacherL")],["section",t("sectionL")],["date",t("dateL")],["grade",t("gradeL")],["present",t("presentL")],["absent",t("absentL")],["topic",t("noTopic")],["learning",t("noGoals")],["objectives",t("noObjectives")]];
 return values.filter(([id])=>!f[id]).map(([,name])=>name)
}
function row(label,value){return'<tr><td class="firstcol"><strong>'+esc(label)+'</strong></td><td colspan="4" class="pre">'+esc(value||"—")+'</td></tr>'}
function docBody(){
 const f=fields(),title=t("docTitle");
 const course=phases.map(p=>'<tr><td>'+esc(p.title)+'<div>'+esc(p.minutes)+" "+esc(t("minutes"))+'</div></td><td class="pre">'+esc(p.teacher)+'</td><td class="pre">'+esc(p.student)+'</td><td class="pre">'+esc(p.evaluation)+'</td><td class="pre">'+esc(p.resources)+'</td></tr>').join("");
 return'<div class="sheet"><p class="center"><strong>'+esc(f.school||"—")+'</strong></p><h2>'+esc(title)+'</h2><p class="center">'+esc(f.topic)+'</p><table class="headtable">'+row(t("sectionL"),f.section)+row(t("teacherL"),f.teacher)+row(t("dateL"),f.date)+'<tr><td><strong>'+esc(t("gradeL"))+'</strong></td><td>'+esc(f.grade)+'</td><td><strong>'+esc(t("counts"))+'</strong></td><td>'+esc(f.present)+'</td><td><strong>'+esc(t("absents"))+'</strong> '+esc(f.absent)+'</td></tr>'+row(t("topicL"),f.topic)+row(t("learningL"),f.learning)+row(t("objectivesL"),f.objectives)+'</table><h2>'+esc(t("courseTitle"))+'</h2><table class="coursestable"><colgroup><col style="width:17%"><col style="width:27%"><col style="width:23%"><col style="width:17%"><col style="width:16%"></colgroup><thead><tr><th>'+esc(t("stage"))+'</th><th>'+esc(t("teacher"))+'</th><th>'+esc(t("student"))+'</th><th>'+esc(t("evaluation"))+'</th><th>'+esc(t("resources"))+'</th></tr></thead><tbody>'+course+'</tbody></table>'+(f.homework||f.adaptation?'<div class="separate"><strong>'+esc(t("optional"))+'</strong>'+(f.homework?'<p><strong>'+esc(t("homeworkL"))+':</strong> '+esc(f.homework)+'</p>':"")+(f.adaptation?'<p><strong>'+esc(t("adaptationL"))+':</strong> '+esc(f.adaptation)+'</p>':"")+'</div>':"")+'</div>'
}
function renderDocument(){
 $("preview").innerHTML=docBody();
 const issues=missing();$("status").textContent=issues.length?t("required")+issues.join(", "):t("print");
}
function savePlan(){
 try{
  const data=JSON.parse(localStorage.getItem("m-academy-ksp-v1")||"{}");
  const lesson=getLesson(),details={fields:fields(),phases:phases.map(p=>({...p})),modified:new Date().toISOString()};
  if(lesson?.year)details.year=lesson.year;
  if(lesson?.subject)details.subject=lesson.subject;
  if(lesson?.planKey&&Number.isInteger(lesson.rowIndex))details.ktpRef={planKey:lesson.planKey,rowIndex:lesson.rowIndex};
  data[planStorageKey()]=details;
  localStorage.setItem("m-academy-ksp-v1",JSON.stringify(data));
  window.MAcademyCloudBridge?.notify("m-academy-ksp-v1");
  if(autoSaveTimer){clearTimeout(autoSaveTimer);autoSaveTimer=null}
  try{const drafts=readAutoDraft();delete drafts[planStorageKey()];localStorage.setItem(AUTO_DRAFT_KEY,JSON.stringify(drafts))}catch{}
  $("status").textContent=t("saveOk")
 }catch(err){$("status").textContent=t("saveErr")}
}

function xmlSafe(value){
 return String(value??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
function wordRuns(value,{bold=false,size=20}={}){
 const chunks=String(value??"").split(/\r?\n/);
 const prop='<w:rPr>'+(bold?'<w:b/>':"")+'<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="'+size+'"/></w:rPr>';
 return chunks.map((chunk,i)=>'<w:r>'+prop+'<w:t xml:space="preserve">'+xmlSafe(chunk)+'</w:t></w:r>').join('<w:r><w:br/></w:r>');
}
function wordP(value,options={}){
 const align=options.align?'<w:jc w:val="'+options.align+'"/>':"";
 return '<w:p><w:pPr><w:spacing w:after="90"/>'+align+'</w:pPr>'+wordRuns(value,options)+'</w:p>';
}
function wordCell(content,{width=1700,bold=false}={}){
 const borders='<w:tcBorders><w:top w:val="single" w:sz="5"/><w:left w:val="single" w:sz="5"/><w:bottom w:val="single" w:sz="5"/><w:right w:val="single" w:sz="5"/></w:tcBorders>';
 return '<w:tc><w:tcPr><w:tcW w:w="'+width+'" w:type="dxa"/>'+borders+'<w:tcMar><w:top w:w="80" w:type="dxa"/><w:start w:w="80" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:end w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>'+wordP(content,{bold,size:19})+'</w:tc>';
}
function wordTable(rows,widths,{headers=false}={}){
 const total=widths.reduce((a,b)=>a+b,0);
 const grid=widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join("");
 const trs=rows.map((row,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(headers&&i===0?'<w:tblHeader w:val="true"/>':"")+'</w:trPr>'+row.map((value,j)=>wordCell(value,{width:widths[j],bold:headers&&i===0})).join("")+'</w:tr>').join("");
 return '<w:tbl><w:tblPr><w:tblW w:w="'+total+'" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="5"/><w:left w:val="single" w:sz="5"/><w:bottom w:val="single" w:sz="5"/><w:right w:val="single" w:sz="5"/><w:insideH w:val="single" w:sz="5"/><w:insideV w:val="single" w:sz="5"/></w:tblBorders></w:tblPr><w:tblGrid>'+grid+'</w:tblGrid>'+trs+'</w:tbl>';
}
function makeDocxXml(){
 const f=fields(),layout=[2400,3850,3400,2900,2500],two=[3000,12050]; // both tables 15050 twips, within A4 landscape usable width 15138
 const heading=wordP(f.school||"—",{align:"center",bold:true,size:22})+wordP(t("docTitle"),{align:"center",bold:true,size:26});
 const info=[
  [t("sectionL"),f.section],[t("teacherL"),f.teacher],[t("dateL"),f.date],
  [t("gradeL"),f.grade+" | "+t("counts")+": "+(f.present||"—")+" | "+t("absents")+": "+(f.absent||"—")],
  [t("topicL"),f.topic],[t("learningL"),f.learning],[t("objectivesL"),f.objectives]
 ];
 const infoTable=wordTable(info,two);
 const lessonRows=[[t("stage"),t("teacher"),t("student"),t("evaluation"),t("resources")],...phases.map(p=>[(p.title||"—")+"\n"+p.minutes+" "+t("minutes"),p.teacher||"",p.student||"",p.evaluation||"",p.resources||""])];
 const lessons=wordTable(lessonRows,layout,{headers:true});
 let extras="";
 if(f.homework||f.adaptation){
  extras=wordP(t("optional"),{bold:true});
  if(f.homework)extras+=wordP(t("homeworkL")+": "+f.homework);
  if(f.adaptation)extras+=wordP(t("adaptationL")+": "+f.adaptation);
 }
 const body=heading+infoTable+wordP(t("courseTitle"),{align:"center",bold:true,size:24})+lessons+extras;
 const section='<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr>';
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+section+'</w:body></w:document>';
}
function writeZipStore(parts){
 // Self-contained, dependency-free ZIP writer for the OpenXML .docx package.
 const enc=new TextEncoder(),items=parts.map(([name,data])=>({name:enc.encode(name),bytes:enc.encode(data)}));
 const crcTable=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let k=0;k<8;k++)n=(n&1)?(0xEDB88320^(n>>>1)):(n>>>1);return n>>>0});
 const crc32=arr=>{let crc=0xFFFFFFFF;for(const byte of arr)crc=crcTable[(crc^byte)&255]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0};
 const chunks=[],central=[];let offset=0;
 const bytesFor=(size,fn)=>{const buffer=new Uint8Array(size);const view=new DataView(buffer.buffer);fn(view);return buffer};
 for(const it of items){
  const crc=crc32(it.bytes);
  const header=bytesFor(30+it.name.length,v=>{
   v.setUint32(0,0x04034B50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);
   v.setUint16(8,0,true);v.setUint32(14,crc,true);
   v.setUint32(18,it.bytes.length,true);v.setUint32(22,it.bytes.length,true);
   v.setUint16(26,it.name.length,true);
  });header.set(it.name,30);
  chunks.push(header,it.bytes);
  const h=bytesFor(46+it.name.length,v=>{
   v.setUint32(0,0x02014B50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);
   v.setUint16(8,0x0800,true);v.setUint16(10,0,true);
   v.setUint32(16,crc,true);v.setUint32(20,it.bytes.length,true);v.setUint32(24,it.bytes.length,true);
   v.setUint16(28,it.name.length,true);v.setUint32(42,offset,true);
  });h.set(it.name,46);central.push(h);offset+=header.length+it.bytes.length;
 }
 const centralSize=central.reduce((n,item)=>n+item.length,0);
 const end=bytesFor(22,v=>{v.setUint32(0,0x06054B50,true);v.setUint16(8,items.length,true);v.setUint16(10,items.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true)});
 return new Blob([...chunks,...central,end],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
}
function makeDocxBlob(){
 const types='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
 const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
 return writeZipStore([["[Content_Types].xml",types],["_rels/.rels",rels],["word/document.xml",makeDocxXml()]]);
}
function exportDocx(){
 renderDocument();
 const missingFields=missing();
 const totalMinutes=phases.reduce((sum,p)=>sum+(Number(p.minutes)||0),0);
 if(!phases.length||totalMinutes<=0){
  $("status").textContent=lang==="ru"?"Добавьте этапы урока и укажите их продолжительность перед экспортом.":"Экспорт алдында сабақ кезеңдері мен уақытын енгізіңіз.";
  $("status").style.color="#B45309";return;
 }
 if(missingFields.length){
  $("status").textContent=t("required")+missingFields.join(", ");
  $("status").style.color="#B45309";
  $("status").scrollIntoView({behavior:"smooth",block:"center"});
  return;
 }
 if(phases.some(p=>!String(p.teacher||"").trim()||!String(p.student||"").trim()||!String(p.evaluation||"").trim()||!String(p.resources||"").trim())){
  $("status").textContent=lang==="ru"?"Перед экспортом заполните действия педагога, ученика, оценивание и ресурсы в каждом этапе.":"Экспорт алдында әр кезеңнің педагог әрекеті, оқушы әрекеті, бағалау және ресурстар бағандарын толтырыңыз.";
  $("status").style.color="#B45309";
  $("status").scrollIntoView({behavior:"smooth",block:"center"});
  return;
 }
 $("status").style.color="#0F766E";
 try{
  const blob=makeDocxBlob(),url=URL.createObjectURL(blob),a=document.createElement("a");
  const grade=($("grade").value||"class").replace(/[^\wА-Яа-яӘәҚқҒғІіӨөҰұҮүЁё0-9-]/g,"-");
  const topic=($("topic").value||"lesson").trim().slice(0,55).replace(/[^\wА-Яа-яӘәҚқҒғІіӨөҰұҮүЁё0-9-]/g,"-");
  a.href=url;a.download="KSP-"+grade+"-"+topic+"-"+($("date").value||"date")+".docx";
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $("status").textContent=lang==="ru"?"DOCX загружен. Проверьте поля и структуру перед сдачей.":"DOCX жүктелді. Тапсырар алдында өрістер мен құрылымды тексеріңіз.";
 }catch(error){$("status").textContent=lang==="ru"?"Не удалось создать DOCX: "+error.message:"DOCX жасау мүмкін болмады: "+error.message}
}
function exportWord(){
 renderDocument();
 const style='body{font-family:"Times New Roman",serif;font-size:11pt;color:#000}h2{text-align:center;font-size:13pt}.center{text-align:center}table{border-collapse:collapse;width:100%;table-layout:fixed}td,th{border:1px solid #222;padding:5px;vertical-align:top;word-wrap:break-word}th{font-weight:bold;text-align:center}.pre{white-space:pre-wrap}.firstcol{width:18%}';
 const documentHTML='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+style+'</style></head><body>'+docBody()+'</body></html>';
 const blob=new Blob(["\uFEFF",documentHTML],{type:"application/msword;charset=utf-8"}),url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download="KSP-"+($("grade").value||"class").replace(/[^\wА-Яа-яӘәҚқҒғІіӨөҰұҮүЁё0-9-]/g,"-")+"-"+($("date").value||"lesson")+".doc";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function translate(){
 const kk=lang==="kk";for(const [id,ru,kz] of [["kspBankLink","Банк заданий","Тапсырмалар банкі"],["kspVariantsLink","Варианты для класса","Сыныпқа нұсқалар"],["kspHubLink","Центр учителя","Мұғалім орталығы"]])document.getElementById(id).textContent=kk?kz:ru;
 document.documentElement.lang=lang;$("langBtn").textContent=lang==="ru"?"ҚАЗ":"РУС";
 $("profileSave").textContent=lang==="ru"?"Сохранить данные педагога":"Педагог деректерін сақтау";
 for(const id of ["pageTitle","intro","warning","basicTitle","schoolL","teacherL","sectionL","dateL","gradeL","presentL","absentL","topicL","learningL","objectivesL","courseTitle","courseHelp","extraTitle","extraHelp","homeworkL","adaptationL","teacherAnswerKeyLabel","previewBtn","saveBtn","wordBtn","printBtn","previewTitle","addPhase","subjectFill","source"])$(id).textContent=t(id);
 $("catalogLink").textContent=t("catalog");$("studioLink").textContent=t("studio");$("taskLink").textContent=lang==="ru"?"Банк заданий":"Тапсырмалар банкі";$("hubLink").textContent=lang==="ru"?"Центр учителя":"Мұғалім орталығы";$("taskLink").href="./tasks.html?topic="+encodeURIComponent($("topic").value||"");renderEditor();renderDocument();
}
$("addPhase").addEventListener("click",()=>{phases.push(createPhase(phases.length));renderEditor()});
$("previewBtn").addEventListener("click",()=>{renderDocument();$("preview").scrollIntoView({behavior:"smooth",block:"start"})});
$("saveBtn").addEventListener("click",savePlan);
$("wordBtn").addEventListener("click",exportDocx);
$("printBtn").addEventListener("click",()=>{renderDocument();window.print()});
$("langBtn").addEventListener("click",()=>{lang=lang==="ru"?"kk":"ru";try{localStorage.setItem("m-academy-lang",lang)}catch{}translate()});
initialize();
document.addEventListener("input",event=>{if(event.target?.closest("#phases")||sourceFields.some(id=>event.target?.id===id))scheduleAutoDraft()});
document.addEventListener("change",event=>{if(event.target?.closest("#phases")||sourceFields.some(id=>event.target?.id===id))scheduleAutoDraft()});
window.addEventListener("pagehide",()=>{if(autoSaveTimer){clearTimeout(autoSaveTimer);autoSaveTimer=null;saveAutoDraft()}});
