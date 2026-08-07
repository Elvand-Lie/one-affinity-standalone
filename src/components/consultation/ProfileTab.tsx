'use client';

import { useState } from 'react';
import { Client, maskNRIC, isValidNRIC } from '@/lib/mock-data';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { User, Briefcase, Heart, Baby, Cigarette, Phone, Pencil, Save, X, Check, ArrowRight } from 'lucide-react';
import { getAge } from '@/lib/calculations';

interface ProfileTabProps {
    client: Client;
    onClientUpdate?: (updates: Partial<Client>) => Promise<void>;
    onNext?: () => void;
    consultantName?: string;
}

export default function ProfileTab({ client, onClientUpdate, onNext, consultantName = 'Consultant' }: ProfileTabProps) {
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Edit form state (nric left blank — only updated if consultant types a new value)
    const [form, setForm] = useState({
        name: client.name,
        nric: '',
        phone: client.phone,
        email: client.email || '',
        dob: client.dob,
        gender: client.gender,
        maritalStatus: client.maritalStatus,
        dependants: client.dependants,
        occupation: client.occupation,
        employmentType: client.employmentType,
        smoker: client.smoker,
    });

    const age = getAge(client.dob);

    const startEditing = () => {
        setForm({
            name: client.name,
            nric: '',
            phone: client.phone,
            email: client.email || '',
            dob: client.dob,
            gender: client.gender,
            maritalStatus: client.maritalStatus,
            dependants: client.dependants,
            occupation: client.occupation,
            employmentType: client.employmentType,
            smoker: client.smoker,
        });
        setEditing(true);
        setError(null);
        setSaveSuccess(false);
    };

    const cancelEditing = () => {
        setEditing(false);
        setError(null);
    };

    const handleSave = async () => {
        if (!onClientUpdate) return;
        // If a new NRIC was entered, validate its format before saving
        if (form.nric && !isValidNRIC(form.nric)) {
            setError('Invalid NRIC/FIN format (e.g. S1234567A).');
            return;
        }
        setSaving(true);
        setError(null);
        try {
            await onClientUpdate({
                name: form.name,
                // Only update NRIC when a new value was typed (blank = keep existing)
                ...(form.nric ? { nric: form.nric.trim().toUpperCase() } : {}),
                phone: form.phone,
                email: form.email,
                dob: form.dob,
                gender: form.gender as Client['gender'],
                maritalStatus: form.maritalStatus as Client['maritalStatus'],
                dependants: form.dependants,
                occupation: form.occupation,
                employmentType: form.employmentType as Client['employmentType'],
                smoker: form.smoker,
            });
            setEditing(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 2500);
        } catch (err) {
            console.error('Failed to update client:', err);
            setError('Failed to save changes. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const updateField = (field: string, value: string | number | boolean) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const fields = [
        { label: 'Full Name', value: client.name, icon: <User className="w-4 h-4" /> },
        { label: 'NRIC / FIN', value: client.nric ? maskNRIC(client.nric) : '—', mono: true },
        { label: 'Phone Number', value: client.phone, icon: <Phone className="w-4 h-4" />, mono: true },
        { label: 'Date of Birth', value: `${new Date(client.dob).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })} (${age} years old)` },
        { label: 'Gender', value: client.gender },
        { label: 'Marital Status', value: client.maritalStatus, icon: <Heart className="w-4 h-4" /> },
        { label: 'Dependants', value: `${client.dependants}`, icon: <Baby className="w-4 h-4" /> },
        { label: 'Occupation', value: client.occupation, icon: <Briefcase className="w-4 h-4" /> },
        { label: 'Employment Type', value: client.employmentType },
        { label: 'Smoker', value: client.smoker ? 'Yes' : 'No', icon: <Cigarette className="w-4 h-4" /> },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Summary Banner */}
            <div className="gradient-primary rounded-2xl p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                <div className="relative z-10 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-2xl font-bold">
                        {client.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">{client.name}</h2>
                        <p className="text-primary-200 mt-1">
                            {client.occupation} · {age} years old · {client.maritalStatus}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                            <Badge variant={client.status === 'Active' ? 'success' : 'default'} size="md">
                                {client.status}
                            </Badge>
                            {client.smoker && <Badge variant="warning" size="md">Smoker</Badge>}
                            {client.dependants > 0 && (
                                <Badge variant="info" size="md">{client.dependants} dependant{client.dependants > 1 ? 's' : ''}</Badge>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Save success toast */}
            {saveSuccess && (
                <div className="rounded-xl bg-success-50 border border-success-200 p-4 text-sm text-success-700 flex items-center gap-2 animate-fade-in">
                    <Check className="w-4 h-4" />
                    Client details updated successfully.
                </div>
            )}

            {/* Error toast */}
            {error && (
                <div className="rounded-xl bg-danger-50 border border-danger-200 p-4 text-sm text-danger-700">
                    {error}
                </div>
            )}

            {/* Details Card */}
            <Card>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-bold text-surface-900">Personal Information</h3>
                    {!editing ? (
                        <Button
                            variant="secondary"
                            size="sm"
                            icon={<Pencil className="w-3.5 h-3.5" />}
                            onClick={startEditing}
                        >
                            Edit
                        </Button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                icon={<X className="w-3.5 h-3.5" />}
                                onClick={cancelEditing}
                                disabled={saving}
                            >
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                icon={<Save className="w-3.5 h-3.5" />}
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    )}
                </div>

                {!editing ? (
                    /* ── Read-only mode ── */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {fields.map((field) => (
                            <div key={field.label} className="space-y-1">
                                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider flex items-center gap-1.5">
                                    {field.icon && <span className="text-surface-300">{field.icon}</span>}
                                    {field.label}
                                </p>
                                <p className={`text-sm font-semibold text-surface-800 ${field.mono ? 'font-mono' : ''}`}>
                                    {field.value}
                                </p>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* ── Edit mode ── */
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div className="lg:col-span-2">
                            <Input
                                label="Full Name"
                                value={form.name}
                                onChange={(e) => updateField('name', e.target.value)}
                            />
                        </div>

                        <Input
                            label="NRIC / FIN"
                            value={form.nric}
                            placeholder={client.nric ? maskNRIC(client.nric) : 'S1234567A'}
                            onChange={(e) => updateField('nric', e.target.value.toUpperCase())}
                        />

                        <Input
                            label="Phone Number"
                            value={form.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                        />

                        <Input
                            label="Email"
                            type="email"
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                        />

                        <Input
                            label="Date of Birth"
                            type="date"
                            value={form.dob}
                            onChange={(e) => updateField('dob', e.target.value)}
                        />

                        <Select
                            label="Gender"
                            value={form.gender}
                            onChange={(e) => updateField('gender', e.target.value)}
                            options={[
                                { value: 'Male', label: 'Male' },
                                { value: 'Female', label: 'Female' },
                            ]}
                        />

                        <Select
                            label="Marital Status"
                            value={form.maritalStatus}
                            onChange={(e) => updateField('maritalStatus', e.target.value)}
                            options={[
                                { value: 'Single', label: 'Single' },
                                { value: 'Married', label: 'Married' },
                                { value: 'Divorced', label: 'Divorced' },
                                { value: 'Widowed', label: 'Widowed' },
                            ]}
                        />

                        <Input
                            label="Number of Dependants"
                            type="number"
                            min="0"
                            value={String(form.dependants)}
                            onChange={(e) => updateField('dependants', parseInt(e.target.value) || 0)}
                        />

                        <Input
                            label="Occupation"
                            value={form.occupation}
                            onChange={(e) => updateField('occupation', e.target.value)}
                        />

                        <Select
                            label="Employment Type"
                            value={form.employmentType}
                            onChange={(e) => updateField('employmentType', e.target.value)}
                            options={[
                                { value: 'Employed', label: 'Employed' },
                                { value: 'Self-Employed', label: 'Self-Employed' },
                                { value: 'Others', label: 'Others' },
                            ]}
                        />

                        <div className="flex items-center gap-3 pt-6">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.smoker}
                                    onChange={(e) => updateField('smoker', e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-surface-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
                            </label>
                            <div>
                                <p className="text-sm font-medium text-surface-700">Smoker</p>
                                <p className="text-xs text-surface-400">Affects protection calculations</p>
                            </div>
                        </div>
                    </div>
                )}
            </Card>

            {/* Metadata + Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-surface-400">
                    <span>Created: {client.createdAt}</span>
                    <span>Last Updated: {client.lastUpdated}</span>
                    <span>Consultant: {consultantName}</span>
                </div>
                {onNext && (
                    <Button
                        onClick={onNext}
                        icon={<ArrowRight className="w-4 h-4" />}
                        className="flex-row-reverse w-full sm:w-auto justify-center"
                    >
                        Next: Report Input
                    </Button>
                )}
            </div>
        </div>
    );
}
