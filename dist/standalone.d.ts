import { type PlayerHandle, type PlayerProps } from './Player';
export type Mounted = PlayerHandle & {
    /** Changes some options and keeps the rest. */
    update: (options: Partial<PlayerProps>) => void;
    destroy: () => void;
};
export declare function mount(target: string | Element, options: PlayerProps): Mounted;
