'use client';

import React, { useState } from 'react';
import {
  Boxes,
  CheckSquare,
  ClipboardList,
  Truck,
  Warehouse,
} from 'lucide-react';
import { InventoryScreen } from '@/components/inventory/InventoryScreen';
import SuppliersPage from '@/app/suppliers/page';
import RawMaterialsPage from '@/app/raw-materials/page';
import PurchasesPage from '@/app/purchases/page';
import GoodsReceiptsPage from '@/app/goods-receipts/page';

type TabId = 'overview' | 'suppliers-materials' | 'purchases-receipts';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Stock Overview', icon: Warehouse },
  { id: 'suppliers-materials', label: 'Suppliers & Raw Materials', icon: Boxes },
  { id: 'purchases-receipts', label: 'Purchases & Goods Receipts', icon: ClipboardList },
];

const ScreenChooser: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: { id: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}> = ({ value, onChange, options }) => (
  <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col sm:flex-row sm:items-center gap-3">
    <span className="text-xs font-extrabold text-navy uppercase tracking-wider">Choose Screen</span>
    <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.id}
            onClick={() => onChange(option.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              value === option.id
                ? 'bg-lemon text-navy border-lemon/60 shadow-sm'
                : 'bg-workspace text-navy/70 border-navy/10 hover:bg-glacier/10 hover:text-navy'
            }`}
          >
            <Icon className="w-4 h-4" /> {option.label}
          </button>
        );
      })}
    </div>
  </div>
);

export default function InventoryHubPage() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [suppliersSubTab, setSuppliersSubTab] = useState('suppliers');
  const [purchasesSubTab, setPurchasesSubTab] = useState('purchases');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-navy tracking-tight">Inventory & Purchasing</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-navy/10 shadow-sm">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                isActive
                  ? 'bg-glacier text-navy shadow-md border border-glacier/40'
                  : 'text-navy/70 hover:bg-glacier/10 hover:text-navy'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && <InventoryScreen />}
      {activeTab === 'suppliers-materials' && (
        <div className="space-y-6">
          <ScreenChooser
            value={suppliersSubTab}
            onChange={setSuppliersSubTab}
            options={[
              { id: 'suppliers', label: 'Suppliers', icon: Truck },
              { id: 'raw-materials', label: 'Raw Materials', icon: Boxes },
            ]}
          />
          {suppliersSubTab === 'suppliers' ? <SuppliersPage /> : <RawMaterialsPage />}
        </div>
      )}
      {activeTab === 'purchases-receipts' && (
        <div className="space-y-6">
          <ScreenChooser
            value={purchasesSubTab}
            onChange={setPurchasesSubTab}
            options={[
              { id: 'purchases', label: 'Purchases', icon: ClipboardList },
              { id: 'goods-receipts', label: 'Goods Receipts', icon: CheckSquare },
            ]}
          />
          {purchasesSubTab === 'purchases' ? <PurchasesPage /> : <GoodsReceiptsPage />}
        </div>
      )}
    </div>
  );
}
