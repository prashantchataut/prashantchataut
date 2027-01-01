'use client';

import { useState } from 'react';
import { calm } from '@/lib/calm';

export default function Stop() {
    const [stopped, setStopped] = useState(false);
    return (
        <button type="button" onClick={() => { calm.stop(!stopped); setStopped(!stopped); }}>
            {stopped ? 'Start motion' : 'Stop motion'}
        </button>
    );
}
