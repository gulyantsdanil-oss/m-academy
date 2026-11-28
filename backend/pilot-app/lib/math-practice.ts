export type Practice={id:string;grade:number;subject:string;topic:string;question:string;answer:number;hint:string;explain:string};
export const gradeSubjects:Record<number,string>={
 5:'Натуральные числа и дроби',6:'Рациональные числа',7:'Алгебра и геометрия',8:'Квадратные уравнения',
 9:'Прогрессии и функции',10:'Тригонометрия',11:'Анализ и производная'
};
export const practice:Practice[]=[
 {id:'5a',grade:5,subject:'Математика',topic:'Дроби',question:'Вычисли 3/4 + 1/4.',answer:1,hint:'Сложи числители при одинаковом знаменателе.',explain:'(3+1)/4 = 4/4 = 1.'},
 {id:'5b',grade:5,subject:'Математика',topic:'Периметр',question:'Периметр квадрата со стороной 7 см (в см)?',answer:28,hint:'Все четыре стороны квадрата равны.',explain:'P = 4·7 = 28 см.'},
 {id:'5c',grade:5,subject:'Математика',topic:'Проценты',question:'Сколько составляет 20% от 150?',answer:30,hint:'20% = 0,2.',explain:'0,2·150 = 30.'},
 {id:'6a',grade:6,subject:'Математика',topic:'Рациональные числа',question:'Вычисли (−8)·(−3).',answer:24,hint:'Произведение двух отрицательных чисел положительное.',explain:'8·3 = 24.'},
 {id:'6b',grade:6,subject:'Математика',topic:'Пропорция',question:'Найди x: x/5 = 6/10.',answer:3,hint:'Перемножь крест-накрест.',explain:'10x = 30, значит x = 3.'},
 {id:'6c',grade:6,subject:'Математика',topic:'Модуль',question:'Вычисли |−12| + |−5|.',answer:17,hint:'Модуль — расстояние от нуля.',explain:'12 + 5 = 17.'},
 {id:'7a',grade:7,subject:'Алгебра',topic:'Функции',question:'Для y = 2x − 3 найди y при x = 4.',answer:5,hint:'Подставь значение x в формулу.',explain:'y = 2·4 − 3 = 5.'},
 {id:'7b',grade:7,subject:'Алгебра',topic:'Степени',question:'Вычисли 2³·2².',answer:32,hint:'При умножении степеней основания равны — сложи показатели.',explain:'2⁵ = 32.'},
 {id:'7c',grade:7,subject:'Геометрия',topic:'Треугольники',question:'Два угла треугольника 50° и 70°. Найди третий (в градусах).',answer:60,hint:'Сумма углов треугольника равна 180°.',explain:'180 − 50 − 70 = 60°.'},
 {id:'8a',grade:8,subject:'Алгебра',topic:'Корни',question:'Вычисли √144.',answer:12,hint:'Найди неотрицательное число, квадрат которого равен 144.',explain:'12² = 144, √144 = 12.'},
 {id:'8b',grade:8,subject:'Алгебра',topic:'Уравнения',question:'Сколько различных действительных корней у x² − 9 = 0?',answer:2,hint:'Разложи разность квадратов.',explain:'(x − 3)(x + 3) = 0; корни −3 и 3.'},
 {id:'8c',grade:8,subject:'Геометрия',topic:'Пифагор',question:'Катеты прямоугольного треугольника 6 и 8. Найди гипотенузу.',answer:10,hint:'c² = a² + b².',explain:'√(36+64) = 10.'},
 {id:'9a',grade:9,subject:'Алгебра',topic:'Арифметическая прогрессия',question:'a₁ = 4, d = 3. Найди a₁₀.',answer:31,hint:'aₙ = a₁ + (n−1)d.',explain:'4 + 9·3 = 31.'},
 {id:'9b',grade:9,subject:'Алгебра',topic:'Сумма прогрессии',question:'1 + 2 + 3 + … + 20 = ?',answer:210,hint:'Sₙ = n(a₁+aₙ)/2.',explain:'20·(1+20)/2 = 210.'},
 {id:'9c',grade:9,subject:'Алгебра',topic:'Квадратичная функция',question:'Значение y = x² − 4x + 4 при x = 2?',answer:0,hint:'Это квадрат двучлена.',explain:'(2−2)² = 0.'},
 {id:'10a',grade:10,subject:'Алгебра',topic:'Тригонометрия',question:'Найди sin 30°.',answer:0.5,hint:'Вспомни значения функций особых углов.',explain:'sin 30° = 1/2 = 0,5.'},
 {id:'10b',grade:10,subject:'Алгебра',topic:'Тригонометрия',question:'Вычисли cos² 60°.',answer:0.25,hint:'cos 60° = 1/2.',explain:'(1/2)² = 1/4 = 0,25.'},
 {id:'10c',grade:10,subject:'Геометрия',topic:'Объёмы',question:'Объём куба с ребром 3 см (в см³)?',answer:27,hint:'V = a³.',explain:'3³ = 27 см³.'},
 {id:'11a',grade:11,subject:'Алгебра',topic:'Производная',question:'Производная x³ в точке x = 2?',answer:12,hint:'(xⁿ)′ = n·xⁿ⁻¹.',explain:'(x³)′ = 3x²; 3·4 = 12.'},
 {id:'11b',grade:11,subject:'Алгебра',topic:'Производная',question:'Производная f(x) = 5x − 7?',answer:5,hint:'Производная линейной функции ax+b равна a.',explain:'f′(x) = 5.'},
 {id:'11c',grade:11,subject:'Алгебра',topic:'Логарифмы',question:'Вычисли log₂ 32.',answer:5,hint:'В какую степень возвести 2, чтобы получить 32?',explain:'2⁵ = 32, поэтому log₂ 32 = 5.'}
];
export function checkNumber(text:string,answer:number){const t=text.trim().replace(',','.');if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(t))return false;return Math.abs(Number(t)-answer)<1e-9}
