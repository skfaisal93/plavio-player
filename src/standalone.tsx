// The script-tag build: the same player with Preact and hls.js inside, for pages without React.
import { createRef } from 'react';
import { createRoot } from 'react-dom/client';

import { Player, type PlayerHandle, type PlayerProps } from './Player';

export type Mounted = PlayerHandle & {
    /** Changes some options and keeps the rest. */
    update: (options: Partial<PlayerProps>) => void;
    destroy: () => void;
};

export function mount(target: string | Element, options: PlayerProps): Mounted {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) throw new Error(`Plavio: nothing on the page matches "${target}"`);
    const root = createRoot(el);
    const ref = createRef<PlayerHandle>();
    let props = options;
    const draw = () => root.render(<Player {...props} ref={ref} />);
    draw();
    return {
        get video() { return ref.current?.video ?? null; },
        play: () => ref.current?.play(),
        pause: () => ref.current?.pause(),
        seek: s => ref.current?.seek(s),
        currentTime: () => ref.current?.currentTime() ?? 0,
        update: next => { props = { ...props, ...next }; draw(); },
        destroy: () => root.unmount(),
    };
}
