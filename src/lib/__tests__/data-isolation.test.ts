/** @jest-environment node */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { getClients, getClient, createClient, deleteClient } from '@/lib/supabase/data-service';

// Mock Supabase client builder
function createMockSupabase(advisorId: string, clientRows: Array<{ id: string; user_id: string; name: string; status: string }>) {
    return {
        from: (table: string) => {
            if (table === 'clients') {
                return {
                    select: () => ({
                        order: () => Promise.resolve({
                            data: clientRows.filter((r) => r.user_id === advisorId),
                            error: null,
                        }),
                        eq: (_col: string, val: string) => ({
                            single: () => {
                                const found = clientRows.find((r) => r.id === val && r.user_id === advisorId);
                                if (!found) return Promise.resolve({ data: null, error: { code: 'PGRST116', message: 'Not found' } });
                                return Promise.resolve({ data: found, error: null });
                            },
                        }),
                    }),
                    insert: (insertData: { user_id: string; name: string; [k: string]: unknown }) => ({
                        select: () => ({
                            single: () => {
                                const newRow = { id: `client-${Date.now()}`, ...insertData, status: 'Active' };
                                clientRows.push(newRow as any);
                                return Promise.resolve({ data: newRow, error: null });
                            },
                        }),
                    }),
                    delete: () => ({
                        eq: (_col: string, val: string) => {
                            const idx = clientRows.findIndex((r) => r.id === val && r.user_id === advisorId);
                            if (idx !== -1) clientRows.splice(idx, 1);
                            return Promise.resolve({ error: null });
                        },
                    }),
                };
            }
            if (table === 'financial_snapshots' || table === 'needs_analyses') {
                return {
                    insert: () => Promise.resolve({ error: null }),
                };
            }
            return {};
        },
    } as any;
}

describe('Account & Client Data Isolation', () => {
    const sharedDb: Array<{ id: string; user_id: string; name: string; status: string }> = [
        { id: 'client-demo-1', user_id: 'advisor-demo', name: 'Demo Client Alpha', status: 'Active' },
        { id: 'client-demo-2', user_id: 'advisor-demo', name: 'Demo Client Beta', status: 'Active' },
        { id: 'client-john-doe', user_id: 'advisor-staging-new', name: 'John Doe', status: 'Active' },
    ];

    it('demo advisor sees only their own 2 clients and not other advisors clients', async () => {
        const demoSupabase = createMockSupabase('advisor-demo', [...sharedDb]);
        const clients = await getClients(demoSupabase);

        expect(clients).toHaveLength(2);
        expect(clients.map((c) => c.name)).toEqual(['Demo Client Alpha', 'Demo Client Beta']);
        expect(clients.some((c) => c.name === 'John Doe')).toBe(false);
    });

    it('new staging advisor sees only their own John Doe client', async () => {
        const newAdvisorSupabase = createMockSupabase('advisor-staging-new', [...sharedDb]);
        const clients = await getClients(newAdvisorSupabase);

        expect(clients).toHaveLength(1);
        expect(clients[0].name).toBe('John Doe');
        expect(clients.some((c) => c.name.includes('Demo'))).toBe(false);
    });

    it('brand new advisor with 0 clients gets an empty list, never mock data', async () => {
        const emptyAdvisorSupabase = createMockSupabase('advisor-empty', [...sharedDb]);
        const clients = await getClients(emptyAdvisorSupabase);

        expect(clients).toEqual([]);
        expect(clients).toHaveLength(0);
        // Verify mock clients (Tan Wei Ming, etc.) are never returned
        expect(clients.some((c) => c.name === 'Tan Wei Ming')).toBe(false);
    });

    it('prevents cross-tenant access when requesting a client ID owned by another advisor', async () => {
        const newAdvisorSupabase = createMockSupabase('advisor-staging-new', [...sharedDb]);

        // Attempt to fetch demo advisor's client
        const unauthorizedClient = await getClient(newAdvisorSupabase, 'client-demo-1');
        expect(unauthorizedClient).toBeNull();

        // Own client succeeds
        const ownClient = await getClient(newAdvisorSupabase, 'client-john-doe');
        expect(ownClient).not.toBeNull();
        expect(ownClient?.name).toBe('John Doe');
    });

    it('creates and deletes client bound strictly to the creator user_id', async () => {
        const dbCopy = [...sharedDb];
        const newAdvisorSupabase = createMockSupabase('advisor-staging-new', dbCopy);

        const created = await createClient(
            newAdvisorSupabase,
            {
                name: 'Alice Tan',
                nric: 'S1234567A',
                dob: '1990-01-01',
                phone: '+65 9123 4567',
                email: 'alice@example.com',
                gender: 'Female',
                maritalStatus: 'Single',
                dependants: 0,
                occupation: 'Engineer',
                employmentType: 'Employed',
                smoker: false,
                status: 'Active',
            },
            'advisor-staging-new'
        );

        expect(created.name).toBe('Alice Tan');

        // New advisor now has 2 clients
        const newAdvisorClients = await getClients(newAdvisorSupabase);
        expect(newAdvisorClients).toHaveLength(2);

        // Demo advisor still only has their original 2 clients
        const demoSupabase = createMockSupabase('advisor-demo', dbCopy);
        const demoClients = await getClients(demoSupabase);
        expect(demoClients).toHaveLength(2);
        expect(demoClients.some((c) => c.name === 'Alice Tan')).toBe(false);

        // Delete the created client
        await deleteClient(newAdvisorSupabase, created.id);
        const remainingClients = await getClients(newAdvisorSupabase);
        expect(remainingClients).toHaveLength(1);
        expect(remainingClients[0].name).toBe('John Doe');
    });
});
