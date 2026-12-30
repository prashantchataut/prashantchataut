export const posts = [
    {
        slug: 'grace', title: 'Grace', kind: 'Poem',
        cover: { width: 640, height: 800, alt: 'A white window standing open on a sky full of storm clouds.' },
        /** Pictures of the window closing: public/art/grace/day-00.webp, night-00.webp and on. */
        stills: 20,
        excerpt: 'A poem about loss and what comes after.',
        body: [
            'Beyond the shaking storm,\nthe world collapsed,\nsoldiers fought their toughest battles,\nsought treaty,\nsought relief,\nsought end.',
            'stillness,\nstillness in bodies that bid farewell,\nshallowness,\nshallowness in bodies that had “life”.',
            'In the same world once lived,\ngrace,\ngrace that kept them ecstatic,\ncheerfulness,\ncheerfulness that grazed their steps,',
            'Out there watching from window,\nwas posterity,\nwith regrets,\nlooking at what it could’ve had.',
            'Sought a chance to fix it, the posterity\nbut,\nthe window had closed before it knew to look.',
        ],
    },
] as const;
