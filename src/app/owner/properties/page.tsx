'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Building2, Plus, Edit, Trash2, MapPin, AlertCircle } from 'lucide-react';

interface PropertyItem {
  _id: string;
  name: string;
  address: string;
  propertyType: string;
  totalRooms: number;
  occupiedRooms?: number;
  vacantRooms?: number;
}

export default function OwnerPropertiesPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [totalRooms, setTotalRooms] = useState(10);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Properties
  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties'],
    queryFn: async () => {
      const res = await api.get('/properties');
      return res.data.data;
    },
  });

  const openAddModal = () => {
    setEditingProperty(null);
    setName('');
    setAddress('');
    setPropertyType('Apartment');
    setTotalRooms(10);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (prop: PropertyItem) => {
    setEditingProperty(prop);
    setName(prop.name);
    setAddress(prop.address);
    setPropertyType(prop.propertyType);
    setTotalRooms(prop.totalRooms);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Create / Update Mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingProperty) {
        const res = await api.put(`/properties/${editingProperty._id}`, {
          name,
          address,
          propertyType,
          totalRooms: Number(totalRooms),
        });
        return res.data;
      } else {
        const res = await api.post('/properties', {
          name,
          address,
          propertyType,
          totalRooms: Number(totalRooms),
        });
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Failed to save property');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/properties/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setDeletingId(null);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      alert(message || 'Failed to delete property');
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name || !address || !totalRooms) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            Property Management
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create and manage apartments, villas, and building units.
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openAddModal}>
          Add Property
        </Button>
      </div>

      {/* Property Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <Card className="py-12 text-center">
          <Building2 className="mx-auto h-12 w-12 text-muted/50" />
          <h3 className="mt-3 text-lg font-bold text-ink">No Properties Found</h3>
          <p className="text-xs text-muted mt-1">Get started by adding your first building or property.</p>
          <Button variant="primary" className="mt-4" onClick={openAddModal}>
            Add First Property
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {properties.map((prop: PropertyItem) => {
            const occupancyPct = Math.round(((prop.occupiedRooms || 0) / prop.totalRooms) * 100);
            return (
              <Card key={prop._id} className="relative flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold text-ink">
                          {prop.name}
                        </h3>
                        <span className="inline-block rounded-md border border-line bg-glass-soft px-2 py-0.5 text-[10px] font-bold text-muted">
                          {prop.propertyType}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(prop)}
                        className="rounded-lg p-2 text-muted hover:bg-glass-soft hover:text-indigo-600"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeletingId(prop._id)}
                        className="rounded-lg p-2 text-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
                    <MapPin className="h-4 w-4 shrink-0 text-muted" />
                    {prop.address}
                  </p>

                  {/* Room Capacity Meter */}
                  <div className="mt-5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-muted">
                        Occupancy ({prop.occupiedRooms || 0} / {prop.totalRooms} Rooms)
                      </span>
                      <span className="text-indigo-600 dark:text-indigo-400">{occupancyPct}% Occupied</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-glass-soft">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
                  <span>Occupied: <strong className="text-emerald-600 dark:text-emerald-400">{prop.occupiedRooms || 0}</strong></span>
                  <span>Vacant: <strong className="text-amber-600 dark:text-amber-400">{prop.vacantRooms || 0}</strong></span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProperty ? 'Edit Property' : 'Add New Property'}
        description="Enter building details and room configuration."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMsg}
            </div>
          )}

          <Input
            label="Property Name"
            placeholder="e.g. Skyline Residency"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <Input
            label="Address"
            placeholder="e.g. 42 MG Road, Koramangala"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <Select
            label="Property Type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            options={[
              { label: 'Apartment', value: 'Apartment' },
              { label: 'Villa', value: 'Villa' },
              { label: 'PG', value: 'PG' },
              { label: 'Commercial', value: 'Commercial' },
              { label: 'Independent House', value: 'Independent House' },
            ]}
          />

          <Input
            label="Total Rooms / Units"
            type="number"
            min={1}
            value={totalRooms}
            onChange={(e) => setTotalRooms(parseInt(e.target.value) || 1)}
            required
          />

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={saveMutation.isPending}>
              {editingProperty ? 'Update Property' : 'Save Property'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete Property"
        description="Are you sure you want to delete this property? This action cannot be undone."
      >
        <div className="space-y-4">
          <p className="text-xs text-rose-600 font-medium">
            Note: Properties with active tenants cannot be deleted until tenants are moved or removed.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() => deletingId && deleteMutation.mutate(deletingId)}
            >
              Delete Property
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
