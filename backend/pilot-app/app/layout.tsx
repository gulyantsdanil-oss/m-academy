import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import './styles.css';
export const metadata:Metadata={title:'M-academy — Математика, исследования и открытия',description:'Математическая образовательная среда: задания для 5–11 классов, интерактивные лаборатории, исследования и защищённые школьные кабинеты'};
export default function Layout({children}:{children:ReactNode}){return <html lang="ru"><body>{children}</body></html>}
