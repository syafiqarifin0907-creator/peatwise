import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Block, Farmer, UserAccount, UserRole } from '../types';
import { formatMeters, parseIndonesianDecimal } from '../utils/format';

interface ManageDataViewProps {
  farmers: Farmer[];
  blocks: Block[];
  accounts: UserAccount[];
  onAddFarmer: (farmer: Farmer) => void;
  onToggleFarmerConsent: (farmerId: string) => void;
  onDeleteFarmer: (farmerId: string) => void;
  onUpdateBlock: (block: Block) => void;
  onAddAccount: (account: UserAccount) => void;
  onUpdateAccountRole: (accountId: string, role: UserRole) => void;
  showToast: (message: string) => void;
}

type DataTab = 'petani' | 'blok' | 'akun';

export const ManageDataView: React.FC<ManageDataViewProps> = ({
  farmers,
  blocks,
  accounts,
  onAddFarmer,
  onToggleFarmerConsent,
  onDeleteFarmer,
  onUpdateBlock,
  onAddAccount,
  onUpdateAccountRole,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<DataTab>('petani');

  // Add Farmer state
  const [showAddFarmer, setShowAddFarmer] = useState(false);
  const [farmerName, setFarmerName] = useState('');
  const [farmerPhone, setFarmerPhone] = useState('');
  const [farmerBlockId, setFarmerBlockId] = useState('B');
  const [farmerConsent, setFarmerConsent] = useState(true);

  // Edit Block state
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);
  const [editCommodity, setEditCommodity] = useState('');
  const [editWetLimit, setEditWetLimit] = useState('0,20');
  const [editDryLimit, setEditDryLimit] = useState('0,40');
  const [editCanalDry, setEditCanalDry] = useState(false);

  // Add Account state
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [accName, setAccName] = useState('');
  const [accPhone, setAccPhone] = useState('');
  const [accRole, setAccRole] = useState<UserRole>('Penyuluh');

  const handleSaveFarmer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim() || !farmerPhone.trim()) return;
    onAddFarmer({
      id: `f-${Date.now()}`,
      name: farmerName.trim(),
      phone: farmerPhone.trim(),
      blockId: farmerBlockId,
      consent: farmerConsent,
    });
    setFarmerName('');
    setFarmerPhone('');
    setFarmerConsent(true);
    setShowAddFarmer(false);
    showToast(`Data petani ${farmerName.trim()} ditambahkan.`);
  };

  const startEditBlock = (block: Block) => {
    setEditingBlockId(block.id);
    setEditCommodity(block.commodity);
    setEditWetLimit(block.wetLimitM.toFixed(2).replace('.', ','));
    setEditDryLimit(block.dryLimitM.toFixed(2).replace('.', ','));
    setEditCanalDry(block.canalDry);
  };

  const handleSaveBlock = (block: Block) => {
    const wet = parseIndonesianDecimal(editWetLimit);
    const dry = parseIndonesianDecimal(editDryLimit);
    if (Number.isNaN(wet) || Number.isNaN(dry) || wet >= dry) {
      showToast('Batas basah harus lebih kecil dari batas kering.');
      return;
    }
    onUpdateBlock({
      ...block,
      commodity: editCommodity.trim() || block.commodity,
      wetLimitM: wet,
      dryLimitM: dry,
      canalDry: editCanalDry,
    });
    setEditingBlockId(null);
    showToast(`${block.name} berhasil diperbarui.`);
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim() || !accPhone.trim()) return;
    onAddAccount({
      id: `acc-${Date.now()}`,
      name: accName.trim(),
      phone: accPhone.trim(),
      role: accRole,
      village: 'Desa Contoh, Muaro Jambi',
    });
    setAccName('');
    setAccPhone('');
    setShowAddAccount(false);
    showToast(`Akun ${accName.trim()} ditambahkan.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Kelola Data
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Kelola daftar petani penerima pesan, batas muka air tiap blok, serta peran akun pengguna.
        </p>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Kategori data"
        className="inline-flex flex-wrap gap-1.5 p-1.5 bg-neutral-200/70 rounded-xl"
      >
        {(
          [
            { id: 'petani', label: `Petani (${farmers.length})` },
            { id: 'blok', label: `Blok (${blocks.length})` },
            { id: 'akun', label: `Akun (${accounts.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-5 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-forest text-white'
                  : 'text-ink hover:bg-white/70'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB PETANI */}
      {activeTab === 'petani' && (
        <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">Data Petani</h2>
              <p className="text-sm text-neutral-600">
                Nama, nomor HP, blok, dan persetujuan menerima pesan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddFarmer((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-forest hover:bg-forest-hover text-white text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Tambah Petani</span>
            </button>
          </div>

          {showAddFarmer && (
            <form
              onSubmit={handleSaveFarmer}
              className="p-4 sm:p-5 bg-neutral-50 border-b border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama petani</label>
                <input
                  type="text"
                  required
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  placeholder="Contoh: Rahmat"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nomor HP</label>
                <input
                  type="tel"
                  required
                  value={farmerPhone}
                  onChange={(e) => setFarmerPhone(e.target.value)}
                  placeholder="0812-0000-0000"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Blok</label>
                <select
                  value={farmerBlockId}
                  onChange={(e) => setFarmerBlockId(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                >
                  {blocks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={farmerConsent}
                    onChange={(e) => setFarmerConsent(e.target.checked)}
                    className="w-4 h-4 accent-forest"
                  />
                  <span>Setuju terima pesan</span>
                </label>
                <button
                  type="submit"
                  className="ml-auto px-4 min-h-[42px] rounded-lg bg-forest text-white text-xs font-bold cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          )}

          {/* Mobile Petani Cards */}
          <div className="md:hidden divide-y divide-neutral-200">
            {farmers.map((f) => (
              <div key={f.id} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="font-bold text-ink text-sm truncate">
                    {f.name} · Blok {f.blockId}
                  </div>
                  <div className="text-xs text-neutral-600 tabular-nums">{f.phone}</div>
                  <button
                    type="button"
                    onClick={() => onToggleFarmerConsent(f.id)}
                    className={`mt-1 px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      f.consent
                        ? 'bg-ideal-bg border-ideal-border text-ideal-fg'
                        : 'bg-nodata-bg border-nodata-border text-nodata-fg'
                    }`}
                  >
                    {f.consent ? 'Persetujuan: Ya, Setuju' : 'Persetujuan: Tidak'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteFarmer(f.id);
                    showToast(`Petani ${f.name} dihapus.`);
                  }}
                  aria-label={`Hapus ${f.name}`}
                  className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg text-neutral-500 hover:text-dry-fg hover:bg-dry-bg cursor-pointer transition-colors shrink-0"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-5">Nama</th>
                  <th className="py-3 px-4">Nomor HP</th>
                  <th className="py-3 px-4">Blok</th>
                  <th className="py-3 px-4">Persetujuan Pesan</th>
                  <th className="py-3 px-5 text-right">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {farmers.map((f) => (
                  <tr key={f.id} className="hover:bg-neutral-50">
                    <td className="py-3 px-5 font-semibold text-ink">{f.name}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-neutral-700">
                      {f.phone}
                    </td>
                    <td className="py-3 px-4 font-medium text-ink">Blok {f.blockId}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onToggleFarmerConsent(f.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                          f.consent
                            ? 'bg-ideal-bg border-ideal-border text-ideal-fg'
                            : 'bg-nodata-bg border-nodata-border text-nodata-fg'
                        }`}
                      >
                        {f.consent ? 'Ya, Setuju' : 'Tidak'}
                      </button>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteFarmer(f.id);
                          showToast(`Petani ${f.name} dihapus.`);
                        }}
                        aria-label={`Hapus ${f.name}`}
                        className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-neutral-500 hover:text-dry-fg hover:bg-dry-bg cursor-pointer transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB BLOK */}
      {activeTab === 'blok' && (
        <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-neutral-200">
            <h2 className="text-lg font-bold text-ink">Data Blok</h2>
            <p className="text-sm text-neutral-600">
              Nama blok, komoditas, batas basah, dan kondisi kanal kering.
            </p>
          </div>

          {/* Mobile Blok Cards */}
          <div className="md:hidden divide-y divide-neutral-200">
            {blocks.map((block) => {
              const isEditing = editingBlockId === block.id;
              return (
                <div key={block.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-bold text-ink text-base">{block.name}</div>
                      <div className="text-xs text-neutral-600">{block.commodity}</div>
                    </div>
                    {block.canalDry ? (
                      <span className="inline-flex px-2.5 py-0.5 rounded-lg border border-warn-border bg-warn-bg text-warn-fg text-xs font-bold shrink-0">
                        Kanal kering
                      </span>
                    ) : (
                      <span className="text-xs text-neutral-500 font-medium shrink-0">
                        Normal
                      </span>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-2.5 pt-1">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-600 mb-1">Komoditas</label>
                        <input
                          type="text"
                          value={editCommodity}
                          onChange={(e) => setEditCommodity(e.target.value)}
                          className="w-full min-h-[40px] px-3 rounded-lg border border-neutral-300 text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-neutral-600 mb-1">Batas basah (m)</label>
                          <input
                            type="text"
                            value={editWetLimit}
                            onChange={(e) => setEditWetLimit(e.target.value)}
                            className="w-full min-h-[40px] px-3 rounded-lg border border-neutral-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-neutral-600 mb-1">Batas kering (m)</label>
                          <input
                            type="text"
                            value={editDryLimit}
                            onChange={(e) => setEditDryLimit(e.target.value)}
                            className="w-full min-h-[40px] px-3 rounded-lg border border-neutral-300 text-sm"
                          />
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editCanalDry}
                          onChange={(e) => setEditCanalDry(e.target.checked)}
                          className="w-4 h-4 accent-forest"
                        />
                        <span>Kanal kering</span>
                      </label>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveBlock(block)}
                          className="flex-1 min-h-[40px] px-3 rounded-lg bg-forest text-white text-xs font-bold cursor-pointer"
                        >
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBlockId(null)}
                          className="flex-1 min-h-[40px] px-3 rounded-lg border border-neutral-300 text-xs font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 text-xs text-neutral-700 pt-1">
                      <span className="tabular-nums">
                        Basah {formatMeters(block.wetLimitM)} · Kering {formatMeters(block.dryLimitM)}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditBlock(block)}
                        className="px-3.5 py-2 rounded-lg border border-neutral-300 bg-white hover:border-forest text-xs font-bold text-ink cursor-pointer min-h-[38px]"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-5">Nama</th>
                  <th className="py-3 px-4">Komoditas</th>
                  <th className="py-3 px-4">Batas Basah</th>
                  <th className="py-3 px-4">Batas Kering</th>
                  <th className="py-3 px-4">Kondisi Kanal</th>
                  <th className="py-3 px-5 text-right">Ubah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {blocks.map((block) => {
                  const isEditing = editingBlockId === block.id;
                  return (
                    <tr key={block.id} className="hover:bg-neutral-50">
                      <td className="py-3.5 px-5 font-bold text-ink whitespace-nowrap">
                        {block.name}
                      </td>
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editCommodity}
                            onChange={(e) => setEditCommodity(e.target.value)}
                            className="w-36 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm"
                          />
                        ) : (
                          block.commodity
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editWetLimit}
                            onChange={(e) => setEditWetLimit(e.target.value)}
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-mono"
                          />
                        ) : (
                          formatMeters(block.wetLimitM)
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editDryLimit}
                            onChange={(e) => setEditDryLimit(e.target.value)}
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-neutral-300 text-sm font-mono"
                          />
                        ) : (
                          formatMeters(block.dryLimitM)
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editCanalDry}
                              onChange={(e) => setEditCanalDry(e.target.checked)}
                              className="w-4 h-4 accent-forest"
                            />
                            <span>Kanal kering</span>
                          </label>
                        ) : block.canalDry ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-lg border border-warn-border bg-warn-bg text-warn-fg text-xs font-bold">
                            Kanal kering
                          </span>
                        ) : (
                          <span className="text-neutral-600 text-xs font-medium">Normal</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveBlock(block)}
                              className="px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-bold cursor-pointer"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingBlockId(null)}
                              className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEditBlock(block)}
                            className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:border-forest text-xs font-bold text-ink cursor-pointer"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB AKUN */}
      {activeTab === 'akun' && (
        <section className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink">Data Akun Pengguna</h2>
              <p className="text-sm text-neutral-600">
                Atur peran pengguna: Penyuluh, Ketua Kelompok Tani, atau Admin Desa.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddAccount((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-forest hover:bg-forest-hover text-white text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Tambah Akun</span>
            </button>
          </div>

          {showAddAccount && (
            <form
              onSubmit={handleSaveAccount}
              className="p-4 sm:p-5 bg-neutral-50 border-b border-neutral-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nama lengkap</label>
                <input
                  type="text"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="Contoh: Adi Saputra"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Nomor HP</label>
                <input
                  type="tel"
                  required
                  value={accPhone}
                  onChange={(e) => setAccPhone(e.target.value)}
                  placeholder="0812-5555-0101"
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink mb-1">Peran</label>
                <select
                  value={accRole}
                  onChange={(e) => setAccRole(e.target.value as UserRole)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-300 bg-white text-sm"
                >
                  <option value="Penyuluh">Penyuluh</option>
                  <option value="Ketua Kelompok Tani">Ketua Kelompok Tani</option>
                  <option value="Admin Desa">Admin Desa</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-lg bg-forest text-white text-xs font-bold cursor-pointer"
              >
                Simpan Akun
              </button>
            </form>
          )}

          {/* Mobile Akun Cards */}
          <div className="md:hidden divide-y divide-neutral-200">
            {accounts.map((acc) => (
              <div key={acc.id} className="p-4 space-y-2.5">
                <div>
                  <div className="font-bold text-ink text-sm">{acc.name}</div>
                  <div className="text-xs text-neutral-600 tabular-nums">{acc.phone}</div>
                </div>
                <select
                  aria-label={`Peran untuk ${acc.name}`}
                  value={acc.role}
                  onChange={(e) => {
                    onUpdateAccountRole(acc.id, e.target.value as UserRole);
                    showToast(`Peran ${acc.name} diubah ke ${e.target.value}.`);
                  }}
                  className="w-full min-h-[42px] px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm font-medium text-ink"
                >
                  <option value="Penyuluh">Penyuluh</option>
                  <option value="Ketua Kelompok Tani">Ketua Kelompok Tani</option>
                  <option value="Admin Desa">Admin Desa</option>
                </select>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-600">
                  <th className="py-3 px-5">Nama</th>
                  <th className="py-3 px-4">Nomor HP</th>
                  <th className="py-3 px-5">Peran Pengguna</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-sm">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-neutral-50">
                    <td className="py-3.5 px-5 font-semibold text-ink">{acc.name}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-neutral-700">
                      {acc.phone}
                    </td>
                    <td className="py-3.5 px-5">
                      <select
                        aria-label={`Peran untuk ${acc.name}`}
                        value={acc.role}
                        onChange={(e) => {
                          onUpdateAccountRole(acc.id, e.target.value as UserRole);
                          showToast(`Peran ${acc.name} diubah ke ${e.target.value}.`);
                        }}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm font-medium text-ink"
                      >
                        <option value="Penyuluh">Penyuluh</option>
                        <option value="Ketua Kelompok Tani">Ketua Kelompok Tani</option>
                        <option value="Admin Desa">Admin Desa</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
