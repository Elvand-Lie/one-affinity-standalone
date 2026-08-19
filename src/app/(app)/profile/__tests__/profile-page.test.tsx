import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ProfilePage from '../page';

// Mock Supabase browser client
jest.mock('@/lib/supabase/client', () => ({
    createBrowserClient: () => ({
        auth: {
            getUser: jest.fn().mockResolvedValue({
                data: {
                    user: {
                        id: 'test-user-id',
                        email: 'advisor@example.com',
                        user_metadata: { full_name: 'Original Advisor Name' }
                    }
                }
            }),
            updateUser: jest.fn().mockResolvedValue({ data: {}, error: null })
        },
        from: jest.fn().mockReturnValue({
            select: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                    single: jest.fn().mockResolvedValue({
                        data: {
                            full_name: 'Original Advisor Name',
                            preferred_name: 'Original Preferred',
                            personal_email: 'advisor@example.com',
                            mobile: '91234567'
                        }
                    })
                })
            }),
            upsert: jest.fn().mockResolvedValue({ error: null })
        })
    })
}));

describe('ProfilePage Input Focus & Editing', () => {
    it('maintains focus when typing continuous text into Full Name input', async () => {
        render(<ProfilePage />);

        // Wait for loading to finish and input to appear
        const input = await screen.findByPlaceholderText('Lee Kenji');
        expect(input).toBeInTheDocument();

        // Focus input
        input.focus();
        expect(document.activeElement).toBe(input);

        // Simulate multiple keystroke state updates
        const testString = '12345678901234567890';
        for (let i = 1; i <= testString.length; i++) {
            const val = testString.substring(0, i);
            fireEvent.change(input, { target: { value: val } });
            // Focus MUST remain on input after each character update
            expect(document.activeElement).toBe(input);
        }

        expect((input as HTMLInputElement).value).toBe(testString);
    });

    it('maintains focus when typing continuous text into Preferred Name input', async () => {
        render(<ProfilePage />);

        const input = await screen.findByPlaceholderText('Kenji');
        expect(input).toBeInTheDocument();

        input.focus();
        expect(document.activeElement).toBe(input);

        const testString = 'ContinuousPreferredName';
        for (let i = 1; i <= testString.length; i++) {
            const val = testString.substring(0, i);
            fireEvent.change(input, { target: { value: val } });
            expect(document.activeElement).toBe(input);
        }

        expect((input as HTMLInputElement).value).toBe('ContinuousPreferredName');
    });
});
