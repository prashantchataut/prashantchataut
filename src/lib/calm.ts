/** Whether pictures should hold still: the system asks for it, or the visitor pressed the button in the footer. */
const watchers = new Set<() => void>();
let stopped = false;
let system: MediaQueryList | undefined;

const tell = () => watchers.forEach(fn => fn());

export const calm = {
    get matches() {
        if (typeof window === 'undefined') return false;
        if (!system) {
            system = matchMedia('(prefers-reduced-motion: reduce)');
            system.addEventListener('change', tell);
        }
        return stopped || system.matches;
    },
    watch(fn: () => void) {
        watchers.add(fn);
        return () => { watchers.delete(fn); };
    },
    stop(value: boolean) {
        stopped = value;
        tell();
    },
};
