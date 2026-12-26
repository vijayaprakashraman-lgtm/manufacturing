import type { Metadata } from 'next';
import './globals.css';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export const metadata: Metadata = {
  title: 'Villzone ERP | Manufacturing Management System',
  description: 'Villzone ERP - Centralized multi-location ERP for soap, detergents, cleaning powders & liquid chemicals',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-workspace text-navy antialiased">
        <DashboardLayout>{children}</DashboardLayout>
      </body>
    </html>
  );
};

