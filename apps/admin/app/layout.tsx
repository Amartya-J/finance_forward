import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Finance Forward Admin', description: 'Operations console for Finance Forward.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <>{children}</>; }
