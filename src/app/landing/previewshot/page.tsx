'use client';

// TEMPORARY preview route for screenshotting the Assets section (Automobile removed).
// Safe to delete after capture.
import { useState } from 'react';
import ReportInputTab from '@/components/consultation/ReportInputTab';
import { mockFinancialSnapshots, mockNeedsAnalyses, emptySnapshot } from '@/lib/mock-data';

export default function PreviewShot() {
    const firstSnapKey = Object.keys(mockFinancialSnapshots)[0];
    const firstAnaKey = Object.keys(mockNeedsAnalyses)[0];
    const [snapshot, setSnapshot] = useState(mockFinancialSnapshots[firstSnapKey] || emptySnapshot());
    const [analysis, setAnalysis] = useState(mockNeedsAnalyses[firstAnaKey]);
    const [notes, setNotes] = useState('');

    return (
        <div style={{ padding: 24, background: '#0a0f1e', minHeight: '100vh' }}>
            <ReportInputTab
                snapshot={snapshot}
                analysis={analysis}
                clientDob={'1978-11-08'}
                notes={notes}
                onSnapshotChange={setSnapshot}
                onAnalysisChange={setAnalysis}
                onNotesChange={setNotes}
            />
        </div>
    );
}
