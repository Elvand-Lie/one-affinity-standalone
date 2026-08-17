import { createClient, updateClient } from '../supabase/data-service';
import type { SupabaseClient } from '@supabase/supabase-js';

describe('Client Service (NRIC dormancy & creation/update)', () => {
    let mockSupabase: jest.Mocked<SupabaseClient>;
    let mockSingle: jest.Mock;
    let mockSelect: jest.Mock;
    let mockInsert: jest.Mock;
    let mockUpdate: jest.Mock;
    let mockEq: jest.Mock;

    beforeEach(() => {
        mockSingle = jest.fn();
        mockSelect = jest.fn().mockReturnValue({ single: mockSingle });
        mockInsert = jest.fn().mockReturnValue({ select: mockSelect });
        mockEq = jest.fn().mockReturnValue({ select: mockSelect });
        mockUpdate = jest.fn().mockReturnValue({ eq: mockEq });

        mockSupabase = {
            from: jest.fn().mockReturnValue({
                insert: mockInsert,
                update: mockUpdate,
            }),
        } as unknown as jest.Mocked<SupabaseClient>;
    });

    it('creates a new client without NRIC, defaulting nric to empty string in db', async () => {
        const clientInput = {
            name: 'John Doe',
            dob: '1985-03-15',
            phone: '+65 9123 4567',
            email: 'john@example.com',
            gender: 'Male' as const,
            maritalStatus: 'Single' as const,
            dependants: 0,
            occupation: 'Engineer',
            employmentType: 'Employed' as const,
            smoker: false,
            status: 'Active' as const,
        };

        const dbRow = {
            id: 'client-123',
            user_id: 'user-456',
            name: 'John Doe',
            nric: '',
            dob: '1985-03-15',
            phone: '+65 9123 4567',
            email: 'john@example.com',
            gender: 'Male',
            marital_status: 'Single',
            dependants: 0,
            occupation: 'Engineer',
            employment_type: 'Employed',
            smoker: false,
            status: 'Active',
            created_at: '2026-08-17T00:00:00Z',
            updated_at: '2026-08-17T00:00:00Z',
        };

        mockSingle.mockResolvedValueOnce({ data: dbRow, error: null });

        const created = await createClient(mockSupabase, clientInput, 'user-456');

        expect(mockInsert).toHaveBeenCalledWith(
            expect.objectContaining({
                user_id: 'user-456',
                name: 'John Doe',
                nric: '',
                dob: '1985-03-15',
                phone: '+65 9123 4567',
            })
        );
        expect(created.id).toBe('client-123');
        expect(created.name).toBe('John Doe');
        expect(created.dob).toBe('1985-03-15');
    });

    it('updates an existing client with new DOB and details without requiring NRIC', async () => {
        const updates = {
            name: 'Johnathan Doe',
            dob: '1985-03-16',
            occupation: 'Senior Engineer',
        };

        mockEq.mockResolvedValueOnce({ error: null });

        await updateClient(mockSupabase, 'client-123', updates);

        expect(mockUpdate).toHaveBeenCalledWith(
            expect.objectContaining({
                name: 'Johnathan Doe',
                dob: '1985-03-16',
                occupation: 'Senior Engineer',
            })
        );
        expect(mockEq).toHaveBeenCalledWith('id', 'client-123');
    });
});
